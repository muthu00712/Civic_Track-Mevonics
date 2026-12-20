import {useState} from 'react'
import type {FormEvent} from 'react'
import {Link,Navigate} from 'react-router-dom'
import {AnimatePresence,motion,useReducedMotion} from 'framer-motion'
import {
 AlertCircle,
 ArrowLeft,
 ArrowRight,
 Building2,
 Camera,
 Check,
 CheckCircle2,
 Copy,
 Eye,
 EyeOff,
 HardHat,
 Landmark,
 Lock,
 Mail,
 MapPin,
 Route,
 ShieldCheck,
 Sparkles,
 Users,
} from 'lucide-react'
import type {LucideIcon} from 'lucide-react'
import {DEMO_PASSWORDS,Role,USERS,useApp} from '../../store'

interface RoleMeta{
 label:string
 tagline:string
 stage:string
 Icon:LucideIcon
 badge:string
 iconWrap:string
 ring:string
 highlights:{text:string;Icon:LucideIcon}[]
}

const ROLE_META:Record<Role,RoleMeta>={
 citizen:{
  label:'Citizen',
  tagline:'Report civic issues & track verified fixes',
  stage:'Step 1 · Report & Track',
  Icon:Users,
  badge:'bg-blue-50 text-[#2563EB] border-blue-200',
  iconWrap:'bg-blue-50 text-[#2563EB]',
  ring:'hover:border-[#2563EB] focus-visible:ring-[#2563EB]/30',
  highlights:[
   {text:'Pin exact locations on the map or use GPS',Icon:MapPin},
   {text:'Attach photos for automatic department routing',Icon:Camera},
   {text:'Follow live timelines, rate fixes, or reopen',Icon:CheckCircle2},
  ],
 },
 officer:{
  label:'Officer',
  tagline:'Department triage, dispatch & verification',
  stage:'Step 2 · Assign & Verify',
  Icon:Building2,
  badge:'bg-indigo-50 text-indigo-700 border-indigo-200',
  iconWrap:'bg-indigo-50 text-indigo-600',
  ring:'hover:border-indigo-500 focus-visible:ring-indigo-500/30',
  highlights:[
   {text:'Review incoming complaints & CivicTrust flags',Icon:Eye},
   {text:'Assign field workers by distance, skills & load',Icon:Route},
   {text:'Inspect before & after proof before resolving',Icon:ShieldCheck},
  ],
 },
 worker:{
  label:'Worker',
  tagline:'Mobile field tasks & before/after proof',
  stage:'Step 3 · Fix in Field',
  Icon:HardHat,
  badge:'bg-amber-50 text-amber-800 border-amber-200',
  iconWrap:'bg-amber-50 text-amber-600',
  ring:'hover:border-amber-500 focus-visible:ring-amber-500/30',
  highlights:[
   {text:'View assigned tasks with one-tap map directions',Icon:MapPin},
   {text:'Update job progress and field notes on site',Icon:HardHat},
   {text:'Submit before & after photos for verification',Icon:Camera},
  ],
 },
 admin:{
  label:'Admin',
  tagline:'City-wide routing rules, SLAs & analytics',
  stage:'Step 4 · Govern & Monitor',
  Icon:ShieldCheck,
  badge:'bg-emerald-50 text-emerald-700 border-emerald-200',
  iconWrap:'bg-emerald-50 text-emerald-600',
  ring:'hover:border-emerald-600 focus-visible:ring-emerald-600/30',
  highlights:[
   {text:'Manage departments, category rules & SLA targets',Icon:Route},
   {text:'Monitor heatmaps, overdue tasks & escalations',Icon:MapPin},
   {text:'Inspect complete audit logs across all portals',Icon:CheckCircle2},
  ],
 },
}

const ROLE_ORDER:Role[]=['citizen','officer','worker','admin']

