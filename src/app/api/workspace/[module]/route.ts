import {NextResponse,type NextRequest} from 'next/server';
import {moduleAccess} from '@/services/module-access';
export async function GET(req:NextRequest,{params}:{params:Promise<{module:string}>}){
 const {module}=await params;const organization=req.nextUrl.searchParams.get('organization')||'';const access=await moduleAccess(module,organization);
 if(access.status!==200)return NextResponse.json({error:access.status===401?'Authentication required':access.status===404?'Module not found':'Access denied',module},{status:access.status,headers:{'Cache-Control':'no-store'}});
 const raw=Number(req.nextUrl.searchParams.get('page')||1);const page=Number.isSafeInteger(raw)&&raw>0?Math.min(raw,100000):1;const size=25;
 const {data,error}=await access.client.from(access.spec.table).select(access.spec.columns).eq('organization_id',organization).order(access.spec.table==='organization_settings'?'updated_at':'created_at',{ascending:false}).range((page-1)*size,page*size-1);
 if(error)return NextResponse.json({error:'Unable to load module'},{status:503});
 return NextResponse.json({module:access.spec.name,page,pageSize:size,rows:data},{headers:{'Cache-Control':'no-store'}});
}
