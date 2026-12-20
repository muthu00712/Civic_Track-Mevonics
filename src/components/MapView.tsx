import {useEffect,useRef} from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
export const STATUS_COLOR=(s:string)=>s==='Resolved'?'#16A34A':s==='Rejected'?'#64748B':s==='Submitted'||s==='Reopened'?'#DC2626':s==='Verification Pending'?'#2563EB':'#F59E0B'
export interface Pin{id:string;lat:number;lng:number;label:string;color:string}
const esc=(t:string)=>t.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
export const Legend=()=><div className="flex flex-wrap gap-3 text-xs mt-2">{[['Submitted or reopened','#DC2626'],['In progress','#F59E0B'],['Awaiting verification','#2563EB'],['Resolved','#16A34A']].map(([l,c])=><span key={l} className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-full" style={{background:c}}/>{l}</span>)}</div>
export function MapView({pins=[],pick,onPick,height=260,heat}:{heat?:boolean;pins?:Pin[];pick?:[number,number]|null;onPick?:(lat:number,lng:number)=>void;height?:number}){
 const el=useRef<HTMLDivElement>(null),map=useRef<L.Map>(),layer=useRef<L.LayerGroup>(),cb=useRef(onPick);cb.current=onPick
 useEffect(()=>{const m=L.map(el.current!).setView([13.0827,80.2707],12);L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap contributors',maxZoom:19}).addTo(m);layer.current=L.layerGroup().addTo(m);map.current=m;m.on('click',e=>cb.current?.(e.latlng.lat,e.latlng.lng));return()=>{m.remove()}},[])
 const key=JSON.stringify([pins,pick,heat])
 useEffect(()=>{const g=layer.current!;g.clearLayers();pins.forEach(p=>{if(heat)L.circle([p.lat,p.lng],{radius:800,stroke:false,fillColor:'#DC2626',fillOpacity:.12}).addTo(g);L.circleMarker([p.lat,p.lng],{radius:8,color:'#fff',weight:2,fillColor:p.color,fillOpacity:1}).bindPopup(`<b>${esc(p.id)}</b><br>${esc(p.label)}`).addTo(g)})
  if(pick){const mk=L.marker(pick,{draggable:true,icon:L.divIcon({className:'',html:'<div style="width:18px;height:18px;border-radius:50%;background:#2563EB;border:3px solid #fff;box-shadow:0 0 0 2px #2563EB"></div>',iconSize:[18,18],iconAnchor:[9,9]})}).addTo(g);mk.on('dragend',()=>{const l=mk.getLatLng();cb.current?.(l.lat,l.lng)});map.current!.setView(pick,15)}
  else if(pins.length===1)map.current!.setView([pins[0].lat,pins[0].lng],15)},[key])
 return <div ref={el} style={{height}} className="rounded-xl border border-slate-200 z-0"/>}
