"use strict";
const theme=document.body.dataset.theme;
const themes={paddock:"Пит-лейн",bench:"Верстак",deck:"Колода гаража"};
const labels={bike:"Мотоцикл",helmet:"Шлем",jacket:"Куртка",gloves:"Перчатки",pants:"Брюки",boots:"Ботинки"};
const slots=Object.keys(labels), gear=slots.slice(1);
const list={
 bike:[["Triumph Speed Triple 1050 R, 2016","Белый","bike"]],
 helmet:[["Arai Quantic","","helmet"]],
 jacket:[["LS2 Apex","","jacket"]],
 gloves:[["FIVE RFX1","Чёрно-белые","sport"],["Held Sambia","Чёрные","short"],["FIVE RSX","","neutral"]],
 pants:[["LS2 MP156 Travel","","pants"]],
 boots:[["TCX Street 3 WP","","boots"]]
};
const uid=()=>crypto.randomUUID();
const esc=s=>String(s??"").replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]));
const norm=s=>s.trim().toLowerCase().replace(/ё/g,"е").replace(/[,\s-]+/g," ").trim();
const known=(slot,name)=>list[slot].find(a=>norm(a[0])===norm(name));
function item(slot,name,size=""){
 const row=known(slot,name);
 return {id:uid(),slot,name,size,color:row?.[1]||""};
}
function emptyGarage(){
 const set={id:uid(),name:"Город",slots:{}};
 return {format:"motorpg-lab-garage",version:1,active:set.id,sets:[set],items:[]};
}
function example(){
 const g=emptyGarage();
 for(const s of slots){
  const i=item(s,list[s][0][0],s==="gloves"?"L/10":"");
  g.items.push(i);g.sets[0].slots[s]=i.id;
 }
 return g;
}
function validText(x,max=155){return typeof x==="string"&&x.length<=max;}
function validate(g){
 if(!g||g.format!=="motorpg-lab-garage"||g.version!==1||!Array.isArray(g.items)||g.items.length>500||!Array.isArray(g.sets)||!g.sets.length||g.sets.length>90)throw Error("Неизвестный формат копии гаража.");
 const byId=new Map();
 for(const i of g.items){
  if(!i||!slots.includes(i.slot)||!validText(i.name)||!i.name.trim()||!validText(i.id,80)||!validText(i.size,55)||!validText(i.color,55)||byId.has(i.id))throw Error("Проверьте файл: повреждена запись вещи.");
  byId.set(i.id,i);
 }
 const ids=new Set();
 for(const s of g.sets){
  if(!s||!validText(s.name,60)||!s.name.trim()||!validText(s.id,80)||ids.has(s.id)||!s.slots||typeof s.slots!=="object"||Array.isArray(s.slots))throw Error("Проверьте состав комплектов.");
  ids.add(s.id);
  for(const [slot,id]of Object.entries(s.slots))if(!slots.includes(slot)||byId.get(id)?.slot!==slot)throw Error("В комплекте есть неизвестная вещь.");
 }
 if(!ids.has(g.active))throw Error("Отсутствует активный комплект.");
 return g;
}
function encodeSnap(rows){
 const bytes=new TextEncoder().encode(JSON.stringify({v:2,items:rows}));
 return btoa(Array.from(bytes,x=>String.fromCharCode(x)).join("")).replaceAll("+","-").replaceAll("/","_").replace(/=+$/,"");
}
function decodeSnap(data){
 if(data.length>10000)throw Error();
 const json=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(data.replaceAll("-","+").replaceAll("_","/")),x=>x.charCodeAt(0))));
 if(json.v!==2||!Array.isArray(json.items)||!json.items.length||json.items.length>6)throw Error();
 const seen=new Set();
 return json.items.map(i=>{
  if(!slots.includes(i.slot)||seen.has(i.slot)||!validText(i.name)||!i.name.trim()||!validText(i.color,55))throw Error();
  seen.add(i.slot);return {slot:i.slot,name:i.name,color:i.color};
 });
}
let dbPromise;
function openDB(){
 if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{
  const req=indexedDB.open("motorpg-design-lab-v1",1);
  req.onupgradeneeded=()=>req.result.createObjectStore("garages");
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
 });
 return dbPromise;
}
async function transact(key,value){
 const db=await openDB();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction("garages",value===undefined?"readonly":"readwrite");
  const store=tx.objectStore("garages"),req=value===undefined?store.get(key):store.put(value,key);
  tx.oncomplete=()=>resolve(req.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
 });
}
function download(name,data){
 const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"})),a=document.createElement("a");
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);
}
