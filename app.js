(()=>{
"use strict";
const $=s=>document.querySelector(s);
const main=$("#app"),panel=$("#panel"),topbar=$("#top");
const path="./";
let g,mode="demo",focus="gloves",blockStore=false,saveState="",lastChange="",editorSlot="",draft=null,imported=null,chosen=new Set(),guest=null,routeVersion=0;
let queue=Promise.resolve();
const sessionGarages=new Map();
const logo='<span class="emblem" aria-hidden="true"><i></i><i></i><i></i></span><span>MOTO<b>RPG</b></span>';
const btn=(action,label,outline="",extra="")=>`<button type="button" data-act="${action}" class="${outline}" ${extra}>${label}</button>`;
const title=s=>`<h2 id="dialog-title">${s}</h2>`;
const closeBtn=btn("close","×","close",'aria-label="Закрыть"');
const current=()=>g.sets.find(s=>s.id===g.active);
const equipped=(s)=>g.items.find(i=>i.id===current().slots[s]);
const amount=()=>gear.filter(equipped).length;
const artKey=i=>i?(known(i.slot,i.name)?.[2]||(i.slot==="gloves"?"neutral":i.slot==="bike"?"unknown-bike":i.slot)):null;
const emptyMark='<span class="emptyplus" aria-hidden="true">+</span>';
function art(i,cls=""){
 if(!i)return emptyMark;
 const key=artKey(i);
 if(key==="unknown-bike")return `<span class="bike-sign ${cls}" aria-hidden="true">◉─◉</span>`;
 return `<img class="art ${cls}" src="${path}${key}.webp" alt="" draggable="false">`;
}
function rider(){
 return `<div class="rider" role="img" aria-label="Условный персонаж, заполнено слотов ${amount()} из 5"><img src="${path}ghost.webp" alt="">${gear.filter(equipped).map(s=>`<img class="${s==="gloves"?artKey(equipped(s)):""}" src="${path}r-${s}.webp" alt="">`).join("")}</div>`;
}
function mName(i,alt="Добавить"){return esc(i?.name||alt);}
function actSlot(s,inner,cls="",act="select"){
 return `<button class="${cls} ${focus===s?"selected":""}" data-act="${act}" data-slot="${s}" aria-label="${labels[s]}: ${mName(equipped(s))}">${inner}</button>`;
}
function slotButton(s,cls="",act="select"){
 const i=equipped(s);
 return actSlot(s,`<span class="sample">${art(i)}</span><span class="slot-text"><small>${labels[s]}</small><strong>${mName(i)}</strong></span>`,cls,act);
}
function renderHeader(){
 topbar.innerHTML=`<div class="topinner"><a class="brand" href="./" aria-label="MOTORPG — все концепции">${logo}</a><div class="loc"><span>/</span> ${themes[theme]}</div><a class="all" href="./">Все концепции</a>${guest===null?btn("own",mode==="demo"?"Создать свою Оружейную":"Открыть пример","primary"):btn("own","Своя Оружейная","primary")}</div>`;
}
function modeControls(){
 return `<div class="setbar"><span class="label">Комплекты</span><div class="setbuttons">${g.sets.map(s=>btn("set",esc(s.name),s.id===g.active?"set on":"set",`data-id="${esc(s.id)}" aria-pressed="${s.id===g.active}"`)).join("")}${btn("copy","+ Копия","set add")}</div></div>`;
}
function actions(){
 return `<div class="utilities"><div class="save"><i></i><span id="saveState">${esc(saveState)}</span></div><div class="tools">${btn("share","Поделиться выбранным","primary")}${btn("file","Скачать копию гаража","secondary")}${btn("transfer","Перенос и хранение","textbtn")}</div></div>`;
}
function inspection(){
 const i=equipped(focus);
 return `<aside class="inspect"><div class="sectionline"><span class="label">Выбранный слот</span><span class="ticks"></span></div><div class="inspect-art">${art(i)}</div><div class="inspect-bottom"><small>${labels[focus]}</small><h2>${mName(i,"Свободный слот")}</h2><p>${esc(i?.color||"Условный образ категории")}</p>${btn("edit",i?"Примерить замену":"Добавить вещь","wide light")}</div></aside>`;
}
function paddock(){
 const motorcycle=equipped("bike");
 return `<div class="p-grid"><section class="p-stage"><div class="stage-meta"><span>МОЙ ПЕРСОНАЖ</span><span>${amount()} / 5 СЛОТОВ</span></div><div class="poster-name" aria-hidden="true">${esc(current().name)}</div><div class="track-ring"></div>${motorcycle?actSlot("bike",art(motorcycle),"stage-bike","edit"):""}<div class="stage-rider">${rider()}</div><div class="stagefoot"><span class="checker" aria-hidden="true"></span>${actSlot("bike",`<small>Мотоцикл</small><strong>${mName(motorcycle,"Добавить мотоцикл")}</strong>`,"bike-label","edit")}</div></section>${inspection()}</div><section class="rack"><div class="sectionline"><h2>Слоты экипировки</h2><small>Выберите вещь для примерки</small></div><div class="slots">${gear.map(s=>slotButton(s,"rack-card")).join("")}</div></section>`;
}
function bench(){
 const motorcycle=equipped("bike");
 return `<div class="bench-layout"><aside class="blueprint"><div class="sectionline"><span class="label">Сборка в сборе</span><span>${amount()} / 5</span></div><h2>${esc(current().name)}</h2><div class="blue-rider">${rider()}</div>${actSlot("bike",`${art(motorcycle)}<span><small>Мотоцикл</small><b>${mName(motorcycle)}</b></span>`,"blue-bike","edit")}</aside><section class="tabletop"><div class="sectionline"><h2>Раскладка экипировки</h2><small>Нажмите на вещь</small></div><div class="parts">${gear.map((s,n)=>actSlot(s,`<span class="part-ref">${String(n+1).padStart(2,"0")} / ${labels[s]}</span><span class="part-art">${art(equipped(s))}</span><strong>${mName(equipped(s))}</strong>`,"part part-"+s,"edit")).join("")}</div></section></div>`;
}
const deckOrder=["rider","bike","helmet","jacket","gloves","pants","boots"];
let face="rider";
function deckCard(s,side=""){
 const isRider=s==="rider",i=isRider?null:equipped(s);
 const text=isRider?esc(current().name):mName(i,"Свободный слот"),kind=isRider?"Персонаж":labels[s];
 return `<button class="collect ${side} face-${s}" data-act="card" data-slot="${s}" aria-label="${kind}: ${text}"><span class="card-head"><span>M / R</span><span>✦</span></span><span class="card-illustration">${isRider?rider():art(i)}</span><span class="card-caption"><small>${kind}</small><b>${text}</b></span></button>`;
}
function deck(){
 const idx=deckOrder.indexOf(face),prev=deckOrder[(idx+6)%7],next=deckOrder[(idx+1)%7],i=face==="rider"?null:equipped(face);
 return `<div class="deck-layout"><section class="fan"><div class="fan-halo"></div>${deckCard(prev,"left-wing")}${deckCard(next,"right-wing")}${deckCard(face,"front")}<div class="deck-nav">${btn("prev","‹","round",'aria-label="Предыдущая карта"')}<span>Карта ${idx+1} из 7</span>${btn("next","›","round",'aria-label="Следующая карта"')}</div></section><aside class="folio"><small class="label">Коллекция комплекта</small><h2>${esc(current().name)}</h2><div class="folio-list">${deckOrder.map(s=>btn("face",`<span>${s==="rider"?"Персонаж":labels[s]}</span><b>${s==="rider"?"Весь образ":mName(equipped(s))}</b>`,s===face?"active":"",`data-slot="${s}" aria-pressed="${s===face}"`)).join("")}</div>${btn(face==="rider"?"deckgear":"edit",face==="rider"?"Рассмотреть экипировку":i?"Примерить замену":"Добавить вещь","primary wide")}</aside></div>`;
}
function render(){
 if(guest!==null){renderGuest();return;}
 renderHeader();
 const names={paddock:"Оружейная",bench:"Верстак",deck:"Колода гаража"};
 const intros={paddock:"Персонаж и экипировка",bench:"Инвентарь и сборка",deck:"Карточки персонажа"};
 main.innerHTML=`<div class="intro"><div><p class="eyebrow"><span class="dash"></span>${intros[theme]} <span class="sep">/</span> ${mode==="demo"?"Пример гаража":"Свой гараж"}</p><h1>${names[theme]}</h1></div>${modeControls()}</div>${mode==="own"&&!g.items.length?`<section class="start"><div><b>С чего начнём?</b><p>Достаточно названия одной вещи или мотоцикла.</p></div>${btn("startGear","Добавить экипировку","primary")}${btn("startBike","Добавить мотоцикл","secondary")}</section>`:""}${lastChange?`<div class="change" role="status">${esc(lastChange)}</div>`:""}${theme==="paddock"?paddock():theme==="bench"?bench():deck()}<div class="legend"><span class="diamond"></span> Условные иллюстрации категорий. Названия вещей принадлежат владельцу.</div>${actions()}`;
}
function notice(s){const n=$("#notice");n.textContent=s;n.classList.add("show");clearTimeout(notice.timer);notice.timer=setTimeout(()=>n.classList.remove("show"),3600);}
function status(s){saveState=s;const el=$("#saveState");if(el)el.textContent=s;}
async function persist(){
 const by=theme+"-"+mode,snapshot=structuredClone(g),rev=routeVersion;
 sessionGarages.set(by,snapshot);
 if(blockStore){status("Изменения пока только на экране");return;}
 status("Сохраняем…");
 queue=queue.then(async()=>{
  try{await transact(by,snapshot);if(rev===routeVersion)status("Сохранено в этом браузере");}
  catch{if(rev===routeVersion)status("Изменения пока только на экране");}
 });
 await queue;
}
async function loadMode(target){
 const rev=++routeVersion;mode=target;guest=null;lastChange="";face="rider";focus="gloves";
 const key=theme+"-"+mode;let saved=sessionGarages.get(key),unavailable=false;
 if(!saved)try{saved=await transact(key);}catch{unavailable=true;}
 if(rev!==routeVersion)return;
 try{g=saved?validate(structuredClone(saved)):(target==="demo"?example():emptyGarage());}
 catch{g=target==="demo"?example():emptyGarage();unavailable=true;}
 saveState=unavailable||blockStore?"Изменения пока только на экране":saved?"Сохранено в этом браузере":target==="demo"?"Демонстрационный комплект":"Пустой гараж в этом браузере";
 render();
}
function modal(html){
 panel.innerHTML=closeBtn+html;
 if(!panel.open)panel.showModal();
}
function close(){if(panel.open)panel.close();draft=null;imported=null;}
function chooseFocus(s){focus=s;if(theme==="deck")face=s;}
function picker(s){
 editorSlot=s;chooseFocus(s);const old=equipped(s);draft=null;
 const available=[...new Set([...g.items.filter(i=>i.slot===s).map(i=>i.name),...list[s].map(i=>i[0]),...(s==="gloves"?["Перчатки из мастерской"]:[])])];
 modal(`${title(old?"Примерка":"Добавить вещь")}<p class="sub">${labels[s]} · комплект «${esc(current().name)}»</p><label class="field">Название модели<input id="model" type="text" maxlength="155" autocomplete="off" placeholder="${esc(list[s][0][0])}"></label><div id="options"></div><div class="currentline">${old?"Сейчас в комплекте: "+mName(old):"Слот свободен."}</div>${old?btn("unequip","Снять с комплекта","textbtn"):""}`);
 const input=$("#model");
 const refresh=()=>{
  const value=input.value.trim(),q=norm(value);
  const matches=q?available.filter(n=>norm(n).includes(q)):available;
  const ambiguous=q==="five"&&s==="gloves";
  $("#options").innerHTML=`<small class="label">${ambiguous?"Уточните модель FIVE":q&&matches.length?"Подходящие варианты":"Доступные варианты"}</small><div class="choices">${matches.map(n=>btn("try",`<span class="mini-art">${art(item(s,n))}</span><span><b>${esc(n)}</b><small>${known(s,n)?"Учебный каталог":"Своя модель"}</small></span>`,"choice",`data-name="${esc(n)}"`)).join("")}</div>${value&&!ambiguous&&!matches.some(n=>norm(n)===q)?btn("try",`Примерить «${esc(value)}»`,"primary wide",`data-name="${esc(value)}"`):""}${!matches.length?"<p>Точного совпадения нет. Сохраним ваше написание и покажем общий образ категории.</p>":""}`;
 };
 input.addEventListener("input",refresh);refresh();
}
function preview(name,remove=false){
 const old=equipped(editorSlot),owned=g.items.find(i=>i.slot===editorSlot&&i.name===name);
 draft=remove?null:structuredClone(owned||item(editorSlot,name));
 const card=(i,caption)=>`<div><small>${caption}</small><div class="compare-art">${art(i)}</div><b>${mName(i,"Свободный слот")}</b>${i?.color?`<span>${esc(i.color)}</span>`:""}</div>`;
 modal(`${title("Примерить замену")}<p class="sub">${labels[editorSlot]} · ${esc(current().name)}</p><div class="compare">${card(old,"Сейчас")}${card(draft,"После примерки")}</div><p>${draft&&!known(editorSlot,draft.name)?"Своя модель. Сохраним введённое название. Показан условный образ категории.":"Условные образы категорий. Изменение затронет только этот комплект."}</p>${draft?`<label class="field">Размер <small>личное поле, по желанию</small><input id="size" maxlength="55" value="${esc(draft.size)}"></label>`:""}<div class="modal-actions">${btn("apply","Применить","primary")}${btn("close","Отменить","secondary")}</div>`);
}
function shareRows(){
 return slots.filter(s=>chosen.has(s)&&equipped(s)).map(s=>{const i=equipped(s);return {slot:s,name:i.name,color:i.color};});
}
function snapshotView(rows){
 return `<div class="guest-items">${rows.map(i=>`<article><div class="guest-art">${art(i)}</div><span><small>${labels[i.slot]}</small><strong>${esc(i.name)}</strong>${i.color?`<em>${esc(i.color)}</em>`:""}</span></article>`).join("")}</div>`;
}
function share(){
 const rows=shareRows(),available=slots.filter(equipped);
 modal(`${title("Поделиться выбранным")}<p>Отметьте вещи, которые увидит получатель. В карточку входят категория, название и указанный цвет.</p><div class="checks">${available.map(s=>`<label><input type="checkbox" data-share="${s}" ${chosen.has(s)?"checked":""}>${labels[s]}</label>`).join("")||"Сначала добавьте вещь."}</div><small class="label">Что увидит получатель</small>${rows.length?snapshotView(rows):"<p>Пока ничего не выбрано.</p>"}<p>Это копия. Отозвать её нельзя. Размер и остальные вещи останутся в гараже.</p><div class="modal-actions">${btn("copyLink","Скопировать ссылку","primary",rows.length?"":"disabled")}${btn("viewLink","Гостевой экран","secondary",rows.length?"":"disabled")}</div><div id="linkout"></div>`);
}
function renderGuest(){
 renderHeader();
 main.innerHTML=`<section class="guest-page"><p class="eyebrow">MOTORPG / Гостевая карточка</p><h1>Выбранные вещи</h1>${guest===false?"<p>Ссылка повреждена. Попросите владельца прислать её ещё раз.</p>":`${snapshotView(guest)}<p>Условные иллюстрации категорий. Копия содержит вещи, которыми поделился владелец. Она сохранит этот состав при последующих изменениях гаража.</p>`}${btn("own","Открыть свой гараж","primary")}</section>`;
}
function transfer(){
 modal(`${title("Перенос и хранение")}<p>Гараж хранится в этом браузере. Для переноса скачайте личный файл и откройте его на другом устройстве.</p><div class="filebox"><b>${g.sets.length} компл. · ${g.items.length} вещей</b><small>Полная копия содержит все комплекты, размеры и личные поля.</small>${btn("download","Скачать копию гаража","primary")}</div><label class="upload">Открыть файл гаража<input id="import" type="file" accept=".json,application/json"></label><div id="importPreview"></div><details><summary>Проверки прототипа</summary><p>Режим без точных фото включён. Для всего учебного набора используются иллюстрации категорий.</p><label class="check"><input type="checkbox" id="storage-test" ${blockStore?"checked":""}> Имитировать отказ локальной записи</label><p id="testStatus">${esc(saveState)}</p></details>`);
}
async function handle(act,el){
 if(act==="close"){close();return;}
 if(act==="own"){close();const wasGuest=guest!==null;history.replaceState(null,"",location.pathname+(wasGuest||mode==="demo"?"?garage=own":""));await loadMode(wasGuest||mode==="demo"?"own":"demo");scrollTo(0,0);return;}
 if(guest!==null)return;
 if(act==="select"){chooseFocus(el.dataset.slot);render();if(theme==="paddock"&&matchMedia("(max-width: 760px)").matches)$(".inspect").scrollIntoView({block:"center"});return;}
 if(act==="startGear"){
  modal(title("Добавить экипировку")+'<p>Какую вещь добавим первой?</p><div class="choices">'+gear.map(s=>btn("edit",labels[s],"secondary",`data-slot="${s}"`)).join("")+'</div>');return;
 }
 if(act==="edit"||act==="startBike"){picker(act==="startBike"?"bike":el.dataset.slot||focus);return;}
 if(act==="try"||act==="unequip"){preview(el.dataset.name||"",act==="unequip");return;}
 if(act==="apply"){
  const prior=equipped(editorSlot),set=current();
  if(draft){
   draft.size=$("#size").value.trim();const idx=g.items.findIndex(i=>i.id===draft.id);
   if(idx<0)g.items.push(draft);else g.items[idx]=draft;
   set.slots[editorSlot]=draft.id;
  }else delete set.slots[editorSlot];
  lastChange=`${set.name} · ${labels[editorSlot]}: ${prior?.name||"Свободно"} → ${draft?.name||"Снято"}`;
  close();render();await persist();return;
 }
 if(act==="copy"){modal(`${title("Копия комплекта")}<p>Скопируем состав «${esc(current().name)}». Замены в копии сохранят исходный комплект.</p><form id="copyform"><label class="field">Название комплекта<input required id="setname" maxlength="60" value="${g.sets.some(s=>s.name==="Лето")?"Новый комплект":"Лето"}"></label><button class="primary">Создать копию</button></form>`);return;}
 if(act==="set"){
  const before=equipped("gloves")?.name;g.active=el.dataset.id;
  const next=equipped("gloves")?.name;
  lastChange=before!==next?`Перчатки в комплекте «${current().name}»: ${next||"слот свободен"}`:"";
  if(before!==next){chooseFocus("gloves");}
  render();await persist();return;
 }
 if(act==="face"||act==="deckgear"||act==="next"||act==="prev"||act==="card"){
  if(act==="card"&&el.dataset.slot===face&&face!=="rider"){picker(face);return;}
  const n=deckOrder.indexOf(face);
  face=act==="card"&&el.dataset.slot===face?"gloves":act==="deckgear"?"gloves":el.dataset.slot||deckOrder[(n+(act==="next"?1:6))%7];
  if(face!=="rider")focus=face;
  render();return;
 }
 if(act==="share"){chosen=new Set(equipped("gloves")?["gloves"]:[]);share();return;}
 if(act==="viewLink"||act==="copyLink"){
  const rows=shareRows();if(!rows.length)return;
  const link=new URL(location.pathname,location.origin);link.hash="v2="+encodeSnap(rows);
  if(act==="viewLink"){window.open(link.href,"_blank","noopener,noreferrer");return;}
  if(link.href.length>2000){download("motorpg-guest.json",{v:2,items:rows});notice("Состав слишком велик для ссылки. Скачана гостевая карточка.");return;}
  try{await navigator.clipboard.writeText(link.href);notice("Ссылка скопирована");}catch{notice("Скопируйте ссылку из поля");}
  $("#linkout").innerHTML=`<label class="field">Гостевая ссылка<input id="shareurl" readonly value="${esc(link.href)}"></label>`;$("#shareurl").select();return;
 }
 if(act==="file"||act==="transfer"){transfer();return;}
 if(act==="download"){download("motorpg-garage.json",g);notice("Копия гаража подготовлена");return;}
 if(act==="importConfirm"&&imported){
  if(mode==="own"&&(g.items.length||g.sets.length>1))download("motorpg-before-import.json",g);
  const restoring=structuredClone(imported);close();mode="own";routeVersion++;history.replaceState(null,"",location.pathname+"?garage=own");g=restoring;
  lastChange=`Восстановлено комплектов: ${g.sets.length}`;render();await persist();
 }
}
document.addEventListener("click",e=>{const el=e.target.closest("[data-act]");if(el){handle(el.dataset.act,el).catch(()=>notice("Не удалось выполнить действие. Данные остались во вкладке."));}});
document.addEventListener("submit",async e=>{
 if(e.target.id!=="copyform")return;e.preventDefault();
 const name=$("#setname").value.trim();if(!name)return;
 if(g.sets.some(s=>s.name===name)){notice("Комплект с таким именем уже есть");return;}
 const s={id:uid(),name,slots:{...current().slots}};g.sets.push(s);g.active=s.id;lastChange=`Создана копия «${name}». Выберите вещь для замены.`;close();render();await persist();
});
document.addEventListener("change",async e=>{
 const input=e.target;
 if(input.dataset.share){input.checked?chosen.add(input.dataset.share):chosen.delete(input.dataset.share);share();return;}
 if(input.id==="storage-test"){blockStore=input.checked;if(blockStore)status("Изменения пока только на экране");else await persist();$("#testStatus").textContent=saveState;render();return;}
 if(input.id!=="import"||!input.files.length)return;
 try{
  const f=input.files[0];if(f.size>750000)throw Error("Файл слишком большой.");
  const data=JSON.parse(await f.text());
  if(data.v===2&&Array.isArray(data.items)){const rows=decodeSnap(encodeSnap(data.items));close();guest=rows;render();return;}
  imported=validate(data);
  const own=mode==="own"?g:sessionGarages.get(theme+"-own")||await transact(theme+"-own").catch(()=>null);
  const existing=own&&Boolean(own.items.length||own.sets.length>1);
  if(existing&&mode==="demo"){close();await loadMode("own");imported=validate(data);transfer();}
  $("#importPreview").innerHTML=`<div class="filebox"><b>${imported.sets.map(s=>esc(s.name)).join(" · ")}</b><small>${imported.items.length} вещей. ${existing?"Перед заменой скачаем копию текущего гаража.":"Открыть все комплекты в своём гараже."}</small>${btn("importConfirm",existing?"Скачать прежний и заменить":"Восстановить гараж","primary")}</div>`;
 }catch(err){imported=null;$("#importPreview").textContent=err instanceof SyntaxError?"Файл не читается как JSON. Гараж сохранён.":err.message;}
});
function boot(){
 if(location.hash.startsWith("#v2=")){try{guest=decodeSnap(location.hash.slice(4));}catch{guest=false;}render();return;}
 loadMode(new URLSearchParams(location.search).get("garage")==="own"?"own":"demo");
}
let touchStart=null;
main.addEventListener("touchstart",event=>{
 const stage=event.target.closest(".fan");
 touchStart=stage ? [event.touches[0].clientX,event.touches[0].clientY] : null;
},{passive:true});
main.addEventListener("touchend",event=>{
 if(!touchStart)return;
 const dx=event.changedTouches[0].clientX-touchStart[0],dy=event.changedTouches[0].clientY-touchStart[1];touchStart=null;
 if(Math.abs(dx)>48&&Math.abs(dx)>2*Math.abs(dy)){event.preventDefault();handle(dx<0?"next":"prev",main);}
},{passive:false});
addEventListener("hashchange",boot);boot();

})();
