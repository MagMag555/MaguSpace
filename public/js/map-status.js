(()=>{"use strict";
const $=s=>document.querySelector(s), LANG_KEY="maguspace.language", WALL_KEY="maguspace.wallpaper";
const lang=()=>localStorage.getItem(LANG_KEY)||"de";
const words={
 de:{map:"Map-Status",mapTitle:"Momente auf der Karte",mapSub:"Teile einen Moment mit deiner Familie. Ein Ort ist immer freiwillig.",newPost:"Status teilen",withMap:"Karte",withoutMap:"Ohne Karte",like:"Gefällt mir",liked:"Gefällt dir",place:"Ort",optional:"optional",message:"Was möchtest du teilen?",photo:"Bild hinzufügen",location:"Standort hinzufügen",locate:"Mein Standort",cancelLocation:"Ort entfernen",publish:"Veröffentlichen",noPosts:"Noch keine Status-Beiträge.",language:"Sprache",wallpaper:"Foto-Wallpaper",blur:"Unschärfe",chooseImage:"Bild auswählen",removeImage:"Wallpaper entfernen",save:"Speichern",mapUnavailable:"Karte konnte nicht geladen werden."},
 en:{map:"Map status",mapTitle:"Moments on the map",mapSub:"Share a moment with your family. Adding a place is always optional.",newPost:"Share a status",withMap:"Map",withoutMap:"Feed only",like:"Like",liked:"Liked",place:"Place",optional:"optional",message:"What would you like to share?",photo:"Add a photo",location:"Add a location",locate:"Use my location",cancelLocation:"Remove location",publish:"Publish",noPosts:"No status posts yet.",language:"Language",wallpaper:"Photo wallpaper",blur:"Blur",chooseImage:"Choose image",removeImage:"Remove wallpaper",save:"Save",mapUnavailable:"The map could not be loaded."}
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
function applyWallpaper(){const image=localStorage.getItem(WALL_KEY),blur=Number(localStorage.getItem(WALL_KEY+":blur")||0);document.documentElement.style.setProperty("--wallpaper",image?'linear-gradient(#10131b88,#10131b88),url("'+image+'") center/cover fixed':"var(--bg)");document.documentElement.style.setProperty("--user-wallpaper-blur",blur+"px")}
function ensureLeaflet(){return new Promise((resolve,reject)=>{if(window.L)return resolve();if(!document.querySelector("#leafletCss")){const l=document.createElement("link");l.id="leafletCss";l.rel="stylesheet";l.href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";document.head.append(l)}const s=document.createElement("script");s.src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";s.onload=resolve;s.onerror=reject;document.head.append(s)})}
async function renderMap(){
 const content=$("#content");if(!content||$("#mapPosts"))return;
 const selected=localStorage.getItem("maguspace.mapView")||"map";
 content.innerHTML='<div class="section-head"><div><h1>'+t("mapTitle")+'</h1><div class="muted-small">'+t("mapSub")+'</div></div><button class="button primary" id="mapNewPost">＋ '+t("newPost")+'</button></div><div class="map-toolbar"><button class="button soft" id="mapViewMap">'+t("withMap")+'</button><button class="button soft" id="mapViewFeed">'+t("withoutMap")+'</button></div><div class="map-frame" id="mapCanvas" '+(selected==="feed"?'hidden':'')+'></div><div class="map-posts" id="mapPosts" role="feed"></div>';
 $("#pageTitle").textContent=t("map");$("#mapNewPost").onclick=compose;
 $("#mapViewMap").onclick=()=>{localStorage.setItem("maguspace.mapView","map");$("#mapCanvas").hidden=false;loadMap()};
 $("#mapViewFeed").onclick=()=>{localStorage.setItem("maguspace.mapView","feed");$("#mapCanvas").hidden=true};
 await loadPosts();if(selected==="map")loadMap();
}
async function loadPosts(){
 const list=$("#mapPosts");if(!list)return;list.innerHTML='<div class="muted-small">…</div>';
 try{const d=await fetch("/api/map-posts",{credentials:"same-origin"}).then(r=>r.json());if(!Array.isArray(d.posts))throw Error(d.error||"");const posts=d.posts;
 list.innerHTML=posts.length?posts.map(p=>'<article class="map-post" data-post="'+esc(p.id)+'"><div class="map-post-top"><div><strong>'+esc(p.author)+'</strong><small class="muted-small"> · '+new Date(p.createdAt).toLocaleString(lang()==="de"?"de-DE":"en-GB")+(p.place?' · '+esc(p.place):"")+'</small><p>'+esc(p.body)+'</p></div></div>'+(p.image?'<img class="map-post-photo" alt="" loading="lazy" src="'+esc(p.image)+'">':'')+'<div class="map-post-actions"><button data-like="'+esc(p.id)+'" class="'+(p.liked?"liked":"")+'">'+(p.liked?t("liked"):t("like"))+' · '+p.likes+'</button></div></article>').join(""):'<div class="empty-state"><b>'+t("noPosts")+'</b></div>';
 list.querySelectorAll("[data-like]").forEach(b=>b.onclick=async()=>{try{await fetch("/api/map-posts/like",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({postId:b.dataset.like})}).then(async r=>{if(!r.ok)throw Error((await r.json()).error)});await loadPosts();loadMap()}catch(e){alert(e.message)}});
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
async function loadMap(){const box=$("#mapCanvas");if(!box||box.hidden)return;try{await ensureLeaflet();if(!$("#mapCanvas"))return;if(window.mapStatusMap){window.mapStatusMap.remove();window.mapStatusMap=null}const map=L.map(box).setView([20,0],2);window.mapStatusMap=map;L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© OpenStreetMap contributors"}).addTo(map);const r=await fetch("/api/map-posts",{credentials:"same-origin"}).then(x=>x.json());(r.posts||[]).filter(p=>p.lat!==null&&p.lon!==null).forEach(p=>L.marker([p.lat,p.lon]).addTo(map).bindPopup('<strong>'+esc(p.author)+'</strong><p>'+esc(p.body)+'</p>'+(p.image?'<img src="'+esc(p.image)+'" style="max-width:180px">':"")));setTimeout(()=>map.invalidateSize(),50)}catch{box.innerHTML='<div class="empty-state">'+t("mapUnavailable")+'</div>'}}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
init();
})();