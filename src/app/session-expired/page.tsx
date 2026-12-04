import {cookies} from 'next/headers';
import {redirect} from 'next/navigation';
import {configured,supabase} from '@/lib/supabase/server';
import SessionExpired from '@/components/auth/session-expired';
export const dynamic='force-dynamic';
export default async function Page(){if(configured()){const client=await supabase();const {data:{user},error}=await client.auth.getUser();if(user)redirect('/dashboard');if(error&&(!error.status||error.status>=500))redirect('/login')}const reason=(await cookies()).get('hr_expired')?.value;if(!['expired','inactivity'].includes(reason||''))redirect('/login');return <SessionExpired inactivity={reason==='inactivity'}/>}
