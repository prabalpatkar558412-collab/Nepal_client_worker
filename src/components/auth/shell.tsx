"use client";
import { usePathname } from 'next/navigation';
import { motion, MotionConfig } from 'motion/react';
import RecruitmentStory from './recruitment-story';
import { ShieldCheck, UserPlus, UserCheck, LayoutDashboard } from 'lucide-react';
import SessionActivity from './session-activity';
import Brand from '@/components/ui/brand';
function Identity({large=false}:{large?:boolean}) { return <div className={'company-identity'+(large?' company-large':'')}><Brand href="/login"/><div><span className="company-tag">{large?'Kathmandu, Nepal':'Internal Enterprise ERP'}</span><strong>Nepal HR Solution Pvt. Ltd.</strong><small>{large?'Manpower ERP & Document Management System':'Kathmandu, Nepal'}</small></div></div> }
function OnboardingStory(){
 const steps=[{Icon:UserPlus,title:'Create account',text:'Register your work email, Nepal contact number and secure credentials.'},{Icon:UserCheck,title:'Administrator approval',text:'Your administrator reviews your profile and assigns appropriate roles and permissions.'},{Icon:LayoutDashboard,title:'Access your workspace',text:'Access your recruitment workspace once your account and organization membership are approved.'}];
 return <div className="onboarding-story"><div className="onboarding-intro"><h1>Controlled enterprise onboarding</h1><p>Every account is reviewed by your administrator before accessing worker records and business operations.</p></div><ol className="registration-timeline">{steps.map(({Icon,title,text},i)=><motion.li key={title} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{duration:.35,delay:.12+i*.14}}><span className="timeline-number">{i+1}</span><div><h2><Icon size={14} aria-hidden="true"/> {title}{i===0&&<span className="timeline-current">Current</span>}</h2><p>{text}</p></div></motion.li>)}</ol><div className="onboarding-security"><ShieldCheck size={19} aria-hidden="true"/><span>Administrator approval and role-based permissions protect access to your workspace.</span></div></div>
}
export default function AuthShell({children}:{children:React.ReactNode}) {
 const path=usePathname();
 const registration=path==='/register'||path==='/auth/signup';
 const auth=['/login','/register','/forgot-password','/reset-password','/verify-email','/pending-approval','/unauthorized'].includes(path)||/^\/auth\/(login|signup|forgot|reset|verify)$/.test(path);
 if(path==='/unauthorized')return children;
 if(!auth)return <>{(path==='/dashboard'||path.startsWith('/dashboard/'))&&<SessionActivity/>}{children}</>;
 if(path==='/pending-approval')return <MotionConfig reducedMotion="user"><div className="oauth-error-page approval-page"><SessionActivity/><header className="oauth-header"><Identity/><form action="/auth/logout" method="post"><button className="oauth-back">Back to sign in</button></form></header><main className="oauth-error-main">{children}</main><footer className="oauth-footer">Nepal HR Solution Pvt. Ltd. | Kathmandu, Nepal | <a href="/terms">Privacy Policy / Terms of Use</a></footer></div></MotionConfig>;
 return <MotionConfig reducedMotion="user"><main className={'auth reference-auth'+(['/forgot-password','/reset-password','/auth/forgot','/auth/reset'].includes(path)?' auth-recovery':'')+(path==='/register'||path==='/auth/signup'?' auth-registration':'')}><section className="auth-story"><Identity large/>{registration ? <OnboardingStory/> : <><div className="reference-headline"><h1>Connecting people. Managing opportunities.</h1><p>Centralized overseas recruitment operations for worker records, passport and visa compliance, medical clearances, and international deployment from Kathmandu.</p></div><RecruitmentStory/></>}</section><section className="auth-panel"><div className="auth-content"><Identity/>{children}</div><div className="company-footer">Nepal HR Solution Pvt. Ltd. <span>| Kathmandu, Nepal |</span> <a href="/terms">Privacy policy / Terms of use</a></div></section></main></MotionConfig>
}
