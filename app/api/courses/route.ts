import {currentUser} from '../../../lib/auth';
export const dynamic = 'force-dynamic';
type Course = {id:string; name:string; location:string; holes:null; source:string; url:string};
const cache = new Map<string, {at:number; data:Course[]}>();
let lastRequest = 0;
export async function GET(req:Request) {
  if (!await currentUser()) return Response.json({error:'Please log in.'}, {status:401});
  const q = new URL(req.url).searchParams.get('q')?.trim() || '';
  if (q.length < 3 || q.length > 80) return Response.json({error:'Enter a course name with 3–80 characters.'}, {status:400});
  const key = q.toLowerCase();
  const saved = cache.get(key);
  if (saved && Date.now()-saved.at < 86400000) return Response.json(saved.data);
  if (Date.now()-lastRequest < 2500) return Response.json({error:'Please wait a moment before searching again.'}, {status:429});
  lastRequest = Date.now();
  try {
    const response = await fetch('https://api.opengolfapi.org/v1/courses/search?q='+encodeURIComponent(q), {
      headers:{Accept:'application/json'}, signal:AbortSignal.timeout(15000), cache:'no-store'
    });
    if (!response.ok) throw new Error('Course provider unavailable');
    const raw = await response.json();
    if (!Array.isArray(raw.courses)) throw new Error('Unexpected course response');
    const data:Course[] = raw.courses.filter((c:any)=>c && typeof c.id==='string' && typeof (c.name || c.course_name)==='string').slice(0,20).map((c:any)=>{
      const name = c.name || c.course_name;
      const location = [c.city,c.state,c.country].filter(v=>typeof v==='string' && v.trim()).join(', ');
      const coordinates = Number.isFinite(c.latitude) && Number.isFinite(c.longitude) && Math.abs(c.latitude)<=90 && Math.abs(c.longitude)<=180;
      return {id:'opengolf/'+c.id, name, location, holes:null, source:'OpenGolfAPI',
        url:'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(coordinates ? c.latitude+','+c.longitude : [name,location].filter(Boolean).join(' '))};
    });
    if (cache.size>=100) cache.clear();
    cache.set(key,{at:Date.now(),data});
    return Response.json(data);
  } catch {
    return Response.json({error:'Course search is temporarily unavailable. Try again, or enter a course name manually when adding your round.'},{status:503});
  }
}
