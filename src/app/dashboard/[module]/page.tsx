import {redirect,notFound} from 'next/navigation';
import Link from 'next/link';
import {moduleAccess} from '@/services/module-access';
export const dynamic='force-dynamic';
export default async function Page({params,searchParams}:{params:Promise<{module:string}>;searchParams:Promise<{organization?:string}>}){
 const {module}=await params;const {organization=''}=await searchParams;const access=await moduleAccess(module,organization);
 if(access.status===404)notFound();if(access.status===401)redirect('/login');if(access.status!==200)redirect('/unauthorized?module='+encodeURIComponent(module));
 return <main className="center"><h1>{access.spec.name}</h1><p>Your organization permissions have been verified. Use the authenticated, paginated endpoint to retrieve records.</p><Link href={'/api/workspace/'+module+'?organization='+encodeURIComponent(organization)}>View authorized records</Link><p><Link href="/dashboard">Return to workspace</Link></p></main>;
}
