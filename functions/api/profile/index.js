import {json,fail,requireUser} from "../../_lib.js";

const ACCENTS=new Set(["#8b9cff","#43c6ac","#f0a35e","#e879a8","#65a9e8","#b18ae8","#70b879","#e06c75"]);

function validAvatar(value){
 const avatar=String(value||"").trim();
 if(!avatar)return "";
 if(avatar.length<=12&&!/[:/\\]/.test(avatar))return avatar;
 if(avatar.length>500)return null;
 try{const url=new URL(avatar);if(url.protocol!=="https:")return null;return url.href}catch{return null}
}

export async function onRequestPost(c){
 const u=await requireUser(c);if(!u)return fail("Nicht angemeldet.",401);
 let b;try{b=await c.request.json()}catch{return fail("Ungültige Anfrage.")};
 const displayName=String(b.displayName||"").trim();
 const avatar=validAvatar(b.avatar);
 const accent=String(b.accent||"");
 if(!displayName||displayName.length>60)return fail("Der Anzeigename muss 1–60 Zeichen lang sein.");
 if(avatar===null)return fail("Avatar: Bitte ein Emoji oder eine HTTPS-Bildadresse verwenden (max. 500 Zeichen).");
 if(!ACCENTS.has(accent))return fail("Bitte wähle eine gültige Profilfarbe.");
 await c.env.DB.prepare("UPDATE users SET display_name=?,avatar=?,profile_accent=? WHERE id=? AND family_id=? AND active=1")
  .bind(displayName,avatar,accent,u.user_id,u.family_id).run();
 return json({ok:true,profile:{displayName,avatar,accent}});
}
