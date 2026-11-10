const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"}});
const fail=(message,status=400)=>json({error:message},status);
async function hash(value){const data=new TextEncoder().encode(value);const salt=crypto.getRandomValues(new Uint8Array(16));const key=await crypto.subtle.importKey("raw",data,"PBKDF2",false,["deriveBits"]);const bits=await crypto.subtle.deriveBits({name:"PBKDF2",salt,iterations:210000,hash:"SHA-256"},key,256);return `${btoa(String.fromCharCode(...salt))}.${btoa(String.fromCharCode(...new Uint8Array(bits)))}`}
async function verify(value,stored){try{const [s,h]=stored.split(".");const salt=Uint8Array.from(atob(s),c=>c.charCodeAt(0));const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(value),"PBKDF2",false,["deriveBits"]);const bits=await crypto.subtle.deriveBits({name:"PBKDF2",salt,iterations:100000,hash:"SHA-256"},key,256);const got=btoa(String.fromCharCode(...new Uint8Array(bits)));return got===h}catch{return false}}
const randomToken=()=>{const a=crypto.getRandomValues(new Uint8Array(32));return btoa(String.fromCharCode(...a)).replaceAll("+","-").replaceAll("/","_").replaceAll("=","")};
async function digest(v){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(v));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}
function cookie(req){const raw=req.headers.get("Cookie")||"";const m=raw.match(/(?:^|;\s*)ms_session=([^;]+)/);return m?decodeURIComponent(m[1]):null}
function setCookie(token,maxAge=60*60*24*14){return `ms_session=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`}
function clearCookie(){return "ms_session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0"}
async function session(context){const token=cookie(context.request);if(!token)return null;const tokenHash=await digest(token);const row=await context.env.DB.prepare("SELECT s.user_id,u.family_id,u.username,u.display_name,u.role FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>? AND u.active=1").bind(tokenHash,Date.now()).first();return row||null}
async function requireUser(context){const u=await session(context);return u}
function validUsername(s){return /^[A-Za-z0-9_-]{3,32}$/.test(s||"")}
function validPassword(s){return typeof s==="string"&&s.length>=10&&s.length<=200}
async function canAccessSpace(db,user,spaceId){return db.prepare("SELECT id FROM spaces WHERE id=? AND family_id=? AND (owner_id=? OR visibility='family')").bind(spaceId,user.family_id,user.user_id).first()}
function id(){return crypto.randomUUID()}
export {json,fail,hash,verify,randomToken,digest,cookie,setCookie,clearCookie,session,requireUser,validUsername,validPassword,canAccessSpace,id};
