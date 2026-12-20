import {useState} from 'react'
import {ShieldCheck,AlertTriangle,Copy,Clock} from 'lucide-react'
import {useApp,Complaint} from '../store'
import {Btn,Empty,Metric,Modal,Table} from './ui'
import {MapView,STATUS_COLOR} from './MapView'
import {km} from '../utils/geo'
const hh=(s:string,m:number)=>[...s].reduce((a,ch)=>(a*31+ch.charCodeAt(0))%1000003,7)%m
// Simulated checks: scores are derived from the complaint ID, duplicates use real coordinates.
export function trust(c:Complaint,all:Complaint[]){
 const sim=all.filter(o=>o.id!==c.id&&o.category===c.category&&km(c.lat,c.lng,o.lat,o.lng)<1)
 const img=c.photos?.length?60+hh(c.id+'i',40):null,desc=c.description.trim().length<25?55:70+hh(c.id+'d',30),loc=70+hh(c.id+'l',30)
 const flags=[...(sim.length?[`Possible duplicate of ${sim.map(s=>s.id).join(', ')}. Both reports are kept.`]:[]),...(img!==null&&img<70?['Photo may not match the selected category']:[]),...(desc<60?['Description is very short']:[]),...(loc<75?['Pin may be far from the stated address']:[])]
 return {img,desc,loc,sim,flags,state:flags.length>=2?'Suspicious Evidence':flags.length===1?'Needs Manual Review':'No Major Concerns'}}
