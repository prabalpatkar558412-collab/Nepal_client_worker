import 'server-only';
import {createServerClient} from '@supabase/ssr';
import {cookies} from 'next/headers';
import {supabaseConfig} from './config';
export {configured} from './config';
export async function supabase(){const jar=await cookies();const {url,key}=supabaseConfig();return createServerClient(url,key,{cookies:{getAll:()=>jar.getAll(),setAll:(items)=>{try{items.forEach(({name,value,options})=>jar.set(name,value,{...options,httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax'}))}catch{ /* Server components cannot write cookies; proxy refreshes them. */ }}}})}
