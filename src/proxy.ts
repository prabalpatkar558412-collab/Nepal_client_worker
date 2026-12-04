import {supabaseConfig} from './lib/supabase/config';
import {createServerClient} from '@supabase/ssr';
import {NextResponse,type NextRequest} from 'next/server';
import {readLifetime} from './lib/supabase/lifetime';
import {confirmedExpiry,inactivityMs} from './services/session-policy';
export async function proxy(request:NextRequest){
 let response=NextResponse.next({request,status:request.nextUrl.pathname==='/unauthorized'?403:200});const {url,key}=supabaseConfig();if(!url||!key)return response;
 const protectedRoute=request.nextUrl.pathname==='/dashboard'||request.nextUrl.pathname.startsWith('/dashboard/')||request.nextUrl.pathname==='/pending-approval'||request.nextUrl.pathname==='/auth/activity'||request.nextUrl.pathname==='/auth/profile'||request.nextUrl.pathname==='/auth/password'||request.nextUrl.pathname.startsWith('/api/workspace/');
 const client=createServerClient(url,key,{cookies:{getAll:()=>request.cookies.getAll(),setAll(items){items.forEach(({name,value})=>request.cookies.set(name,value));response=NextResponse.next({request,status:request.nextUrl.pathname==='/unauthorized'?403:200});items.forEach(({name,value,options})=>response.cookies.set(name,value,{...options,httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax'}))}}});
 const hadSession=request.cookies.getAll().some(c=>/^sb-.*-auth-token/.test(c.name));
 const {data:{user},error}=await client.auth.getUser();
 const limit=inactivityMs(process.env.AUTH_INACTIVITY_MINUTES),last=Number(request.cookies.get('hr_activity')?.value);
 const lifetimeExpired=Boolean(user&&request.cookies.has('hr_lifetime')&&!readLifetime(request.cookies.get('hr_lifetime')?.value,user.id));
 const idle=Boolean(user&&limit&&last>0&&Date.now()-last>=limit);
 const expired=!user&&confirmedExpiry(error?.code)&&hadSession;
 if(protectedRoute&&(idle||expired||lifetimeExpired)){
  if(idle||lifetimeExpired){const {error:logoutError}=await client.auth.signOut({scope:'local'});if(logoutError)return NextResponse.json({error:'Unable to close session. Please retry.'},{status:503})}
  const redirect=NextResponse.redirect(new URL('/session-expired',request.url),303);
  response.cookies.getAll().forEach(c=>redirect.cookies.set(c));
  redirect.cookies.set('hr_expired',idle?'inactivity':'expired',{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge:300});
  ['hr_session','hr_recovery','hr_activity','hr_lifetime'].forEach(c=>redirect.cookies.delete(c));return redirect;
 }
 if(protectedRoute&&!user&&!error)return NextResponse.redirect(new URL('/login',request.url));
 if(user){response.cookies.delete('hr_expired');if(protectedRoute&&(!last||request.nextUrl.pathname==='/auth/activity'))response.cookies.set('hr_activity',String(Date.now()),{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/'})}
 return response;
}
export const config={matcher:['/((?!_next/static|_next/image|favicon.ico).*)']};
