import {redirect} from 'next/navigation';import {configured,supabase} from '@/lib/supabase/server';import LoginForm from '@/components/auth/login-form';import {safeNext,loginErrors} from '@/services/login-policy';
export const metadata={robots:{index:false,follow:false}};
export const dynamic='force-dynamic';
export default async function Page({searchParams}:{searchParams:Promise<{error?:string;next?:string}>}){if(configured()){const client=await supabase();const {data:{user}}=await client.auth.getUser();if(user)redirect('/dashboard')}const params=await searchParams;const error=params.error&&Object.hasOwn(loginErrors,params.error)?loginErrors[params.error as keyof typeof loginErrors]:'';return <LoginForm initialError={error} next={safeNext(params.next)}/>}
