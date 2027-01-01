"use client";
import {useState,useEffect,type ReactNode,type ReactElement} from "react";
import {LayoutDashboard,Mail,MessagesSquare,Phone,MapPin,Images,Grid2X2,CalendarDays,Contact,Globe,Clipboard,Camera,MessageCircle,Cloud,Video,Folder,LockKeyhole,Send,ChartColumn,UserRound,ChevronDown,ChevronRight,Menu,LogOut,ShoppingBasket,Smartphone,Download,CircleHelp,ShieldCheck,Search,File,ArrowLeft,CheckCircle, type LucideIcon} from "lucide-react";
import type {AccountData} from "./Account";
import Support from "./Support";
import {Rules,Records,Schedule,Compose} from "./Records";
import "./dashboard.css";

const apps=["Facebook","WhatsApp","Hangouts","Skype","LINE","Kik","Viber","Tinder","Snapchat","Telegram","Hike","Gmail","Twitter","Instagram","imo","WeChat","Tango","YouTube","Signal"];
const items:[string,LucideIcon,string[]?][]=[
 ["Dashboard",LayoutDashboard],["SMS",Mail,["SMS data","SMS alerts"]],["MMS",MessagesSquare],["Calls",Phone,["Call data","Block a number"]],
 ["Locations",MapPin,["Last location","Live location"]],["Pictures",Images],["Apps",Grid2X2],["Calendar",CalendarDays],["Contacts",Contact],
 ["Site Web",Globe,["History","Website blocking"]],["Clipboard",Clipboard],["Screenshot",Camera],["Instant messaging",MessageCircle,apps],
 ["Remote control",Cloud],["Live viewing",Video],["File Explorer",Folder],["Schedule restriction",LockKeyhole],["SMS Commands",Send],
 ["Statistics",ChartColumn],["My account",UserRound,["Account configuration","Feature selection","My offer"]]
];

export default function Dashboard({data,children,signOut,brand,notice,recovery}:{data:AccountData,children:ReactNode,signOut:()=>void,brand:ReactNode,notice:string,recovery:ReactNode}){
 const [page,go]=useState("Dashboard"),[expanded,expand]=useState(""),[collapsed,collapse]=useState(false),[mobile,open]=useState(false);
 const [hidden,hide]=useState<string[]>([]);
 const [numbers,setNumbers]=useState<string[]>([]),[domains,setDomains]=useState<string[]>([]);
 const device=data.device;
 const connected=device?.paired||device?.linkedUntil;
 function visit(label:string){go(label);open(false);window.scrollTo(0,0)}
 function toggle(){if(window.innerWidth<=800)open(!mobile);else collapse(!collapsed)}
 return <div className={"console "+(collapsed?"compact ":"")+(mobile?"drawer":"")}>
 <div className="consoleTop">{brand}<button onClick={toggle} aria-label="Toggle sidebar"><Menu size={22}/></button><span className="grow"/>
 <button aria-label="My account" onClick={()=>visit("Account configuration")}><UserRound/></button><a aria-label="Pricing" href="/pricing"><ShoppingBasket/></a><button aria-label="Log out" onClick={signOut}><LogOut/></button></div>
 {mobile&&<button className="shade" aria-label="Close menu" onClick={()=>open(false)}/>}
 <aside aria-label="Parent tools">{items.filter(([label])=>!hidden.includes(label)).map(([name,Icon,links])=><div key={name}>
 <button aria-label={name} aria-expanded={links?expanded===name:undefined} className={name===page||links?.includes(page)?"current":""} onClick={()=>{if(links){collapse(false);expand(expanded===name?"":name)}else visit(name)}}>
 <Icon size={17}/><span>{name}</span>{links&&(expanded===name?<ChevronDown size={15}/>:<ChevronRight size={15}/>)}</button>
 {links&&expanded===name&&<div className="nested">{links.map(label=><button key={label} className={page===label?"current":""} onClick={()=>visit(label)}><ChevronRight size={14}/>{label}</button>)}</div>}</div>)}</aside>
 <main><div className="trail"><button onClick={()=>visit("Dashboard")}>Dashboard</button><ChevronRight size={14}/>{page==="Dashboard"?(connected?"My phone":"Add phone"):page}</div>
 <div className="desk">{recovery}
 {page==="Dashboard"&&!connected&&<section className="module addPhone"><h2><Smartphone/>Add a phone to your account</h2>
 <div>Install TrackSphere on the Android phone you want to pair.</div>
 <p>{data.email?"Choose Parent setup and sign in with your Gmail address and TrackSphere password.":"Choose Use original child login and sign in with the child password."}<br/>Create a code below and approve it on the phone. Location sharing is optional.</p>
 <a className="dashBtn" href="/download" target="_blank" rel="noreferrer"><CircleHelp/>Help for installation</a>
 <a className="dashBtn green" href="/api/companion"> <Download/>Download application</a>
 <small>Android 8+ · Private test build 0.3.1 · Installs separately from 0.2 · Install only on a phone you’re authorized to pair.</small></section>}
 {["Dashboard","Live location","Last location"].includes(page)?<div className="account">{children}</div>:
 <section className="module" key={page}><h2><ShieldCheck/>{page}</h2>
 {page==="Feature selection"?<><p>Choose the tools shown in this sidebar for this session.</p><div className="featureList">{items.slice(1,-1).map(([name])=><label key={name}><input type="checkbox" checked={!hidden.includes(name)} onChange={()=>hide(hidden.includes(name)?hidden.filter(h=>h!==name):[...hidden,name])}/> {name}</label>)}</div></>:
 page==="Account configuration"?<><h3>{data.email||"Original parent account"}</h3><a className="dashBtn green" href="/api/companion"><Download/>Download application 0.3.1</a><p>{data.email?"Gmail is your login identifier. Inbox ownership has not been verified.":"This family uses its original credentials."}</p>{data.email&&<p>To change your password, log out and select Forgot your password. Have your recovery code ready.</p>} <button className="dashBtn" onClick={signOut}>Log out</button></>:
 page==="My offer"?<><h3>Free family preview</h3><p>One phone per family. Paid subscriptions are unavailable.</p><a className="dashBtn" href="/pricing">Plan details</a></>:
 page==="Statistics"?<div className="summary">{[["Paired phones",connected?"1":"0"],["Last battery report",device?.sent?device.level+"%":"Unavailable"],["Last check-in",data.checkin?new Date(data.checkin).toLocaleString():"None"],["Location",device?.until&&device.until>Date.now()?"Sharing":"Off"]].map(([k,v])=><article key={k}><small>{k}</small><b>{v}</b></article>)}</div>:
 ["Remote control","Live viewing"].includes(page)?<Support enabled={!!device?.paired&&!device.paused}/>:
 page==="Block a number"?<Rules entries={numbers} set={setNumbers}/>:
 page==="Website blocking"?<Rules web entries={domains} set={setDomains}/>:
 page==="Schedule restriction"?<Schedule/>:
 page==="SMS Commands"?<Compose/>:
 page==="Clipboard"?<ClipboardTool/>:
 <LocalFiles page={page} enabled={!!device?.paired&&!device.paused} rules={page==="History"?domains:page==="Call data"?numbers:[]}/>}
 </section>}
 <p role="status">{notice}</p></div>
 <div className="consoleBottom"><a href="/parent/preview">Demo devices</a><a href="/">Home</a><a href="/features">Features</a><a href="/download">Installation Guide</a><a href="/faq">FAQ / Help</a><a href="/privacy">Privacy</a></div>
 </main></div>
}