export default function Login(){
 const {user,login}=useApp()
 const rm=useReducedMotion()
 const [selected,setSelected]=useState<Role|null>(null)
 const [sampleEmail,setSampleEmail]=useState('')
 const [hovered,setHovered]=useState<Role|null>(null)
 const [email,setEmail]=useState('')
 const [password,setPassword]=useState('')
 const [showPwd,setShowPwd]=useState(false)
 const [err,setErr]=useState('')
 const [shakeKey,setShakeKey]=useState(0)
 const [copied,setCopied]=useState<'email'|'password'|null>(null)
 const [filled,setFilled]=useState(false)

 if(user)return <Navigate to={`/${user.role}`}/>

 const activePreview:Role=selected??hovered??'citizen'
 const previewMeta=ROLE_META[activePreview]
 const PreviewIcon=previewMeta.Icon
 const roleAccounts=selected?USERS.filter(u=>u.role===selected):[]
 const selectedUser=roleAccounts.find(u=>u.email===sampleEmail)??roleAccounts[0]??null
 const selectedMeta=selected?ROLE_META[selected]:null

 const choose=(role:Role)=>{
  const first=USERS.find(u=>u.role===role)
  setSelected(role)
  setSampleEmail(first?.email??'')
  setEmail('')
  setPassword('')
  setShowPwd(false)
  setErr('')
  setFilled(false)
  setCopied(null)
 }

 const submit=(e:FormEvent)=>{
  e.preventDefault()
  if(!selected)return
  const match=USERS.find(u=>u.role===selected&&u.email===email.trim().toLowerCase())
  if(!match||DEMO_PASSWORDS[match.email]!==password){
   setErr(`Invalid email or password for the ${ROLE_META[selected].label} portal.`)
   setShakeKey(k=>k+1)
   return
  }
  setErr('')
  login(match)
 }

 const copyText=async(kind:'email'|'password',val:string)=>{
  try{
   await navigator.clipboard.writeText(val)
   setCopied(kind)
   setTimeout(()=>setCopied(c=>c===kind?null:c),1600)
  }catch{
   // Clipboard unavailable in some non-HTTPS/restricted contexts
  }
 }

 const fillSample=()=>{
  if(!selectedUser)return
  setEmail(selectedUser.email)
  setPassword(DEMO_PASSWORDS[selectedUser.email]??'')
  setErr('')
  setFilled(true)
  setTimeout(()=>setFilled(false),1600)
 }

 return(
  <div className="min-h-screen bg-gradient-to-br from-[#F5F7FA] via-[#EEF3FA] to-[#E2EAF6] flex flex-col">
   <header className="max-w-6xl w-full mx-auto px-4 pt-5 flex items-center justify-between">
    <Link to="/" className="inline-flex items-center gap-2 font-semibold text-[#142D4E] hover:opacity-85 transition">
     <span className="h-9 w-9 rounded-lg bg-[#2563EB] text-white grid place-items-center shadow-sm">
      <Landmark size={18}/>
     </span>
     <span>CivicTrack</span>
    </Link>
    <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#142D4E] hover:text-[#2563EB] transition">
     <ArrowLeft size={15}/>
     Back to home
    </Link>
   </header>

   <main className="flex-1 flex items-center justify-center px-4 py-8">
    <div className="max-w-5xl w-full grid gap-6 lg:grid-cols-12 items-stretch">
     {/* Left interactive role preview panel */}
     <section className="lg:col-span-5 rounded-2xl bg-gradient-to-br from-[#0B1B33] via-[#142D4E] to-[#1D3E6B] text-white p-6 md:p-8 flex flex-col justify-between shadow-xl relative overflow-hidden">
      <div className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[#2563EB]/25 blur-3xl"/>
      <div className="pointer-events-none absolute -bottom-24 -left-20 h-56 w-56 rounded-full bg-emerald-400/10 blur-3xl"/>

      <div className="relative space-y-5">
       <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-blue-100">
        <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"/>
        Interactive Portal Access · Demo Mode
       </div>

       <div>
        <h1 className="text-2xl md:text-3xl font-semibold leading-tight">
         Turning citizen complaints into verified government action.
        </h1>
        <p className="mt-2 text-sm text-slate-300">
         {selected
          ?`Signing in to the ${previewMeta.label} workspace. Enter the sample credentials to continue.`
          :'Hover or select any portal role to preview its workflow and sign in.'}
        </p>
       </div>

       {/* 4-step workflow bar */}
       <div className="grid grid-cols-4 gap-1.5 bg-white/10 p-1.5 rounded-xl border border-white/10">
        {ROLE_ORDER.map(r=>{
         const active=activePreview===r
         return(
          <button
           key={r}
           type="button"
           onClick={()=>choose(r)}
           onMouseEnter={()=>setHovered(r)}
           className={`px-2 py-1.5 rounded-lg text-xs font-medium transition text-center ${
            active?'bg-white text-[#142D4E] shadow-sm':'text-white/75 hover:text-white hover:bg-white/10'
           }`}
          >
           {ROLE_META[r].label}
          </button>
         )
        })}
       </div>

       {/* Live animated workspace preview */}
       <AnimatePresence mode="wait">
        <motion.div
         key={activePreview}
         initial={rm?false:{opacity:0,y:8}}
         animate={{opacity:1,y:0}}
         exit={rm?undefined:{opacity:0,y:-6}}
         transition={{duration:0.18}}
         className="rounded-xl bg-white/10 backdrop-blur-sm border border-white/15 p-4 space-y-3"
        >
         <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
           <span className="h-9 w-9 rounded-lg bg-white/15 grid place-items-center text-white">
            <PreviewIcon size={18}/>
           </span>
           <div>
            <div className="font-semibold text-sm">{previewMeta.label} Portal</div>
            <div className="text-xs text-slate-300">{previewMeta.stage}</div>
           </div>
          </div>
         </div>
         <ul className="space-y-2 pt-1">
          {previewMeta.highlights.map(({text,Icon})=>{
           return(
            <li key={text} className="flex items-start gap-2.5 text-xs text-slate-100">
             <Icon size={15} className="shrink-0 mt-0.5 text-blue-300"/>
             <span>{text}</span>
            </li>
           )
          })}
         </ul>
        </motion.div>
       </AnimatePresence>
      </div>

      <p className="relative mt-6 pt-4 border-t border-white/10 text-[11px] text-slate-300/90">
       Demo mode uses local sample accounts without a database. Real authentication and role enforcement belong on the backend.
      </p>
     </section>

     {/* Right interactive sign-in card */}
     <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 shadow-xl p-6 md:p-8 flex flex-col justify-between">
      <div>
       <div className="flex items-center justify-between gap-2 pb-5 border-b border-slate-100">
        <div>
         <span className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
          {selected?'Step 2 of 2 · Verify credentials':'Step 1 of 2 · Select portal'}
         </span>
         <h2 className="text-xl font-semibold text-[#142D4E] mt-0.5">
          {selected?`Sign in as ${selectedMeta?.label}`:'Choose your workspace'}
         </h2>
        </div>
        <div className="flex items-center gap-1.5">
         <span className={`h-2 w-6 rounded-full transition-colors ${!selected?'bg-[#2563EB]':'bg-blue-200'}`}/>
         <span className={`h-2 w-6 rounded-full transition-colors ${selected?'bg-[#2563EB]':'bg-slate-200'}`}/>
        </div>
       </div>

       <AnimatePresence mode="wait">
        {!selected?(
         <motion.div
          key="role-grid"
          initial={rm?false:{opacity:0,x:-10}}
          animate={{opacity:1,x:0}}
          exit={rm?undefined:{opacity:0,x:-10}}
          transition={{duration:0.18}}
          className="mt-5 grid gap-3 sm:grid-cols-2"
         >
          {ROLE_ORDER.map(role=>{
           const accounts=USERS.filter(u=>u.role===role)
           const meta=ROLE_META[role]
           const Icon=meta.Icon
           return(
            <motion.button
             key={role}
             type="button"
             whileHover={rm?undefined:{y:-2}}
             whileTap={rm?undefined:{scale:0.985}}
             onMouseEnter={()=>setHovered(role)}
             onFocus={()=>setHovered(role)}
             onMouseLeave={()=>setHovered(null)}
             onClick={()=>choose(role)}
             className={`group text-left rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md focus:outline-none focus-visible:ring-2 ${meta.ring}`}
            >
             <div className="flex items-start justify-between gap-2">
              <span className={`h-10 w-10 rounded-xl grid place-items-center ${meta.iconWrap}`}>
               <Icon size={20}/>
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${meta.badge}`}>
               {accounts.length>1?`${accounts.length} accounts`:meta.label}
              </span>
             </div>
             <div className="mt-3 font-semibold text-[#142D4E] flex items-center justify-between">
              <span>{meta.label} Portal</span>
              <ArrowRight size={16} className="text-slate-400 group-hover:text-[#2563EB] group-hover:translate-x-1 transition-all"/>
             </div>
             <p className="text-xs text-slate-500 mt-1">{meta.tagline}</p>
             <div className="mt-3 pt-2.5 border-t border-slate-100 text-[11px] text-slate-500 font-mono truncate">
              {accounts.length>1?accounts.map(a=>a.dept).filter((d,i,arr)=>d&&arr.indexOf(d)===i).join(' · '):accounts[0]?.email}
             </div>
            </motion.button>
           )
          })}
         </motion.div>
        ):(
         <motion.form
          key={`form-${selected}`}
          onSubmit={submit}
          initial={rm?false:{opacity:0,x:10}}
          animate={{opacity:1,x:0}}
          exit={rm?undefined:{opacity:0,x:10}}
          transition={{duration:0.18}}
          className="mt-5 space-y-4"
         >
          {/* Quick role switcher + back button */}
          <div className="flex flex-wrap items-center justify-between gap-2">
           <button
            type="button"
            onClick={()=>setSelected(null)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#2563EB] transition"
           >
            <ArrowLeft size={14}/>
            All roles
           </button>
           <div className="flex flex-wrap gap-1">
            {ROLE_ORDER.map(r=>(
             <button
              key={r}
              type="button"
              onClick={()=>choose(r)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition ${
               selected===r
                ?'bg-[#142D4E] text-white'
                :'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
             >
              {ROLE_META[r].label}
             </button>
            ))}
           </div>
          </div>

          <div className="space-y-3">
           <label className="block text-sm">
            <span className="font-medium text-[#142D4E]">Email address</span>
            <div className="relative mt-1">
             <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
             <input
              type="email"
              required
              autoFocus
              className="w-full border border-slate-300 rounded-lg pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition"
              placeholder={selectedUser?.email}
              value={email}
              onChange={e=>{setEmail(e.target.value);setErr('')}}
             />
            </div>
           </label>

           <label className="block text-sm">
            <span className="font-medium text-[#142D4E]">Password</span>
            <div className="relative mt-1">
             <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
             <input
              type={showPwd?'text':'password'}
              required
              className="w-full border border-slate-300 rounded-lg pl-9 pr-10 py-2.5 text-sm focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition"
              placeholder="Enter password"
              value={password}
              onChange={e=>{setPassword(e.target.value);setErr('')}}
             />
             <button
              type="button"
              aria-label={showPwd?'Hide password':'Show password'}
              onClick={()=>setShowPwd(!showPwd)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-700"
             >
              {showPwd?<EyeOff size={16}/>:<Eye size={16}/>}
             </button>
            </div>
           </label>
          </div>

          {err&&(
           <motion.div
            key={shakeKey}
            initial={rm?false:{x:-6}}
            animate={{x:[0,-5,5,-3,3,0]}}
            transition={{duration:0.28}}
            role="alert"
            className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
           >
            <AlertCircle size={15} className="shrink-0"/>
            <span>{err}</span>
           </motion.div>
          )}

          <motion.button
           type="submit"
           whileTap={rm?undefined:{scale:0.99}}
           className="w-full bg-[#2563EB] hover:bg-blue-700 text-white rounded-lg py-2.5 text-sm font-medium shadow-sm transition flex items-center justify-center gap-2"
          >
           <span>Log in to {selectedMeta?.label} portal</span>
           <ArrowRight size={16}/>
          </motion.button>

          {/* Interactive demo credentials helper */}
          {selectedUser&&(
           <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs space-y-2.5">
            <div className="flex items-center justify-between gap-2">
             <span className="font-semibold text-[#142D4E]">
              Sample credentials ({selectedMeta?.label}{selectedUser.dept?` · ${selectedUser.dept}`:''})
             </span>
             <button
              type="button"
              onClick={fillSample}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-slate-200 text-[#2563EB] font-medium hover:border-[#2563EB] transition"
             >
              {filled?<Check size={13}/>:<Sparkles size={13}/>}
              {filled?'Filled!':'Auto-fill'}
             </button>
            </div>
            {roleAccounts.length>1&&(
             <div className="flex flex-wrap gap-1.5">
              {roleAccounts.map(acc=>{
               const active=acc.email===selectedUser.email
               return(
                <button
                 key={acc.email}
                 type="button"
                 onClick={()=>{setSampleEmail(acc.email);setFilled(false);setCopied(null)}}
                 className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition ${
                  active
                   ?'bg-[#2563EB] text-white border-[#2563EB]'
                   :'bg-white text-slate-600 border-slate-200 hover:border-[#2563EB]'
                 }`}
                >
                 {acc.name}{acc.dept&&!acc.name.includes(acc.dept)?` (${acc.dept})`:''}
                </button>
               )
              })}
             </div>
            )}
            <div className="grid gap-1.5 sm:grid-cols-2">
             <div className="flex items-center justify-between gap-2 bg-white border border-slate-200 rounded-md px-2.5 py-1.5">
              <div className="truncate">
               <span className="text-slate-400 mr-1">Email:</span>
               <code className="text-slate-800">{selectedUser.email}</code>
              </div>
              <button
               type="button"
               aria-label="Copy sample email"
               onClick={()=>copyText('email',selectedUser.email)}
               className="text-slate-400 hover:text-[#2563EB] shrink-0"
              >
               {copied==='email'?<Check size={13} className="text-emerald-600"/>:<Copy size={13}/>}
              </button>
             </div>
             <div className="flex items-center justify-between gap-2 bg-white border border-slate-200 rounded-md px-2.5 py-1.5">
              <div className="truncate">
               <span className="text-slate-400 mr-1">Pass:</span>
               <code className="text-slate-800">{DEMO_PASSWORDS[selectedUser.email]}</code>
              </div>
              <button
               type="button"
               aria-label="Copy sample password"
               onClick={()=>copyText('password',DEMO_PASSWORDS[selectedUser.email]??'')}
               className="text-slate-400 hover:text-[#2563EB] shrink-0"
              >
               {copied==='password'?<Check size={13} className="text-emerald-600"/>:<Copy size={13}/>}
              </button>
             </div>
            </div>
           </div>
          )}
         </motion.form>
        )}
       </AnimatePresence>
      </div>

      <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
       <span>Need a new account?</span>
       <Link to="/register" className="font-medium text-[#2563EB] hover:underline">
        Create an account (demo)
       </Link>
      </div>
     </section>
    </div>
   </main>
  </div>
 )
}
