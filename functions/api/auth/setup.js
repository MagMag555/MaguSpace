import {json,fail,hash,randomToken,digest,setCookie,validUsername,validPassword,id} from "../../_lib.js";
export async function onRequestPost(context){
 const {request,env}=context;let b;try{b=await request.json()}catch{return fail("Ungültige Anfrage")}
 if(!env.DB||!env.MAGUSPACE_SETUP_KEY)return fail("D1 oder MAGUSPACE_SETUP_KEY ist nicht konfiguriert.",503);
 const count=await env.DB.prepare("SELECT COUNT(*) AS n FROM users").first();
 if(count.n>0)return fail("Die Ersteinrichtung wurde bereits durchgeführt.",409);
 console.log("Setup-Key vorhanden:", !!env.MAGUSPACE_SETUP_KEY);
 console.log("Setup-Key-Länge:", env.MAGUSPACE_SETUP_KEY?.length);
 console.log("Eingabe-Länge:", b.setupKey?.length);
 if(b.setupKey!==env.MAGUSPACE_SETUP_KEY)return fail("Setup-Schlüssel ist falsch.",403);
 if(!validUsername(b.username)||!validPassword(b.password)||!b.displayName||!b.familyName)return fail("Bitte alle Felder korrekt ausfüllen. Passwort: mindestens 10 Zeichen.");
 const familyId=id(),userId=id(),spaceId=id(),passwordHash=await hash(b.password);
 await env.DB.batch([
  env.DB.prepare("INSERT INTO families(id,name,created_at) VALUES(?,?,?)").bind(familyId,b.familyName.trim(),Date.now()),
  env.DB.prepare("INSERT INTO users(id,family_id,username,display_name,password_hash,role,active,created_at) VALUES(?,?,?,?,?,'admin',1,?)").bind(userId,familyId,b.username.toLowerCase(),b.displayName.trim(),passwordHash,Date.now()),
  env.DB.prepare("INSERT INTO spaces(id,family_id,owner_id,name,visibility,config,created_at) VALUES(?,?,?,'Main Space','personal','{}',?)").bind(spaceId,familyId,userId,Date.now())
 ]);
 const token=randomToken();await env.DB.prepare("INSERT INTO sessions(id,user_id,token_hash,expires_at,created_at) VALUES(?,?,?,?,?)").bind(id(),userId,await digest(token),Date.now()+1209600000,Date.now()).run();
 return new Response(JSON.stringify({ok:true}),{headers:{"Content-Type":"application/json","Set-Cookie":setCookie(token)}});
}
