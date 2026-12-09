const $ = (s, r=document) => r.querySelector(s);
const state = { me:null, family:null, spaces:[], activeSpace:null, page:"dashboard", bookmarks:[], notes:[], awake:[], awakeMembers:[], awakeSettings:{bedtime:"",timeZone:"Europe/Berlin"} };
const DEFAULT_WIDGETS = ["clock","quicknote","vault","spaces","weather","awake","network","tasks","board","phonebook","smarthome","relax"];
const WIDGETS = {
  clock:["◷","Uhr & Datum","Deine lokale Zeit"],
  quicknote:["▤","Schnellnotiz","Notizen für später"],
  vault:["◈","WebVault","Deine gespeicherten Links"],
  spaces:["▦","Deine Spaces","Deine persönlichen Bereiche"],
  family:["⌂","Familien-Hub","Gemeinsam organisiert"],
  weather:["☀","Wetter","Aktuelles Wetter für deine Stadt"],
  awake:["☼","Awake-Log","Dein täglicher Check-in"],
  network:["⌁","Verbindung","Internetstatus dieses Geräts"],
  tasks:["✓","Familien-Aufgaben","Offene Aufgaben im Überblick"],
  board:["▤","Pinnwand","Neueste Familiennachricht"],
  phonebook:["☎","Telefonbuch","Geteilte Familiennummern"],
  smarthome:["⌂","Smart Home","Noch nicht verfügbar"],
  relax:["●","Relax-Hub","Eine kleine Pause für Kopf und Alltag"]
};
const WALLPAPERS = {
 plain:{label:"Ohne Wallpaper",value:"none"},
 aurora:{label:"Aurora",value:"radial-gradient(ellipse at 15% 10%, #315a7a88, transparent 48%), radial-gradient(ellipse at 85% 15%, #7652a588, transparent 45%), var(--bg)"},
 sunset:{label:"Sunset",value:"radial-gradient(ellipse at 10% 90%, #b75d5088, transparent 48%), radial-gradient(ellipse at 90% 10%, #b78b4d77, transparent 45%), var(--bg)"},
 forest:{label:"Forest",value:"radial-gradient(ellipse at 15% 10%, #356b4d88, transparent 50%), radial-gradient(ellipse at 90% 90%, #315b6788, transparent 48%), var(--bg)"}
};
const THEMES = {
  dark:{label:"Midnight",vars:["#0c0f16","#141925","#191f2d","#252d3d","#f1f4fb","#929bad"]},
  light:{label:"Cloud",vars:["#f1f3f8","#ffffff","#f7f8fb","#dfe3ec","#202638","#6d7688"]},
  ocean:{label:"Ocean",vars:["#071923","#0d2633","#123342","#244656","#e8f6fb","#93b6c4"]},
  forest:{label:"Forest",vars:["#101a15","#1a2920","#22352a","#344a3b","#eff8f0","#a4b9a8"],
  }
};
const api = async (url, options={}) => {
  const res = await fetch(url, {credentials:"same-origin",...options,headers:{"Content-Type":"application/json",...(options.headers||{})}});
  const data = await res.json().catch(()=>({error:"Ungültige Serverantwort"}));
  if (!res.ok) throw new Error(data.error || `Fehler ${res.status}`);
  return data;
};
const post = (url, body={}) => api(url,{method:"POST",body:JSON.stringify(body)});
function toast(msg){const el=$("#toast");el.textContent=msg;el.classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove("show"),2600)}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function parseConfig(s){try{return JSON.parse(s?.config||"{}")}catch{return {}}}
function isMainSpace(s){return !!s && state.spaces.length>0 && s.id===state.spaces[0].id}
function renderProfileAvatars(){
 const avatar=state.me?.avatar||"";
 for(const el of [$("#userAvatar"),$("#topAvatar")]){if(!el)continue;el.textContent="";el.style.background=state.me?.profileAccent||"var(--accent)";el.style.color="#11172a";if(avatar.startsWith("https://")){const img=document.createElement("img");img.src=avatar;img.alt="";img.referrerPolicy="no-referrer";img.className="profile-avatar-image";el.append(img)}else el.textContent=avatar||((state.me?.displayName||"M")[0].toUpperCase());}
}
function showAuth(){$("#authView").hidden=false;$("#appView").hidden=true}
function showApp(){$("#authView").hidden=true;$("#appView").hidden=false}
function switchAuth(panel){$("#loginPanel").hidden=panel!=="login";$("#setupPanel").hidden=panel!=="setup"}
$("#showSetup").addEventListener("click",()=>switchAuth("setup"));
$("#showLogin").addEventListener("click",()=>switchAuth("login"));
$("#loginForm").addEventListener("submit",async e=>{e.preventDefault();try{await post("/api/auth/login",Object.fromEntries(new FormData(e.currentTarget)));await boot()}catch(err){toast(err.message)}});
$("#setupForm").addEventListener("submit",async e=>{e.preventDefault();try{await post("/api/auth/setup",Object.fromEntries(new FormData(e.currentTarget)));toast("Familien-Hub erstellt!");await boot()}catch(err){toast(err.message)}});
$("#logoutBtn").addEventListener("click",async()=>{try{await post("/api/auth/logout");state.me=null;showAuth();toast("Abgemeldet")}catch(e){toast(e.message)}});
$("#menuBtn").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
$("#addSpaceBtn").addEventListener("click",()=>spaceDialog());
$("#customizeBtn").addEventListener("click",()=>settingsDialog());
$("#topAvatar").addEventListener("click",()=>settingsDialog());
$("#modalClose").addEventListener("click",()=>$("#modal").close());
document.addEventListener("click",e=>{const nav=e.target.closest("[data-page]");if(nav){state.page=nav.dataset.page;renderPage();$("#sidebar").classList.remove("open")}});
async function boot(){
  try{
    const data=await api("/api/auth/me");state.me=data.user;state.family=data.family;
    state.spaces=await api("/api/spaces").then(x=>x.spaces);
    $("#familyName").textContent=state.family.name;$("#userName").textContent=state.me.displayName;
    $("#userRole").textContent=state.me.role==="admin"?"Administrator":"Mitglied";
    renderProfileAvatars();
    $("#usersNav").hidden=state.me.role!=="admin";showApp();
    if(!state.activeSpace||!state.spaces.some(s=>s.id===state.activeSpace))state.activeSpace=state.spaces[0]?.id||null;
    renderSpaces();renderPage();
  }catch(e){showAuth()}
}
function renderSpaces(){
 const el=$("#spaceList");
 el.innerHTML=state.spaces.map(s=>`<div class="space-row"><button class="space-item ${s.id===state.activeSpace?"active":""}" data-space="${esc(s.id)}"><span class="space-symbol">${s.visibility==="family"?"◉":"◈"}</span><span class="space-name">${esc(s.name)}</span></button>${s.ownerId===state.me?.id||s.ownerId===state.me?.userId||s.ownerId===state.me?.user_id?`<button class="space-delete" type="button" data-delete-space="${esc(s.id)}" aria-label="Space ${esc(s.name)} entfernen" title="Space entfernen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M5 7l1 14h12l1-14M9 7V4h6v3"/></svg></button>`:""}</div>`).join("");
 el.querySelectorAll("[data-space]").forEach(b=>b.addEventListener("click",()=>{state.activeSpace=b.dataset.space;state.page="dashboard";renderSpaces();renderPage();$("#sidebar").classList.remove("open")}));
 el.querySelectorAll("[data-delete-space]").forEach(b=>b.addEventListener("click",()=>{const space=state.spaces.find(s=>s.id===b.dataset.deleteSpace);if(space)confirmRemoveSpace(space)}));
}
function confirmRemoveSpace(space){
 modal("Space entfernen",`<p class="muted">Möchtest du den Space <strong>${esc(space.name)}</strong> wirklich dauerhaft entfernen? Diese Aktion kann nicht rückgängig gemacht werden.</p><button class="button soft" type="button" id="cancelSpaceDelete">Abbrechen</button>`,"Space entfernen",async()=>{
  await api("/api/spaces",{method:"DELETE",body:JSON.stringify({id:space.id})});
  state.spaces=(await api("/api/spaces")).spaces;
  if(state.activeSpace===space.id)state.activeSpace=state.spaces[0]?.id||null;
  renderSpaces();renderPage();toast("Space entfernt");
 });
 $("#cancelSpaceDelete").onclick=()=>$("#modal").close();
}
function heading(title,subtitle,action=""){return `<div class="section-head"><div><h1>${title}</h1><div class="muted-small">${subtitle}</div></div>${action}</div>`}
function active(){return state.spaces.find(s=>s.id===state.activeSpace)}
function applyAppearance(cfg){
 const theme=THEMES[cfg.theme]||THEMES.dark;
 const root=document.documentElement;
 ["--bg","--panel","--panel2","--line","--text","--muted"].forEach((k,i)=>root.style.setProperty(k,theme.vars[i]));
 const wallpaper=WALLPAPERS[cfg.wallpaper]?.value;
 root.style.setProperty("--wallpaper",wallpaper&&cfg.wallpaper!=="plain"?wallpaper:"var(--bg)");
 const accent=cfg.accent||"#8b9cff";
 root.style.setProperty("--accent",accent);
 root.style.setProperty("--accent-soft",hexToRgba(accent,.16));
 root.style.setProperty("--accent-border",hexToRgba(accent,.38));
 document.body.dataset.theme=cfg.theme||"dark";
}
function hexToRgba(hex,a){const h=String(hex).replace("#","");if(!/^[0-9a-f]{6}$/i.test(h))return `rgba(139,156,255,${a})`;const n=parseInt(h,16);return `rgba(${n>>16},${(n>>8)&255},${n&255},${a})`}
function renderPage(){
 const titles={dashboard:"Dashboard",vault:"WebVault",notes:"Notes",users:"Benutzer",settings:"Einstellungen",board:"Familien-Pinnwand",tasks:"Aufgaben",phonebook:"Telefonbuch",relax:"Relax-Hub"};
 $("#pageTitle").textContent=titles[state.page]||"Dashboard";
 document.querySelectorAll(".page-tabs [data-page]").forEach(button=>button.classList.toggle("active",button.dataset.page===state.page));
 if(state.page==="dashboard")renderDashboard();else if(state.page==="vault")renderVault();else if(state.page==="notes")renderNotes();else if(state.page==="users")renderUsers();else if(state.page==="board")renderFamilyBoard();else if(state.page==="tasks")renderFamilyTasks();else if(state.page==="phonebook")renderPhonebook();else if(state.page==="relax")renderRelaxHub();else renderSettings();
}
function renderDashboard(){
 const s=active();
 if(!s){$("#content").innerHTML=heading("Dein Dashboard","Erstelle deinen ersten Space.")+`<div class="empty-state"><b>Noch kein Space vorhanden</b><button class="button primary" id="emptySpace">Space erstellen</button></div>`;$("#emptySpace").onclick=spaceDialog;return}
 const cfg=parseConfig(s);applyAppearance(cfg);
 const widgets=(Array.isArray(cfg.widgets)&&cfg.widgets.length?cfg.widgets:DEFAULT_WIDGETS).filter(w=>WIDGETS[w]&&(w!=="awake"||isMainSpace(s)));
 $("#content").innerHTML=`<div class="welcome-row"><div><p class="eyebrow">${esc(s.name.toUpperCase())} · ${s.visibility==="family"?"FAMILIENBEREICH":"PERSÖNLICHER BEREICH"}</p><h1>Hallo, ${esc(state.me.displayName)}.</h1><p class="muted">Dein Space. Deine Regeln. Dein Überblick.</p></div><button class="button soft" id="customizeInline">✦ Space anpassen</button></div><div class="widget-grid" id="widgetGrid"></div>`;
 $("#customizeInline").onclick=settingsDialog;
 const grid=$("#widgetGrid");
 grid.innerHTML=widgets.map((w,i)=>widgetMarkup(w,i)).join("");
 bindWidgetActions();
 enableWidgetDrag(grid,widgets);
 const tick=()=>{const d=new Date(),t=$("#clockValue"),dt=$("#clockDate");if(t)t.textContent=d.toLocaleTimeString(document.documentElement.lang==="de"?"de-DE":"en-US",{hour:"2-digit",minute:"2-digit"});if(dt)dt.textContent=d.toLocaleDateString(document.documentElement.lang==="de"?"de-DE":"en-US",{weekday:"long",day:"numeric",month:"long",year:"numeric"})};
 tick();clearInterval(window.clockTimer);window.clockTimer=setInterval(tick,1000);
}
function widgetMarkup(w,i){
 const m=WIDGETS[w];let body="";
 if(w==="clock")body=`<div class="widget-value" id="clockValue">--:--</div><div class="widget-sub" id="clockDate"></div>`;
 else if(w==="weather")body=`<div class="widget-value" id="weatherValue">Wetter laden …</div><div class="widget-sub" id="weatherSub">Stadt in den Einstellungen festlegen</div><button class="widget-action" data-widget="weather">Ort einstellen ↗</button>`;
 else if(w==="awake")body=`<div class="widget-value" id="awakeValue">Dein Tages-Check-in</div><div class="widget-sub" id="awakeSub">Wie bist du heute gestartet?</div><div class="awake-members-head">Familienstatus heute</div><div class="awake-members" id="awakeMembers"><div class="muted-small">Lade Status …</div></div><button class="widget-action" data-widget="awake">Eigenen Status ändern ↗</button>`;
 else if(w==="network")body=`<div class="widget-value" id="networkValue">Prüfe …</div><div class="widget-sub" id="networkSub">Internetverbindung dieses Geräts</div>`;
 else if(w==="tasks")body=`<div class="widget-value" id="tasksWidgetValue">Lade …</div><div class="widget-sub" id="tasksWidgetSub">Offene Familien-Aufgaben</div><button class="widget-action" data-widget="tasks">Aufgaben öffnen →</button>`;
 else if(w==="board")body=`<div class="widget-value" id="boardWidgetValue">Lade …</div><div class="widget-sub" id="boardWidgetSub">Neueste Nachricht</div><button class="widget-action" data-widget="board">Pinnwand öffnen →</button>`;
 else if(w==="phonebook")body=`<div class="widget-value" id="phonebookWidgetValue">Lade …</div><div class="widget-sub" id="phonebookWidgetSub">Geteilte Einträge</div><button class="widget-action" data-widget="phonebook">Telefonbuch öffnen →</button>`;
 else if(w==="relax")body=`<div class="widget-value">Zeit zum Durchatmen</div><div class="widget-sub">Atemübungen und ruhige Einschlafbegleitung – ganz ohne Leistungsdruck.</div><button class="widget-action" data-widget="relax">Relax-Hub öffnen →</button>`;
 else if(w==="smarthome")body=`<div class="widget-value">Deaktiviert</div><div class="widget-sub">Smart-Home-Anbindung ist noch nicht verfügbar. Hier erscheint später die Geräteübersicht.</div><button class="widget-action" type="button" disabled>Demnächst verfügbar</button>`;
 else body=`<div class="widget-value">${w==="vault"?"Deine Links":w==="spaces"?state.spaces.length+" Spaces":w==="quicknote"?"Gedanken festhalten":"Gemeinsam"}</div><div class="widget-sub">${m[2]}</div><button class="widget-action" data-widget="${w}">${w==="vault"?"WebVault öffnen":w==="quicknote"?"Notiz erstellen":w==="spaces"?"Spaces ansehen":"Öffnen"} →</button>`;
 return `<article class="widget ${i===0?"wide":""}" draggable="true" data-widget-card="${w}"><div class="widget-head"><span>${m[1]}</span><span class="widget-tools"><span class="drag-handle" title="Ziehen zum Verschieben">⠿</span><span class="widget-icon">${m[0]}</span></span></div>${body}</article>`;
}
function enableWidgetDrag(grid,widgets){
 let dragging=null;
 grid.querySelectorAll("[data-widget-card]").forEach(card=>{
  card.addEventListener("dragstart",e=>{dragging=card.dataset.widgetCard;card.classList.add("dragging");e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",dragging)});
  card.addEventListener("dragend",()=>{card.classList.remove("dragging");grid.querySelectorAll(".drag-over").forEach(x=>x.classList.remove("drag-over"));dragging=null});
  card.addEventListener("dragover",e=>{e.preventDefault();if(card.dataset.widgetCard!==dragging)card.classList.add("drag-over")});
  card.addEventListener("dragleave",()=>card.classList.remove("drag-over"));
  card.addEventListener("drop",async e=>{e.preventDefault();card.classList.remove("drag-over");const from=widgets.indexOf(dragging),to=widgets.indexOf(card.dataset.widgetCard);if(from<0||to<0||from===to)return;const next=[...widgets];next.splice(to,0,next.splice(from,1)[0]);const cfg=parseConfig(active());cfg.widgets=next;try{await saveConfig(cfg,false);renderDashboard();toast("Widget-Reihenfolge gespeichert")}catch(err){toast(err.message)}});
 });
}
function bindWidgetActions(){
 $("#widgetGrid").querySelectorAll("[data-widget]").forEach(b=>b.addEventListener("click",()=>{const w=b.dataset.widget;if(w==="vault"){state.page="vault";renderPage()}else if(w==="quicknote")noteDialog();else if(w==="weather")weatherDialog();else if(w==="awake")awakeDialog();else if(w==="network")updateNetworkStatus();else if(w==="tasks"||w==="board"||w==="phonebook"||w==="relax"){state.page=w==="tasks"?"tasks":w==="board"?"board":w==="phonebook"?"phonebook":"relax";renderPage()}else toast("Deine Spaces findest du links.")}));
 const cfg=parseConfig(active());if(cfg.widgets?.includes("weather"))loadWeather(cfg.weatherCity||"");
 if(cfg.widgets?.includes("network")){updateNetworkStatus();clearInterval(window.networkTimer);window.networkTimer=setInterval(updateNetworkStatus,20000);}
 if(cfg.widgets?.includes("tasks"))loadTaskWidget();
 if(cfg.widgets?.includes("board"))loadBoardWidget();
 if(cfg.widgets?.includes("phonebook"))loadPhonebookWidget();
 clearInterval(window.awakeTimer);
 if(cfg.widgets?.includes("awake")&&isMainSpace(active())){
  loadTodayAwake();
  window.awakeTimer=setInterval(()=>{if($("#awakeMembers"))loadTodayAwake()},30000);
 }
}

async function loadTaskWidget(){try{const d=await api("/api/family-tasks");const open=(d.tasks||[]).filter(t=>!t.done).length;const v=$("#tasksWidgetValue"),s=$("#tasksWidgetSub");if(v)v.textContent=String(open);if(s)s.textContent=open===1?"1 Aufgabe offen":`${open} Aufgaben offen`}catch{const v=$("#tasksWidgetValue");if(v)v.textContent="Nicht verfügbar"}}
async function loadBoardWidget(){try{const d=await api("/api/family-board");const latest=d.posts?.[0];const v=$("#boardWidgetValue"),s=$("#boardWidgetSub");if(v)v.textContent=latest?latest.title:"Noch leer";if(s)s.textContent=latest?`Von ${latest.author||"Familienmitglied"} · ${new Date(latest.createdAt).toLocaleDateString(document.documentElement.lang==="de"?"de-DE":"en-US")}`:"Noch keine Familiennachrichten"}catch{const v=$("#boardWidgetValue");if(v)v.textContent="Nicht verfügbar"}}
async function loadPhonebookWidget(){try{const d=await api("/api/phonebook");const n=(d.entries||[]).length;const v=$("#phonebookWidgetValue"),s=$("#phonebookWidgetSub");if(v)v.textContent=String(n);if(s)s.textContent=n===1?"1 Nummer geteilt":`${n} Nummern geteilt`}catch{const v=$("#phonebookWidgetValue");if(v)v.textContent="Nicht verfügbar"}}
async function updateNetworkStatus(){
 const value=$("#networkValue"),sub=$("#networkSub");if(!value)return;
 if(!navigator.onLine){value.textContent="Offline";if(sub)sub.textContent="Dieses Gerät meldet keine Netzwerkverbindung.";return}
 try{const response=await fetch("/api/auth/me",{credentials:"same-origin",cache:"no-store"});if(!response.ok)throw new Error("Server nicht erreichbar");value.textContent="Online";if(sub)sub.textContent="MaguSpace-Server ist erreichbar."}
 catch{value.textContent="Eingeschränkt";if(sub)sub.textContent="Netzwerk vorhanden, MaguSpace-Server nicht erreichbar."}
}
window.addEventListener("online",updateNetworkStatus);window.addEventListener("offline",updateNetworkStatus);
async function loadWeather(city){
 if(!city){const v=$("#weatherValue");if(v)v.textContent="Ort festlegen";return}
 const val=$("#weatherValue"),sub=$("#weatherSub");if(val)val.textContent="Lade Wetter …";
 try{
  const geo=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=${document.documentElement.lang==="de"?"de":"en"}&format=json`).then(r=>r.json());
  if(!geo.results?.length)throw new Error("Stadt nicht gefunden");
  const place=geo.results[0];
  const d=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`).then(r=>r.json());
  if(val)val.textContent=`${Math.round(d.current.temperature_2m)} °C`;
  if(sub)sub.textContent=document.documentElement.lang==="de"?`${place.name} · ${weatherLabel(d.current.weather_code)} · gefühlt ${Math.round(d.current.apparent_temperature)} °C · Wind ${Math.round(d.current.wind_speed_10m)} km/h`:`${place.name} · ${weatherLabel(d.current.weather_code)} · feels like ${Math.round(d.current.apparent_temperature)} °C · wind ${Math.round(d.current.wind_speed_10m)} km/h`;
 }catch(e){if(val)val.textContent="Wetter nicht verfügbar";if(sub)sub.textContent=e.message}
}
function weatherLabel(code){const en=document.documentElement.lang!=="de";if(code===0)return en?"Clear":"Klar";if([1,2,3].includes(code))return en?"Cloudy":"Bewölkt";if([45,48].includes(code))return en?"Fog":"Nebel";if([51,53,55,61,63,65,80,81,82].includes(code))return en?"Rain":"Regen";if([71,73,75,85,86].includes(code))return en?"Snow":"Schnee";if([95,96,99].includes(code))return en?"Thunderstorm":"Gewitter";return en?"Weather":"Wetter"}
window.addEventListener("maguspace:languagechange",()=>{const cfg=parseConfig(active());if(cfg.widgets?.includes("weather"))loadWeather(cfg.weatherCity||"")});
async function loadTodayAwake(){
 try{
  const today=new Intl.DateTimeFormat("en-CA").format(new Date());
  const d=await api(`/api/awake?spaceId=${encodeURIComponent(active().id)}&date=${today}`);
  state.awake=d.logs||[];state.awakeMembers=d.members||[];state.awakeSettings=d.settings||{bedtime:"",timeZone:"Europe/Berlin"};
  const entry=state.awake.find(x=>x.logDate===today);
  const v=$("#awakeValue"),s=$("#awakeSub"),list=$("#awakeMembers");
  if(v)v.textContent=entry?`Dein Status: ${entry.wakeStatus==="awake"?"Wach":"Schläft"}`:"Dein Status: Noch offen";
  if(s)s.textContent=entry?`Schlaf ${entry.sleepQuality}/5 · Stimmung ${entry.mood}/5 (nur für dich)`:"Setze deinen Status mit einem Check-in.";
  if(list)list.innerHTML=state.awakeMembers.map(member=>{
   const status=member.wakeStatus==="awake"?"Wach":member.wakeStatus==="sleepy"?"Schläft":"Noch kein Status";
   const cls=member.wakeStatus==="awake"?"is-awake":member.wakeStatus==="sleepy"?"is-sleepy":"is-unknown";
   return `<div class="awake-member"><span class="awake-member-name">${esc(member.displayName)}</span><span class="awake-member-status ${cls}">${status}</span></div>`;
  }).join("")||'<div class="muted-small">Noch keine Familienmitglieder vorhanden.</div>';
 }catch(e){const s=$("#awakeSub");if(s)s.textContent=e.message}
}
async function renderVault(){
 $("#content").innerHTML=heading("WebVault","Deine gespeicherten Webseiten und Fundstücke.",`<button class="button primary" id="addBookmark">＋ Link speichern</button>`)+`<div class="item-list" id="bookmarkList"><div class="empty-state">Lade deine Sammlung …</div></div>`;
 $("#addBookmark").onclick=bookmarkDialog;
 try{const data=await api("/api/bookmarks");state.bookmarks=data.bookmarks;$("#bookmarkList").innerHTML=state.bookmarks.length?state.bookmarks.map(b=>`<div class="list-card"><div class="widget-icon">↗</div><div class="item-main"><strong>${esc(b.title)}</strong><small>${esc(b.url)} ${b.category?"· "+esc(b.category):""}</small></div><a href="${esc(b.url)}" target="_blank" rel="noopener noreferrer">Öffnen ↗</a></div>`).join(""):`<div class="empty-state"><b>Dein WebVault ist noch leer.</b>Speichere deinen ersten Link.</div>`}catch(e){toast(e.message)}
}
async function renderNotes(){
 $("#content").innerHTML=heading("Notes","Deine Gedanken und Ideen.",`<button class="button primary" id="addNote">＋ Neue Notiz</button>`)+`<div class="item-list" id="noteList"><div class="empty-state">Lade Notizen …</div></div>`;$("#addNote").onclick=noteDialog;
 try{
  const data=await api("/api/notes");state.notes=data.notes;
  $("#noteList").innerHTML=state.notes.length?state.notes.map(n=>`<div class="list-card"><div class="widget-icon">▤</div><div class="item-main"><strong>${esc(n.title)}</strong><small>${esc(n.body.slice(0,180))}</small></div><button class="icon-button" data-edit="${esc(n.id)}" title="Bearbeiten">✎</button><button class="button soft" data-delete-note="${esc(n.id)}" type="button">Entfernen</button></div>`).join(""):`<div class="empty-state"><b>Noch keine Notizen.</b>Halte deine Gedanken fest.</div>`;
  $("#noteList").querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>noteDialog(state.notes.find(n=>n.id===b.dataset.edit)));
  $("#noteList").querySelectorAll("[data-delete-note]").forEach(b=>b.onclick=async()=>{if(!confirm("Diese Notiz wirklich endgültig löschen?"))return;try{await api("/api/notes",{method:"DELETE",body:JSON.stringify({id:b.dataset.deleteNote})});toast("Notiz gelöscht");renderNotes()}catch(e){toast(e.message)}});
 }catch(e){toast(e.message)}
}
async function renderUsers(){
 if(state.me.role!=="admin"){state.page="dashboard";renderPage();return}
 $("#content").innerHTML=heading("Benutzer","Verwalte die Profile in eurem Familien-Hub.",`<button class="button primary" id="addUser">＋ Benutzer anlegen</button>`)+`<div class="item-list" id="userList">Lade Benutzer …</div>`;$("#addUser").onclick=userDialog;
 try{const d=await api("/api/users");$("#userList").innerHTML=d.users.map(u=>`<div class="list-card"><div class="avatar">${esc(u.displayName[0].toUpperCase())}</div><div class="item-main"><strong>${esc(u.displayName)}</strong><small>@${esc(u.username)} · ${u.role==="admin"?"Administrator":"Mitglied"}</small></div>${u.id!==state.me.id?`<button class="button soft" data-remove-user="${esc(u.id)}">Entfernen</button>`:`<span class="muted-small">Du</span>`}</div>`).join("")||`<div class="empty-state">Keine aktiven Benutzer.</div>`;$("#userList").querySelectorAll("[data-remove-user]").forEach(b=>b.onclick=async()=>{if(!confirm("Diesen Benutzer wirklich aus MaguSpace entfernen? Das Konto wird deaktiviert und kann sich nicht mehr anmelden."))return;try{await api("/api/users",{method:"DELETE",body:JSON.stringify({userId:b.dataset.removeUser})});toast("Benutzer entfernt");renderUsers()}catch(e){toast(e.message)}})}catch(e){toast(e.message)}
}

