import {ReactNode} from 'react'
import {Badge,Empty} from './ui'
import type {Complaint} from '../store'
import {STATUS_COLOR} from './MapView'
const prioTone:Record<string,string>={Critical:'bg-rose-50 text-rose-700 border-rose-200',High:'bg-amber-50 text-amber-700 border-amber-200',Medium:'bg-sky-50 text-sky-700 border-sky-200',Low:'bg-slate-100 text-slate-600 border-slate-200'}
export function Card({c,children}:{c:Complaint;children?:ReactNode}){return <div className="bg-white rounded-2xl border border-slate-200/90 border-l-4 p-4 space-y-2.5 shadow-sm hover:shadow-md transition" style={{borderLeftColor:STATUS_COLOR(c.status)}}>
 <div className="flex justify-between items-start gap-2"><b className="text-[#142D4E]">{c.id}: {c.category}</b><Badge s={c.status}/></div>
 <p className="text-sm text-slate-700">{c.description}</p>
 <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium">{c.location}</span>
  <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-medium">{c.dept}</span>
  <span className={`px-2 py-0.5 rounded-md border font-medium ${prioTone[c.priority]}`}>{c.priority}</span>
  {c.worker&&<span className="px-2 py-0.5 rounded-md bg-teal-50 text-teal-700 font-medium">Worker: {c.worker}</span>}
 </div>
 <details className="text-xs bg-slate-50/80 rounded-lg px-2.5 py-1.5 border border-slate-100"><summary className="cursor-pointer font-medium text-[#2563EB]">Timeline</summary><div className="mt-1 space-y-0.5">{c.history.map((h,i)=><div key={i} className="py-0.5 text-slate-600">{h.at}, <b>{h.status}</b> by {h.by}{h.note&&`. ${h.note}`}</div>)}</div></details>
 <div className="flex gap-2 flex-wrap pt-0.5">{children}</div></div>}
export const List=({l,render,empty}:{l:Complaint[];render?:(c:Complaint)=>ReactNode;empty:string})=>l.length?<div className="grid gap-3 md:grid-cols-2">{l.map(c=><Card key={c.id} c={c}>{render?.(c)}</Card>)}</div>:<Empty t={empty}/>
export const Timeline=({c}:{c:Complaint})=><ol className="border-l-2 border-blue-200 ml-2 space-y-3">{c.history.map((h,i)=><li key={i} className="pl-4 relative"><span className="absolute -left-[7px] top-1.5 h-3 w-3 rounded-full ring-2 ring-white" style={{background:STATUS_COLOR(h.status)}}/><div className="bg-white rounded-xl border border-slate-200/80 p-2.5 shadow-xs"><b className="text-sm text-[#142D4E]">{h.status}</b><div className="text-xs text-slate-500 mt-0.5">{h.at} by {h.by}{h.note&&`. ${h.note}`}</div></div></li>)}</ol>
