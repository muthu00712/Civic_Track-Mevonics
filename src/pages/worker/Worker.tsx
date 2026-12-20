import {useState} from 'react'
import {Link} from 'react-router-dom'
import {FileText,Inbox,Loader,CheckCircle2,AlertTriangle,X} from 'lucide-react'
import {useApp,Complaint} from '../../store'
import {Btn,Empty,Metric,Table,Badge,toast} from '../../components/ui'
import {Timeline} from '../../components/complaints'
import {MapView,STATUS_COLOR} from '../../components/MapView'
import {inp,H,pins,Profile,shrink} from '../citizen/Citizen'
const A=['Accepted by Worker','In Progress','Rework Required']
const od=(c:Complaint)=>c.status!=='Resolved'&&new Date(c.due)<new Date()
const assigned=(c:Complaint)=>c.history.find(h=>h.status==='Assigned to Worker')?.at??'Not recorded'
function TaskCard({c}:{c:Complaint}){return <Link to={`/worker/task/${c.id}`} className="block bg-white rounded-2xl border border-slate-200/90 border-l-4 p-4 space-y-1.5 shadow-sm hover:shadow-md transition" style={{borderLeftColor:STATUS_COLOR(c.status)}}><div className="flex justify-between gap-2"><b className="text-[#142D4E]">{c.id}: {c.category}</b><Badge s={c.status}/></div><p className="text-sm text-slate-700">{c.location}</p><p className="text-xs text-slate-500">Priority <span className="font-medium text-slate-700">{c.priority}</span> · Due {c.due.slice(0,10)}{od(c)&&<span className="text-rose-600 font-semibold"> · Overdue</span>} · Assigned {assigned(c)}</p></Link>}
const Tasks=({l,empty}:{l:Complaint[];empty:string})=>l.length?<div className="space-y-3">{l.map(c=><TaskCard key={c.id} c={c}/>)}</div>:<Empty t={empty}/>
function Photo({label,list,set}:{label:string;list:string[];set:(l:string[])=>void}){const add=async(f:FileList|null)=>{if(f)set([...list,...await Promise.all(Array.from(f).slice(0,3).map(shrink))].slice(0,3))}
 return <div><label className="text-sm font-medium">{label}<input type="file" accept="image/*" multiple className="block text-sm mt-1" onChange={e=>add(e.target.files)}/></label><div className="flex gap-2 mt-2">{list.map((p,i)=><div key={i} className="relative"><img src={p} alt={`${label} ${i+1}`} className="h-16 w-16 object-cover rounded-md"/><button aria-label="Remove photo" className="absolute -top-1 -right-1 bg-white rounded-full border" onClick={()=>set(list.filter((_,j)=>j!==i))}><X size={14}/></button></div>)}</div></div>}
