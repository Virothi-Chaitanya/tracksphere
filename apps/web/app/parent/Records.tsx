"use client";
import {useMemo,useState} from "react";

const download=(data:string)=>"data:text/plain;charset=utf-8,"+encodeURIComponent(data);
const digits=(s:string)=>s.replace(/\D/g,"");
function host(s:string){
 try{return new URL(s.includes("://")?s:"https://"+s).hostname.toLowerCase().replace(/\.$/,"")}catch{return ""}
}
export function Rules({web=false,entries,set}:{web?:boolean,entries:string[],set:(values:string[])=>void}){
 const [value,change]=useState("");
 const normalized=web?host(value):digits(value);
 const valid=web?normalized.includes("."):/^\+?[\d ()-]+$/.test(value)&&normalized.length>=3;
 return <div className="filters"><p>Hide {web?"domains and their subdomains in History":"exact phone numbers in Call data"} for this dashboard session. Use device settings to block {web?"websites":"incoming calls"} on the phone.</p>
 <form onSubmit={e=>{e.preventDefault();if(valid&&!entries.includes(normalized)){set([...entries,normalized]);change("")}}}>
 <input aria-label={web?"Domain":"Phone number"} placeholder={web?"example.com":"+1 555 0100"} value={value} maxLength={200} onChange={e=>change(e.target.value)}/>
 <button disabled={!valid||entries.includes(normalized)}>Add filter</button></form>
 {entries.map(n=><p key={n}>{n} <button onClick={()=>set(entries.filter(x=>x!==n))}>Remove</button></p>)}
 {!!entries.length&&<a className="dashBtn" download={web?"domains.txt":"numbers.txt"} href={download(entries.join("\n"))}>Download list</a>}</div>
}
export function Compose(){
 const [message,set]=useState("Please check in through TrackSphere when you can.");
 return <div className="filters"><p>Prepare a request. Choose the recipient and send it yourself in your messaging app. The phone user decides whether to share.</p>
 {["check in","share your battery level","start a location share"].map(x=><button key={x} onClick={()=>set("Please "+x+" through TrackSphere when you can.")}>{x}</button>)}
 <textarea aria-label="SMS draft" rows={3} value={message} maxLength={320} onChange={e=>set(e.target.value)}/>
 {message.trim()&&<a href={"sms:?body="+encodeURIComponent(message)} className="dashBtn">Open SMS draft</a>}</div>
}
export function Schedule(){
 const week=["SU","MO","TU","WE","TH","FR","SA"];
 const [days,set]=useState(week.slice(1,6)),[time,change]=useState("21:00"),[minutes,duration]=useState(30);
 const date=new Date();
 date.setHours(+time.slice(0,2),+time.slice(3,5),0,0);
 if(days.length)while(date.getTime()<Date.now()||!days.includes(week[date.getDay()]))date.setDate(date.getDate()+1);
 const stamp=(d:Date)=>d.toISOString().replace(/[-:]/g,"").split(".")[0]+"Z";
 const local=stamp(new Date(date.getTime()-date.getTimezoneOffset()*60000)).slice(0,-1);
 const link=download(["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//TrackSphere//Schedule//EN","BEGIN:VEVENT","UID:break-"+local+"@tracksphere","DTSTAMP:"+stamp(new Date()),"DTSTART:"+local,"DURATION:PT"+minutes+"M","RRULE:FREQ=WEEKLY;BYDAY="+days.join(","),"SUMMARY:Screen break","BEGIN:VALARM","TRIGGER:PT0S","ACTION:DISPLAY","DESCRIPTION:Screen break","END:VALARM","END:VEVENT","END:VCALENDAR",""].join("\r\n")).replace("text/plain","text/calendar");
 return <div className="filters"><p>Add screen breaks to your calendar. These reminders cannot lock apps.</p>
 <label>Start <input type="time" value={time} onChange={e=>change(e.target.value)}/></label>
 <label>Duration <select value={minutes} onChange={e=>duration(+e.target.value)}>{[15,30,45,60,90,120].map(m=><option key={m} value={m}>{m} minutes</option>)}</select></label>
 <p>{week.map(day=><button key={day} aria-pressed={days.includes(day)} onClick={()=>set(days.includes(day)?days.filter(d=>d!==day):[...days,day])}>{day}</button>)}</p>
 {!!days.length&&time&&<><p>Next break · {date.toLocaleString()}</p><a className="dashBtn" href={link} download="screen-break.ics">Download calendar reminder</a></>}</div>
}

