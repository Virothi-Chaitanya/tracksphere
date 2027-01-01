"use client";
import {useEffect,useRef,useState} from "react";

const allowed=(name:string)=>/^[a-z0-9 _().-]+\.(?:png|jpe?g|webp|txt|csv|json|tsv|ics|vcf|xml)$/i.test(name);
async function prepare(file:File){
 if(!file.size||!allowed(file.name)||file.name.length>255)throw Error("Choose a supported file with a simple filename.");
 if(file.size<=2000000)return file;
 if(file.size>25000000||!/[.](png|jpe?g|webp)$/i.test(file.name))throw Error("Choose a photo up to 25 MB or an export up to 2 MB.");
 const source=await createImageBitmap(file);
 try{
  const canvas=document.createElement("canvas");
  const ratio=Math.min(1,1920/Math.max(source.width,source.height));
  canvas.width=Math.max(1,Math.round(source.width*ratio));
  canvas.height=Math.max(1,Math.round(source.height*ratio));
  const ctx=canvas.getContext("2d")!;
  ctx.fillStyle="white";ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(source,0,0,canvas.width,canvas.height);
  for(const quality of [.86,.68,.48]){
   const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,"image/jpeg",quality));
   if(blob&&blob.size<=2000000)return new File([blob],file.name.split(".")[0].slice(0,200)+"-resized.jpg",{type:"image/jpeg"});
  }
  throw Error("Select a smaller image.");
 }finally{source.close()}
}
async function request(action:string,params:object,guest:boolean){
 const response=await fetch("/api/account",{method:"POST",credentials:guest?"omit":"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,...params}),signal:AbortSignal.timeout(12000),keepalive:["leave","supportStop"].includes(action)});
 const result=await response.json();
 if(!response.ok)throw Error(result.error||"Session ended.");
 return result;
}
async function gather(pc:RTCPeerConnection){
 await pc.setLocalDescription();
 for(let i=0;i<40&&pc.iceGatheringState!=="complete";i++)await new Promise(r=>setTimeout(r,100));
 return pc.localDescription!.sdp;
}
export default function Support({guest=false,enabled=true,onOpen}:{guest?:boolean,enabled?:boolean,onOpen?:(file:File)=>void}){
 const [status,report]=useState(""),[link,setLink]=useState(""),[active,setActive]=useState(false),[connected,connect]=useState(false);
 const [draft,write]=useState(""),[messages,setMessages]=useState<string[]>([]),[sharing,show]=useState(false),[until,expires]=useState(0);

 const [outgoing,select]=useState<File>(),[received,receive]=useState<{name:string,url:string,file:File}>(),[sending,busy]=useState(false);
 const objectUrl=useRef("");
 function discard(){if(objectUrl.current)URL.revokeObjectURL(objectUrl.current);objectUrl.current="";receive(undefined)}
 async function transfer(){
  const dc=channel.current;
  if(!outgoing||dc?.readyState!=="open"||sending)return;
  busy(true);
  try{
   const bytes=await outgoing.arrayBuffer();
   if(dc!==channel.current)return;
   dc.send(JSON.stringify({file:outgoing.name,size:bytes.byteLength}));
   for(let i=0;i<bytes.byteLength;i+=12288){
    while(dc.bufferedAmount>262144&&dc.readyState==="open")await new Promise(r=>setTimeout(r,40));
    if(dc!==channel.current||dc.readyState!=="open")return;
    dc.send(bytes.slice(i,i+12288));
   }
   log("Sent file · "+outgoing.name);select(undefined);
  }catch{if(dc===channel.current)report("File transfer failed.")}
  finally{busy(false)}
 }
 const video=useRef<HTMLVideoElement>(null),channel=useRef<RTCDataChannel|null>(null),cleanup=useRef<(()=>void)|null>(null);
 useEffect(()=>{
  const end=()=>cleanup.current?.();
  if(!enabled)end();
  window.addEventListener("pagehide",end);
  return ()=>{window.removeEventListener("pagehide",end);end()};
 },[enabled]);
 function log(line:string){setMessages(old=>[...old.slice(-39),line])}
 async function start(screen=false){
  if(cleanup.current||!enabled)return;
  let pc:RTCPeerConnection|undefined,stream:MediaStream|undefined,timer=0,deadline=0,key="",endTime=0,closed=false;
  function revoke(){
   if(endTime)void request(guest?"leave":"supportStop",guest?{ticket:key}:{until:endTime},guest).catch(()=>{});
  }
  function stop(reason="Session ended."){
   if(closed)return;
   closed=true;cleanup.current=null;
   window.clearTimeout(timer);window.clearTimeout(deadline);
   stream?.getTracks().forEach(t=>t.stop());pc?.close();channel.current=null;
   if(video.current)video.current.srcObject=null;
   discard();select(undefined);show(false);setLink("");setActive(false);connect(false);setMessages([]);write("");expires(0);report(reason);
   revoke();
  }
  cleanup.current=()=>stop();setActive(true);report("Preparing connection…");
  function attach(dc:RTCDataChannel){
   if(closed||channel.current){dc.close();return}
   channel.current=dc;
   dc.onopen=()=>{if(!closed){connect(true);report("Connected")}};
   dc.onclose=()=>stop();
   let incoming:{name:string,size:number,offset:number,bytes:Uint8Array<ArrayBuffer>}|undefined;
   dc.binaryType="arraybuffer";
   dc.onmessage=e=>{
    if(closed)return;
    if(typeof e.data==="string"){
     if(e.data.length>8000)return;
     try{
      const packet=JSON.parse(e.data);
      if(typeof packet.text==="string"&&packet.text.length<=1000)log("Peer · "+packet.text);
      else if(typeof packet.file==="string"&&packet.file.length<=255&&Number.isInteger(packet.size)&&packet.size>0&&packet.size<=2000000&&allowed(packet.file)){
       incoming={name:packet.file,size:packet.size,offset:0,bytes:new Uint8Array(packet.size)};
      }
     }catch{}
     return;
    }
    if(!incoming||!(e.data instanceof ArrayBuffer)||e.data.byteLength>12288||e.data.byteLength+incoming.offset>incoming.size)return;
    incoming.bytes.set(new Uint8Array(e.data),incoming.offset);incoming.offset+=e.data.byteLength;
    if(incoming.offset===incoming.size){
     discard();
     objectUrl.current=URL.createObjectURL(new Blob([incoming.bytes],{type:"application/octet-stream"}));
     const ext=incoming.name.split(".").pop()!.toLowerCase();
     const type=({jpg:"image/jpeg",jpeg:"image/jpeg",png:"image/png",webp:"image/webp"} as Record<string,string>)[ext]||"application/octet-stream";
     receive({name:incoming.name,url:objectUrl.current,file:new File([incoming.bytes],incoming.name,{type})});
     log("Received file · "+incoming.name);incoming=undefined;
    }
   };
  }
  try{
   const peer=pc=new RTCPeerConnection({iceServers:[]});
   peer.onconnectionstatechange=()=>{if(["failed","disconnected","closed"].includes(peer.connectionState))stop("Connection ended. Create a new invitation to reconnect.")};
   let result;
   if(guest){
    const ticket=location.hash.slice(1);
    if(!/^(family-[a-f0-9]{64}|original)\.[A-Za-z0-9_-]{43}$/.test(ticket))throw Error("Open the invitation link from your parent.");
    if(screen){
     if(!navigator.mediaDevices?.getDisplayMedia)throw Error("This browser cannot share a screen. Join with text instead.");
     stream=await navigator.mediaDevices.getDisplayMedia({video:true,audio:false});
     if(closed){stream.getTracks().forEach(t=>t.stop());return}
     stream.getVideoTracks()[0].onended=()=>stop();
    }
    const room=await request("visit",{ticket},true);
    if(closed)return;
    peer.ondatachannel=e=>attach(e.channel);
    await peer.setRemoteDescription({type:"offer",sdp:room.offer});
    if(stream)peer.addTrack(stream.getVideoTracks()[0],stream);
    const answer=await gather(peer);
    if(closed)return;
    result=await request("accept",{ticket,answer,approve:true},true);
    key=result.ticket;
   }else{
    attach(peer.createDataChannel("help"));
    peer.addTransceiver("video",{direction:"recvonly"});
    peer.ontrack=e=>{if(video.current&&!closed){video.current.srcObject=new MediaStream([e.track]);show(true)}};
    const offer=await gather(peer);
    if(closed)return;
    result=await request("supportOpen",{offer},false);
   }
   endTime=result.until;
   if(closed){revoke();return}
   expires(endTime);
   deadline=window.setTimeout(()=>stop("Session expired."),Math.max(0,endTime-Date.now()));
   if(!guest)setLink(location.origin+"/assist#"+result.ticket);
   report(guest?"Connecting…":"Waiting for approval…");
   async function poll(){
    try{
     const update=await request(guest?"heartbeat":"supportPoll",guest?{ticket:key}:{until:endTime},guest);
     if(closed)return;
     if(!guest&&update.answer&&!peer.remoteDescription){
      setLink("");report("Connecting…");
      await peer.setRemoteDescription({type:"answer",sdp:update.answer});
     }
     if(!closed)timer=window.setTimeout(poll,peer.remoteDescription?6000:2500);
    }catch{stop("Session ended or server unreachable.")}
   }
   timer=window.setTimeout(poll,2000);
  }catch(e){stop(e instanceof Error?e.message:"Unable to connect.")}
 }
 return <div className="helpSession">
 <h3>Guided support</h3>
 <p>Use the same Wi-Fi network. Only join someone you trust. A direct connection can reveal your network address to the other person. Either person can stop. Leaving this page ends the session. Sessions last up to 10 minutes.</p>
 <p>{guest?"Joining shares text you send. Screen sharing also shows everything in the surface you choose. Close sensitive windows first. Mobile browsers may only support text.":"Share the private link only with your intended guest. Anyone with the link can join first. The guest chooses whether to share a screen. You can give instructions by chat. Remote input is unavailable."}</p>
 {!enabled?<p>Pair a phone and resume sharing before starting support.</p>:active?<button className="end" onClick={()=>cleanup.current?.()}>Stop session</button>:guest?<><button onClick={()=>start()}>Join with text only</button><button onClick={()=>start(true)}>Choose screen and join</button></>:<button onClick={()=>start()}>Create support invitation</button>}
 <p role="status">{status} {until>0&&" · Ends by "+new Date(until).toLocaleTimeString()}</p>
 {link&&<><input aria-label="Private invitation" readOnly value={link} onFocus={e=>e.target.select()}/><button onClick={()=>Promise.resolve().then(()=>navigator.clipboard.writeText(link)).then(()=>report("Invitation copied")).catch(()=>report("Select and copy the invitation above."))}>Copy invitation</button></>}
 <video hidden={!sharing} ref={video} autoPlay muted playsInline controls disablePictureInPicture/>
 {connected&&<><div role="log">{messages.map((m,i)=><p key={i}>{m}</p>)}</div>
 <form onSubmit={e=>{e.preventDefault();if(draft.trim()&&channel.current?.readyState==="open"){channel.current.send(JSON.stringify({text:draft}));log("You · "+draft);write("")}}}><input aria-label="Message" placeholder="Type a message" maxLength={1000} value={draft} onChange={e=>write(e.target.value)}/><button disabled={!draft.trim()}>Send</button></form>

 <details><summary>Share a picture or export</summary>
 <p>Choose an export up to 2 MB or a PNG, JPEG or WebP photo up to 25 MB. Larger photos are resized locally to JPEG before you send them. Use a simple filename. Share only material you have permission to send.</p>
 <input type="file" aria-label="File to share" disabled={sending} onChange={async e=>{
  const f=e.target.files?.[0];e.target.value="";
  select(undefined);
  if(!f)return;
  const peer=channel.current;
  busy(true);
  try{
   const ready=await prepare(f);
   if(peer===channel.current){select(ready);report("Ready to send · "+Math.ceil(ready.size/1000)+" KB")}
  }catch(err){if(peer===channel.current)report(err instanceof Error?err.message:"Could not read this file.")}
  finally{busy(false)}
 }}/>
 {outgoing&&<button disabled={sending} onClick={transfer}>{sending?"Sending…":"Send file · "+outgoing.name}</button>}
 </details>
 {received&&<p>Only open files you expect. {onOpen&&<button onClick={()=>{onOpen(received.file);discard()}}>Open in dashboard</button>} <a className="underline" href={received.url} download={received.name}>Save {received.name}</a> <button onClick={discard}>Discard</button></p>}
 </>}
 </div>
}