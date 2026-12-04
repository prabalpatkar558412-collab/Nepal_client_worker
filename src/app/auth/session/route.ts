import { NextResponse, type NextRequest } from 'next/server';
import { supabase } from '@/lib/supabase/server';
export async function POST(req: NextRequest) { if (req.headers.get('origin') !== req.nextUrl.origin)
    return new NextResponse(null, { status: 403 }); const client = await supabase(); const { data: { user } } = await client.auth.getUser(); if (!user)
    return new NextResponse(null, { status: 401 }); const { remember } = await req.json(); await client.rpc('record_auth_event', { event_name: 'sign_in' }); const { data: profile } = await client.from('profiles').select('account_status').eq('id', user.id).single(); const { data: members } = await client.from('organization_members').select('organizations(status)').eq('user_id', user.id).eq('status', 'active'); const active = members?.some(m => (m.organizations as unknown as {
    status: string;
})?.status === 'active'); const redirect = profile?.account_status === 'approved' && active ? '/dashboard' : '/pending-approval'; const response = NextResponse.json({ ok: true, redirect }); response.cookies.set('hr_session', user.id, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', ...(remember ? { maxAge: 60 * 60 * 24 * 30 } : {}) }); response.cookies.delete('hr_activity');response.cookies.delete('hr_expired');return response; }
