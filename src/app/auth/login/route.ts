import {createServerClient} from '@supabase/ssr';
import {NextResponse,type NextRequest} from 'next/server';
import {supabaseConfig} from '@/lib/supabase/config';
import {loginSchema} from '@/validation/auth';
import {safeNext,loginErrors} from '@/services/login-policy';
import {reserveAttempt} from '@/lib/supabase/login-limiter';
import {duration,signLifetime} from '@/lib/supabase/lifetime';
export async function POST(req:NextRequest){
 const json=req.headers.get('content-type')?.includes('application/json');
 const fail=(code:keyof typeof loginErrors,status:number)=>json?NextResponse.json({error:loginErrors[code]},{status,headers:{'Cache-Control':'no-store',...(status===429?{'Retry-After':'900'}:{})}}):NextResponse.redirect(new URL('/login?error='+code,req.url),303);
 if(req.headers.get('origin')!==req.nextUrl.origin||req.headers.get('sec-fetch-site')==='cross-site')return fail('csrf',403);
 try{
 if(Number(req.headers.get('content-length'))>8192)return fail('invalid',400);
 const raw=json?await req.json():Object.fromEntries(await req.formData());const parsed=loginSchema.safeParse(raw);if(!parsed.success){const issue=parsed.error.issues[0];return fail(issue.path[0]==='password'?'passwordEmpty':typeof raw.email==='string'&&!raw.email.trim()?'emailEmpty':'emailInvalid',400)}
 // Vercel overwrites x-vercel-forwarded-for; do not trust a caller-supplied forwarding header elsewhere.
 const ip=process.env.VERCEL?req.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim()||'unknown':'local';
 const attempt=await reserveAttempt(ip,parsed.data.email);if(!attempt.allowed)return fail('locked',429);
 const remember=raw.remember===true||raw.remember==='on';const {url,key}=supabaseConfig();
 let response:NextResponse=NextResponse.json({});
 const client=createServerClient(url,key,{cookies:{getAll:()=>req.cookies.getAll(),setAll(items){items.forEach(({name,value,options})=>response.cookies.set(name,value,{...options,httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',maxAge:duration(remember)}))}}});
 const {data,error}=await client.auth.signInWithPassword(parsed.data);if(error||!data.user)return fail(error?.status===429?'locked':error?.status&&error.status>=500?'network':'invalid',error?.status===429?429:401);
 const {data:profile}=await client.from('profiles').select('account_status').eq('id',data.user.id).single();const {data:members}=await client.from('organization_members').select('organizations(status)').eq('user_id',data.user.id).eq('status','active');const active=members?.some(m=>(m.organizations as unknown as {status:string})?.status==='active');
 const destination=profile?.account_status==='approved'&&active?safeNext(raw.next):'/pending-approval';
 const completed=json?NextResponse.json({redirect:destination}):NextResponse.redirect(new URL(destination,req.url),303);response.cookies.getAll().forEach(c=>completed.cookies.set(c));response=completed;
 response.cookies.set('hr_lifetime',signLifetime(data.user.id,remember),{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',...(remember?{maxAge:duration(true)}:{})});
 response.cookies.delete('hr_activity');response.cookies.delete('hr_expired');response.headers.set('Cache-Control','no-store');
 await client.rpc('record_auth_event',{event_name:'sign_in'});await attempt.success().catch(()=>undefined);return response;
 }catch{return fail('network',503)}
}

export function GET(req:NextRequest){return NextResponse.redirect(new URL('/login',req.url))}
