import {NextRequest} from "next/server";
import {GET as session} from "../account/route";
import {readFile} from "node:fs/promises";
import {join} from "node:path";
import {createHash} from "node:crypto";

export const dynamic="force-dynamic";
export async function GET(req:NextRequest){
 const account=await (await session(req)).json();
 if(account.role!=="parent"&&account.role!=="admin")return new Response("Sign in as a parent to download TrackSphere.",{status:401});
 try{
  const bytes=await readFile(join(process.cwd(),"private","companion.apk"));
  if(createHash("sha256").update(bytes).digest("hex")!=="2c567d1dcd9b930bab62891a9d851a47f480769ca1ff43c3b1cd6cdbb5f46095")throw new Error("Incorrect package");
  return new Response(new Uint8Array(bytes),{headers:{
   "Content-Type":"application/vnd.android.package-archive",
   "Content-Disposition":'attachment; filename="TrackSphere-0.3.1-beta.apk"',
   "Cache-Control":"private, no-store",
   "X-Content-Type-Options":"nosniff"
  }});
 }catch{return new Response("The Android package is unavailable.",{status:503})}
}