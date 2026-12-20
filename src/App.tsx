import {BrowserRouter,Routes,Route,Navigate,useParams} from 'react-router-dom'
import type {ComponentType} from 'react'
import {Provider,useApp} from './store'
import {ToastHost} from './components/ui'
import Admin from './pages/admin/Admin'
import Officer from './pages/department/Officer'
import Worker from './pages/worker/Worker'
import Citizen from './pages/citizen/Citizen'
import {Shell,NAV} from './layouts/Shell'
import {PublicLayout,Landing,About,How,Features,Contact,Register} from './pages/public/Public'
import Login from './pages/public/Login'
function Portal(){
 const {role,tab,id}=useParams();const {user}=useApp()
 if(!user)return <Navigate to="/login"/>
 if(role!==user.role)return <Navigate to={`/${user.role}/${NAV[user.role][0].to}`}/>
 const t=tab??NAV[user.role][0].to;const V:ComponentType<{tab:string;id?:string}>={citizen:Citizen,officer:Officer,worker:Worker,admin:Admin}[user.role]
 return <Shell tab={({complaint:user.role==='officer'?'all':'complaints',task:'tasks'} as Record<string,string>)[t]??t}><V tab={t} id={id}/></Shell>}
export default function App(){return <Provider><ToastHost/><BrowserRouter><Routes><Route path="/login" element={<Login/>}/><Route path="/:role/:tab?/:id?" element={<Portal/>}/><Route element={<PublicLayout/>}><Route index element={<Landing/>}/><Route path="about" element={<About/>}/><Route path="how-it-works" element={<How/>}/><Route path="features" element={<Features/>}/><Route path="contact" element={<Contact/>}/><Route path="register" element={<Register/>}/></Route><Route path="*" element={<Navigate to="/"/>}/></Routes></BrowserRouter></Provider>}