async function renderFamilyBoard(){
 $("#content").innerHTML=heading("Familien-Pinnwand","Nachrichten und wichtige Infos für alle.",'<button class="button primary" id="addBoardPost">＋ Nachricht</button>')+'<div class="item-list" id="boardList">Lade Pinnwand …</div>';
 $("#addBoardPost").onclick=boardPostDialog;
 try{
  const d=await api("/api/family-board");
  $("#boardList").innerHTML=d.posts.length?d.posts.map(p=>'<article class="family-post"><div class="family-post-head"><div><strong>'+esc(p.title)+'</strong><small>'+esc(p.author||"Entferntes Mitglied")+' · '+new Date(p.createdAt).toLocaleString(document.documentElement.lang==="de"?"de-DE":"en-US")+'</small></div><button class="button soft" data-delete-post="'+esc(p.id)+'" type="button">Entfernen</button></div><p>'+esc(p.body).replace(/\n/g,"<br>")+'</p></article>').join(""):'<div class="empty-state">Noch keine Nachrichten. Erstelle den ersten Eintrag.</div>';
  $("#boardList").querySelectorAll("[data-delete-post]").forEach(b=>b.onclick=async()=>{if(!confirm("Diesen Pinnwand-Beitrag wirklich entfernen?"))return;try{await api("/api/family-board",{method:"DELETE",body:JSON.stringify({id:b.dataset.deletePost})});toast("Beitrag entfernt");renderFamilyBoard()}catch(e){toast(e.message)}});
 }catch(e){toast(e.message)}
}
function boardPostDialog(){modal("Nachricht an die Familie",field("Titel","title","z. B. Familienabend")+'<label class="field">Nachricht<textarea name="body" rows="5" maxlength="3000" required placeholder="Was sollen alle wissen?"></textarea></label><p class="muted-small">Alle aktiven Familienmitglieder können diese Nachricht sehen.</p>',"Veröffentlichen",async f=>{await post("/api/family-board",{title:f.get("title"),body:f.get("body")});toast("Nachricht veröffentlicht");renderFamilyBoard()})}
async function renderFamilyTasks(){
 $("#content").innerHTML=heading("Familien-Aufgaben","Eine gemeinsame Liste für alles, was ansteht.",'<button class="button primary" id="addFamilyTask">＋ Aufgabe</button>')+'<div class="item-list" id="taskList">Lade Aufgaben …</div>';
 $("#addFamilyTask").onclick=familyTaskDialog;
 try{
  const d=await api("/api/family-tasks");
  $("#taskList").innerHTML=d.tasks.length?d.tasks.map(t=>'<div class="list-card task-card '+(t.done?"task-done":"")+'"><button class="task-check" data-task-done="'+esc(t.id)+'" aria-label="Status ändern">'+(t.done?"✓":"○")+'</button><div class="item-main"><strong>'+esc(t.title)+'</strong><small>Von '+esc(t.creator||"entferntem Mitglied")+'</small></div><button class="button soft" data-delete-task="'+esc(t.id)+'" type="button">Entfernen</button></div>').join(""):'<div class="empty-state">Alles erledigt – oder noch nichts geplant.</div>';
  $("#taskList").querySelectorAll("[data-task-done]").forEach(b=>b.onclick=async()=>{const t=d.tasks.find(x=>x.id===b.dataset.taskDone);try{await api("/api/family-tasks",{method:"PUT",body:JSON.stringify({id:t.id,done:!t.done})});renderFamilyTasks()}catch(e){toast(e.message)}});
  $("#taskList").querySelectorAll("[data-delete-task]").forEach(b=>b.onclick=async()=>{if(!confirm("Diese Aufgabe wirklich entfernen?"))return;try{await api("/api/family-tasks",{method:"DELETE",body:JSON.stringify({id:b.dataset.deleteTask})});toast("Aufgabe entfernt");renderFamilyTasks()}catch(e){toast(e.message)}});
 }catch(e){toast(e.message)}
}
async function renderPhonebook(){
 $("#content").innerHTML=heading("Familien-Telefonbuch","Telefonnummern, die eure Familie miteinander teilen möchte.",'<button class="button primary" id="editPhoneEntry">＋ Meine Nummer</button>')+'<div class="item-list" id="phonebookList">Lade Telefonbuch …</div>';
 $("#editPhoneEntry").onclick=phonebookDialog;
 try{
  const d=await api("/api/phonebook");
  $("#phonebookList").innerHTML=d.entries.length?d.entries.map(entry=>'<div class="list-card"><div class="avatar">☎</div><div class="item-main"><strong>'+esc(entry.displayName)+'</strong><small>'+esc(entry.phone)+'</small></div><a class="button soft" href="tel:'+encodeURIComponent(entry.phone)+'">Anrufen</a>'+(entry.userId===state.me.id?'<button class="button soft" data-edit-phone="1" type="button">Bearbeiten</button><button class="button soft" data-delete-phone="1" type="button">Entfernen</button>':'')+'</div>').join(""):'<div class="empty-state"><b>Noch keine Nummern eingetragen.</b>Füge deine Nummer hinzu, wenn du sie mit deiner Familie teilen möchtest.</div>';
  const own=d.entries.find(entry=>entry.userId===state.me.id);
  $("#editPhoneEntry").textContent=own?"✎ Meine Nummer bearbeiten":"＋ Meine Nummer";
  $("#editPhoneEntry").onclick=()=>phonebookDialog(own);
  $("#phonebookList").querySelectorAll("[data-edit-phone]").forEach(b=>b.onclick=()=>phonebookDialog(own));
  $("#phonebookList").querySelectorAll("[data-delete-phone]").forEach(b=>b.onclick=async()=>{if(!confirm("Deine Telefonnummer aus dem Familien-Telefonbuch entfernen?"))return;try{await api("/api/phonebook",{method:"DELETE"});toast("Telefonnummer entfernt");renderPhonebook()}catch(e){toast(e.message)}});
 }catch(e){toast(e.message)}
}
function phonebookDialog(entry=null){
 modal(entry?"Meine Telefonnummer bearbeiten":"Meine Telefonnummer eintragen",field("Telefonnummer","phone","+49 123 456789",entry?.phone||"","tel")+'<p class="muted-small">Deine Nummer wird nur angemeldeten Mitgliedern deiner Familie angezeigt. Trage sie nur ein, wenn du sie mit ihnen teilen möchtest.</p>',"Speichern",async f=>{await post("/api/phonebook",{phone:f.get("phone").trim()});toast("Telefonnummer gespeichert");renderPhonebook()});
}

