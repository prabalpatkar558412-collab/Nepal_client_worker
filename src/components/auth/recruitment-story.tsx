"use client";
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useTransform, useReducedMotion } from 'motion/react';
import { Check, Pause, Play, UserRound } from 'lucide-react';
import AnimatedWorldMap from './world-map';
const slides=[['Connecting Nepal to the World.','A connected workspace for the people behind every placement.'],['Recruitment Made Smarter.','Bring clarity and confidence to every step of recruitment.'],['People. Opportunity. Progress.','Support your team as they connect talent with opportunity.'],['One Platform. Global Possibilities.','Keep your recruitment journey connected in one secure workspace.'],['Connecting Talent. Building Futures.','Put people at the heart of every recruitment workflow.']];
const stages = ['Registered', 'Verified', 'Selected', 'Deployed'];
// Illustrative portraits only; these do not represent applicant records.
const portraits = [
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&h=120&fit=crop&crop=faces',
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=120&h=120&fit=crop&crop=faces',
];
function WorkerJourney({ stopped }: { stopped: boolean }) {
  const reduced = useReducedMotion();
  const elapsed = useRef(0);
  const position = useMotionValue(0);
  const left = useTransform(position, value => `calc(${12.5 + value * 25}% - 18px)`);
  const [frame, setFrame] = useState({ step: 0, worker: 0 });
  const { step, worker } = frame;
  useEffect(() => {
    if (stopped || reduced) return;
    let request: number;
    let previous: number | undefined;
    const advance = (now: number) => {
      if (previous !== undefined) elapsed.current += now - previous;
      previous = now;
      const time = elapsed.current % 21400;
      const worker = Math.floor(elapsed.current / 21400) % portraits.length;
      const step = time >= 19400 ? 4 : Math.min(3, Math.floor(time / 4800));
      const start = Math.min(3, Math.floor(time / 4800));
      const progress = Math.max(0, Math.min(1, (time - start * 4800 - 4000) / 800));
      const eased = progress * progress * (3 - 2 * progress);
      position.set(Math.min(3, start + eased));
      setFrame(current => current.step === step && current.worker === worker ? current : { step, worker });
      request = requestAnimationFrame(advance);
    };
    request = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(request);
  }, [stopped, reduced, position]);
  return <div className="worker-journey" aria-label="Illustrative worker recruitment journey">
    <div className="journey-stages" style={{position:'relative'}}>
      {step < 4 && <motion.div className="journey-portrait" style={{left,top:2,width:36,height:36,zIndex:2}}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={portraits[worker]} alt="Illustrative worker portrait" width={36} height={36}/>
      </motion.div>}
      {stages.map((label, i) => <div className="journey-stage" key={label}>
        {i < 3 && <div className="journey-line"><motion.div initial={false} animate={{scaleX:step > i ? 1 : 0}} transition={{duration:0}} /></div>}
        <motion.div className="journey-circle" transition={{duration:0}} initial={false} animate={{borderColor:step >= i ? '#65dfad' : '#54766b', boxShadow:step === i ? '0 0 0 4px #34d39919, 0 0 18px #34d39945' : '0 0 0 0px #34d39900, 0 0 0px #34d39900'}}>
          {step > i ? <motion.span initial={false} animate={{opacity:1}} transition={{duration:0}} className="journey-check"><Check size={18}/></motion.span> : <UserRound size={16} opacity={.35}/>}

        </motion.div>
        <span className={step >= i ? 'journey-label reached' : 'journey-label'}>{label}</span>
      </div>)}
    </div>
    <style jsx>{`
      .worker-journey{flex:1;min-width:0;max-width:370px;padding:6px 0}
      .journey-stages{display:flex;justify-content:space-between}
      .journey-stage{position:relative;display:flex;flex-direction:column;align-items:center;flex:1;gap:8px}
      .journey-stage :global(.journey-circle){position:relative;z-index:1;display:grid;place-items:center;width:40px;height:40px;border:1px solid #54766b;border-radius:50%;background:#103c32;color:#b5d8c7}
      :global(.journey-portrait){position:absolute;border-radius:50%;overflow:hidden;background:#235545}
      .journey-portrait img{width:100%;height:100%;object-fit:cover}
      .journey-stage :global(.journey-check){display:grid;place-items:center;color:#66edb3}
      .journey-line{position:absolute;left:50%;top:19px;width:100%;height:2px;background:#ffffff16}
      .journey-line :global(div){height:100%;background:#65dfad;transform-origin:left}
      .journey-label{font-size:10px;letter-spacing:.01em;color:#8cafa0;line-height:14px}
      .journey-label.reached{color:#d3f3e3}
    `}</style>
  </div>;
}
export default function RecruitmentStory(){const [index,setIndex]=useState(0);const [paused,setPaused]=useState(false);const [hover,setHover]=useState(false);const [hidden,setHidden]=useState(false);const reduced=useReducedMotion();useEffect(()=>{const update=()=>setHidden(document.hidden);document.addEventListener('visibilitychange',update);return()=>document.removeEventListener('visibilitychange',update)},[]);useEffect(()=>{if(paused||hover||hidden||reduced)return;const timer=setInterval(()=>setIndex(i=>(i+1)%slides.length),6000);return()=>clearInterval(timer)},[paused,hover,hidden,reduced,index]);return <div className="recruitment-story" onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)} onFocusCapture={()=>setHover(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))setHover(false)}}><AnimatedWorldMap/><span className="story-kicker">Local expertise. Global reach.</span><div className="headline-space"><AnimatePresence mode="wait" initial={false}><motion.div key={index} initial={reduced?false:{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} transition={{duration:.25}}><h1>{slides[index][0].split(' ').map((word,i)=><span className="word-mask" key={i}><motion.span initial={reduced?false:{y:'105%'}} animate={{y:0}} transition={{delay:i*.045,duration:.4}}>{word}&nbsp;</motion.span></span>)}</h1><p>{slides[index][1]}</p></motion.div></AnimatePresence></div><div className="headline-controls"><WorkerJourney stopped={paused||hidden}/><button className="pause-story" onClick={()=>setPaused(!paused)} aria-label={paused?'Resume animation':'Pause animation'} aria-pressed={paused}>{paused?<Play size={14}/>:<Pause size={14}/>}</button></div></div>}

