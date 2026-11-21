(()=>{"use strict";
const $=s=>document.querySelector(s), LANG_KEY="maguspace.language", WALL_KEY="maguspace.wallpaper", MAP_VIEW_KEY="maguspace.mapView.v2", ASSISTANT_KEY="maguspace.assistant.history";
const lang=()=>localStorage.getItem(LANG_KEY)||"de";
const words={
 de:{map:"Map-Status",mapTitle:"Momente auf der Karte",mapSub:"Teile einen Moment mit deiner Familie. Ein Ort ist immer freiwillig.",newPost:"Status teilen",withMap:"Karte",withoutMap:"Ohne Karte",like:"Gefällt mir",liked:"Gefällt dir",place:"Ort",optional:"optional",message:"Was möchtest du teilen?",photo:"Bild hinzufügen",location:"Standort hinzufügen",locate:"Mein Standort",cancelLocation:"Ort entfernen",publish:"Veröffentlichen",noPosts:"Noch keine Status-Beiträge.",language:"Sprache",wallpaper:"Foto-Wallpaper",blur:"Unschärfe",chooseImage:"Bild auswählen",removeImage:"Wallpaper entfernen",save:"Speichern",mapUnavailable:"Karte konnte nicht geladen werden.",mapLoading:"Karte wird geladen …",delete:"Löschen",deleteConfirm:"Diesen Status wirklich löschen?",deleteFailed:"Status konnte nicht gelöscht werden.",assistant:"Assistent",assistantHello:"Hallo! Ich bin {name}. Was möchtest du wissen?",assistantPlaceholder:"Stelle eine Frage …",assistantSend:"Senden",assistantOnline:"Online-Recherche",assistantSpeak:"Antwort vorlesen",assistantSettings:"Magu-Assistent",assistantSaved:"Assistent-Einstellungen gespeichert.",assistantMissing:"Der AI-Dienst ist noch nicht verbunden. Bitte in Cloudflare Pages die Workers-AI-Bindung AI aktivieren.",sources:"Quellen",thinking:"Ich suche eine Antwort …",voice:"Spracheingabe"},
 en:{map:"Map status",mapTitle:"Moments on the map",mapSub:"Share a moment with your family. Adding a place is always optional.",newPost:"Share a status",withMap:"Map",withoutMap:"Feed only",like:"Like",liked:"Liked",place:"Place",optional:"optional",message:"What would you like to share?",photo:"Add a photo",location:"Add a location",locate:"Use my location",cancelLocation:"Remove location",publish:"Publish",noPosts:"No status posts yet.",language:"Language",wallpaper:"Photo wallpaper",blur:"Blur",chooseImage:"Choose image",removeImage:"Remove wallpaper",save:"Save",mapUnavailable:"The map could not be loaded.",mapLoading:"Loading map …",delete:"Delete",deleteConfirm:"Delete this status?",deleteFailed:"Could not delete status.",assistant:"Assistant",assistantHello:"Hi! I am {name}. What would you like to know?",assistantPlaceholder:"Ask a question …",assistantSend:"Send",assistantOnline:"Search online",assistantSpeak:"Read answers aloud",assistantSettings:"Magu Assistant",assistantSaved:"Assistant settings saved.",assistantMissing:"The AI service is not connected yet. Enable the Workers AI binding named AI in Cloudflare Pages.",sources:"Sources",thinking:"Looking for an answer …",voice:"Voice input"}
};
const t=k=>words[lang()][k]||words.de[k]||k;
function setLanguage(v){localStorage.setItem(LANG_KEY,v==="en"?"en":"de");document.documentElement.lang=lang();const a=$("#authLanguage");if(a)a.value=lang();const s=$("#settingsLanguage");if(s)s.value=lang();if(document.querySelector('[data-page="map"].active'))renderMap();}
function init(){
 const auth=$("#authLanguage");if(auth){auth.value=lang();auth.addEventListener("change",()=>setLanguage(auth.value))}
 document.documentElement.lang=lang();
 document.addEventListener("click",e=>{const b=e.target.closest('[data-page="map"]');if(b){setTimeout(renderMap,0)}});
 const observer=new MutationObserver(()=>{if($("#settingTheme")&&!$("#mapSettingsLanguage"))addSettings();});
 observer.observe($("#content"),{childList:true,subtree:true});
 const app=$("#appView");if(app){const appObserver=new MutationObserver(()=>{if(!$("#appView").hidden){ensureAssistantWidget();refreshAssistantConfig();loadSavedWallpaper();if($("#settingTheme")&&!$("#mapSettingsLanguage"))addSettings()}});appObserver.observe(app,{attributes:true,attributeFilter:["hidden"]})}
 document.addEventListener("click",e=>{if(e.target.closest("[data-space]"))setTimeout(()=>{loadSavedWallpaper();refreshAssistantConfig()},30)});
}
async function addSettings(){
 const layout=$(".settings-layout");if(!layout)return;
 const langPanel=document.createElement("section");langPanel.className="settings-panel";langPanel.id="mapSettingsLanguage";
 langPanel.innerHTML='<div class="settings-title"><span>文</span><div><strong>'+t("language")+'</strong><small>Deutsch / English</small></div></div><label class="field">'+t("language")+'<select id="settingsLanguage"><option value="de">Deutsch</option><option value="en">English</option></select></label>';
 layout.prepend(langPanel);$("#settingsLanguage").value=lang();$("#settingsLanguage").onchange=e=>setLanguage(e.target.value);

 const wallpaperPanel=$("#settingWallpaper")?.closest(".settings-panel");
 if(wallpaperPanel){
  const controls=document.createElement("div");controls.className="wallpaper-extra";
  controls.innerHTML='<label class="field">Eigenes Bild<input id="userWallpaperFile" type="file" accept="image/*"></label><label class="field">Unschärfe <span id="wallBlurValue">0px</span><input id="userWallpaperBlur" type="range" min="0" max="24" value="0"></label><div class="wallpaper-preview" id="wallpaperPreview"></div><div class="wallpaper-actions"><button class="button primary" type="button" id="saveCustomWallpaper">Wallpaper speichern</button><button class="button soft" type="button" id="clearUserWallpaper">Eigenes Bild entfernen</button></div><small class="muted-small" id="wallpaperSaveHint">Wird für diesen Space gespeichert.</small>';
  wallpaperPanel.append(controls);
  const preview=$("#wallpaperPreview"),blur=$("#userWallpaperBlur"),file=$("#userWallpaperFile"),save=$("#saveCustomWallpaper");
  const saved=await loadSavedWallpaper();if(saved){blur.value=String(saved.blur||0);setWallpaperPreview(saved.image,saved.blur||0)}
  blur.oninput=()=>{const value=Number(blur.value);$("#wallBlurValue").textContent=value+"px";preview.style.setProperty("--preview-blur",value+"px")};
  file.onchange=async e=>{const selected=e.target.files?.[0];if(!selected)return;if(!selected.type.startsWith("image/")){alert("Bitte eine Bilddatei auswählen.");return}try{const image=await resizeImage(selected);file.dataset.image=image;setWallpaperPreview(image,Number(blur.value));$("#wallpaperSaveHint").textContent="Vorschau bereit. Speichere, um das Bild für diesen Space zu übernehmen."}catch{alert("Das Bild konnte nicht vorbereitet werden.")}};
  save.onclick=async()=>{const spaceId=currentSpaceId();let cached=null;try{cached=JSON.parse(localStorage.getItem(wallpaperCacheKey(spaceId))||"null")}catch{}const image=file.dataset.image||cached?.image;if(!spaceId||!image){$("#wallpaperSaveHint").textContent="Bitte zuerst ein eigenes Bild auswählen.";return}save.disabled=true;try{const response=await fetch("/api/wallpaper",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({spaceId,image,blur:Number(blur.value)})});const data=await response.json();if(!response.ok)throw Error(data.error||"Speichern fehlgeschlagen.");cacheWallpaper(spaceId,image,Number(blur.value));applyWallpaper(image,Number(blur.value));$("#wallpaperSaveHint").textContent="Wallpaper für diesen Space gespeichert.";file.dataset.image="";file.value=""}catch(e){$("#wallpaperSaveHint").textContent=e.message}finally{save.disabled=false}};
  $("#clearUserWallpaper").onclick=async()=>{const spaceId=currentSpaceId();if(!spaceId)return;try{const response=await fetch("/api/wallpaper",{method:"DELETE",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({spaceId})});const data=await response.json();if(!response.ok)throw Error(data.error||"Entfernen fehlgeschlagen.");localStorage.removeItem(wallpaperCacheKey(spaceId));applyWallpaper(null,0);setWallpaperPreview("",0);file.dataset.image="";$("#wallpaperSaveHint").textContent="Eigenes Wallpaper entfernt. Der gewählte Stil bleibt aktiv."}catch(e){$("#wallpaperSaveHint").textContent=e.message}};
 }

 const assistantPanel=document.createElement("section");assistantPanel.className="settings-panel assistant-settings";assistantPanel.id="assistantSettings";
 assistantPanel.innerHTML='<div class="settings-title"><span>✦</span><div><strong>'+t("assistantSettings")+'</strong><small>Name, Charakter, Online-Recherche und Sprache</small></div></div><label class="toggle-row"><span>Assistent anzeigen</span><input id="assistantEnabled" type="checkbox" checked></label><label class="field">Name<input id="assistantName" maxlength="32" value="Magu"></label><label class="field">Charakter<input id="assistantCharacter" maxlength="220" value="freundlich, ruhig und hilfreich; antworte kurz und verständlich"></label><label class="toggle-row"><span>'+t("assistantOnline")+' (Wikipedia)</span><input id="assistantInternet" type="checkbox" checked></label><label class="toggle-row"><span>'+t("assistantSpeak")+'</span><input id="assistantSpeak" type="checkbox"></label><button class="button primary" type="button" id="saveAssistantSettings">Einstellungen speichern</button><p class="muted-small assistant-settings-hint">Der Assistent nutzt Cloudflare Workers AI. Fragen und optionale Suchbegriffe werden dafür an Cloudflare und Wikimedia gesendet.</p>';
 layout.append(assistantPanel);
 const config=await getActiveSpaceConfig(),assistant=config.assistant||{};
 $("#assistantEnabled").checked=assistant.enabled!==false;$("#assistantName").value=assistant.name||"Magu";$("#assistantCharacter").value=assistant.character||"freundlich, ruhig und hilfreich; antworte kurz und verständlich";$("#assistantInternet").checked=assistant.internet!==false;$("#assistantSpeak").checked=assistant.speak===true;
 $("#saveAssistantSettings").onclick=async()=>{const spaceId=currentSpaceId();if(!spaceId)return;const current=await getActiveSpaceConfig();current.assistant={enabled:$("#assistantEnabled").checked,name:$("#assistantName").value.trim().slice(0,32)||"Magu",character:$("#assistantCharacter").value.trim().slice(0,220),internet:$("#assistantInternet").checked,speak:$("#assistantSpeak").checked};try{await fetchSpaceConfig(spaceId,current);assistantConfig=current.assistant;renderAssistantWidget();$("#assistantSettings .assistant-settings-hint").textContent=t("assistantSaved")}catch(e){$("#assistantSettings .assistant-settings-hint").textContent=e.message}};
}
function resizeImage(file){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onerror=reject;reader.onload=()=>{const img=new Image();img.onerror=reject;img.onload=()=>{const scale=Math.min(1,1000/img.width),c=document.createElement("canvas");c.width=Math.round(img.width*scale);c.height=Math.round(img.height*scale);c.getContext("2d").drawImage(img,0,0,c.width,c.height);resolve(c.toDataURL("image/jpeg",.58))};img.src=reader.result};reader.readAsDataURL(file)})}
function currentSpaceId(){return $(".space-item.active")?.dataset.space||null}
function wallpaperCacheKey(spaceId){return WALL_KEY+":"+(spaceId||"none")}
function cacheWallpaper(spaceId,image,blur){if(!spaceId)return;if(image)localStorage.setItem(wallpaperCacheKey(spaceId),JSON.stringify({image,blur}));else localStorage.removeItem(wallpaperCacheKey(spaceId))}
function setWallpaperPreview(image,blur){const preview=$("#wallpaperPreview");if(!preview)return;preview.style.setProperty("--preview-image",image?'url("'+image+'")':"none");preview.style.setProperty("--preview-blur",Number(blur||0)+"px");const value=$("#wallBlurValue");if(value)value.textContent=Number(blur||0)+"px"}
async function loadSavedWallpaper(){
 const spaceId=currentSpaceId();if(!spaceId)return null;
 try{const response=await fetch("/api/wallpaper?spaceId="+encodeURIComponent(spaceId),{credentials:"same-origin"});if(!response.ok)return null;const data=await response.json();cacheWallpaper(spaceId,data.image||"",data.blur||0);applyWallpaper(data.image||null,data.blur||0);return data.image?data:null}catch{try{const cached=JSON.parse(localStorage.getItem(wallpaperCacheKey(spaceId))||"null");if(cached?.image){applyWallpaper(cached.image,cached.blur);return cached}}catch{}return null}
}
function applyWallpaper(image=null,blur=0){const spaceId=currentSpaceId();if(!image&&spaceId){try{const cached=JSON.parse(localStorage.getItem(wallpaperCacheKey(spaceId))||"null");if(cached){image=cached.image;blur=cached.blur||0}}catch{}}document.documentElement.style.setProperty("--user-wallpaper",image?'url("'+image+'")':"none");document.documentElement.style.setProperty("--user-wallpaper-blur",Number(blur||0)+"px")}
async function getActiveSpaceConfig(){
 const spaceId=currentSpaceId();if(!spaceId)return {};
 const response=await fetch("/api/spaces",{credentials:"same-origin"}),data=await response.json();if(!response.ok)throw Error(data.error||"Spaces konnten nicht geladen werden.");
 const space=(data.spaces||[]).find(item=>item.id===spaceId);if(!space)throw Error("Aktiver Space nicht gefunden.");
 try{return JSON.parse(space.config||"{}")}catch{return {}}
}
async function fetchSpaceConfig(spaceId,config){
 const response=await fetch("/api/spaces/update",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:spaceId,config})});const data=await response.json();if(!response.ok)throw Error(data.error||"Einstellungen konnten nicht gespeichert werden.");return data
}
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
  const lightMap=document.body.dataset.theme==="light";box.dataset.theme=lightMap?"light":"dark";L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© OpenStreetMap contributors",className:lightMap?"map-tiles-light":"map-tiles-dark"}).addTo(map);
  const response=await fetch("/api/map-posts",{credentials:"same-origin"});const data=await response.json();
  (data.posts||[]).filter(p=>p.lat!==null&&p.lon!==null).forEach(p=>L.marker([p.lat,p.lon]).addTo(map).bindPopup('<strong>'+esc(p.author)+'</strong>'+(p.place?'<p>'+esc(p.place)+'</p>':"")+(p.body?'<p>'+esc(p.body)+'</p>':"")+(p.image?'<img src="'+esc(p.image)+'" style="max-width:180px">':"")));
  setTimeout(()=>map.invalidateSize(),100);
 }catch{await fallback()}
}
let assistantConfig={enabled:true,name:"Magu",character:"freundlich, ruhig und hilfreich",internet:true,speak:false},assistantMessages=[];
async function refreshAssistantConfig(){try{const cfg=await getActiveSpaceConfig();assistantConfig={...assistantConfig,...(cfg.assistant||{})};renderAssistantWidget()}catch{}}
function ensureAssistantWidget(){
 if($("#assistantRoot"))return;
 const root=document.createElement("div");root.id="assistantRoot";root.className="assistant-root";
 root.innerHTML='<button class="assistant-launcher" id="assistantToggle" type="button"><span class="assistant-spark">✦</span><span class="assistant-launcher-name">Magu</span></button><section class="assistant-panel" id="assistantPanel" hidden><header class="assistant-header"><div><span class="assistant-spark">✦</span><strong id="assistantTitle">Magu</strong><small>Cloudflare AI · Online-Recherche</small></div><button type="button" id="assistantClose" aria-label="Schließen">×</button></header><div class="assistant-messages" id="assistantMessages" aria-live="polite"></div><form class="assistant-form" id="assistantForm"><textarea id="assistantInput" rows="1" maxlength="1200" placeholder="'+t("assistantPlaceholder")+'"></textarea><div class="assistant-form-actions"><button type="button" id="assistantVoice" title="'+t("voice")+'">🎙</button><button class="button primary" type="submit">'+t("assistantSend")+'</button></div></form><small class="assistant-footnote">Fragen werden nicht dauerhaft auf dem Server gespeichert.</small></section>';
 document.body.append(root);$("#assistantToggle").onclick=()=>{const panel=$("#assistantPanel");panel.hidden=!panel.hidden;if(!panel.hidden){$("#assistantInput").focus();if(!assistantMessages.length)assistantBubble(t("assistantHello").replace("{name}",assistantConfig.name||"Magu"),"assistant")}};
 $("#assistantClose").onclick=()=>$("#assistantPanel").hidden=true;
 $("#assistantForm").onsubmit=sendAssistantQuestion;
 $("#assistantVoice").onclick=listenAssistantQuestion;
 renderAssistantWidget();
}
function renderAssistantWidget(){
 if(!$("#assistantRoot"))return;const button=$("#assistantToggle");if(button){button.hidden=assistantConfig.enabled===false;button.querySelector(".assistant-launcher-name").textContent=assistantConfig.name||"Magu"}
 const title=$("#assistantTitle");if(title)title.textContent=assistantConfig.name||"Magu";
}
function assistantBubble(text,role,sources=[]){
 const list=$("#assistantMessages");if(!list)return;const item=document.createElement("div");item.className="assistant-message "+role;const paragraph=document.createElement("p");paragraph.textContent=text;item.append(paragraph);
 if(sources.length){const area=document.createElement("div");area.className="assistant-sources";const label=document.createElement("span");label.textContent=t("sources")+": ";area.append(label);for(const source of sources){const a=document.createElement("a");a.href=source.url;a.textContent=source.title;a.target="_blank";a.rel="noopener noreferrer";area.append(a)}item.append(area)}
 list.append(item);list.scrollTop=list.scrollHeight;
}
async function sendAssistantQuestion(event){
 event.preventDefault();const input=$("#assistantInput"),question=input.value.trim();if(!question)return;input.value="";assistantBubble(question,"user");assistantMessages.push({role:"user",content:question});assistantMessages=assistantMessages.slice(-8);
 const wait=document.createElement("div");wait.className="assistant-message assistant is-waiting";wait.textContent=t("thinking");$("#assistantMessages").append(wait);
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),30000);
 try{
  const response=await fetch("/api/assistant",{method:"POST",credentials:"same-origin",signal:controller.signal,headers:{"Content-Type":"application/json"},body:JSON.stringify({question,history:assistantMessages.slice(0,-1),name:assistantConfig.name,character:assistantConfig.character,internet:assistantConfig.internet!==false,language:lang()})});
  const data=await response.json();if(!response.ok)throw Error(data.error||"AI-Anfrage fehlgeschlagen.");
  wait.remove();assistantBubble(data.answer||"Ich habe gerade keine Antwort.","assistant",data.sources||[]);assistantMessages.push({role:"assistant",content:data.answer||""});assistantMessages=assistantMessages.slice(-8);
  if(assistantConfig.speak&&"speechSynthesis"in window){speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(data.answer||""))}
 }catch(error){wait.remove();assistantBubble(error.name==="AbortError"?"Die Anfrage hat zu lange gedauert. Bitte versuche es noch einmal mit einer kürzeren Frage.":(error.message==="AI_BINDING_MISSING"?t("assistantMissing"):error.message),"assistant")}finally{clearTimeout(timeout)}
}
function listenAssistantQuestion(){
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;if(!Speech){assistantBubble("Spracheingabe wird in diesem Browser nicht unterstützt.","assistant");return}
 const recognition=new Speech();recognition.lang=lang()==="de"?"de-DE":"en-US";recognition.onresult=e=>{$("#assistantInput").value=e.results[0][0].transcript;$("#assistantInput").focus()};recognition.onerror=()=>assistantBubble("Mikrofonzugriff oder Spracheingabe ist nicht verfügbar.","assistant");recognition.start()
}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
init();
})();