function familyTaskDialog(){modal("Neue Familien-Aufgabe",field("Aufgabe","title","z. B. Einkauf erledigen"),"Hinzufügen",async f=>{await post("/api/family-tasks",{title:f.get("title")});toast("Aufgabe hinzugefügt");renderFamilyTasks()})}


const relaxSession={timer:null,mode:null,elapsed:0,paused:true};
function renderRelaxHub(){
 clearInterval(relaxSession.timer);relaxSession.timer=null;relaxSession.mode=null;relaxSession.elapsed=0;relaxSession.paused=true;
 $("#content").innerHTML=heading("Relax-Hub","Ein ruhiger Ort für eine kleine Pause – ohne Ziele, Druck oder Bewertung.")+`
 <div class="relax-intro"><div class="relax-intro-orb" aria-hidden="true"></div><div><p class="eyebrow">TAKE A BREATH</p><h2>Du musst gerade nichts schaffen.</h2><p class="muted">Such dir einen ruhigen Moment. Du kannst jederzeit abbrechen oder einfach normal weiteratmen.</p></div></div>
 <div class="relax-grid">
  <section class="relax-card breathing-card">
   <div class="relax-card-head"><span class="relax-symbol">◌</span><span class="tiny-label">2 MINUTEN · RUHIGER RHYTHMUS</span></div>
   <h2>Sanftes Atmen</h2><p class="muted">Atme bequem durch die Nase ein und langsam wieder aus. Kein Luftanhalten und nichts erzwingen.</p>
   <div class="breath-stage"><div class="breath-orbit orbit-one"></div><div class="breath-orbit orbit-two"></div><div class="breath-circle" id="breathCircle"><span id="breathPhase">Bereit?</span></div></div>
   <div class="relax-timer" id="breathTimer">02:00</div><p class="relax-guidance" id="breathGuidance" aria-live="polite">Wenn es angenehm ist: etwa 4 Sekunden ein, 6 Sekunden aus. Atme jederzeit in deinem natürlichen Tempo.</p>
   <div class="relax-controls"><button class="button primary" id="breathToggle" type="button">Übung starten</button><button class="button soft" id="breathReset" type="button">Zurücksetzen</button></div>
  </section>
  <section class="relax-card sleep-card">
   <div class="relax-card-head"><span class="relax-symbol">●</span><span class="tiny-label">5 MINUTEN · RUNTERFAHREN</span></div>
   <h2>Schlafmodus</h2><p class="muted">Eine kleine Einschlafbegleitung, wenn du schlafen möchtest, aber noch nicht zur Ruhe kommst.</p>
   <div class="sleep-scene" id="sleepScene" aria-hidden="true"><div class="sleep-moon"></div><span class="sleep-star star-a">✦</span><span class="sleep-star star-b">·</span><span class="sleep-star star-c">✧</span><span class="sleep-hill hill-a"></span><span class="sleep-hill hill-b"></span></div>
   <div class="relax-timer" id="sleepTimer">05:00</div><p class="relax-guidance" id="sleepGuidance" aria-live="polite">Mach es dir bequem. Lass Stirn, Schultern und Hände locker. Dein Atem darf ganz natürlich kommen und gehen.</p>
   <div class="relax-controls"><button class="button primary" id="sleepToggle" type="button">Ruhemodus starten</button><button class="button soft" id="sleepReset" type="button">Zurücksetzen</button></div>
  </section>
 </div>
 <p class="relax-footnote">Kleiner Hinweis: Wenn dir beim Atmen unwohl oder schwindelig wird, beende die Übung und atme ganz normal weiter. Du musst nicht einschlafen – Ausruhen zählt auch.</p>`;
 $("#breathToggle").onclick=()=>toggleRelax("breath");
 $("#sleepToggle").onclick=()=>toggleRelax("sleep");
 $("#breathReset").onclick=()=>resetRelax("breath");
 $("#sleepReset").onclick=()=>resetRelax("sleep");
 updateRelaxUI();
}
function toggleRelax(mode){
 if(relaxSession.mode===mode&&!relaxSession.paused){clearInterval(relaxSession.timer);relaxSession.timer=null;relaxSession.paused=true;updateRelaxUI();return}
 clearInterval(relaxSession.timer);relaxSession.timer=null;
 if(relaxSession.mode!==mode){relaxSession.mode=mode;relaxSession.elapsed=0}
 else if(relaxSession.elapsed>=(mode==="breath"?120:300)){relaxSession.elapsed=0}
 relaxSession.paused=false;updateRelaxUI();
 relaxSession.timer=setInterval(()=>{
  relaxSession.elapsed++;
  const limit=relaxSession.mode==="breath"?120:300;
  if(relaxSession.elapsed>=limit){relaxSession.elapsed=limit;clearInterval(relaxSession.timer);relaxSession.timer=null;relaxSession.paused=true}
  updateRelaxUI();
 },1000);
}
function resetRelax(mode){
 clearInterval(relaxSession.timer);relaxSession.timer=null;relaxSession.mode=mode;relaxSession.elapsed=0;relaxSession.paused=true;updateRelaxUI();
}
function updateRelaxUI(){
 const mode=relaxSession.mode,active=mode&&!relaxSession.paused;
 const breathElapsed=mode==="breath"?relaxSession.elapsed:0;
 const sleepElapsed=mode==="sleep"?relaxSession.elapsed:0;
 const breathLeft=Math.max(0,120-breathElapsed),sleepLeft=Math.max(0,300-sleepElapsed);
 const fmt=n=>String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0");
 const breathTimer=$("#breathTimer"),sleepTimer=$("#sleepTimer"),circle=$("#breathCircle"),phase=$("#breathPhase"),guide=$("#breathGuidance");
 if(breathTimer)breathTimer.textContent=fmt(breathLeft);
 if(sleepTimer)sleepTimer.textContent=fmt(sleepLeft);
 if(circle)circle.classList.toggle("is-running",active&&mode==="breath");
 if(phase){
  if(mode==="breath"&&active)phase.textContent=relaxSession.elapsed%10<4?"Einatmen":"Ausatmen";
  else if(mode==="breath"&&breathLeft===0)phase.textContent="Gut gemacht";
  else phase.textContent="Bereit?";
 }
 if(guide&&mode==="breath"){
  guide.textContent=active?(relaxSession.elapsed%10<4?"Sanft einatmen – ohne besonders tief zu ziehen.":"Langsam ausatmen – locker und ohne Druck."):breathLeft===0?"Die zwei Minuten sind vorbei. Du kannst noch einen Moment ruhig sitzen bleiben.":"Starte, wenn du bereit bist. Du kannst jederzeit normal weiteratmen.";
 }
 if(guide&&mode!=="breath")guide.textContent="Wenn du magst, lass den Tag für einen Moment los. Du musst nichts lösen und nichts erzwingen.";
 const sleepScene=$("#sleepScene");if(sleepScene)sleepScene.classList.toggle("is-running",active&&mode==="sleep");
 const breathBtn=$("#breathToggle"),sleepBtn=$("#sleepToggle");
 if(breathBtn)breathBtn.textContent=mode==="breath"&&active?"Pausieren":breathLeft===0&&mode==="breath"?"Fertig":"Übung starten";
 if(sleepBtn)sleepBtn.textContent=mode==="sleep"&&active?"Pausieren":sleepLeft===0&&mode==="sleep"?"Ruhemodus beendet":"Ruhemodus starten";
 const sleepText=$("#sleepGuidance");if(sleepText&&mode==="sleep")sleepText.textContent=sleepLeft===0?"Der Ruhemodus ist vorbei. Wenn du noch wach bist, bleib einfach bequem liegen und lass den Schlaf kommen, wenn er kommt.":active?"Lass den Tag für einen Moment los. Du musst nichts lösen und nichts erzwingen. Dein Atem darf ganz natürlich kommen und gehen.":"Mach es dir bequem. Lass Stirn, Schultern und Hände locker. Dein Atem darf ganz natürlich kommen und gehen.";
}

