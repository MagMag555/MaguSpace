(()=>{"use strict";
const $=s=>document.querySelector(s), LANG_KEY="maguspace.language", WALL_KEY="maguspace.wallpaper", MAP_VIEW_KEY="maguspace.mapView.v2";
const lang=()=>localStorage.getItem(LANG_KEY)||"de";
const words={
 de:{map:"Map-Status",mapTitle:"Momente auf der Karte",mapSub:"Teile einen Moment mit deiner Familie. Ein Ort ist immer freiwillig.",newPost:"Status teilen",withMap:"Karte",withoutMap:"Ohne Karte",like:"Gefällt mir",liked:"Gefällt dir",place:"Ort",optional:"optional",message:"Was möchtest du teilen?",photo:"Bild hinzufügen",location:"Standort hinzufügen",locate:"Mein Standort",cancelLocation:"Ort entfernen",publish:"Veröffentlichen",noPosts:"Noch keine Status-Beiträge.",language:"Sprache",wallpaper:"Foto-Wallpaper",blur:"Unschärfe",chooseImage:"Bild auswählen",removeImage:"Wallpaper entfernen",save:"Speichern",mapUnavailable:"Karte konnte nicht geladen werden.",mapLoading:"Karte wird geladen …",delete:"Löschen",deleteConfirm:"Diesen Status wirklich löschen?",deleteFailed:"Status konnte nicht gelöscht werden."},
 en:{map:"Map status",mapTitle:"Moments on the map",mapSub:"Share a moment with your family. Adding a place is always optional.",newPost:"Share a status",withMap:"Map",withoutMap:"Feed only",like:"Like",liked:"Liked",place:"Place",optional:"optional",message:"What would you like to share?",photo:"Add a photo",location:"Add a location",locate:"Use my location",cancelLocation:"Remove location",publish:"Publish",noPosts:"No status posts yet.",language:"Language",wallpaper:"Photo wallpaper",blur:"Blur",chooseImage:"Choose image",removeImage:"Remove wallpaper",save:"Save",mapUnavailable:"The map could not be loaded.",mapLoading:"Loading map …",delete:"Delete",deleteConfirm:"Delete this status?",deleteFailed:"Could not delete status."}
};
const t=k=>words[lang()][k]||words.de[k]||k;
function setLanguage(v){localStorage.setItem(LANG_KEY,v==="en"?"en":"de");document.documentElement.lang=lang();const a=$("#authLanguage");if(a)a.value=lang();const s=$("#settingsLanguage");if(s)s.value=lang();if(document.querySelector('[data-page="map"].active'))renderMap();}
function init(){
 const auth=$("#authLanguage");if(auth){auth.value=lang();auth.addEventListener("change",()=>setLanguage(auth.value))}
 document.documentElement.lang=lang();
 document.addEventListener("click",e=>{const b=e.target.closest('[data-page="map"]');if(b){setTimeout(renderMap,0)}});
 const observer=new MutationObserver(()=>{if($("#settingTheme")&&!$("#mapSettingsLanguage"))addSettings();});
 observer.observe($("#content"),{childList:true,subtree:true});
 const app=$("#appView");if(app){const appObserver=new MutationObserver(()=>{if(!$("#appView").hidden&&$("#settingTheme")&&!$("#mapSettingsLanguage"))addSettings()});appObserver.observe(app,{attributes:true,attributeFilter:["hidden"]})}
}
function addSettings(){
 const layout=$(".settings-layout");if(!layout)return;
 const langPanel=document.createElement("section");langPanel.className="settings-panel";langPanel.id="mapSettingsLanguage";
 langPanel.innerHTML='<div class="settings-title"><span>文</span><div><strong>'+t("language")+'</strong><small>Deutsch / English</small></div></div><label class="field">'+t("language")+'<select id="settingsLanguage"><option value="de">Deutsch</option><option value="en">English</option></select></label>';
 layout.prepend(langPanel);$("#settingsLanguage").value=lang();$("#settingsLanguage").onchange=e=>setLanguage(e.target.value);
 const wall=document.createElement("section");wall.className="settings-panel";wall.innerHTML='<div class="settings-title"><span>▧</span><div><strong>'+t("wallpaper")+'</strong><small>Eigenes Bild mit einstellbarer Unschärfe</small></div></div><label class="field">'+t("chooseImage")+'<input id="userWallpaperFile" type="file" accept="image/*"></label><label class="field">'+t("blur")+' <input id="userWallpaperBlur" type="range" min="0" max="24" value="'+(localStorage.getItem(WALL_KEY+":blur")||0)+'"><span id="wallBlurValue"></span></label><div class="wallpaper-preview" id="wallpaperPreview"></div><button class="button soft" id="clearUserWallpaper">'+t("removeImage")+'</button>';
 layout.insertBefore(wall,layout.children[2]||null);
 const preview=$("#wallpaperPreview"),image=localStorage.getItem(WALL_KEY),blur=Number(localStorage.getItem(WALL_KEY+":blur")||0);
 if(image)preview.style.setProperty("--user-wallpaper",'url("'+image+'")');
 preview.style.filter="blur("+blur+"px)";$("#wallBlurValue").textContent=blur+"px";
 $("#userWallpaperBlur").oninput=e=>{const n=Number(e.target.value);localStorage.setItem(WALL_KEY+":blur",String(n));$("#wallBlurValue").textContent=n+"px";preview.style.filter="blur("+n+"px)";applyWallpaper()};
 $("#userWallpaperFile").onchange=async e=>{const f=e.target.files?.[0];if(!f)return;if(!f.type.startsWith("image/"))return alert("Bitte eine Bilddatei auswählen.");try{const data=await resizeImage(f);localStorage.setItem(WALL_KEY,data);preview.style.setProperty("--user-wallpaper",'url("'+data+'")');applyWallpaper()}catch{alert("Das Bild konnte nicht gespeichert werden.")}};
 $("#clearUserWallpaper").onclick=()=>{localStorage.removeItem(WALL_KEY);applyWallpaper();preview.style.removeProperty("--user-wallpaper")};
}
function resizeImage(file){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onerror=reject;reader.onload=()=>{const img=new Image();img.onerror=reject;img.onload=()=>{const scale=Math.min(1,1100/img.width),c=document.createElement("canvas");c.width=Math.round(img.width*scale);c.height=Math.round(img.height*scale);c.getContext("2d").drawImage(img,0,0,c.width,c.height);resolve(c.toDataURL("image/jpeg",.68))};img.src=reader.result};reader.readAsDataURL(file)})}
function applyWallpaper(){const image=localStorage.getItem(WALL_KEY),blur=Number(localStorage.getItem(WALL_KEY+":blur")||0);document.documentElement.style.setProperty("--user-wallpaper",image?"url("+JSON.stringify(image)+")":"none");document.documentElement.style.setProperty("--user-wallpaper-blur",blur+"px")}
let leafletPromise=null;
function ensureLeaflet(){
 if(window.L)return Promise.resolve();
 if(leafletPromise)return leafletPromise;
 leafletPromise=new Promise((resolve,reject)=>{
  const hosts=["https://unpkg.com/leaflet@1.9.4/dist/leaflet.js","https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js"];
  for(const href of ["https://unpkg.com/leaflet@1.9.4/dist/leaflet.css","https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css"]){if(!document.querySelector('[data-leaflet-css="'+href+'"]')){const link=document.createElement("link");link.rel="stylesheet";link.href=href;link.dataset.leafletCss=href;document.head.append(link)}}
  let index=0,settled=false;
  const finish=(error)=>{if(settled)return;settled=true;clearTimeout(timer);error?reject(error):resolve()};
  const timer=setTimeout(()=>finish(new Error("Map library timed out")),8000);
  const next=()=>{if(index>=hosts.length)return finish(new Error("Map library unavailable"));const script=document.createElement("script");script.src=hosts[index++];script.onload=()=>window.L?finish():next();script.onerror=next;document.head.append(script)};
  next();
 });
 return leafletPromise;
}
function setMapView(mode){
 localStorage.setItem(MAP_VIEW_KEY,mode);
 const canvas=$("#mapCanvas");if(canvas)canvas.hidden=mode!=="map";
 for(const [id,value] of [["mapViewMap","map"],["mapViewFeed","feed"]]){const button=$("#"+id);if(button){button.classList.toggle("is-active",mode===value);button.setAttribute("aria-pressed",String(mode===value))}}
 if(mode==="map")loadMap();
}
async function renderMap(){
 const content=$("#content");if(!content||$("#mapPosts"))return;
 const selected=localStorage.getItem(MAP_VIEW_KEY)||"map";
 content.innerHTML='<div class="map-page"><div class="section-head map-page-head"><div><p class="eyebrow">MAGUSPACE · MOMENTE</p><h1>'+t("mapTitle")+'</h1><div class="muted-small">'+t("mapSub")+'</div></div><button class="button primary map-compose" id="mapNewPost">＋ '+t("newPost")+'</button></div><div class="map-toolbar" role="group" aria-label="Ansicht"><button class="map-view-button '+(selected==="map"?"is-active":"")+'" id="mapViewMap" aria-pressed="'+(selected==="map")+'"><span>⌖</span> '+t("withMap")+'</button><button class="map-view-button '+(selected==="feed"?"is-active":"")+'" id="mapViewFeed" aria-pressed="'+(selected==="feed")+'"><span>▤</span> '+t("withoutMap")+'</button></div><div class="map-frame" id="mapCanvas" '+(selected==="feed"?'hidden':'')+'><div class="map-loading">'+t("mapLoading")+'</div></div><div class="map-posts" id="mapPosts" role="feed"></div></div>';
 $("#pageTitle").textContent=t("map");$("#mapNewPost").onclick=compose;
 $("#mapViewMap").onclick=()=>setMapView("map");$("#mapViewFeed").onclick=()=>setMapView("feed");
 await loadPosts();if(selected==="map")loadMap();
}
async function loadPosts(){
 const list=$("#mapPosts");if(!list)return;list.innerHTML='<div class="muted-small">…</div>';
 try{
  const response=await fetch("/api/map-posts",{credentials:"same-origin"});
  const d=await response.json();if(!response.ok||!Array.isArray(d.posts))throw Error(d.error||"Status konnten nicht geladen werden.");
  const posts=d.posts;
  list.innerHTML=posts.length?posts.map(p=>'<article class="map-post" data-post="'+esc(p.id)+'"><div class="map-post-top"><div class="map-post-author"><span class="map-post-avatar">'+esc((p.author||"M").slice(0,1).toUpperCase())+'</span><div><strong>'+esc(p.author)+'</strong><small>'+new Date(p.createdAt).toLocaleString(lang()==="de"?"de-DE":"en-GB")+(p.place?' · <span class="map-place">⌖ '+esc(p.place)+'</span>':"")+'</small></div></div>'+(p.canDelete?'<button class="map-delete" type="button" data-delete="'+esc(p.id)+'" aria-label="'+t("delete")+'" title="'+t("delete")+'">⋯</button>':"")+'</div>'+(p.body?'<p class="map-post-body">'+esc(p.body)+'</p>':'')+(p.image?'<img class="map-post-photo" alt="" loading="lazy" src="'+esc(p.image)+'">':'')+'<div class="map-post-actions"><button data-like="'+esc(p.id)+'" class="map-like '+(p.liked?"liked":"")+'"><span>♥</span> '+(p.liked?t("liked"):t("like"))+' <b>'+p.likes+'</b></button></div></article>').join(""):'<div class="empty-state map-empty"><b>'+t("noPosts")+'</b></div>';
  list.querySelectorAll("[data-like]").forEach(b=>b.onclick=async()=>{try{const r=await fetch("/api/map-posts/like",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({postId:b.dataset.like})});const d=await r.json();if(!r.ok)throw Error(d.error);await loadPosts();loadMap()}catch(e){alert(e.message)}});
  list.querySelectorAll("[data-delete]").forEach(b=>b.onclick=async()=>{if(!confirm(t("deleteConfirm")))return;try{const r=await fetch("/api/map-posts",{method:"DELETE",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:b.dataset.delete})});const d=await r.json();if(!r.ok)throw Error(d.error||t("deleteFailed"));await loadPosts();loadMap()}catch(e){alert(e.message||t("deleteFailed"))}});
 }catch(e){list.innerHTML='<div class="empty-state">'+esc(e.message)+'</div>'}
}
function compose(){
 const modal=$("#modal"),c=$("#modalContent");
 c.innerHTML='<p class="eyebrow">MAGUSPACE</p><h2>'+t("newPost")+'</h2><label class="field">'+t("message")+'<textarea id="mapBody" maxlength="1500" rows="4"></textarea></label><label class="field">'+t("place")+' ('+t("optional")+')<input id="mapPlace" maxlength="120" placeholder="z. B. Berlin"></label><button class="button soft" id="mapLocate" type="button">⌖ '+t("locate")+'</button><button class="text-button" id="mapClearLocation" type="button">'+t("cancelLocation")+'</button><label class="field">'+t("photo")+'<input id="mapPhoto" type="file" accept="image/*"></label><p class="muted-small">Ein Standort wird erst geteilt, wenn du ihn hier hinzufügst.</p><button class="button primary" id="mapPublish" type="button">'+t("publish")+'</button>';
 modal.showModal();let point=null;
 $("#mapLocate").onclick=()=>{if(!navigator.geolocation)return alert("Standort ist nicht verfügbar.");navigator.geolocation.getCurrentPosition(p=>{point={lat:p.coords.latitude,lon:p.coords.longitude};$("#mapPlace").value=$("#mapPlace").value||t("location")},()=>alert("Standortzugriff wurde nicht erteilt."),{enableHighAccuracy:false,timeout:10000,maximumAge:60000})};
 $("#mapClearLocation").onclick=()=>{point=null;$("#mapPlace").value=""};
 $("#mapPublish").onclick=async()=>{const body=$("#mapBody").value.trim(),place=$("#mapPlace").value.trim(),file=$("#mapPhoto").files?.[0];if(!body&&!file)return alert("Schreibe einen Text oder wähle ein Bild.");try{const image=file?await resizeImage(file):null;const res=await fetch("/api/map-posts",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({body,place,lat:point?.lat??null,lon:point?.lon??null,image})});const data=await res.json();if(!res.ok)throw Error(data.error);modal.close();await loadPosts();loadMap()}catch(e){alert(e.message)}};
}
async function loadMap(){
 const box=$("#mapCanvas");if(!box||box.hidden)return;
 const fallback=async()=>{
  let center=[51.1657,10.4515],post=null;
  try{const r=await fetch("/api/map-posts",{credentials:"same-origin"}).then(x=>x.json());post=(r.posts||[]).find(p=>p.lat!==null&&p.lon!==null);if(post)center=[Number(post.lat),Number(post.lon)]}catch{}
  const south=Math.max(-85,center[0]-4),north=Math.min(85,center[0]+4),west=Math.max(-179,center[1]-7),east=Math.min(179,center[1]+7);
  const params=new URLSearchParams({bbox:[west,south,east,north].join(","),layer:"mapnik"});if(post)params.set("marker",center.join(","));
  box.innerHTML='<iframe class="map-fallback" title="OpenStreetMap" loading="lazy" src="https://www.openstreetmap.org/export/embed.html?'+params.toString()+'"></iframe><div class="map-attribution">© OpenStreetMap contributors</div>';
 };
 try{
  await ensureLeaflet();if(!$("#mapCanvas")||box.hidden)return;
  if(window.mapStatusMap){window.mapStatusMap.remove();window.mapStatusMap=null}
  box.innerHTML="";
  const map=L.map(box,{scrollWheelZoom:false}).setView([51.1657,10.4515],5);window.mapStatusMap=map;
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© OpenStreetMap contributors"}).addTo(map);
  const response=await fetch("/api/map-posts",{credentials:"same-origin"});const data=await response.json();
  (data.posts||[]).filter(p=>p.lat!==null&&p.lon!==null).forEach(p=>L.marker([p.lat,p.lon]).addTo(map).bindPopup('<strong>'+esc(p.author)+'</strong>'+(p.place?'<p>'+esc(p.place)+'</p>':"")+(p.body?'<p>'+esc(p.body)+'</p>':"")+(p.image?'<img src="'+esc(p.image)+'" style="max-width:180px">':"")));
  setTimeout(()=>map.invalidateSize(),100);
 }catch{await fallback()}
}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
init();
})();