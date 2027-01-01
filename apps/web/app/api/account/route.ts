import {NextRequest,NextResponse} from "next/server";
import {get,put,BlobPreconditionFailedError,BlobServiceRateLimited,BlobServiceNotAvailable} from "@vercel/blob";
import {createHash,randomInt,randomBytes,scrypt,timingSafeEqual} from "node:crypto";
import {TOTP} from "otpauth";
import {plans} from "@/lib/family-plans";

const roles=["admin","parent","child"] as const;
type Role=typeof roles[number];
const legacyFile="accounts/v1.json";
const cookie="ts_session";
const digest=(s:string)=>createHash("sha256").update(s).digest("hex");
const isRole=(s:unknown):s is Role=>roles.some(r=>r===s);

type Fix={lat:number,lon:number,accuracy:number,time:number,approximate:boolean};
function device(){
 return {link:"",linkedUntil:0,stream:"",until:0,fix:null as Fix|null,pending:"",deadline:0,attempts:0,session:"",paused:false,sent:0,level:0};
}
type Support={owner:string,phone:string,invite:string,guest:string,offer:string,answer:string,until:number};
type Verifier={salt:string,hash:string};
const attempts=new Map<string,number>();
function registrationAllowed(req:NextRequest){
 const now=Date.now();
 const ip=req.headers.get("x-vercel-forwarded-for")||req.headers.get("x-real-ip")||"local";
 for(const [key,until] of attempts)if(until<=now)attempts.delete(key);
 if(attempts.has(ip)||attempts.size>=5000)return false;
 attempts.set(ip,now+10000);
 return true;
}
function gmail(value:unknown){
 if(typeof value!=="string")return "";
 const email=value.trim().toLowerCase();
 if(!/^[a-z0-9]+(?:\.[a-z0-9]+)*@gmail\.com$/.test(email))return "";
 const local=email.split("@")[0].replaceAll(".","");
 return local.length>=6&&local.length<=30?local+"@gmail.com":"";
}
function derive(password:string,salt:string){
 return new Promise<Buffer>((resolve,reject)=>scrypt(password,salt,32,{N:32768,maxmem:67108864},(err,res)=>err?reject(err):resolve(res)));
}
function initial(){
 const user=()=>({disabled:false,session:"",expires:0,failures:0,until:0});
 return {support:null as Support|null,email:"",termsAt:0,recovery:"",verifier:null as Verifier|null,adminVersion:"",device:device(),admin:user(),parent:user(),child:user(),prices:plans.map(p=>Number(p.price)),lastCode:0,checkin:0,updated:0};
}
type State=ReturnType<typeof initial>;
const reply=(data:object,status=200)=>NextResponse.json(data,{status,headers:{"Cache-Control":"private, no-store"}});
const fail=(error:string,status=400)=>reply({error},status);
function view(state:State,role?:Role){
 const prices=state.prices;
 if(role==="admin")return {role,username:"Chaithu",prices,parent:state.parent.disabled,child:state.child.disabled,updated:state.updated};
 if(role){
  const d=state.device;
  const paired=!!d.session&&d.session===state.child.session&&state.child.expires>Date.now();
  const until=(d.until||0)>Date.now()?d.until:0;
  const fix=until&&d.fix&&d.fix.time>Date.now()-90000?d.fix:null;
  const linkedUntil=d.linkedUntil>Date.now()?d.linkedUntil:0;
  const status=paired?{paired,linkedUntil,until,fix,expires:state.child.expires,paused:d.paused,sent:d.sent,level:d.level}:{paired:false,linkedUntil,deadline:d.deadline>Date.now()?d.deadline:0};
  return {role,email:state.email||undefined,prices,device:status,checkin:state.email&&role==="child"&&!paired?0:state.checkin,unavailable:state.parent.disabled||state.child.disabled};
 }
 return {prices};
}
async function handle(req:NextRequest,body:Record<string,any>,retry:boolean){
 const post=req.method==="POST";
 if(post&&(req.headers.get("origin")!==req.nextUrl.protocol+"//"+req.headers.get("host")||req.headers.get("content-type")!=="application/json"))return fail("Request denied",403);
 if(!process.env.TRACKSPHERE_ACCOUNTS||!process.env.BLOB_READ_WRITE_TOKEN)return fail("Accounts are unavailable on this server.",503);
 const cfg=JSON.parse(process.env.TRACKSPHERE_ACCOUNTS);
 const now=Date.now();
 const credential=req.cookies.get(cookie)?.value;
 if(!post&&!credential&&req.nextUrl.searchParams.has("session"))return reply({});

 if(!body||typeof body!=="object")return fail("Invalid request");
 const resetting=body.action==="reset";
 const registering=body.action==="register";
 if(registering&&body.agree!==true)return fail("Accept the terms and privacy policy to register.");
 const authenticating=resetting||registering||body.action==="login";
 const email=authenticating&&body.email!==undefined?gmail(body.email):"";
 if(authenticating&&(registering||resetting||body.email!==undefined)&&!email)return fail("Enter a Gmail address without a plus tag.");
 if(authenticating&&(!isRole(body.role)||typeof body.password!=="string"||body.password.length>128))return fail("Invalid login");
 if((registering||resetting)&&(body.role!=="parent"||body.password.length<12||!body.password.trim()))return fail("Choose a TrackSphere password of 12 to 128 characters.");
 if(email&&body.role==="admin")return fail("Invalid account type");
 const visitor=typeof body.ticket==="string"&&["visit","accept","heartbeat","leave"].includes(body.action);
 const ticket=visitor?body.ticket.match(/^(family-[a-f0-9]{64}|original)\.([A-Za-z0-9_-]{43})$/):null;
 if(visitor&&!ticket)return fail("Invalid invitation.",403);
 const family=visitor?(ticket[1]==="original"?"":ticket[1].slice(7)):authenticating?(email?digest(email):""):(credential?.match(/^([a-f0-9]{64})\.[A-Za-z0-9_-]{43}$/)?.[1]||"");
 const file=family?"families/"+family+".json":legacyFile;
 if(registering&&!retry&&!registrationAllowed(req))return fail("Please wait a few seconds before registering again.",429);
 const result=await get(file,{access:"private",useCache:false,headers:{"accept-encoding":"identity"}});
 if(result&&result.statusCode!==200)throw Error("Read failed");
 const state:State=result?await new Response(result.stream).json():initial();
 if(family&&!registering&&(!result||!state.verifier||!state.email||digest(gmail(state.email))!==family)){
  if(authenticating)await derive(body.password,randomBytes(16).toString("hex"));
  return fail("Check your Gmail address and TrackSphere password.",401);
 }
 let recovery="";
 if(registering||resetting){
  if(resetting){
   if(!state.recovery||typeof body.recovery!=="string"||digest(body.recovery.trim())!==state.recovery)return fail("Check your email and recovery code.",401);
   state.parent=initial().parent;
   state.child=initial().child;
   state.device=device();
   state.checkin=0;
  }
  if(registering&&result)return fail("This address cannot be registered. Try signing in.",409);
  const salt=randomBytes(16).toString("hex");
  recovery=randomBytes(24).toString("base64url");
  state.recovery=digest(recovery);
  if(registering)state.termsAt=now;
  state.email=body.email.trim().toLowerCase();
  state.verifier={salt,hash:(await derive(body.password,salt)).toString("hex")};
 }
 const admin:Verifier|undefined=process.env.TRACKSPHERE_ADMIN?JSON.parse(process.env.TRACKSPHERE_ADMIN):undefined;
 if(!family&&state.adminVersion!==admin?.salt)state.admin.session="";
 state.device??=device();
 let d=state.device;
 if(d.link&&d.linkedUntil<=now)d=state.device=device();
 if(d.session&&(d.session!==state.child.session||state.child.expires<=now)){
  d=state.device={...device(),link:d.link,linkedUntil:d.linkedUntil,paused:d.paused};
 }
 if(d.until<=now){d.until=0;d.stream="";d.fix=null}
 if(d.fix&&d.fix.time<=now-90000)d.fix=null;
 const link=typeof body.enrollment==="string"&&/^[A-Za-z0-9_-]{43}$/.test(body.enrollment)?digest(body.enrollment):"";
 const supportValid=()=>{
  const room=state.support;
  return !!room&&room.until>Date.now()&&room.owner===state.parent.session&&room.phone===state.child.session&&
   room.phone===state.device.session&&!state.device.paused&&!state.parent.disabled&&!state.child.disabled&&
   state.parent.expires>Date.now()&&state.child.expires>Date.now();
 };
 const save=async()=>{
  if(!supportValid())state.support=null;
  const tag=result?.blob.etag;
  if(result&&(!tag||tag.startsWith("W/")))throw Error("Missing strong storage version");
  return put(file,JSON.stringify(state),{access:"private",addRandomSuffix:false,allowOverwrite:!!result,ifMatch:tag,contentType:"application/json"});
 };
 const role=roles.find(r=>credential&&!state[r].disabled&&state[r].expires>now&&state[r].session===digest(credential));
 if(!post)return reply(view(state,role));
 // Guest invitations never authorize account actions or return private account data.
 const validSdp=(s:unknown)=>typeof s==="string"&&s.startsWith("v=0")&&s.length<=48000;
 if(visitor){
  const room=state.support;
  if(!room||!supportValid())return fail("This session has ended.",410);
  const proof=digest(ticket[2]);
  if(proof===room.invite&&!room.guest){
   if(body.action==="visit")return reply({offer:room.offer,until:room.until});
   if(body.action==="accept"&&body.approve===true&&validSdp(body.answer)){
    const key=randomBytes(32).toString("base64url");
    room.guest=digest(key);room.invite="";room.offer="";room.answer=body.answer;
    await save();
    return reply({ticket:ticket[1]+"."+key,until:room.until});
   }
  }
  if(proof===room.guest){
   if(body.action==="heartbeat")return reply({until:room.until});
   if(body.action==="leave"){state.support=null;await save();return reply({ended:true})}
  }
  return fail("Invitation expired or already used.",403);
 }
 if(role==="parent"&&body.action==="supportOpen"){
  if(!d.session||d.paused||d.session!==state.child.session||!validSdp(body.offer))return fail("Pair an active phone and resume sharing first.",403);
  const key=randomBytes(32).toString("base64url");
  const until=Math.min(now+600000,state.child.expires,state.parent.expires,d.linkedUntil||Infinity);
  if(until<=now+30000)return fail("Sign in again before starting support.");
  state.support={owner:state.parent.session,phone:d.session,invite:digest(key),guest:"",offer:body.offer,answer:"",until};
  await save();
  return reply({ticket:(family?"family-"+family:"original")+"."+key,until});
 }
 if(role==="parent"&&["supportPoll","supportStop"].includes(body.action)){
  const room=state.support;
  if(!room||!supportValid()||body.until!==room.until)return fail("This session has ended.",410);
  if(body.action==="supportStop"){state.support=null;await save();return reply({ended:true})}
  return reply({answer:room.answer,until:room.until});
 }
 if(authenticating){
  if(!isRole(body.role)||typeof body.password!=="string"||body.password.length>128)return fail("Invalid login");
  const who:Role=body.role;
  const user=state[who];
  const attemptsFor=family?state.parent:user;
  if(attemptsFor.until>now)return fail("Try again in 10 minutes.",429);
  const secret:Verifier=family?state.verifier!:who==="admin"?admin:cfg[who];
  if(!secret)return fail("Account configuration unavailable.",503);
  const hash=await derive(body.password,secret.salt);
  let valid=timingSafeEqual(hash,Buffer.from(secret.hash,"hex"))&&!user.disabled;
  if(valid&&who==="admin"){
   valid=body.username==="Chaithu";
  }
  if(valid&&who==="admin"){
   const delta=new TOTP({secret:cfg.totp}).validate({token:String(body.code||""),window:1,timestamp:now});
   const step=Math.floor(now/30000)+(delta??0);
   valid=delta!==null&&step>state.lastCode;
   if(valid)state.lastCode=step;
  }
  if(!valid){
   if(++attemptsFor.failures>=6){attemptsFor.until=now+600000;attemptsFor.failures=0}
   await save();
   return fail("Check your login, account status or authenticator code.",401);
  }
  if(who==="admin")state.adminVersion=secret.salt;
  if(family&&who==="child"&&(!link||(d.link&&link!==d.link)))return fail("Disconnect the previous phone in the parent portal before pairing a different one.",409);
  attemptsFor.failures=0;
  const token=(family?family+".":"")+randomBytes(32).toString("base64url");
  if(who==="child"&&(d.session||d.link)){
   state.device={...device(),link:d.link,linkedUntil:d.linkedUntil,paused:d.paused,
    session:link&&d.link===link&&d.linkedUntil>now?digest(token):""};
  }
  Object.assign(user,{session:digest(token),expires:now+3600000,failures:0,until:0});
  await save();
  const res=reply({...view(state,who),recovery:recovery||undefined});
  res.cookies.set(cookie,token,{httpOnly:true,secure:true,sameSite:"strict",path:"/",maxAge:3600});
  return res;
 }
 if(body.action==="logout"){
  if(role){state[role].session="";if(role==="child"&&state.device.session)state.device=device();await save()}
  const res=reply({});res.cookies.delete(cookie);return res;
 }
 if(!role)return fail("Please log in again.",401);
 if(family&&role==="child"&&!d.session&&body.action!=="pair")return fail("Approve pairing on this phone first.",403);
 if(body.action==="account"&&role==="admin"&&(body.target==="child"||body.target==="parent")&&typeof body.disabled==="boolean"){
  const user=state[body.target as "parent"|"child"];
  user.disabled=body.disabled;user.session="";user.expires=0;
  state.checkin=0;state.device=device();
 }else if(body.action==="prices"&&role==="admin"){
  const p=body.prices;
  if(!Array.isArray(p)||p.length!==plans.length||p[0]!==0||!p.every(v=>Number.isSafeInteger(v)&&v>=0&&v<=999999))return fail("Use whole rupees up to ₹999,999. Free stays at zero.");
  state.prices=p;state.updated=now;
 }else if(role==="child"&&body.action==="checkin"&&!state.parent.disabled&&typeof body.share==="boolean"){
  state.checkin=body.share?now:0;
 }else if(role==="parent"&&!state.child.disabled&&body.action==="invite"&&!state.device.session&&!state.device.link){
  const code=String(randomInt(10000000,100000000));
  state.device={...device(),pending:digest(code),deadline:now+300000};
  await save();
  return reply({...view(state,role),code});
 }else if(role==="child"&&!state.parent.disabled&&body.action==="pair"&&body.approve===true){
  if(family&&!link)return fail("Use the Android companion to pair.");
  if(!d.pending||now>=d.deadline)return fail("Code expired or already used. Ask for a new code.");
  if(typeof body.code!=="string"||!/^\d{8}$/.test(body.code)||digest(body.code)!==d.pending){
   if(++d.attempts>=5)state.device=device();
   await save();
   return fail("Incorrect code. After five attempts a new code is needed.");
  }
  state.device={...device(),session:state.child.session,link,linkedUntil:link?now+30*86400000:0};
 }else if((role==="child"||role==="parent")&&body.action==="unpair"){
  state.device=device();
 }else if(role==="child"&&d.session===state.child.session&&!!d.session&&!state.parent.disabled){
  if(body.action==="pause"&&typeof body.paused==="boolean"){
   d.until=0;d.stream="";d.fix=null;d.paused=body.paused;d.sent=0;d.level=0;
  }else if(body.action==="startLocation"&&body.approve===true&&!d.paused&&state.child.expires>now+30000){
   const stream=randomBytes(24).toString("base64url");
   d.stream=digest(stream);
   d.until=Math.min(now+900000,state.child.expires,d.linkedUntil||Infinity);
   d.fix=null;
   await save();
   return reply({...view(state,role),stream});
  }else if(body.action==="stopLocation"&&(!body.stream||d.stream===digest(String(body.stream)))){
   d.stream="";d.until=0;d.fix=null;
  }else if(body.action==="location"&&!d.paused&&d.until>now&&typeof body.stream==="string"&&d.stream===digest(body.stream)){
   const {lat,lon,accuracy,time,approximate}=body;
   if(![lat,lon,accuracy].every(Number.isFinite)||Math.abs(lat)>90||Math.abs(lon)>180||accuracy<=0||accuracy>100000||typeof approximate!=="boolean"||
     !Number.isSafeInteger(time)||time<now-45000||time>now+5000||time<=(d.fix?.time||0))return fail("Invalid or outdated reading.");
   d.fix={lat,lon,accuracy,time,approximate};
  }else if(body.action==="battery"&&!d.paused&&Number.isInteger(body.level)&&body.level>=0&&body.level<=100){
   d.level=body.level;d.sent=now;
  }else return fail("No update accepted. Refresh the device status.",403);
 }else return fail("This action is unavailable for your account.",403);
 await save();
 return reply(view(state,role));
}
async function route(req:NextRequest){
 const body=req.method==="POST"?await req.json().catch(()=>null):{};
 if(!body||typeof body!=="object")return fail("Invalid request");
 // Re-read both authorization and device state on each write conflict.
 for(let attempt=0;attempt<3;attempt++){
  try{return await handle(req,body,attempt>0)}
  catch(e){
   if(e instanceof BlobPreconditionFailedError){
    if(attempt===2)break;
    await new Promise(resolve=>setTimeout(resolve,50*(attempt+1)));
    continue;
   }
   const kind=e instanceof BlobServiceRateLimited?"rate limited":e instanceof BlobServiceNotAvailable?"storage down":
    e instanceof Error&&e.message==="Missing strong storage version"?"no strong version":"other";
   const op=["location","battery","startLocation","stopLocation","pause"].includes(body.action)?body.action:"account";
   console.error("Account service",op,kind,e instanceof Error?e.constructor.name:"unknown");
   return fail("Could not complete the request. Refresh and retry.",503);
  }
 }
 return fail("Another update is being saved. Please retry.",409);
}
export {route as GET,route as POST};