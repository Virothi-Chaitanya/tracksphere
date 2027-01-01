"use client";
import {useState,useEffect} from "react";
import {ShieldCheck, LogOut, Users, CheckCircle, LockKeyhole} from "lucide-react";
import {Portal,PortalForm} from "./Portal";
import {plans} from "@/lib/family-plans";

import "./portal.css";
import Dashboard from "./Dashboard";
export type AccountData={username?:string,email?:string,recovery?:string,code?:string,device?:{until?:number,linkedUntil?:number,fix?:{lat:number,lon:number,accuracy:number,time:number,approximate:boolean},paired:boolean,deadline?:number,expires?:number,paused?:boolean,sent?:number,level?:number},role?:"admin"|"parent"|"child",child?:boolean,parent?:boolean,prices:number[],checkin?:number,unavailable?:boolean,updated?:number};
export default function Account({route,brand}:{route:string,brand:React.ReactNode}){
 const [data,set]=useState<AccountData>(),[recovery,remember]=useState(""),[message,notice]=useState(""),[busy,wait]=useState(true);
 async function send(action?:string,fields:object={}){
  wait(true);notice("");
  try{
   const res=await fetch("/api/account?session",{cache:"no-store",...(action?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,...fields})}:{})});
   const json=await res.json();
   if(!res.ok){if(!action||res.status===401)set(undefined);notice(json.error);return}
   if(json.recovery||action==="logout"||!json.role)remember(json.recovery||"");
   set(old=>!action&&old?.code&&old.device?.deadline===json.device?.deadline&&json.device?.deadline?{...json,code:old.code}:json);if(action&&!["register","reset","login","logout"].includes(action))notice("Changes saved.");
  }catch{if(!action)set(undefined);notice("Connection unavailable. Refresh to check your changes.")}
  finally{wait(false)}
 }
 useEffect(()=>{void send()},[]);
 const role=data?.role;
 const device=data?.device;
 useEffect(()=>{
  if(!role||role==="admin")return;
  const refresh=()=>{if(!document.hidden&&!busy)void send()};
  document.addEventListener("visibilitychange",refresh);
  const timer=setInterval(()=>{if(!document.hidden&&!busy&&(device?.paired||device?.linkedUntil||device?.deadline))void send()},device?.until?10000:30000);
  return ()=>{clearInterval(timer);document.removeEventListener("visibilitychange",refresh)};
 },[data,busy]);
 if(!role||!data)return <Portal route={route} signed={false} brand={brand}><PortalForm route={route} busy={busy} send={send} message={message}/></Portal>;
 const panels=( <div className="grid md:grid-cols-2 gap-6">
 {role==="admin"?<>
 <section className="panel"><h2>Original family accounts</h2><p>Suspending an account ends its session and clears the shared check-in. Restoring access requires a fresh login.</p>
 {(["parent","child"] as const).map(target=><div key={target} className="row"><Users size={21}/><div className="grow capitalize">{target}<small>{data[target]?"Suspended":"Active"}</small></div><button disabled={busy} className="btn secondary" onClick={()=>{if(data[target]||confirm("Suspend "+target+" and clear the check-in?"))send("account",{target,disabled:!data[target]})}}>{data[target]?"Restore":"Suspend"}</button></div>)}
 <p>Account management does not reveal private family activity.</p></section>
 <form className="panel" key={data.updated} onSubmit={e=>{e.preventDefault();const values=new FormData(e.currentTarget);void send("prices",{prices:plans.map(p=>Number(values.get(p.name)))})}}>
 <h2>Legacy price settings</h2><p>These values apply only to the original account service. The public preview remains free.</p>
 {plans.map((p,i)=><label className="row" key={p.name}>{p.name}<input required name={p.name} type="number" min="0" max="999999" defaultValue={data.prices[i]} readOnly={!i}/></label>)}
 <button disabled={busy} className="btn">Publish prices</button></form></>:<>
 <section className="panel"><CheckCircle color="#059669"/><h2>{role==="child"?"Tell your parent you’re OK":"Child check-in"}</h2>
 <p>{data.unavailable?"The other account is unavailable.":data.checkin?"Last check-in · "+new Date(data.checkin).toLocaleString():"No check-in shared."}</p>
 {role==="child"&&!data.unavailable&&<><p>Only your parent can see the time of your latest check-in. No location is sent. Remove it whenever you like.</p><button className="btn" disabled={busy} onClick={()=>send("checkin",{share:!data.checkin})}>{data.checkin?"Remove check-in":"I’m OK · Share time"}</button></>}
 <button className="mt-4" disabled={busy} onClick={()=>send()}>Refresh status</button></section>
 <section className="panel"><ShieldCheck color="#2563eb"/><h2>Android pairing</h2>
 {device?.paired?<><b>{device.paused?"Sharing paused":"Paired until "+new Date(device.expires!).toLocaleTimeString()}</b>
 <p>{device.sent?"Battery reported at "+new Date(device.sent).toLocaleString()+" · "+device.level+"%":"No battery reading shared."}</p>
 {!!device.until&&device.until>Date.now()?<div className="my-4 rounded-xl p-4 bg-[var(--pale)]" aria-live="polite">
 <b>Location sharing until {new Date(device.until).toLocaleTimeString()}</b>
 {device.fix&&device.fix.time>Date.now()-90000?<><p>{device.fix.approximate?"Approximate":"Reported"} position · ±{Math.ceil(device.fix.accuracy)} m<br/>{new Date(device.fix.time).toLocaleTimeString()}</p>
 <strong>{device.fix.lat.toFixed(5)}, {device.fix.lon.toFixed(5)}</strong>
 <a className="btn secondary mt-3" rel="noopener noreferrer" target="_blank" href={"https://www.openstreetmap.org/#map/"+(device.fix.approximate?12:16)+"/"+device.fix.lat+"/"+device.fix.lon}>View on OpenStreetMap ↗</a>
 <small>Opening the map loads external map tiles for this area.</small></>:<p>Waiting for a recent position.</p>}
 </div>:<p>Location sharing is off. Only the child can start a session.</p>}</>:
 <><p>{role==="parent"?"Give the child a one-time code to approve this session on their phone. The child may share a battery reading or start a visible location session for up to 15 minutes.":"Approve pairing in the Android companion. Location needs separate approval."}</p>
 {data.code&&<strong className="text-3xl tracking-widest">{data.code}</strong>}
 {!!device?.deadline&&<p>Code expires at {new Date(device.deadline).toLocaleTimeString()}</p>}
 {role==="parent"&&!device?.linkedUntil&&!data.unavailable&&<button className="btn" disabled={busy} onClick={()=>send("invite")}>{device?.deadline?"Replace code":"Create pairing code"}</button>}</>}
 {!!device?.linkedUntil&&<p>Phone remembered until {new Date(device.linkedUntil).toLocaleDateString()}. Disconnect to remove it.</p>}
 {(device?.paired||!!device?.deadline||!!device?.linkedUntil)&&<button className="btn secondary mt-4" disabled={busy} onClick={()=>send("unpair")}>{device.paired||device.linkedUntil?"Disconnect phone":"Cancel code"}</button>}
 </section></>}
 </div>);
 if(role==="parent")return <Dashboard brand={brand} data={data} signOut={()=>send("logout")} notice={message} recovery={<>{recovery&&<section className="backupCode"><strong>Save your recovery code now</strong><p>This code is shown once. Keep it private. Email recovery is unavailable.</p><code>{recovery}</code><button className="btn secondary" onClick={()=>remember("")}>I saved it</button></section>}
</>}>{panels}</Dashboard>;
 return <Portal route={route} signed brand={brand}><div className="inner account"><div className="flex items-center justify-between gap-3"><span className="eyebrow"><ShieldCheck size={17}/>{data.username||role}</span><button className="flex gap-2 items-center" disabled={busy} onClick={()=>send("logout")}><LogOut size={17}/>Log out</button></div>
 <h1>{role==="admin"?"Admin console":"My check-in"}</h1>
{panels}<p role="status">{message}</p></div></Portal>
}