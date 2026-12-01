import {requireUser} from '../../lib/auth';
import Dashboard from '../dashboard/dashboard';
export const dynamic='force-dynamic';
export const metadata={title:'Find a course | ForeTrack'};
export default async function Page(){const user=await requireUser();return <Dashboard name={user.name} logout="/api/auth/logout" tab="Find a course"/>}
