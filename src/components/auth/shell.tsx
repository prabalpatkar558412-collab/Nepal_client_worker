"use client";

import { usePathname } from 'next/navigation';

import { AnimatePresence, motion, MotionConfig } from 'motion/react';

import { ShieldCheck } from 'lucide-react';

import Brand from '@/components/ui/brand';

import RecruitmentStory from './recruitment-story';

import { AnimatedBackground } from '@/components/ui/motion';

export default function AuthShell({ children }: { children: React.ReactNode }) {

 const path = usePathname();

 const auth = ['/login','/register','/forgot-password','/reset-password','/verify-email','/pending-approval','/unauthorized'].includes(path) || /^\/auth\/(login|signup|forgot|reset|verify)$/.test(path);

 return <MotionConfig reducedMotion="user">{auth ? <main className={'auth' + (path === '/login' || path === '/auth/login' ? ' auth-login' : path === '/register' || path === '/auth/signup' ? ' auth-registration' : '')}><section className="auth-story" onPointerMove={e=>{if(e.pointerType!=='mouse'||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;const r=e.currentTarget.getBoundingClientRect();e.currentTarget.style.setProperty('--parallax-x',`${((e.clientX-r.left)/r.width-.5)*8}px`);e.currentTarget.style.setProperty('--parallax-y',`${((e.clientY-r.top)/r.height-.5)*8}px`)}} onPointerLeave={e=>{e.currentTarget.style.setProperty('--parallax-x','0px');e.currentTarget.style.setProperty('--parallax-y','0px')}}><AnimatedBackground/><Brand href="/login"/><span className="eyebrow">MANPOWER RECRUITMENT ERP</span><RecruitmentStory/><div className="trust"><ShieldCheck size={18}/>Secure access · Organization approval required</div></section><section className="auth-panel"><AnimatePresence mode="wait" initial={false}><motion.div className="auth-content" key={path} initial={{opacity:0,x:12}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-8}} transition={{duration:.18}}>{children}</motion.div></AnimatePresence></section></main> : children}</MotionConfig>;

}

