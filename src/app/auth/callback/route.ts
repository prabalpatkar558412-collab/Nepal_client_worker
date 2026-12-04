import {NextResponse,type NextRequest} from 'next/server';
import {supabase} from '@/lib/supabase/server';
import {oauthFailure} from '@/services/oauth-errors';
export async function GET(req:NextRequest){
 const recovery=req.nextUrl.searchParams.get('next')==='/reset-password';
 const failure=(code:string|null)=>NextResponse.redirect(new URL(recovery?'/reset-password?error=recovery':`/auth/error?reason=${oauthFailure(code)}`,req.url));
 const providerError=req.nextUrl.searchParams.get('error_code')||req.nextUrl.searchParams.get('error');
 if(providerError)return failure(providerError);
 const code=req.nextUrl.searchParams.get('code');
 if(!code)return failure(null);
 try {
  const client=await supabase();
  const {data,error}=await client.auth.exchangeCodeForSession(code);
  if(error||!data.user)return failure(error?.code||null);
  await client.rpc('record_auth_event',{event_name:'sign_in'});
  const response=NextResponse.redirect(new URL(recovery?'/reset-password':'/dashboard',req.url));
  if(recovery)response.cookies.set('hr_recovery',data.user.id,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge:600});
  response.cookies.delete('hr_lifetime');response.cookies.delete('hr_activity');response.cookies.delete('hr_expired');return response;
 }catch{return failure(null)}
}
