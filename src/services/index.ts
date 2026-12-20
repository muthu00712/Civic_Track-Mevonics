import {api} from './api'
import {USERS,DEMO_PASSWORDS} from '../store'
import type {Complaint,Worker,User} from '../store'
// Mock services read the demo data in localStorage. Set VITE_USE_MOCK=false to call the real API instead.
// The UI still reads the shared context store; switch it to these services when the backend exists.
const useMock=import.meta.env.VITE_USE_MOCK!=='false'
const local=async<T,>(k:string,d:T):Promise<T>=>JSON.parse(localStorage.getItem(k)||'null')??d
const get=<T,>(url:string)=>api.get<T>(url).then(r=>r.data)
export const authService={login:(email:string,password:string):Promise<User|undefined>=>useMock?Promise.resolve(USERS.find(u=>u.email===email.trim().toLowerCase()&&DEMO_PASSWORDS[u.email]===password)):api.post('/auth/login',{email,password}).then(r=>r.data)}
export const complaintService={list:():Promise<Complaint[]>=>useMock?local('ct-data4',[]):get('/complaints'),get:async(id:string):Promise<Complaint|undefined>=>useMock?(await local<Complaint[]>('ct-data4',[])).find(c=>c.id===id):get(`/complaints/${id}`),create:(c:Partial<Complaint>):Promise<Complaint>=>useMock?Promise.resolve(c as Complaint):api.post('/complaints',c).then(r=>r.data)}
export const workerService={list:():Promise<Worker[]>=>useMock?local('ct-workers',[]):get('/workers')}
export const departmentService={list:()=>useMock?local('ct-config2',{depts:[]}).then(c=>c.depts):get<{name:string;active:boolean}[]>('/departments')}
export const verificationService={get:(id:string)=>useMock?Promise.resolve({id,simulated:true}):get<{id:string;simulated:boolean}>(`/verification/${id}`)}
