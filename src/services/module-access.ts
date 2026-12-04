import 'server-only';
import {supabase} from '@/lib/supabase/server';
import {workspaceModule} from './workspace-modules';
export async function moduleAccess(module:string,organization:string){
 const spec=workspaceModule(module);if(!spec)return {status:404 as const};
 const client=await supabase();const {data:{user},error}=await client.auth.getUser();if(error||!user)return {status:401 as const};
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(organization))return {status:403 as const};
 const [{data:profile,error:profileError},{data:membership,error:membershipError}]=await Promise.all([
  client.from('profiles').select('account_status').eq('id',user.id).single(),
  client.from('organization_members').select('status,organizations(status)').eq('user_id',user.id).eq('organization_id',organization).single(),
 ]);
 const org=membership?.organizations as unknown as {status:string}|null;
 if(profileError||membershipError||profile?.account_status!=='approved'||membership?.status!=='active'||org?.status!=='active')return {status:403 as const};
 const {data:allowed,error:permissionError}=await client.rpc('has_permission',{org:organization,permission_name:spec.permission});
 if(permissionError||allowed!==true)return {status:403 as const};
 return {status:200 as const,client,spec};
}
