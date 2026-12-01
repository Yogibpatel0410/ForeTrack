import {spawn} from 'node:child_process';
const host=process.env.HOST||'127.0.0.1';
const local=host==='127.0.0.1'||host==='localhost';
const child=spawn(process.execPath,['node_modules/next/dist/bin/next','start','--hostname',host,'--port',process.env.PORT||'5173'],{stdio:'inherit',env:{...process.env,...(local?{COOKIE_SECURE:'false'}:{})}});
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>child.kill(signal));
child.on('exit',code=>process.exit(code??0));
