const $ = (s, r=document) => r.querySelector(s);
const state = { me:null, spaces:[], activeSpace:null, page:"dashboard", bookmarks:[], notes:[] };
const api = async (url, options={}) => {
  const res = await fetch(url, { credentials:"same-origin", ...options, headers:{ "Content-Type":"application/json", ...(options.headers||{}) }});
  const data = await res.json().catch(()=>({error:"Ungültige Serverantwort"}));
  if (!res.ok) throw new Error(data.error || `Fehler ${res.status}`);
  return data;
};
const post = (url, body={}) => api(url,{method:"POST",body:JSON.stringify(body)});
function toast(msg){const el=$("#toast");el.textContent=msg;el.classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove("show"),2600)}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function showAuth(){ $("#authView").hidden=false; $("#appView").hidden=true; }
function showApp(){ $("#authView").hidden=true; $("#appView").hidden=false; }
function switchAuth(panel){$("#loginPanel").hidden=panel!=="login";$("#setupPanel").hidden=panel!=="setup"}
$("#showSetup").addEventListener("click",()=>switchAuth("setup"));
$("#showLogin").addEventListener("click",()=>switchAuth("login"));
$("#loginForm").addEventListener("submit",async e=>{e.preventDefault();const f=new FormData(e.currentTarget);try{await post("/api/auth/login",Object.fromEntries(f));await boot()}catch(err){toast(err.message)}});
$("#setupForm").addEventListener("submit",async e=>{e.preventDefault();const f=new FormData(e.currentTarget);try{await post("/api/auth/setup",Object.fromEntries(f));toast("Familien-Hub erstellt!");await boot()}catch(err){toast(err.message)}});
$("#logoutBtn").addEventListener("click",async()=>{try{await post("/api/auth/logout");state.me=null;showAuth();toast("Abgemeldet")}catch(e){toast(e.message)}});
$("#menuBtn").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
$("#addSpaceBtn").addEventListener("click",()=>spaceDialog());
$("#customizeBtn").addEventListener("click",()=>settingsDialog());
$("#topAvatar").addEventListener("click",()=>settingsDialog());
document.addEventListener("click",e=>{const nav=e.target.closest("[data-page]");if(nav){state.page=nav.dataset.page;renderPage()}});
async function boot(){
  try{const data=await api("/api/auth/me");state.me=data.user;state.family=data.family;state.spaces=await api("/api/spaces").then(x=>x.spaces);$("#familyName").textContent=state.family.name;$("#userName").textContent=state.me.displayName;$("#userRole").textContent=state.me.role==="admin"?"Administrator":"Mitglied";$("#userAvatar").textContent=(state.me.displayName||"M")[0].toUpperCase();$("#topAvatar").textContent=(state.me.displayName||"M")[0].toUpperCase();$("#usersNav").hidden=state.me.role!=="admin";showApp();if(!state.activeSpace||!state.spaces.some(s=>s.id===state.activeSpace))state.activeSpace=state.spaces[0]?.id||null;renderSpaces();renderPage()}catch(e){showAuth()}
}
function renderSpaces(){
 const el=$("#spaceList");el.innerHTML=state.spaces.map(s=>`<button class="space-item ${s.id===state.activeSpace?"active":""}" data-space="${s.id}"><span class="space-symbol">${s.visibility==="family"?"◉":"◈"}</span><span>${esc(s.name)}</span></button>`).join("");
 el.querySelectorAll("[data-space]").forEach(b=>b.addEventListener("click",()=>{state.activeSpace=b.dataset.space;state.page="dashboard";renderSpaces();renderPage();$("#sidebar").classList.remove("open")}));
}
function heading(title,subtitle,action=""){return `<div class="section-head"><div><h1>${title}</h1><div class="muted-small">${subtitle}</div></div>${action}</div>`}
function renderPage(){
 const titles={dashboard:"Dashboard",vault:"WebVault",notes:"Notes",users:"Benutzer",settings:"Einstellungen"};$("#pageTitle").textContent=titles[state.page]||"Dashboard";
 if(state.page==="dashboard")renderDashboard();else if(state.page==="vault")renderVault();else if(state.page==="notes")renderNotes();else if(state.page==="users")renderUsers();else renderSettings();
}
function active(){return state.spaces.find(s=>s.id===state.activeSpace)}
function renderDashboard(){
 const s=active();if(!s){$("#content").innerHTML=heading("Dein Dashboard","Erstelle deinen ersten Space.")+`<div class="empty-state"><b>Noch kein Space vorhanden</b><button class="button primary" id="emptySpace">Space erstellen</button></div>`;$("#emptySpace").onclick=spaceDialog;return}
 let cfg={};try{cfg=JSON.parse(s.config||"{}")}catch{}
 document.body.dataset.theme=cfg.theme||"dark";if(cfg.accent)document.documentElement.style.setProperty("--accent",cfg.accent);
 $("#content").innerHTML=`<div class="welcome-row"><div><p class="eyebrow">${esc(s.name.toUpperCase())} · ${s.visibility==="family"?"FAMILY SPACE":"PERSONAL SPACE"}</p><h1>Hallo, ${esc(state.me.displayName)}.</h1><p class="muted">Dein Space. Deine Regeln. Dein Überblick.</p></div><button class="button soft" id="customizeInline">✦ Space anpassen</button></div><div class="widget-grid" id="widgetGrid"></div>`;
 $("#customizeInline").onclick=settingsDialog;
 const widgets=cfg.widgets||["clock","quicknote","vault","spaces"];const meta={clock:["◷","Uhr & Datum","Deine lokale Zeit"],quicknote:["▤","Schnellnotiz","Notizen für später"],vault:["◈","WebVault","Deine gespeicherten Links"],spaces:["▦","Deine Spaces","Deine persönlichen Bereiche"],family:["⌂","Familien-Hub","Gemeinsam organisiert"]};
 $("#widgetGrid").innerHTML=widgets.map((w,i)=>{const m=meta[w]||meta.clock;return `<article class="widget ${i===0?"wide":""}"><div class="widget-head"><span>${m[1]}</span><span class="widget-icon">${m[0]}</span></div>${w==="clock"?`<div class="widget-value" id="clockValue">--:--</div><div class="widget-sub" id="clockDate"></div>`:`<div class="widget-value">${w==="vault"?"Deine Links":w==="spaces"?state.spaces.length+" Spaces":w==="quicknote"?"Gedanken festhalten":"Gemeinsam"}</div><div class="widget-sub">${m[2]}</div><button class="widget-action" data-widget="${w}">${w==="vault"?"WebVault öffnen":w==="quicknote"?"Notiz erstellen":w==="spaces"?"Spaces ansehen":"Öffnen"} →</button>`}</article>`}).join("");
 const tick=()=>{const d=new Date();const t=$("#clockValue");if(t)t.textContent=d.toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"});const dt=$("#clockDate");if(dt)dt.textContent=d.toLocaleDateString("de-DE",{weekday:"long",day:"numeric",month:"long",year:"numeric"})};tick();clearInterval(window.clockTimer);window.clockTimer=setInterval(tick,1000);
 $("#widgetGrid").querySelectorAll("[data-widget]").forEach(b=>b.addEventListener("click",()=>{const w=b.dataset.widget;if(w==="vault"){state.page="vault";renderPage()}else if(w==="quicknote")noteDialog();else toast("Space-Auswahl findest du links.")}));
}
async function renderVault(){
 $("#content").innerHTML=heading("WebVault","Deine gespeicherten Webseiten und Fundstücke.",`<button class="button primary" id="addBookmark">＋ Link speichern</button>`)+`<div class="item-list" id="bookmarkList"><div class="empty-state">Lade deine Sammlung …</div></div>`;
 $("#addBookmark").onclick=bookmarkDialog;
 try{const data=await api("/api/bookmarks");state.bookmarks=data.bookmarks;$("#bookmarkList").innerHTML=state.bookmarks.length?state.bookmarks.map(b=>`<div class="list-card"><div class="widget-icon">↗</div><div class="item-main"><strong>${esc(b.title)}</strong><small>${esc(b.url)} ${b.category? "· "+esc(b.category):""}</small></div><a href="${esc(b.url)}" target="_blank" rel="noopener noreferrer">Öffnen ↗</a></div>`).join(""):`<div class="empty-state"><b>Dein WebVault ist noch leer.</b>Speichere deinen ersten Link.</div>`}catch(e){toast(e.message)}
}
async function renderNotes(){
 $("#content").innerHTML=heading("Notes","Deine Gedanken und Ideen.",`<button class="button primary" id="addNote">＋ Neue Notiz</button>`)+`<div class="item-list" id="noteList"><div class="empty-state">Lade Notizen …</div></div>`;$("#addNote").onclick=noteDialog;
 try{const data=await api("/api/notes");state.notes=data.notes;$("#noteList").innerHTML=state.notes.length?state.notes.map(n=>`<div class="list-card"><div class="widget-icon">▤</div><div class="item-main"><strong>${esc(n.title)}</strong><small>${esc(n.body.slice(0,180))}</small></div><button class="icon-button" data-edit="${n.id}">✎</button></div>`).join(""):`<div class="empty-state"><b>Noch keine Notizen.</b>Halte deine Gedanken fest.</div>`;$("#noteList").querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>noteDialog(state.notes.find(n=>n.id===b.dataset.edit)))}catch(e){toast(e.message)}
}
async function renderUsers(){
 if(state.me.role!=="admin"){state.page="dashboard";renderPage();return}
 $("#content").innerHTML=heading("Benutzer","Verwalte die Profile in eurem Familien-Hub.",`<button class="button primary" id="addUser">＋ Benutzer anlegen</button>`)+`<div class="item-list" id="userList">Lade Benutzer …</div>`;$("#addUser").onclick=userDialog;
 try{const d=await api("/api/users");$("#userList").innerHTML=d.users.map(u=>`<div class="list-card"><div class="avatar">${esc(u.displayName[0].toUpperCase())}</div><div class="item-main"><strong>${esc(u.displayName)}</strong><small>@${esc(u.username)} · ${u.role==="admin"?"Administrator":"Mitglied"}</small></div></div>`).join("")}catch(e){toast(e.message)}
}
function renderSettings(){
 const s=active();let cfg={};try{cfg=JSON.parse(s?.config||"{}")}catch{}
 $("#content").innerHTML=heading("Einstellungen","Passe deinen MaguSpace an.")+`<div class="widget-grid"><article class="widget"><div class="widget-head">Darstellung <span class="widget-icon">◐</span></div><div class="widget-value">Theme</div><div class="widget-sub">Wähle den Look für deinen aktuellen Space.</div><button class="widget-action" id="themeToggle">Theme wechseln</button></article><article class="widget"><div class="widget-head">Space <span class="widget-icon">▦</span></div><div class="widget-value">${esc(s?.name||"Kein Space")}</div><div class="widget-sub">Name und Sichtbarkeit verwalten.</div><button class="widget-action" id="editSpace">Space bearbeiten</button></article></div>`;
 $("#themeToggle").onclick=()=>saveConfig({...cfg,theme:cfg.theme==="light"?"dark":"light"});$("#editSpace").onclick=()=>spaceDialog(s);
}
function modal(title,body,submitText,callback){
 const d=$("#modal"),c=$("#modalContent");c.innerHTML=`<p class="eyebrow">MAGUSPACE</p><h2>${title}</h2>${body}<button class="button primary" id="modalSubmit">${submitText}</button>`;d.showModal();$("#modalSubmit").onclick=async()=>{try{await callback(new FormData($("#modalForm")));d.close()}catch(e){toast(e.message)}};$("#modalForm").onsubmit=e=>e.preventDefault();
}
function field(label,name,placeholder="",value="",type="text"){return `<label class="field">${label}<input name="${name}" type="${type}" placeholder="${placeholder}" value="${esc(value)}" required></label>`}
function spaceDialog(s=null){modal(s?"Space bearbeiten":"Neuen Space erstellen",`${field("Name","name","z. B. Gaming",s?.name||"") }<label class="field">Sichtbarkeit<select name="visibility"><option value="personal" ${s?.visibility!=="family"?"selected":""}>Nur für mich</option><option value="family" ${s?.visibility==="family"?"selected":""}>Gemeinsam mit Familie</option></select></label>`,"Speichern",async f=>{const payload={name:f.get("name"),visibility:f.get("visibility")};if(s){await post("/api/spaces/update",{id:s.id,...payload})}else await post("/api/spaces",{...payload});state.spaces=(await api("/api/spaces")).spaces;state.activeSpace=s?.id||state.spaces[state.spaces.length-1]?.id;renderSpaces();renderPage();toast("Space gespeichert")})}
async function saveConfig(cfg){if(!active())return;await post("/api/spaces/update",{id:active().id,config:cfg});state.spaces=(await api("/api/spaces")).spaces;renderPage();toast("Space angepasst")}
function settingsDialog(){const s=active();if(!s){spaceDialog();return}let cfg={};try{cfg=JSON.parse(s.config||"{}")}catch{}modal("Space anpassen",`<label class="field">Theme<select name="theme"><option value="dark" ${cfg.theme!=="light"?"selected":""}>Dark</option><option value="light" ${cfg.theme==="light"?"selected":""}>Light</option></select></label><label class="field">Akzentfarbe<input name="accent" type="color" value="${cfg.accent||"#8b9cff"}"></label><p class="muted-small">Widgets für diesen Space:</p>${["clock","quicknote","vault","spaces","family"].map(w=>`<label class="field check"><span><input type="checkbox" name="widgets" value="${w}" ${(cfg.widgets||["clock","quicknote","vault","spaces"]).includes(w)?"checked":""}> ${({clock:"Uhr & Datum",quicknote:"Schnellnotiz",vault:"WebVault",spaces:"Spaces",family:"Familien-Hub"})[w]}</span></label>`).join("")}`,"Änderungen speichern",async f=>{const widgets=[...$("#modalContent").querySelectorAll('input[name="widgets"]:checked')].map(x=>x.value);await saveConfig({theme:f.get("theme"),accent:f.get("accent"),widgets})})}
function bookmarkDialog(){modal("Link speichern",`${field("Titel","title","z. B. Cloudflare Docs")} ${field("URL","url","https://example.com")} ${field("Kategorie (optional)","category","Development")}`,"Link speichern",async f=>{await post("/api/bookmarks",{title:f.get("title"),url:f.get("url"),category:f.get("category")});toast("Link gespeichert");renderVault()})}
function noteDialog(n=null){modal(n?"Notiz bearbeiten":"Neue Notiz",`${field("Titel","title","Idee, Gedanke …",n?.title||"")}<label class="field">Inhalt<textarea name="body" rows="6" required>${esc(n?.body||"")}</textarea></label>`,"Notiz speichern",async f=>{await post("/api/notes",{id:n?.id,title:f.get("title"),body:f.get("body")});toast("Notiz gespeichert");renderNotes()})}
function userDialog(){modal("Benutzer anlegen",`${field("Anzeigename","displayName","z. B. Leon")} ${field("Benutzername","username","z. B. leon")} ${field("Passwort","password","Mindestens 10 Zeichen","","password")}<label class="field">Rolle<select name="role"><option value="member">Mitglied</option><option value="admin">Administrator</option></select></label>`,"Benutzer erstellen",async f=>{await post("/api/users",{displayName:f.get("displayName"),username:f.get("username"),password:f.get("password"),role:f.get("role")});toast("Benutzer angelegt");renderUsers()})}
boot();