const reviewed=(c:Complaint)=>c.history.some(h=>h.note.startsWith('CivicTrust'))
const TONE:Record<string,string>={'No Major Concerns':'bg-green-100 text-green-700','Needs Manual Review':'bg-amber-100 text-amber-700','Suspicious Evidence':'bg-red-100 text-red-700'}
export const TrustBadge=({c,all}:{c:Complaint;all:Complaint[]})=>{const s=trust(c,all).state;return <span title="Simulated CivicTrust result" className={`self-center px-2 py-0.5 rounded-full text-xs font-medium ${TONE[s]}`}>{s}</span>}
export default function CivicTrust({list,all}:{list:Complaint[];all:Complaint[]}){const {advance,user}=useApp()
 const [sel,setSel]=useState<string|null>(null),[dup,setDup]=useState(''),[rej,setRej]=useState(false),[why,setWhy]=useState('')
 const rows=list.map(c=>({c,t:trust(c,all)})),c=list.find(x=>x.id===sel),r=c?trust(c,all):null,by=user!.name
 const note=(m:string)=>c&&advance(c.id,c.status,`CivicTrust: ${m} by ${by}`)
 return <div className="space-y-4"><p className="text-sm bg-blue-50 text-blue-800 rounded-lg p-3">Simulated demo results. No real AI service is connected. A flag asks a person to take a look. It never rejects a complaint, and repeated reports of one problem are kept.</p>
  <div className="grid grid-cols-2 md:grid-cols-5 gap-3"><Metric label="Checked" value={rows.length} Icon={ShieldCheck}/><Metric label="No major concerns" value={rows.filter(x=>x.t.state==='No Major Concerns').length} Icon={ShieldCheck} accent="#16A34A"/><Metric label="Flagged" value={rows.filter(x=>x.t.flags.length).length} Icon={AlertTriangle} accent="#F59E0B"/><Metric label="Possible duplicates" value={rows.filter(x=>x.t.sim.length).length} Icon={Copy} accent="#DC2626"/><Metric label="Awaiting review" value={rows.filter(x=>x.t.flags.length&&!reviewed(x.c)).length} Icon={Clock} accent="#2563EB"/></div>
  {c&&r&&<div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3"><div className="flex justify-between gap-2 flex-wrap"><b className="text-[#142D4E]">{c.id}: {c.category}</b><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${TONE[r.state]}`}>{r.state}</span></div>
   <p className="text-sm">{c.description}</p><p className="text-xs text-slate-500">GPS {c.lat.toFixed(4)}, {c.lng.toFixed(4)} (simulated location check). {c.location}.</p>
   <div className="flex gap-2 flex-wrap">{c.photos?.map((p,i)=><img key={i} src={p} alt={`Complaint photo ${i+1}`} className="h-24 rounded-md"/>)??<span className="text-xs">No photo attached (sample record).</span>}</div>
   <div className="grid gap-2 md:grid-cols-2">{[['Image relevance',r.img===null?'Not checked':r.img+'%','Does the photo fit the category?'],['Description relevance',r.desc+'%','Does the text describe this kind of problem?'],['Location consistency',r.loc+'%','Does the pin match the written address?'],['Duplicate detection',r.sim.length?`${r.sim.length} similar nearby`:'None found','Same category within 1 km']].map(([l,v,e])=><div key={l} className="border border-slate-200 rounded-lg p-3"><div className="flex justify-between text-sm"><b>{l}</b><span>{v}</span></div><div className="text-xs text-slate-500">{e}</div></div>)}</div>
   {r.flags.length>0&&<ul className="text-sm list-disc pl-5 text-amber-800">{r.flags.map(f=><li key={f}>{f}</li>)}</ul>}
   {r.sim.length>0&&<div><div className="text-xs mb-1">Similar complaints</div><MapView height={160} pins={[c,...r.sim].map(x=>({id:x.id,lat:x.lat,lng:x.lng,label:`${x.category}: ${x.status}`,color:STATUS_COLOR(x.status)}))}/></div>}
   <div><div className="text-xs mb-1">Verification history</div>{c.history.filter(h=>h.note.startsWith('CivicTrust')).map((h,i)=><div key={i} className="text-xs">{h.at}: {h.note}</div>)}{!reviewed(c)&&<div className="text-xs text-slate-500">No review yet.</div>}</div>
   <div className="flex gap-2 flex-wrap items-center"><Btn onClick={()=>note('approved')}>Approve</Btn><Btn kind="amber" onClick={()=>note('more information requested')}>Request more information</Btn>
    {r.sim.length>0&&<><select aria-label="Duplicate of" className="border rounded p-2 text-sm" value={dup||r.sim[0].id} onChange={e=>setDup(e.target.value)}>{r.sim.map(s=><option key={s.id}>{s.id}</option>)}</select><Btn kind="amber" onClick={()=>note(`marked as duplicate of ${dup||r.sim[0].id}, report kept and linked`)}>Mark duplicate</Btn></>}
    <Btn kind="red" onClick={()=>setRej(true)}>Reject</Btn></div></div>}
  {rows.length?<Table head={['ID','Category','Result','Flags','Review','']}>{rows.map(({c:x,t})=><tr key={x.id}><td className="px-4 py-2 font-medium">{x.id}</td><td className="px-4 py-2">{x.category}</td><td className="px-4 py-2"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${TONE[t.state]}`}>{t.state}</span></td><td className="px-4 py-2">{t.flags.length}</td><td className="px-4 py-2">{reviewed(x)?'Reviewed':t.flags.length?'Pending':'Not needed'}</td><td className="px-4 py-2"><button className="text-blue-600" onClick={()=>setSel(x.id)}>Open</button></td></tr>)}</Table>:<Empty t="No complaints to check."/>}
  <Modal open={rej} title={`Reject ${c?.id}`} onClose={()=>setRej(false)}><textarea className="w-full border rounded p-2 text-sm" rows={3} placeholder="Reason (required)" value={why} onChange={e=>setWhy(e.target.value)}/><div className="flex justify-end"><Btn kind="red" onClick={()=>{if(!c||!why.trim())return;advance(c.id,'Rejected',`CivicTrust review: ${why.trim()} (by ${by})`);setRej(false);setWhy('')}}>Reject complaint</Btn></div></Modal></div>}