function renderSettings(){
 const s=active();const cfg=parseConfig(s);applyAppearance(cfg);
 let uiLanguage="en";try{uiLanguage=localStorage.getItem("maguspace-language")==="de"?"de":"en"}catch{}
 $("#content").innerHTML=heading("Einstellungen","Gestalte deinen Space bis ins Detail.")+`
 <div class="settings-layout">
  <section class="settings-panel"><div class="settings-title"><span>文</span><div><strong>Sprache</strong><small>Sprache der Benutzeroberfläche</small></div></div>
   <label class="field">Sprache<select id="settingsLanguage" aria-label="Sprache"><option value="de" ${uiLanguage==="de"?"selected":""}>Deutsch</option><option value="en" ${uiLanguage==="en"?"selected":""}>English</option></select></label>
  </section>
  <section class="settings-panel"><div class="settings-title"><span>♙</span><div><strong>Dein Profil</strong><small>Anzeigename, Avatar und Profilfarbe</small></div></div><button class="button soft" id="editProfile">Profil bearbeiten</button></section>
  <section class="settings-panel"><div class="settings-title"><span>◐</span><div><strong>Darstellung</strong><small>Theme und Akzentfarben</small></div></div>
   <label class="field">Theme<select id="settingTheme">${Object.entries(THEMES).map(([k,v])=>`<option value="${k}" ${cfg.theme===k?"selected":""}>${v.label}</option>`).join("")}</select></label>
   <label class="field">Akzentfarbe<div class="color-row"><input id="settingAccent" type="color" value="${cfg.accent||"#8b9cff"}"><span id="accentHex">${cfg.accent||"#8b9cff"}</span></div></label>
   <div class="accent-presets">${["#8b9cff","#43c6ac","#f0a35e","#e879a8","#65a9e8","#b18ae8"].map(c=>`<button type="button" class="accent-swatch" data-accent="${c}" style="--swatch:${c}" aria-label="Akzent ${c}"></button>`).join("")}</div>
   <button class="button primary" id="saveAppearance">Darstellung speichern</button>
  </section>
  <section class="settings-panel"><div class="settings-title"><span>▧</span><div><strong>Wallpaper</strong><small>Hintergrund für diesen Space</small></div></div>
   <label class="field">Hintergrund<select id="settingWallpaper">${Object.entries(WALLPAPERS).map(([k,v])=>`<option value="${k}" ${(cfg.wallpaper||"plain")===k?"selected":""}>${v.label}</option>`).join("")}</select></label>
   <button class="button primary" id="saveWallpaper">Wallpaper speichern</button>
  </section>
  <section class="settings-panel"><div class="settings-title"><span>▦</span><div><strong>Widgets</strong><small>Auswahl und Reihenfolge</small></div></div>
   <p class="muted-small">Ziehe Widgets im Dashboard an eine andere Position. Hier kannst du sie ein- oder ausblenden.</p>
   <div class="widget-options">${Object.entries(WIDGETS).filter(([k])=>k!=="awake"||isMainSpace(s)).map(([k,v])=>`<label class="toggle-row"><span>${v[0]} ${v[1]}</span><input type="checkbox" name="settingWidgets" value="${k}" ${(cfg.widgets||DEFAULT_WIDGETS.filter(w=>w!=="awake"||isMainSpace(s))).includes(k)?"checked":""}></label>`).join("")}</div>
   <button class="button primary" id="saveWidgets">Widgets speichern</button>
  </section>
  <section class="settings-panel"><div class="settings-title"><span>▣</span><div><strong>Space</strong><small>Name und Sichtbarkeit</small></div></div>
   <p class="settings-space-name">${esc(s?.name||"Kein Space")}</p><button class="button soft" id="editSpace">Space bearbeiten</button>
  </section>
 </div>`;
 $("#settingWallpaper").onchange=()=>applyAppearance({...cfg,wallpaper:$("#settingWallpaper").value,theme:$("#settingTheme").value,accent:$("#settingAccent").value});
 $("#saveWallpaper").onclick=()=>saveConfig({...cfg,wallpaper:$("#settingWallpaper").value});
 $("#settingTheme").onchange=()=>applyAppearance({...cfg,theme:$("#settingTheme").value,accent:$("#settingAccent").value,wallpaper:$("#settingWallpaper").value});
 $("#settingAccent").oninput=()=>{$("#accentHex").textContent=$("#settingAccent").value;applyAppearance({...cfg,theme:$("#settingTheme").value,accent:$("#settingAccent").value})};
 $("#content").querySelectorAll("[data-accent]").forEach(b=>b.onclick=()=>{$("#settingAccent").value=b.dataset.accent;$("#settingAccent").dispatchEvent(new Event("input"))});
 $("#saveAppearance").onclick=()=>saveConfig({...cfg,theme:$("#settingTheme").value,accent:$("#settingAccent").value});
 $("#saveWidgets").onclick=()=>{const selected=[...$("#content").querySelectorAll('input[name="settingWidgets"]:checked')].map(x=>x.value);saveConfig({...cfg,widgets:selected})};
 $("#editSpace").onclick=()=>spaceDialog(s);
 $("#editProfile").onclick=profileDialog;
}
function modal(title,body,submitText,callback){
 const d=$("#modal"),c=$("#modalContent");c.innerHTML=`<p class="eyebrow">MAGUSPACE</p><h2>${title}</h2>${body}<button class="button primary" type="button" id="modalSubmit">${submitText}</button>`;
 d.showModal();$("#modalSubmit").onclick=async()=>{try{await callback(new FormData($("#modalForm")));if(d.open)d.close()}catch(e){toast(e.message)}};
 $("#modalForm").onsubmit=e=>e.preventDefault();
}
function field(label,name,placeholder="",value="",type="text"){return `<label class="field">${label}<input name="${name}" type="${type}" placeholder="${placeholder}" value="${esc(value)}" required></label>`}
function spaceDialog(s=null){modal(s?"Space bearbeiten":"Neuen Space erstellen",`${field("Name","name","z. B. Gaming",s?.name||"")}<label class="field">Sichtbarkeit<select name="visibility"><option value="personal" ${s?.visibility!=="family"?"selected":""}>Nur für mich</option><option value="family" ${s?.visibility==="family"?"selected":""}>Gemeinsam mit Familie</option></select></label>`,"Speichern",async f=>{const payload={name:f.get("name"),visibility:f.get("visibility")};if(s)await post("/api/spaces/update",{id:s.id,...payload});else await post("/api/spaces",payload);state.spaces=(await api("/api/spaces")).spaces;state.activeSpace=s?.id||state.spaces[state.spaces.length-1]?.id;renderSpaces();renderPage();toast("Space gespeichert")})}
async function saveConfig(cfg,refresh=true){if(!active())return;await post("/api/spaces/update",{id:active().id,config:cfg});state.spaces=(await api("/api/spaces")).spaces;if(refresh)renderPage();toast("Space angepasst")}
function settingsDialog(){state.page="settings";renderPage()}
function weatherDialog(){const cfg=parseConfig(active());modal("Wetter-Ort festlegen",`${field("Stadt","city","z. B. Weißenfels",cfg.weatherCity||"")}`,"Ort speichern",async f=>{await saveConfig({...cfg,weatherCity:f.get("city").trim()});})}
function awakeDialog(){
 if(!isMainSpace(active())){toast("Das Awake-Log gibt es nur im Main Space.");return}
 const today=new Intl.DateTimeFormat("en-CA").format(new Date());
 const existing=state.awake.find(x=>x.logDate===today)||{};
 const pref=state.awakeSettings||{bedtime:"",timeZone:"Europe/Berlin"};
 modal("Dein Awake-Log",`
 <label class="field">Dein Status<select name="wakeStatus"><option value="awake" ${existing.wakeStatus==="awake"?"selected":""}>Wach</option><option value="sleepy" ${existing.wakeStatus==="sleepy"?"selected":""}>Schläft</option></select></label>
 <label class="field">Automatische Schlafenszeit<input name="bedtime" type="time" value="${esc(pref.bedtime||"")}"></label>
 <p class="muted-small">Ab dieser Uhrzeit wird dein Status automatisch auf „Schläft“ gesetzt. Leer lassen, um die Automatik auszuschalten. Du kannst deinen Status jederzeit manuell ändern.</p>
 <label class="field">Wie gut hast du geschlafen? <select name="sleepQuality">${[1,2,3,4,5].map(n=>`<option value="${n}" ${Number(existing.sleepQuality||3)===n?"selected":""}>${n}/5</option>`).join("")}</select></label>
 <label class="field">Wie geht es dir heute? <select name="mood">${[1,2,3,4,5].map(n=>`<option value="${n}" ${Number(existing.mood||3)===n?"selected":""}>${n}/5</option>`).join("")}</select></label>
 <label class="field">Notiz (optional)<textarea name="note" rows="3" maxlength="1000" placeholder="Was möchtest du festhalten?">${esc(existing.note||"")}</textarea></label>
 <p class="muted-small">Dein Wach-/Schlafstatus ist für alle Familienmitglieder sichtbar. Schlafqualität, Stimmung und Notiz bleiben privat.</p>`,"Speichern",async f=>{
  const timeZone=Intl.DateTimeFormat().resolvedOptions().timeZone||"Europe/Berlin";
  await post("/api/awake",{spaceId:active().id,bedtime:f.get("bedtime"),timeZone});
  await post("/api/awake",{spaceId:active().id,logDate:today,wakeStatus:f.get("wakeStatus"),sleepQuality:Number(f.get("sleepQuality")),mood:Number(f.get("mood")),note:f.get("note")});
  await loadTodayAwake();toast("Status und Schlafenszeit gespeichert");
 });
}
function bookmarkDialog(){modal("Link speichern",`${field("Titel","title","z. B. Cloudflare Docs")} ${field("URL","url","https://example.com")} ${field("Kategorie (optional)","category","Development")}`,"Link speichern",async f=>{await post("/api/bookmarks",{title:f.get("title"),url:f.get("url"),category:f.get("category")});toast("Link gespeichert");renderVault()})}
function noteDialog(n=null){modal(n?"Notiz bearbeiten":"Neue Notiz",`${field("Titel","title","Idee, Gedanke …",n?.title||"")}<label class="field">Inhalt<textarea name="body" rows="6" required>${esc(n?.body||"")}</textarea></label>`,"Notiz speichern",async f=>{await post("/api/notes",{id:n?.id,title:f.get("title"),body:f.get("body")});toast("Notiz gespeichert");renderNotes()})}
function profileDialog(){
 const avatar=state.me.avatar||"";
 const accents=["#8b9cff","#43c6ac","#f0a35e","#e879a8","#65a9e8","#b18ae8","#70b879"];
 modal("Dein Profil bearbeiten",`${field("Anzeigename","displayName","Dein Name",state.me.displayName)}<label class="field">Avatar (Emoji oder HTTPS-Bildadresse)<input name="avatar" type="text" maxlength="500" placeholder="🙂" value="${esc(avatar)}"></label><label class="field">Profilfarbe<select name="accent">${accents.map(c=>`<option value="${c}" ${(state.me.profileAccent||"#8b9cff")===c?"selected":""}>${c}</option>`).join("")}</select></label><p class="muted-small">Bei Bildadressen wird nur HTTPS akzeptiert. Ein Emoji funktioniert auch offline.</p>`,"Profil speichern",async f=>{const d=await post("/api/profile",{displayName:f.get("displayName"),avatar:f.get("avatar"),accent:f.get("accent")});state.me.displayName=d.profile.displayName;state.me.avatar=d.profile.avatar;state.me.profileAccent=d.profile.accent;$("#userName").textContent=state.me.displayName;renderProfileAvatars();toast("Profil gespeichert");renderPage()});
}
function userDialog(){modal("Benutzer anlegen",`${field("Anzeigename","displayName","Profilname")} ${field("Benutzername","username","Benutzername")} ${field("Passwort","password","Mindestens 10 Zeichen","","password")}<label class="field">Rolle<select name="role"><option value="member">Mitglied</option><option value="admin">Administrator</option></select></label>`,"Benutzer erstellen",async f=>{await post("/api/users",{displayName:f.get("displayName"),username:f.get("username"),password:f.get("password"),role:f.get("role")});toast("Benutzer angelegt");renderUsers()})}
boot();
