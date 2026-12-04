import OAuthError from '@/components/auth/oauth-error';
export default async function Page({searchParams}:{searchParams:Promise<{reason?:string}>}){
 const {reason}=await searchParams;
 return <OAuthError reason={reason||'provider'}/>;
}