function ClipboardTool(){
 const [text,setText]=useState(""),[feedback,notify]=useState("");
 return <><p>Enter non-sensitive text to copy on this device. TrackSphere never reads the phone’s clipboard.</p><textarea rows={5} maxLength={2000} placeholder="Text to copy" value={text} onChange={e=>setText(e.target.value)}/><button className="dashBtn" disabled={!text} onClick={async()=>{try{await navigator.clipboard.writeText(text);notify("Copied on this device.")}catch{notify("Clipboard permission unavailable.")}}}>Copy text</button> <button onClick={()=>{setText("");notify("")}}>Clear</button><p>{feedback}</p></>;
}
function LocalFiles({page,rules,enabled}:{page:string,rules:string[],enabled:boolean}){
 const [files,set]=useState<File[]>([]),[selected,pick]=useState(0),[q,query]=useState(""),[content,read]=useState(""),[url,preview]=useState("");
 const f=files[selected],pictures=page==="Pictures"||page==="Screenshot";
 const media=f&&/^(image\/(png|jpeg|webp|gif)|video\/(webm|mp4)|audio\/(mpeg|ogg|wav))$/.test(f.type);
 useEffect(()=>{
  if(!f)return;
  let active=true;
  const src=URL.createObjectURL(f);
  preview(src);
  if(!media){
   if(f.size>2000000||!(/\.(txt|log|json|csv|vcf|ics|xml|md|tsv)$/i.test(f.name)))read("Preview unavailable. Choose a text export up to 2 MB.");
   else f.text().then(t=>{if(active)read(t)}).catch(()=>{if(active)read("Read failed.")});
  }
  return ()=>{active=false;URL.revokeObjectURL(src)};
 },[f,media]);

 return <><p>{pictures?"Open images shared with you.":page==="SMS alerts"?"Search a selected SMS export for matching lines. Results are local and do not monitor incoming messages.":"Open a file you own or have permission to view. For searchable tables, choose CSV, TSV, JSON records, SMS or call XML, vCard or iCalendar up to 2 MB."} Files stay in this browser tab and are cleared when you leave this section.</p>
 <label className="dashBtn"><Folder/>Choose files<input className="sr-only" type="file" multiple accept={pictures?"image/png,image/jpeg,image/webp":undefined} onChange={e=>{set(Array.from(e.target.files||[]));pick(0);read("");preview("");query("");e.target.value=""}}/></label>
 {files.length>0&&<button onClick={()=>{set([]);read("");preview("");query("")}}>Clear files</button>}
 {f&&<div className="explorer"><div>{files.map((file,i)=><button className={selected===i?"picked":""} key={i} onClick={()=>{if(i!==selected){preview("");read("");pick(i)}}}><File size={16}/>{file.name}</button>)}</div><div>
 <b>{f.name}</b> · {Math.ceil(f.size/1024)} KB
 {url&&<a download={f.name} href={url}> · Save a copy</a>}
 {media&&url?(f.type.startsWith("image")?<img src={url} alt={f.name}/>:f.type.startsWith("video")?<video controls src={url}/>:<audio controls src={url}/>):<><label className="searchBox"><Search size={16}/><input placeholder={page==="SMS alerts"?"Search keyword":"Search this file"} value={q} onChange={e=>query(e.target.value)}/></label><Records key={selected} text={content} name={f.name} q={q} rules={rules} page={page}/></>}
 </div></div>}
 <details className="mt-6 border-t pt-4"><summary className="cursor-pointer font-semibold">Receive a file from another device</summary>
 <p>Share the invitation privately. The sender can join with text only and choose a file. Open the received file here without saving it first.</p>
 <Support enabled={enabled} onOpen={file=>{
  set(old=>[file,...old]);pick(0);read("");preview("");query("");
  window.scrollTo(0,0);
 }}/></details></>
}