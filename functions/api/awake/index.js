import {json,fail,requireUser,id} from "../../_lib.js";
function validDate(v){return typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v+"T00:00:00Z"))}
async function mainSpace(db,u){return db.prepare("SELECT id FROM spaces WHERE family_id=? AND owner_id=? ORDER BY created_at ASC LIMIT 1").bind(u.family_id,u.user_id).first()}
export async function onRequestGet(c){
 const u=await requireUser(c);if(!u)return fail("Nicht angemeldet.",401);
 const spaceId=new URL(c.request.url).searchParams.get("spaceId");const main=await mainSpace(c.env.DB,u);
 if(!main||spaceId!==main.id)return fail("Das Awake-Log ist nur im Main Space verfügbar.",403);
 const {results}=await c.env.DB.prepare("SELECT log_date AS logDate,wake_status AS wakeStatus,sleep_quality AS sleepQuality,mood,note,updated_at AS updatedAt FROM awake_logs WHERE family_id=? AND user_id=? ORDER BY log_date DESC LIMIT 30").bind(u.family_id,u.user_id).all();
 const today=new URL(c.request.url).searchParams.get("date")||new Date().toISOString().slice(0,10);
 if(!validDate(today))return fail("Ungültiges Datum.");
 const {results:members}=await c.env.DB.prepare("SELECT u.id AS userId,u.display_name AS displayName,a.wake_status AS wakeStatus,a.updated_at AS updatedAt FROM users u LEFT JOIN awake_logs a ON a.user_id=u.id AND a.family_id=u.family_id AND a.log_date=? WHERE u.family_id=? AND u.active=1 ORDER BY u.display_name COLLATE NOCASE").bind(today,u.family_id).all();
 return json({logs:results,members});
}
export async function onRequestPost(c){
 const u=await requireUser(c);if(!u)return fail("Nicht angemeldet.",401);
 let b;try{b=await c.request.json()}catch{return fail("Ungültige Anfrage")}
 const main=await mainSpace(c.env.DB,u);if(!main||b.spaceId!==main.id)return fail("Das Awake-Log ist nur im Main Space verfügbar.",403);
 if(!validDate(b.logDate)||!["awake","sleepy"].includes(b.wakeStatus)||!Number.isInteger(b.sleepQuality)||b.sleepQuality<1||b.sleepQuality>5||!Number.isInteger(b.mood)||b.mood<1||b.mood>5)return fail("Bitte prüfe Datum und Check-in-Angaben.");
 const note=String(b.note||"").slice(0,1000),now=Date.now(),logId=id();
 await c.env.DB.prepare("INSERT INTO awake_logs(id,family_id,user_id,log_date,wake_status,sleep_quality,mood,note,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?) ON CONFLICT(user_id,log_date) DO UPDATE SET wake_status=excluded.wake_status,sleep_quality=excluded.sleep_quality,mood=excluded.mood,note=excluded.note,updated_at=excluded.updated_at").bind(logId,u.family_id,u.user_id,b.logDate,b.wakeStatus,b.sleepQuality,b.mood,note,now,now).run();
 return json({ok:true});
}