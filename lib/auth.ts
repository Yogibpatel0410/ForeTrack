import {randomBytes,scrypt,timingSafeEqual,createHash} from 'node:crypto';
import {promisify} from 'node:util';
import {cookies} from 'next/headers';
import {redirect} from 'next/navigation';
import {db} from './database';
const derive=promisify(scrypt);
export const cookieName='foretrack_session';
export const hashToken=(s:string)=>createHash('sha256').update(s).digest('hex');
export async function hashPassword(password:string){const salt=randomBytes(16).toString('hex');const hash=await derive(password,salt,64) as Buffer;return salt+':'+hash.toString('hex')}
export async function checkPassword(password:string,stored:string){const [salt,expected]=stored.split(':');const actual=await derive(password,salt,64) as Buffer;const target=Buffer.from(expected,'hex');return target.length===actual.length&&timingSafeEqual(target,actual)}
export type User={id:string,name:string,email:string};
export async function currentUser():Promise<User|null>{const token=(await cookies()).get(cookieName)?.value;if(!token)return null;return (db().prepare('SELECT u.id,u.name,u.email FROM users u JOIN sessions s ON s.user_id=u.id WHERE s.token_hash=? AND s.expires_at>?').get(hashToken(token),Date.now()) as User|undefined)||null}
export async function requireUser(){const user=await currentUser();if(!user)redirect('/login');return user}
export async function createSession(userId:string){const jar=await cookies();const old=jar.get(cookieName)?.value;if(old)db().prepare('DELETE FROM sessions WHERE token_hash=?').run(hashToken(old));const token=randomBytes(32).toString('hex');const expires=new Date(Date.now()+7*86400000);db().prepare('DELETE FROM sessions WHERE expires_at<=?').run(Date.now());db().prepare('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)').run(hashToken(token),userId,expires.getTime());jar.set(cookieName,token,{httpOnly:true,secure:process.env.NODE_ENV==='production'&&process.env.COOKIE_SECURE!=='false',sameSite:'lax',path:'/'})}
export async function endSession(){const jar=await cookies();const token=jar.get(cookieName)?.value;if(token)db().prepare('DELETE FROM sessions WHERE token_hash=?').run(hashToken(token));jar.delete(cookieName)}
export function sameOrigin(req:Request){const expected=process.env.APP_ORIGIN||new URL(req.url).protocol+'//'+req.headers.get('host');return req.headers.get('origin')===expected}
export function allowAttempt(key:string){const now=Date.now();db().prepare('DELETE FROM auth_attempts WHERE reset_at<=?').run(now);const row=db().prepare('SELECT count FROM auth_attempts WHERE key=?').get(key) as {count:number}|undefined;if(row&&row.count>=10)return false;db().prepare('INSERT INTO auth_attempts(key,count,reset_at) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1').run(key,now+15*60000);return true}
