import {useState,ReactNode} from 'react'
import {motion,useReducedMotion} from 'framer-motion'
import {NavLink} from 'react-router-dom'
import {LayoutDashboard,FilePlus2,ListChecks,Search,Inbox,UserCheck,ShieldCheck,ClipboardList,CheckCircle2,Bell,LogOut,Menu,ChevronLeft,ChevronRight,RotateCcw,HardHat,Users,Activity,BarChart3,Building2,GitBranch,Clock,Eye,FileText,Settings as SettingsIcon,Map as MapIcon,User as UserIcon} from 'lucide-react'
import type {LucideIcon} from 'lucide-react'
import {useApp,Role} from '../store'
import {Modal,Btn,toast} from '../components/ui'
export const NAV:Record<Role,{to:string;label:string;Icon:LucideIcon}[]>={
 citizen:[{to:'dashboard',label:'Dashboard',Icon:LayoutDashboard},{to:'report',label:'Report a problem',Icon:FilePlus2},{to:'complaints',label:'My complaints',Icon:ListChecks},{to:'track',label:'Track complaint',Icon:Search},{to:'map',label:'Nearby issues',Icon:MapIcon},{to:'profile',label:'Profile',Icon:UserIcon}],
 officer:[{to:'dashboard',label:'Dashboard',Icon:LayoutDashboard},{to:'incoming',label:'Incoming',Icon:Inbox},{to:'all',label:'All complaints',Icon:ClipboardList},{to:'workers',label:'Worker management',Icon:Users},{to:'assign',label:'Assign workers',Icon:UserCheck},{to:'active',label:'Active tasks',Icon:Activity},{to:'verify',label:'Verification queue',Icon:ShieldCheck},{to:'civictrust',label:'CivicTrust',Icon:Eye},{to:'analytics',label:'Analytics',Icon:BarChart3},{to:'profile',label:'Profile',Icon:UserIcon}],
 worker:[{to:'dashboard',label:'Home',Icon:LayoutDashboard},{to:'tasks',label:'Tasks',Icon:HardHat},{to:'active',label:'Active',Icon:Activity},{to:'done',label:'Done',Icon:CheckCircle2},{to:'profile',label:'Profile',Icon:UserIcon}],
 admin:[{to:'overview',label:'Overview',Icon:LayoutDashboard},{to:'all',label:'All complaints',Icon:ClipboardList},{to:'unassigned',label:'Unassigned',Icon:Inbox},{to:'departments',label:'Departments',Icon:Building2},{to:'officers',label:'Officers',Icon:UserCheck},{to:'workers',label:'Field workers',Icon:HardHat},{to:'citizens',label:'Citizens',Icon:Users},{to:'mapping',label:'Category mapping',Icon:GitBranch},{to:'sla',label:'SLA & priority',Icon:Clock},{to:'civictrust',label:'CivicTrust',Icon:Eye},{to:'analytics',label:'Analytics',Icon:BarChart3},{to:'heatmap',label:'Heatmap',Icon:MapIcon},{to:'audit',label:'Audit logs',Icon:FileText},{to:'settings',label:'Settings',Icon:SettingsIcon},{to:'profile',label:'Profile',Icon:UserIcon}]}
