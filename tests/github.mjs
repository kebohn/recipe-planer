import {DatabaseSync} from "node:sqlite"
import {readFileSync} from "node:fs"
import assert from "node:assert/strict"
import {sync} from "../backend/sync.ts"
const db=new DatabaseSync(":memory:")
for(const name of ["schema","pairing","github"])db.exec(readFileSync("backend/"+name+".sql","utf8"))
const d1={prepare(sql){return {bind(...args){const stmt=db.prepare(sql);return {first:()=>stmt.get(...args),run:()=>({meta:stmt.run(...args)})}}}}}
const key="a".repeat(64),verifier="b".repeat(64),code="samplecode"
async function call(payload){
const req=new Request("https://example.test/plan",{method:"POST",headers:{origin:"https://kebohn.github.io"},body:JSON.stringify({key,...payload})})
const r=await sync(req,d1,"c".repeat(64))
return [r.status,await r.json()]
}
let id=1
globalThis.fetch=async url=>Response.json(url.endsWith("conversions")?{owner:{id},client_id:"sample",client_secret:"private"}:url.endsWith("access_token")?{access_token:"test"}:{id})
const register={action:"github",step:"register",code}
assert.equal((await call(register))[0],403)
id=45978990
assert.equal((await call(register))[1].client,"sample")
const data={20000:{plan:[40,41,42,3,4,5,6],checks:{}}}
await call({version:0,data})
const login={action:"github",step:"login",code,verifier,bind:true}
id=999
assert.equal((await call(login))[0],403)
id=45978990
assert.ok((await call(login))[1].deviceKey)
const newDevice=(await call({...login,key:"d".repeat(64),bind:false}))[1].deviceKey
assert.deepEqual((await call({key:newDevice}))[1].data,data)
console.log("Account checks passed with simulated GitHub")
