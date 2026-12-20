import {toast} from './components/ui'
import {createContext,useContext,useEffect,useState,ReactNode} from 'react'
export type Status='Submitted'|'Accepted'|'Rejected'|'Assigned to Worker'|'Accepted by Worker'|'In Progress'|'Verification Pending'|'Rework Required'|'Resolved'|'Reopened'
export type Role='citizen'|'officer'|'worker'|'admin'
export interface Entry{status:Status;at:string;by:string;note:string}
export interface Complaint{id:string;category:string;description:string;location:string;dept:string;priority:'Critical'|'High'|'Medium'|'Low';status:Status;citizen:string;lat:number;lng:number;created:string;due:string;progress?:number;evidence?:{before:string[];after:string[];note:string};photos?:string[];feedback?:{rating:number;text:string};worker?:string;history:Entry[]}
export interface User{email:string;name:string;role:Role;dept?:string;phone?:string}
export const CATEGORY_DEPT:Record<string,string>={'Road Damage / Potholes':'Road Maintenance','Garbage Accumulation':'Sanitation','Water Leakage':'Water Supply','Streetlight Failure':'Electrical','Drainage Blockage':'Drainage','Public Infrastructure Damage':'Public Infrastructure','Other':'Admin Review'}
// DEMO ONLY: frontend role switch & dummy credentials, not real authentication. Real auth/authorization must be enforced by the FastAPI backend.
export const USERS:User[]=[
 {email:'citizen@civictrack.demo',name:'Priya Raman',role:'citizen'},
 {email:'officer@civictrack.demo',name:'Officer Karthik (Sanitation)',role:'officer',dept:'Sanitation'},
 {email:'drainage.officer@civictrack.demo',name:'Officer Divya (Drainage)',role:'officer',dept:'Drainage'},
 {email:'worker@civictrack.demo',name:'Arun Kumar',role:'worker',dept:'Sanitation'},
 {email:'selvi.worker@civictrack.demo',name:'Selvi M',role:'worker',dept:'Sanitation'},
 {email:'bala.worker@civictrack.demo',name:'Bala S',role:'worker',dept:'Sanitation'},
 {email:'drainage.worker@civictrack.demo',name:'Latha V',role:'worker',dept:'Drainage'},
 {email:'admin@civictrack.demo',name:'Admin Meena',role:'admin'}
]
export const DEMO_PASSWORDS:Record<string,string>={
 'citizen@civictrack.demo':'Citizen@123',
 'officer@civictrack.demo':'Officer@123',
 'drainage.officer@civictrack.demo':'Drainage@123',
 'worker@civictrack.demo':'Worker@123',
 'selvi.worker@civictrack.demo':'Selvi@123',
 'bala.worker@civictrack.demo':'Bala@123',
 'drainage.worker@civictrack.demo':'DrainageWorker@123',
 'admin@civictrack.demo':'Admin@123'
}
export interface Worker{id:string;name:string;dept:string;skills:string[];lat:number;lng:number;available:boolean}
const W=(id:string,name:string,dept:string,skills:string[],lat:number,lng:number):Worker=>({id,name,dept,skills,lat,lng,available:true})
export const WORKERS:Worker[]=[W('W-101','Arun Kumar','Sanitation',['Garbage Accumulation'],13.05,80.25),W('W-102','Selvi M','Sanitation',['Garbage Accumulation'],13.09,80.28),W('W-103','Bala S','Sanitation',['Garbage Accumulation','Other'],13.03,80.22),W('W-104','Ravi T','Road Maintenance',['Road Damage / Potholes'],13.06,80.24),W('W-105','Kavya P','Road Maintenance',['Road Damage / Potholes'],13.1,80.27),W('W-106','Dinesh R','Water Supply',['Water Leakage'],13.02,80.23),W('W-107','Meera K','Water Supply',['Water Leakage'],13.07,80.26),W('W-108','Faisal A','Electrical',['Streetlight Failure'],13.04,80.21),W('W-109','Gopal N','Electrical',['Streetlight Failure'],13.08,80.29),W('W-110','Latha V','Drainage',['Drainage Blockage'],13.05,80.27)]
const ACTIVE:Status[]=['Assigned to Worker','Accepted by Worker','In Progress','Rework Required']
const now=()=>new Date().toLocaleString('en-IN')
const mk=(n:number,category:string,description:string,location:string,status:Status,priority:Complaint['priority'],worker?:string):Complaint=>{const t=Date.now()-(n%3===0?8:0)*864e5;return {id:'CT-'+(1000+n),category,description,location,dept:CATEGORY_DEPT[category],priority,status,worker,citizen:'citizen@civictrack.demo',lat:13.03+((n*37)%90)/1000,lng:80.22+((n*53)%80)/1000,created:new Date(t).toISOString(),due:new Date(t+({Critical:1,High:2,Medium:4,Low:7}[priority])*864e5).toISOString(),history:[{status:'Submitted',at:now(),by:'Priya Raman',note:'Complaint registered, auto-routed to '+CATEGORY_DEPT[category]},...(status==='Submitted'?[]:[{status,at:now(),by:'System',note:'Seed data'}])]}}
const SEED:Complaint[]=[mk(1,'Garbage Accumulation','Garbage pile near the bus stop, not cleared for 4 days.','Anna Nagar, Chennai','Submitted','High'),mk(2,'Garbage Accumulation','Overflowing bins at the market entrance.','T. Nagar, Chennai','Accepted','Medium'),mk(3,'Garbage Accumulation','Waste dumped on the empty plot.','Velachery, Chennai','Assigned to Worker','Low','Arun Kumar'),mk(4,'Road Damage / Potholes','Deep pothole on the main road.','Adyar, Chennai','Submitted','High'),mk(5,'Water Leakage','Pipe leaking on the street for two days.','Guindy, Chennai','Accepted','High'),mk(6,'Garbage Accumulation','Drain-side garbage cleared by team.','Mylapore, Chennai','Verification Pending','Medium','Selvi M'),mk(7,'Streetlight Failure','Three streetlights out on the service road.','Porur, Chennai','Submitted','Medium'),mk(8,'Garbage Accumulation','Garbage burning near the park.','Besant Nagar, Chennai','In Progress','High','Arun Kumar'),mk(9,'Drainage Blockage','Blocked stormwater drain causing waterlogging near the bus stand.','Kodambakkam, Chennai','Submitted','High'),mk(10,'Drainage Blockage','Open manhole cover and sewage overflow near school lane.','Saidapet, Chennai','Accepted','Critical')]
export interface Config{depts:{name:string;active:boolean}[];mapping:Record<string,string>;sla:Record<string,number>;staff:{id:string;name:string;email:string;dept:string;status:string}[]}
const CFG:Config={depts:['Road Maintenance','Sanitation','Water Supply','Electrical','Drainage','Public Infrastructure','Admin Review'].map(name=>({name,active:true})),mapping:{...CATEGORY_DEPT},sla:{Critical:1,High:2,Medium:4,Low:7},staff:[{id:'O-1',name:'Karthik S',email:'officer@civictrack.demo',dept:'Sanitation',status:'Active'},{id:'O-2',name:'Nisha R',email:'nisha@civictrack.demo',dept:'Road Maintenance',status:'Active'},{id:'O-3',name:'Imran H',email:'imran@civictrack.demo',dept:'Water Supply',status:'Active'},{id:'O-4',name:'Deepa L',email:'deepa@civictrack.demo',dept:'Electrical',status:'Pending'},{id:'O-5',name:'Divya M',email:'drainage.officer@civictrack.demo',dept:'Drainage',status:'Active'}]}
interface Ctx{cfg:Config;setCfg:(c:Config)=>void;user:User|null;login:(u:User)=>void;logout:()=>void;complaints:Complaint[];submit:(category:string,description:string,location:string,lat:number,lng:number,photos:string[])=>Complaint;feedback:(id:string,rating:number,text:string)=>void;workers:Worker[];setAvail:(n:string,a:boolean)=>void;patch:(id:string,p:Partial<Complaint>)=>void;advance:(id:string,status:Status,note?:string,worker?:string)=>void;load:(w:string)=>number;reset:()=>void}
const C=createContext<Ctx>(null!)
export const useApp=()=>useContext(C)
const read=<T,>(k:string,d:T):T=>{try{return JSON.parse(localStorage.getItem(k)||'')}catch{return d}}
export function Provider({children}:{children:ReactNode}){
 const [user,setUser]=useState<User|null>(()=>read('ct-user',null))
 const [complaints,setC]=useState<Complaint[]>(()=>read('ct-data4',SEED))
 const [workers,setW]=useState<Worker[]>(()=>read('ct-workers',WORKERS))
 useEffect(()=>{localStorage.setItem('ct-workers',JSON.stringify(workers))},[workers])
 const [cfg,setCfg]=useState<Config>(()=>read('ct-config2',CFG))
 useEffect(()=>{localStorage.setItem('ct-config2',JSON.stringify(cfg))},[cfg])
 useEffect(()=>{localStorage.setItem('ct-data4',JSON.stringify(complaints))},[complaints])
 useEffect(()=>{localStorage.setItem('ct-user',JSON.stringify(user))},[user])
 const advance:Ctx['advance']=(id,status,note='',worker)=>{toast(`${id}: ${status}`);setC(cs=>cs.map(c=>c.id===id?{...c,status,worker:worker??c.worker,history:[...c.history,{status,at:now(),by:user?.name??'System',note}]}:c))}
 const submit:Ctx['submit']=(category,description,location,lat,lng,photos)=>{const c={...mk(complaints.length+1+Math.floor(Math.random()*90),category,description,location,'Submitted','Medium'),lat,lng,photos};c.id='CT-'+(Date.now()%100000);toast('Complaint submitted');c.dept=cfg.mapping[category]??'Admin Review';c.due=new Date(Date.now()+(cfg.sla[c.priority]??4)*864e5).toISOString();c.history[0].note='Complaint registered, auto-routed to '+c.dept;setC(cs=>[c,...cs]);return c}
 const feedback=(id:string,rating:number,text:string)=>{setC(cs=>cs.map(c=>c.id===id?{...c,feedback:{rating,text}}:c));toast('Thanks for your feedback')}
 return <C.Provider value={{user,login:setUser,logout:()=>setUser(null),complaints,cfg,setCfg,submit,advance,feedback,workers,setAvail:(n,a)=>setW(ws=>ws.map(w=>w.name===n?{...w,available:a}:w)),patch:(id,p)=>setC(cs=>cs.map(c=>c.id===id?{...c,...p}:c)),load:w=>complaints.filter(c=>c.worker===w&&ACTIVE.includes(c.status)).length,reset:()=>{setC(SEED);setW(WORKERS);setCfg(CFG)}}}>{children}</C.Provider>}
