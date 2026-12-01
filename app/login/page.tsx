import AuthForm from '../auth-form';
import {currentUser} from '../../lib/auth';
import {redirect} from 'next/navigation';
export const dynamic='force-dynamic';
export default async function Login(){if(await currentUser())redirect('/dashboard');return <AuthForm mode="login"/>}
