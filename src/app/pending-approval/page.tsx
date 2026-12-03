import { redirect } from 'next/navigation';
import { configured, supabase } from '@/lib/supabase/server';
import ApprovalPanel from '@/components/auth/approval-panel';
export const dynamic = 'force-dynamic';
export default async function Page() {
 if (!configured()) redirect('/login');
 const client = await supabase();
 const { data: { user } } = await client.auth.getUser();
 if (!user) redirect('/login');
 const { data: profile, error } = await client.from('profiles').select('full_name,phone,requested_organization,avatar_url,account_status').eq('id', user.id).single();
 if (error || !profile) return <div className="auth-card premium-auth"><h1>Account unavailable</h1><p>Your profile could not be loaded. Please try again shortly.</p><form action="/auth/logout" method="post"><button className="primary">Sign out</button></form></div>;
 const { data: members } = await client.from('organization_members').select('organizations(status)').eq('user_id',user.id).eq('status','active');
 if(profile.account_status==='approved' && members?.some(m=>(m.organizations as unknown as {status:string})?.status==='active')) redirect('/dashboard');
 return <ApprovalPanel initial={{...profile,full_name:profile.full_name || user.user_metadata.full_name || user.user_metadata.name || '',avatar_url:profile.avatar_url || user.user_metadata.avatar_url || user.user_metadata.picture || '',email:user.email || ''}}/>;
}