function Task({id}:{id?:string}){const {complaints,advance,patch}=useApp();const c=complaints.find(x=>x.id===id)
 const [note,setNote]=useState(''),[bf,setBf]=useState<string[]>([]),[af,setAf]=useState<string[]>([]),[err,setErr]=useState('')
 if(!c)return <Empty t="This task was not found."/>
 const last=c.history[c.history.length-1]
 const act=c.status==='Assigned to Worker'?<Btn onClick={()=>advance(c.id,'Accepted by Worker','Task accepted')}>Accept task</Btn>
  :c.status==='Accepted by Worker'||c.status==='Rework Required'?<div className="space-y-2">{c.status==='Rework Required'&&<p className="text-sm text-amber-700">Rework requested: {last.note}</p>}<Btn onClick={()=>advance(c.id,'In Progress','Work started')}>Start work</Btn></div>
  :c.status==='In Progress'?<div className="space-y-3"><label className="text-sm block">Progress<select className={inp} value={c.progress??0} onChange={e=>{patch(c.id,{progress:+e.target.value});toast('Progress updated')}}>{[0,25,50,75].map(n=><option key={n} value={n}>{n}%</option>)}</select></label>
   <textarea className={inp} rows={3} placeholder="Work notes" value={note} onChange={e=>setNote(e.target.value)}/><Photo label="Before photos" list={bf} set={setBf}/><Photo label="After photos (required)" list={af} set={setAf}/>{err&&<p role="alert" className="text-sm text-red-600">{err}</p>}
   <Btn onClick={()=>{if(!af.length)return setErr('Add at least one after photo.');if(!note.trim())return setErr('Add a short work note.');setErr('');patch(c.id,{evidence:{before:bf,after:af,note:note.trim()},progress:100});advance(c.id,'Verification Pending','Work submitted for verification. '+note.trim())}}>Submit for verification</Btn></div>
  :c.status==='Verification Pending'?<p className="text-sm bg-blue-50 text-blue-800 rounded-lg p-3">Department verification is pending. Only the officer can mark this complaint resolved.</p>
  :<p className="text-sm text-green-700">This task was verified and resolved.</p>
 return <div className="space-y-4"><Link to="/worker/tasks" className="text-sm text-blue-600">Back to tasks</Link>
  <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2"><div className="flex justify-between gap-2"><b className="text-[#142D4E]">{c.id}: {c.category}</b><Badge s={c.status}/></div><p className="text-sm">{c.description}</p><p className="text-xs text-slate-500">{c.location}. {c.dept}. Priority {c.priority}. Due {c.due.slice(0,10)}. Assigned {assigned(c)}.</p>{c.photos?.[0]&&<img src={c.photos[0]} alt="Citizen photo" className="h-28 rounded-md"/>}<a className="text-sm text-blue-600" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/dir/?api=1&destination=${c.lat},${c.lng}`}>Open directions in Google Maps</a></div>
  <MapView pins={pins([c])} height={180}/><div className="bg-white rounded-xl border border-slate-200 p-4">{act}</div><div><H t="Task history"/><Timeline c={c}/></div></div>}
export default function Worker({tab,id}:{tab:string;id?:string}){const {user,complaints}=useApp();const mine=complaints.filter(c=>c.worker===user!.name)
 if(tab==='task')return <Task id={id}/>
 if(tab==='profile')return <Profile/>
 if(tab==='tasks')return <Tasks l={mine.filter(c=>c.status!=='Resolved')} empty="No tasks assigned to you."/>
 if(tab==='active')return <Tasks l={mine.filter(c=>A.includes(c.status))} empty="No active tasks. Accept a new task to start."/>
 if(tab==='done')return <div className="space-y-4"><Tasks l={mine.filter(c=>c.status==='Resolved'||c.status==='Verification Pending')} empty="No completed tasks yet."/><H t="All task history"/>{mine.length?<Table head={['ID','Category','Due','Status']}>{mine.map(c=><tr key={c.id}><td className="px-4 py-2">{c.id}</td><td className="px-4 py-2">{c.category}</td><td className="px-4 py-2">{c.due.slice(0,10)}</td><td className="px-4 py-2"><Badge s={c.status}/></td></tr>)}</Table>:null}</div>
 const order:Record<string,number>={'Assigned to Worker':0,'Rework Required':1,'Accepted by Worker':2,'In Progress':3,'Verification Pending':4}
 const recent=[...mine.filter(c=>c.status!=='Resolved')].sort((a,b)=>(order[a.status]??9)-(order[b.status]??9)).slice(0,3)
 return <div className="space-y-4">
  <div className="rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white p-5 shadow-md">
   <span className="text-xs uppercase tracking-wider font-semibold text-amber-100">{user?.dept} Field Team</span>
   <h1 className="text-xl font-semibold mt-0.5">Hello, {user?.name}</h1>
   <p className="text-sm text-amber-50 mt-1">{mine.filter(c=>c.status==='Assigned to Worker').length} new tasks waiting · {mine.filter(c=>A.includes(c.status)).length} active in field</p>
  </div>
  <div className="grid grid-cols-2 gap-3"><Metric label="Total assigned" value={mine.length} Icon={FileText} accent="#2563EB"/><Metric label="New" value={mine.filter(c=>c.status==='Assigned to Worker').length} Icon={Inbox} accent="#E11D48"/><Metric label="Active" value={mine.filter(c=>A.includes(c.status)).length} Icon={Loader} accent="#F59E0B"/><Metric label="Completed" value={mine.filter(c=>c.status==='Resolved').length} Icon={CheckCircle2} accent="#10B981"/><Metric label="Overdue" value={mine.filter(od).length} Icon={AlertTriangle} accent="#DC2626"/></div>
  <Link to="/worker/tasks" className="block text-center bg-gradient-to-r from-[#2563EB] to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl py-3 font-medium shadow-sm transition">Open my tasks</Link><H t="Recent assignments"/><Tasks l={recent} empty="No tasks assigned to you."/></div>}
