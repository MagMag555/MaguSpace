import {json,fail,requireUser,id} from "../../_lib.js";
function validDate(v){return typeof v==="string"&&/^\\d{4}-\\d{2}-\\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v+"T00:00:00Z"))}
async function mainSpace(db,u){return db.prepare("SELECT id FROM spaces WHERE family_id=? AND owner_id=? ORDER BY created_at ASC LIMIT 1").bind(u.family_id,u.user_id).first()}
function localClock(timeZone){
 const parts=new Intl.DateTimeFormat("en-CA",{timeZone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date());
 const p=Object.fromEntries(parts.map(x=>[x.type,x.value]));
 return {date:`${p.year}-${p.month}-${p.day}`,time:`${p.hour}:${p.minute}`};
}
function safeTimeZone(value){
 try{const zone=String(value||"Europe/Berlin");new Intl.DateTimeFormat("en",{timeZone:zone});return zone}catch{return "Europe/Berlin"}
}
export async function onRequestGet(c){
 const u=await requireUser(c);if(!u)return fail("Nicht angemeldet.",401);
 const spaceId=new URL(c.request.url).searchParams.get("spaceId");const main=await mainSpace(c.env.DB,u);
 if(!main||spaceId!==main.id)return fail("Das Awake-Log ist nur im Main Space verfügbar.",403);
 const settings=await c.env.DB.prepare("SELECT bedtime,time_zone AS timeZone FROM awake_settings WHERE family_id=?").bind(u.family_id).all();
 for(const pref of settings.results){
  const zone=safeTimeZone(pref.timeZone),clock=localClock(zone),bedtime=pref.bedtime;
  if(!bedtime)continue;
  if(clock.time>=bedtime){
   await c.env.DB.prepare("INSERT INTO awake_logs(id,family_id,user_id,log_date,wake_status,sleep_quality,mood,note,is_automatic,created_at,updated_at) SELECT ?,u.family_id,u.id,?,'sleepy',3,3,'',1,?,? FROM users u WHERE u.family_id=? AND u.active=1 AND u.id IN (SELECT user_id FROM awake_settings WHERE family_id=? AND bedtime=?) ON CONFLICT(user_id,log_date) DO UPDATE SET wake_status='sleepy',is_automatic=1,updated_at=excluded.updated_at WHERE awake_logs.is_automatic=1").bind(id(),clock.date,Date.now(),Date.now(),u.family_id,u.family_id,bedtime).run();
  }else{
   await c.env.DB.prepare("DELETE FROM awake_logs WHERE family_id=? AND log_date=? AND is_automatic=1 AND user_id IN (SELECT user_id FROM awake_settings WHERE family_id=? AND bedtime=?)").bind(u.family_id,clock.date,u.family_id,bedtime).run();
  }
 }
 const ownZoneRow=settings.results.find(x=>x.timeZone)||{timeZone:"Europe/Berlin"};
 const ownClock=localClock(safeTimeZone(ownZoneRow.timeZone));
 const today=new URL(c.request.url).searchParams.get("date")||ownClock.date;
 if(!validDate(today))return fail("Ungültiges Datum.");
 const {results}=await c.env.DB.prepare("SELECT log_date AS logDate,wake_status AS wakeStatus,sleep_quality AS sleepQuality,mood,note,updated_at AS updatedAt FROM awake_logs WHERE family_id=? AND user_id=? ORDER BY log_date DESC LIMIT 30").bind(u.family_id,u.user_id).all();
 const {results:members}=await c.env.DB.prepare("SELECT u.id AS userId,u.display_name AS displayName,a.wake_status AS wakeStatus,a.updated_at AS updatedAt FROM users u LEFT JOIN awake_logs a ON a.user_id=u.id AND a.family_id=u.family_id AND a.log_date=? WHERE u.family_id=? AND u.active=1 ORDER BY u.display_name COLLATE NOCASE").bind(today,u.family_id).all();
 const own=await c.env.DB.prepare("SELECT bedtime,time_zone AS timeZone FROM awake_settings WHERE user_id=? AND family_id=?").bind(u.user_id,u.family_id).first();
 return json({logs:results,members,settings:own||{bedtime:"",timeZone:"Europe/Berlin"}});
}
export async function onRequestPost(c){
 const u=await requireUser(c);if(!u)return fail("Nicht angemeldet.",401);
 let b;try{b=await c.request.json()}catch{return fail("Ungültige Anfrage")}
 const main=await mainSpace(c.env.DB,u);if(!main||b.spaceId!==main.id)return fail("Das Awake-Log ist nur im Main Space verfügbar.",403);
 if(Object.prototype.hasOwnProperty.call(b,"bedtime")){
  const bedtime=String(b.bedtime||"");
  if(bedtime&&!/^([01]\\d|2[0-3]):[0-5]\\d$/.test(bedtime))return fail("Bitte gib eine gültige Schlafenszeit an.");
  const timeZone=safeTimeZone(b.timeZone);
  await c.env.DB.prepare("INSERT INTO awake_settings(id,family_id,user_id,bedtime,time_zone,updated_at) VALUES(?,?,?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET bedtime=excluded.bedtime,time_zone=excluded.time_zone,updated_at=excluded.updated_at").bind(id(),u.family_id,u.user_id,bedtime||null,timeZone,Date.now()).run();
 }
 if(b.logDate!==undefined){
  if(!validDate(b.logDate)||!["awake","sleepy"].includes(b.wakeStatus)||!Number.isInteger(b.sleepQuality)||b.sleepQuality<1||b.sleepQuality>5||!Number.isInteger(b.mood)||b.mood<1||b.mood>5)return fail("Bitte prüfe Datum und Check-in-Angaben.");
  const note=String(b.note||"").slice(0,1000),now=Date.now(),logId=id();
  await c.env.DB.prepare("INSERT INTO awake_logs(id,family_id,user_id,log_date,wake_status,sleep_quality,mood,note,is_automatic,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,0,?,?) ON CONFLICT(user_id,log_date) DO UPDATE SET wake_status=excluded.wake_status,sleep_quality=excluded.sleep_quality,mood=excluded.mood,note=excluded.note,is_automatic=0,updated_at=excluded.updated_at").bind(logId,u.family_id,u.user_id,b.logDate,b.wakeStatus,b.sleepQuality,b.mood,note,now,now).run();
 }
 return json({ok:true});
}