function csv(text:string,delimiter:string){
 const rows:string[][]=[];
 let row:string[]=[],value="",quoted=false;
 for(let i=0;i<=text.length;i++){
  const c=text[i];
  if(c==='"'&&quoted&&text[i+1]==='"'){value+='"';i++}
  else if(c==='"')quoted=!quoted;
  else if(i===text.length||(!quoted&&(c===delimiter||c==="\n"))){
   if(row.length<30)row.push(value.trim());
   value="";
   if(c!==delimiter){if(row.some(Boolean))rows.push(row);row=[]}
   if(rows.length>10000)break;
  }else value+=c;
 }
 return rows;
}
function parse(text:string,name:string):string[][]{
 const ext=name.split(".").pop()?.toLowerCase();
 try{
  if(ext==="csv"||ext==="tsv")return csv(text,ext==="csv"?",":"\t");
  let objects:Record<string,unknown>[]=[];
  if(ext==="json"){
   const json=JSON.parse(text);
   const list=Array.isArray(json)?json:Object.values(json).find(Array.isArray);
   if(Array.isArray(list))objects=list.slice(0,10001).filter(v=>v&&typeof v==="object"&&!Array.isArray(v));
  }
  if(ext==="xml"&&!/<!DOCTYPE|<!ENTITY/i.test(text)){
   const doc=new DOMParser().parseFromString(text,"application/xml");
   objects=Array.from(doc.querySelectorAll("sms,call,mms")).slice(0,10001).map(n=>Object.fromEntries(Array.from(n.attributes,a=>[a.name,a.value])));
  }
  if(ext==="vcf"||ext==="ics"){
   let item:Record<string,string>|undefined;
   for(const line of text.replace(/\r?\n[ \t]/g,"").split(/\r?\n/)){
    if(/^BEGIN:(VEVENT|VCARD)$/i.test(line))item=Object.create(null);
    else if(item&&/^END:(VEVENT|VCARD)$/i.test(line)){objects.push(item);item=undefined;if(objects.length>10000)break}
    else if(item&&line.includes(":")){
     const i=line.indexOf(":"),field=line.slice(0,i).split(";")[0].toUpperCase();
     if(!["PHOTO","ATTACH","LOGO"].includes(field))item[field]=[item[field],line.slice(i+1)].filter(Boolean).join(", ");
    }
   }
  }
  const keys=Array.from(new Set(objects.slice(0,100).flatMap(Object.keys))).slice(0,30);
  if(keys.length)return [keys,...objects.map(o=>keys.map(k=>Object.hasOwn(o,k)?String(typeof o[k]==="object"?JSON.stringify(o[k]):o[k]):""))];
 }catch{}
 return [];
}
export function Records({text,name,q,rules,page}:{text:string,name:string,q:string,rules:string[],page:string}){
 const [order,sort]=useState(0),[index,jump]=useState(0);
 const [keys,...rows]=useMemo(()=>parse(text,name),[text,name]);
 const match=(s:string)=>s.toLowerCase().includes(q.toLowerCase());
 const excluded=new Set(rules);
 function hidden(value:string){
  if(!rules.length)return false;
  if(page==="Call data")return excluded.has(digits(value));
  const domain=host(value);
  return domain.split(".").some((_,i,parts)=>excluded.has(parts.slice(i).join(".")));
 }
 if(!keys||!rows.length){
  const lines=text.split(/\r?\n/).filter(line=>line&&match(line)&&!hidden(line));
  return <><small>{lines.length} matching lines · Showing up to 200</small><pre>{lines.slice(0,200).join("\n").slice(0,50000)}</pre></>;
 }
 const field=keys.findIndex(k=>(page==="History"?/^(url|host|domain|website|address|uri)$/i:/^(phone|number|address|phone[_ ]?number|tel)$/i).test(k));
 const filtered=rows.filter(row=>row.some(match)&&!hidden(field<0?row[0]||"":row[field]||""));
 const column=Math.abs(order)-1;
 if(order)filtered.sort((a,b)=>Math.sign(order)*(a[column]||"").localeCompare(b[column]||"",undefined,{numeric:true}));
 const start=Math.min(index,Math.max(0,Math.floor((filtered.length-1)/25)*25));
 function save(){
  const file=new Blob([[keys,...filtered].map(row=>row.map(v=>'"'+(/^\s*[=+@-]/.test(v)?"'":"")+v.replace(/"/g,'""')+'"').join(",")).join("\r\n")],{type:"text/csv"});
  const a=document.createElement("a");a.href=URL.createObjectURL(file);a.download="tracksphere-results.csv";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
 }
 return <div className="dataView"><b>{filtered.length} of {rows.length} records</b> · Up to 10,000 rows and 30 columns
 {rules.length>0&&<p>Filtering by {keys[Math.max(0,field)]}. The original file is unchanged.</p>}
 <div className="filters"><button disabled={!start} onClick={()=>jump(start-25)}>Previous</button>{filtered.length?start+1:0}–{Math.min(filtered.length,start+25)}<button disabled={start+25>=filtered.length} onClick={()=>jump(start+25)}>Next</button><button onClick={save}>Export results</button></div>
 <div style={{overflow:"auto",maxHeight:520}}><table><thead><tr>{keys.map((key,i)=><th key={i}><button onClick={()=>{sort(order===i+1?-order:i+1);jump(0)}}>{key} {column===i?(order>0?"↑":"↓"):"↕"}</button></th>)}</tr></thead>
 <tbody>{filtered.slice(start,start+25).map((row,i)=><tr key={i}>{keys.map((_,j)=><td key={j}>{row[j]}</td>)}</tr>)}</tbody></table></div></div>
}