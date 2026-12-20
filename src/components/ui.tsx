import {useEffect,useState,ReactNode} from 'react'
import {X,CheckCircle2} from 'lucide-react'
import {animate} from 'framer-motion'
import type {LucideIcon} from 'lucide-react'
const tone:Record<string,string>={
 Submitted:'bg-rose-100 text-rose-700 border-rose-200',
 Accepted:'bg-sky-100 text-sky-700 border-sky-200',
 'Assigned to Worker':'bg-indigo-100 text-indigo-700 border-indigo-200',
 'Accepted by Worker':'bg-violet-100 text-violet-700 border-violet-200',
 'In Progress':'bg-amber-100 text-amber-800 border-amber-200',
 'Verification Pending':'bg-blue-100 text-blue-700 border-blue-200',
 'Rework Required':'bg-orange-100 text-orange-800 border-orange-200',
 Resolved:'bg-emerald-100 text-emerald-700 border-emerald-200',
 Rejected:'bg-slate-200 text-slate-700 border-slate-300',
 Reopened:'bg-red-100 text-red-700 border-red-200',
}
export const Badge=({s}:{s:string})=><span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${tone[s]??'bg-slate-100 text-slate-700 border-slate-200'}`}>{s}</span>
export const Btn=(p:{onClick:()=>void;children:ReactNode;kind?:'red'|'amber'})=><button onClick={p.onClick} className={`px-3.5 py-2 rounded-lg text-sm font-medium text-white shadow-sm active:scale-95 transition ${p.kind==='red'?'bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700':p.kind==='amber'?'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600':'bg-gradient-to-r from-[#2563EB] to-indigo-600 hover:from-blue-700 hover:to-indigo-700'}`}>{p.children}</button>
export const Empty=({t}:{t:string})=><p className="text-sm text-slate-500 p-8 text-center bg-white/80 rounded-2xl border border-dashed border-slate-300">{t}</p>
function Count({v}:{v:number|string}){const [n,setN]=useState(0);useEffect(()=>{if(typeof v!=='number')return;const a=animate(0,v,{duration:.6,onUpdate:x=>setN(Math.round(x))});return()=>a.stop()},[v]);return <>{typeof v==='number'?n:v}</>}
export const Metric=({label,value,Icon,accent='#2563EB'}:{label:string;value:number|string;Icon:LucideIcon;accent?:string})=><div className="bg-white rounded-2xl border border-slate-200/90 border-t-4 p-4 flex items-center gap-3.5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition" style={{borderTopColor:accent,background:`linear-gradient(145deg,#ffffff 55%,${accent}14 100%)`}}><span className="h-11 w-11 rounded-xl grid place-items-center shrink-0 shadow-xs" style={{background:accent+'22',color:accent}}><Icon size={21}/></span><div className="min-w-0"><div className="text-2xl font-bold text-[#142D4E] leading-none"><Count v={value}/></div><div className="text-xs font-medium text-slate-600 mt-1.5 truncate">{label}</div></div></div>
export const Table=({head,children}:{head:string[];children:ReactNode})=><div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-x-auto"><table className="w-full text-sm"><thead className="bg-gradient-to-r from-slate-50 via-blue-50/60 to-indigo-50/60 text-left text-[#142D4E] border-b border-slate-200"><tr>{head.map(h=><th key={h} className="px-4 py-2.5 font-semibold whitespace-nowrap">{h}</th>)}</tr></thead><tbody className="divide-y divide-slate-100 [&>tr:hover]:bg-blue-50/35 [&>tr]:transition-colors">{children}</tbody></table></div>
export function Modal({open,title,onClose,children}:{open:boolean;title:string;onClose:()=>void;children:ReactNode}){if(!open)return null
 return <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/45 backdrop-blur-xs p-4" onClick={onClose}><div role="dialog" aria-modal="true" className="bg-white rounded-2xl p-5 w-full max-w-md space-y-3 shadow-2xl border border-slate-200" onClick={e=>e.stopPropagation()}><div className="flex justify-between items-center pb-2 border-b border-slate-100"><h2 className="font-semibold text-[#142D4E]">{title}</h2><button aria-label="Close" className="p-1 rounded-lg hover:bg-slate-100 text-slate-500" onClick={onClose}><X size={18}/></button></div>{children}</div></div>}
let fire:(m:string)=>void=()=>{}
export const toast=(m:string)=>fire(m)
export function ToastHost(){const [l,setL]=useState<{id:number;msg:string}[]>([])
 useEffect(()=>{fire=m=>{const id=Math.random();setL(x=>[...x,{id,msg:m}]);setTimeout(()=>setL(x=>x.filter(t=>t.id!==id)),3000)};return()=>{fire=()=>{}}},[])
 return <div aria-live="polite" className="fixed bottom-20 md:bottom-4 right-4 z-[60] space-y-2">{l.map(t=><div key={t.id} className="bg-gradient-to-r from-[#142D4E] to-[#2563EB] text-white text-sm rounded-xl px-4 py-2.5 shadow-lg flex gap-2 items-center"><CheckCircle2 size={16} className="text-emerald-300"/>{t.msg}</div>)}</div>}