const SIDE:Record<Role,string>={
 citizen:'bg-gradient-to-b from-white via-sky-50/70 to-blue-50/80 text-slate-700 border-r border-blue-100',
 officer:'bg-gradient-to-b from-[#142D4E] via-[#1C3B6E] to-[#312E81] text-white',
 admin:'bg-gradient-to-b from-[#091529] via-[#0F2342] to-[#0D3B4C] text-white',
 worker:''
}
const ACTIVE_LINK:Record<Role,string>={
 citizen:'bg-gradient-to-r from-[#2563EB] to-sky-500 text-white shadow-sm font-medium',
 officer:'bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-sm font-medium',
 admin:'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-sm font-medium',
 worker:'bg-amber-50 text-amber-700 font-medium'
}
const HEAD_ACCENT:Record<Role,string>={
 citizen:'border-t-2 border-t-[#2563EB]',
 officer:'border-t-2 border-t-indigo-600',
 worker:'border-t-2 border-t-amber-500',
 admin:'border-t-2 border-t-emerald-600'
}
const AVATAR:Record<Role,string>={
 citizen:'bg-gradient-to-br from-[#2563EB] to-cyan-500',
 officer:'bg-gradient-to-br from-indigo-600 to-violet-600',
 worker:'bg-gradient-to-br from-amber-500 to-orange-600',
 admin:'bg-gradient-to-br from-emerald-600 to-teal-600'
}
const ROLE_CHIP:Record<Role,string>={
 citizen:'bg-blue-50 text-[#2563EB] border-blue-200',
 officer:'bg-indigo-50 text-indigo-700 border-indigo-200',
 worker:'bg-amber-50 text-amber-800 border-amber-200',
 admin:'bg-emerald-50 text-emerald-700 border-emerald-200'
}
const TITLE:Record<Role,string>={citizen:'Citizen portal',officer:'Department workspace',worker:'Field tasks',admin:'Government operations'}
function Links({role,tab,collapsed,onGo}:{role:Role;tab:string;collapsed?:boolean;onGo?:()=>void}){const dark=role!=='citizen'
 return <nav className="space-y-1 p-2">{NAV[role].map(({to,label,Icon})=><NavLink key={to} to={`/${role}/${to}`} onClick={onGo} title={label} className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition ${to===tab?ACTIVE_LINK[role]:(dark?'text-white/75 hover:bg-white/10 hover:text-white':'hover:bg-blue-100/60 hover:text-[#142D4E]')}`}><Icon size={18} className="shrink-0"/>{!collapsed&&label}</NavLink>)}</nav>}
export function Shell({tab,children}:{tab:string;children:ReactNode}){
 const {user,logout,reset,complaints}=useApp();const [collapsed,setCollapsed]=useState(false),[drawer,setDrawer]=useState(false),[pop,setPop]=useState<''|'bell'|'user'>(''),[ask,setAsk]=useState(false)
 const u=user!,role=u.role,rm=useReducedMotion()
 const scope=complaints.filter(c=>role==='admin'||(role==='citizen'?c.citizen===u.email:role==='officer'?c.dept===u.dept:c.worker===u.name))
 const events=scope.flatMap(c=>c.history.map(h=>({...h,id:c.id}))).slice(-5).reverse()
 const label=NAV[role].find(n=>n.to===tab)?.label
 const pm='absolute right-0 top-11 w-72 bg-white border border-slate-200 rounded-xl shadow-xl p-2 text-xs'
 return <div className="min-h-screen md:flex">
  {role!=='worker'&&<aside className={`hidden md:flex flex-col shrink-0 sticky top-0 h-screen transition-[width] duration-200 shadow-sm ${collapsed?'w-16':'w-60'} ${SIDE[role]}`}><div className="h-14 flex items-center gap-2 px-4 font-semibold tracking-tight"><span className={`h-7 w-7 rounded-lg grid place-items-center text-xs text-white ${AVATAR[role]}`}>CT</span>{!collapsed&&<span>CivicTrack</span>}</div><Links role={role} tab={tab} collapsed={collapsed}/></aside>}
  {drawer&&<div className="fixed inset-0 z-40 md:hidden" onClick={()=>setDrawer(false)}><div className="absolute inset-0 bg-slate-900/40"/><aside className={`absolute left-0 top-0 h-full w-64 ${SIDE[role]}`} onClick={e=>e.stopPropagation()}><div className="h-14 flex items-center gap-2 px-4 font-semibold"><span className={`h-7 w-7 rounded-lg grid place-items-center text-xs text-white ${AVATAR[role]}`}>CT</span><span>CivicTrack</span></div><Links role={role} tab={tab} onGo={()=>setDrawer(false)}/></aside></div>}
  <div className="flex-1 min-w-0">
   <header className={`sticky top-0 z-30 flex items-center gap-3 border-b border-slate-200/80 bg-white/90 backdrop-blur-md px-4 h-14 shadow-xs ${HEAD_ACCENT[role]}`}>
    {role!=='worker'&&<><button className="md:hidden" aria-label="Open menu" onClick={()=>setDrawer(true)}><Menu/></button><button className="hidden md:block text-slate-500 hover:text-[#142D4E]" aria-label="Toggle sidebar" onClick={()=>setCollapsed(!collapsed)}>{collapsed?<ChevronRight/>:<ChevronLeft/>}</button></>}
    <nav aria-label="Breadcrumb" className="text-sm text-slate-500 truncate">CivicTrack / {TITLE[role]}{u.dept?` (${u.dept})`:''} / <span className="text-[#142D4E] font-semibold">{label}</span></nav>
    <div className="ml-auto flex items-center gap-2 relative">
     <span className={`hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize ${ROLE_CHIP[role]}`}>{u.dept??role}</span>
     <button aria-label="Notifications" className="p-2 relative rounded-lg hover:bg-slate-100 text-slate-600" onClick={()=>setPop(pop==='bell'?'':'bell')}><Bell size={18}/>{events.length>0&&<span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white"/>}</button>
     <button aria-label="Profile menu" className={`h-8 w-8 rounded-full text-white text-sm font-semibold shadow-sm ${AVATAR[role]}`} onClick={()=>setPop(pop==='user'?'':'user')}>{u.name[0]}</button>
     {pop==='bell'&&<div className={pm}>{events.length?events.map((e,i)=><div key={i} className="p-2 rounded-lg hover:bg-blue-50/50"><b>{e.id}</b>: {e.status}<div className="text-slate-500">{e.at}</div></div>):<div className="p-2">No activity yet.</div>}</div>}
     {pop==='user'&&<div className={pm}><div className="px-2 pt-1 text-sm font-semibold text-[#142D4E]">{u.name}</div><div className="px-2 pb-2 text-slate-500">{u.email}{u.dept?` · ${u.dept}`:''}</div><button onClick={()=>{setPop('');setAsk(true)}} className="flex gap-2 items-center w-full p-2 text-sm rounded-lg hover:bg-amber-50 text-amber-700"><RotateCcw size={14}/>Reset demo data</button><button onClick={logout} className="flex gap-2 items-center w-full p-2 text-sm rounded-lg hover:bg-rose-50 text-rose-700"><LogOut size={14}/>Log out</button></div>}
    </div></header>
   <main className={`p-4 md:p-6 mx-auto ${role==='worker'?'max-w-xl pb-24':'max-w-6xl'}`}><motion.div key={tab} initial={rm?false:{opacity:0,y:6}} animate={{opacity:1,y:0}} transition={{duration:.18}}>{children}</motion.div></main></div>
  {role==='worker'&&<nav className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-amber-200/80 grid grid-cols-5 p-1 shadow-lg">{NAV.worker.map(({to,label,Icon})=><NavLink key={to} to={`/worker/${to}`} className={`flex flex-col items-center gap-1 py-2 rounded-xl text-xs transition ${to===tab?'bg-gradient-to-b from-amber-50 to-orange-50 text-amber-700 font-semibold':'text-slate-600'}`}><Icon size={21}/>{label}</NavLink>)}</nav>}
  <Modal open={ask} title="Reset demo data?" onClose={()=>setAsk(false)}><p className="text-sm">Every demo change will be replaced with the original sample complaints.</p><div className="flex justify-end"><Btn kind="amber" onClick={()=>{reset();setAsk(false);toast('Demo data restored')}}>Reset demo data</Btn></div></Modal></div>}
