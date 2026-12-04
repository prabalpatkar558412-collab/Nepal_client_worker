import {NextResponse,type NextRequest} from 'next/server';
import {supabase} from '@/lib/supabase/server';
export async function POST(req:NextRequest){if(req.headers.get('origin')!==req.nextUrl.origin)return new NextResponse(null,{status:403});const client=await supabase();const {data:{user},error}=await client.auth.getUser();if(error||!user)return new NextResponse(null,{status:401});return NextResponse.json({ok:true},{headers:{'Cache-Control':'no-store'}})}
