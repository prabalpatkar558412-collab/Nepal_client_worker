import {configured,supabase} from '@/lib/supabase/server';
import {redirect} from 'next/navigation';
import AccessDenied from '@/components/auth/access-denied';
import {workspaceModule} from '@/services/workspace-modules';
export const dynamic='force-dynamic';
export default async function Page({searchParams}:{searchParams:Promise<{module?:string}>}){if(!configured())redirect('/login');const client=await supabase();const {data:{user}}=await client.auth.getUser();if(!user)redirect('/login');const {module=''}=await searchParams;return <AccessDenied moduleName={workspaceModule(module)?.name||'ERP workspace'}/>}
