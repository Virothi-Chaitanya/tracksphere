"use client";
import {useState,useEffect,type ReactNode} from "react";
import {UserPlus,LogIn,House,ChevronRight,ShieldCheck,CircleHelp,UserRound,LockKeyhole,KeyRound,Menu,Eye,EyeOff,Smartphone} from "lucide-react";

type Props={route:string,brand:ReactNode,children:ReactNode,signed:boolean};
export function Portal({route,brand,children,signed}:Props){
 const [menu,toggle]=useState(false),[cookies,notice]=useState(false);
 useEffect(()=>{notice(!localStorage.getItem("ts-cookie-notice"))},[]);
 const label=signed?"Dashboard":route==="register"||route==="start"?"Register":route==="recover"?"Reset password":route==="admin"?"Admin login":route==="family"?"Original family login":"Login";
 return <div className="portal">
 <div className="utility"><div className="bound"><span><ShieldCheck size={17}/>Parent portal</span>
 <a href="/register"><UserPlus size={16}/>Register</a><a href="/login"><LogIn size={16}/>Login</a></div></div>
 <div className="portalHeader"><div className="bound">{brand}<button aria-expanded={menu} aria-label="Navigation" onClick={()=>toggle(!menu)}><Menu/></button>
 <div className={menu?"portalLinks expanded":"portalLinks"}><a href="/">Home</a><a href="/features">Features</a><a href="/download">Installation Guide</a><a href="/faq">FAQ / Help</a><a href="/pricing">Pricing</a><a href="/dashboard">Dashboard demo</a></div></div></div>
 <div className="crumb"><div className="bound"><House size={14}/><a href="/">Home</a><ChevronRight size={14}/>{label}</div></div>
 <main className="bound">{!signed&&<h1>{label}</h1>}{children}</main>
 <div className="portalFoot"><div className="bound"><a href="/download"><CircleHelp size={17}/> Help</a><a href="/family">Original family login</a><a href="/manage">Admin login</a></div></div>
 {cookies&&<div className="cookieNote"><div className="bound"><div>TrackSphere uses a session cookie to keep you signed in and saves your display preferences on this device. <a href="/privacy">Privacy details</a></div><button onClick={()=>{localStorage.setItem("ts-cookie-notice","1");notice(false)}}>OK</button></div></div>}
 </div>
}
export function PortalForm({route,busy,send,message}:{route:string,busy:boolean,send:(action:string,fields:object)=>void,message:string}){
 const register=route==="register"||route==="start",reset=route==="recover",admin=route==="admin",legacy=route==="family",create=register||reset;
 const [errors,set]=useState<Record<string,string>>({}),[visible,show]=useState(false);
 function input(name:string,label:string,kind:string,auto:string){
  const Icon=kind==="password"?LockKeyhole:name==="code"||name==="recovery"?KeyRound:UserRound;
  return <div className="entry"><div className="inputLine"><span><Icon size={18}/></span><input aria-label={label} aria-invalid={!!errors[name]} aria-describedby={errors[name]?name+"Error":undefined} placeholder={label} name={name} type={kind==="password"&&visible?"text":kind} autoComplete={auto} required maxLength={name==="code"?6:128} onChange={()=>set({...errors,[name]:""})}/>
  {kind==="password"&&<button type="button" aria-label={visible?"Hide password":"Show password"} onClick={()=>show(!visible)}>{visible?<EyeOff size={19}/>:<Eye size={19}/>}</button>}</div>
  {errors[name]&&<small id={name+"Error"}>{errors[name]}</small>}</div>
 }
 return <form className="portalForm" noValidate onSubmit={event=>{
  event.preventDefault();
  const fields=Object.fromEntries(new FormData(event.currentTarget)) as Record<string,string>;
  const invalid:Record<string,string>={};
  if(!legacy&&!admin&&!/^[a-z0-9]+(?:\.[a-z0-9]+)*@gmail\.com$/i.test(fields.email.trim()))invalid.email="Enter a valid Gmail address.";
  if(!fields.password)invalid.password="Enter your password.";
  else if(create&&fields.password.length<12)invalid.password="Choose at least 12 characters.";
  if(register&&!fields.agree)invalid.agree="Please accept the terms and privacy policy.";
  if(reset&&!fields.recovery.trim())invalid.recovery="Enter the recovery code saved at registration.";
  if(admin&&!fields.username)invalid.username="Enter your admin username.";
  if(admin&&!/^\d{6}$/.test(fields.code))invalid.code="Enter the six-digit authenticator code.";
  set(invalid);
  if(!Object.keys(invalid).length)send(register?"register":reset?"reset":"login",{...fields,agree:!!fields.agree,role:admin?"admin":legacy?fields.role:"parent"});
 }}>
 {legacy?<div className="entry"><div className="inputLine"><span><Smartphone size={18}/></span><select name="role" aria-label="Original account"><option value="parent">Parent</option><option value="child">Child</option></select></div></div>:admin?input("username","Admin username","text","username"):input("email","Gmail address","email","username")}
 {reset&&input("recovery","Recovery code","text","off")}
 {input("password",create?"New TrackSphere password":"TrackSphere password","password",create?"new-password":"current-password")}
 {admin&&input("code","Authenticator code","text","one-time-code")}
 {create&&<p>Use at least 12 characters. Keep your Google password separate.</p>}
 {reset&&<p>Resetting signs out both devices and clears pairing and shared readings.</p>}
 {register&&<><label className="agreement"><input type="checkbox" name="agree" onChange={()=>set({...errors,agree:""})}/><span>I agree to the <a href="/terms" target="_blank" rel="noreferrer">Terms of Use</a> and <a href="/privacy" target="_blank" rel="noreferrer">Privacy Policy</a>.</span></label>{errors.agree&&<small>{errors.agree}</small>}</>}
 <div role="alert">{message}</div>
 <button className="submit" disabled={busy}>{register?"Create my account":reset?"Reset password":"Sign in"}{register?<UserPlus size={18}/>:<LogIn size={18}/>}</button>
 <div className="switch"><a href="/parent/preview">Explore demo devices</a><br/>{create||admin||legacy?<>Parent account? <a href="/login">Login here</a></>:<>Not a member yet? <a href="/register">Sign up now!</a><br/><a href="/recover">Forgot your password?</a></>}</div>
 </form>
}