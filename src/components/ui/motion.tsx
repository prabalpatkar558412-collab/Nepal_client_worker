"use client";
import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';
export const motionTiming = { duration: .32, ease: 'easeOut' as const };
export function FadeIn({children}:{children:React.ReactNode}) { const reduced=useReducedMotion(); return <motion.div initial={reduced?false:{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={motionTiming}>{children}</motion.div> }
export const PageTransition=FadeIn;
export function StaggerContainer({children}:{children:React.ReactNode}) {return <motion.div initial="hidden" animate="visible" variants={{visible:{transition:{staggerChildren:.06}}}}>{children}</motion.div>}
export const AnimatedButton=motion.button;
export const AnimatedInput=motion.input;
export const AnimatedModal=motion.dialog;
export const AnimatedDropdown=motion.div;
export const AnimatedSidebar=motion.aside;
export function AnimatedCounter({value}:{value:number}) {return <motion.span key={value} initial={{opacity:0}} animate={{opacity:1}}>{value.toLocaleString()}</motion.span>}
export function LoadingSkeleton(){return <div className="loading-skeleton" role="status" aria-label="Loading"/>}
export function AnimatedBackground(){const ref=useRef<HTMLDivElement>(null);useEffect(()=>{const update=()=>ref.current?.closest('.auth-story')?.classList.toggle('motion-paused',document.hidden);document.addEventListener('visibilitychange',update);return()=>document.removeEventListener('visibilitychange',update)},[]);return <div ref={ref} className="animated-background" aria-hidden="true"><i/><i/><i/>{Array.from({length:8},(_,i)=><span key={i} style={{left:`${12+i*11}%`,top:`${20+(i*17)%70}%`,animationDelay:`${i*-1.8}s`}}/>)}</div>}
