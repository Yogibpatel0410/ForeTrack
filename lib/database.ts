import {DatabaseSync} from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';
const globals=globalThis as unknown as {foretrackDb?:DatabaseSync};
export function db(){
 if(!globals.foretrackDb){
 const file=process.env.FORETRACK_DB_PATH||path.join(process.cwd(),'data','foretrack.sqlite');
 fs.mkdirSync(path.dirname(file),{recursive:true});
 const connection=new DatabaseSync(file);connection.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;
 CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,name TEXT NOT NULL,email TEXT NOT NULL UNIQUE,password_hash TEXT NOT NULL,created_at TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,expires_at INTEGER NOT NULL);
 CREATE INDEX IF NOT EXISTS session_user_idx ON sessions(user_id);
 CREATE TABLE IF NOT EXISTS golf_records(id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,kind TEXT NOT NULL CHECK(kind IN ('tee','round')),course TEXT NOT NULL,location TEXT NOT NULL DEFAULT '',date TEXT NOT NULL,time TEXT NOT NULL DEFAULT '',holes INTEGER NOT NULL CHECK(holes IN (9,18)),score INTEGER,par INTEGER,notes TEXT NOT NULL DEFAULT '',created_at TEXT NOT NULL);
 CREATE INDEX IF NOT EXISTS records_user_idx ON golf_records(user_id);
 CREATE TABLE IF NOT EXISTS auth_attempts(key TEXT PRIMARY KEY,count INTEGER NOT NULL,reset_at INTEGER NOT NULL);
 `);globals.foretrackDb=connection;
 }return globals.foretrackDb;
}
