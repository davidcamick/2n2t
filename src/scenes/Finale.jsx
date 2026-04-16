import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useGame } from '../store.js';
import Particles from '../components/Particles.jsx';
import { sfx } from '../sfx.js';

/**
 * FINALE — Spelling "Bennett"
 * B · e · n · n · e · t · t
 *     0   1 2   3  4  5   <- index into letters array
 * The four N/T slots light up one by one with bouncy animation.
 */
export default function Finale() {
  const { next } = useGame();
  const stageRef = useRef(null);
  const headlineRef = useRef(null);
  const [stage, setStage] = useState(0); // 0..4 = how many N/T revealed

  const letters = ['B', 'e', 'n', 'n', 'e', 't', 't'];
  // types for reveal order: first n (idx 2), second n (idx 3), first t (idx 5), second t (idx 6)
  const revealOrder = [2, 3, 5, 6];
  const revealed = new Set(revealOrder.slice(0, stage));

  useEffect(() => {
    gsap.set(headlineRef.current, { y: -30, opacity: 0 });
    gsap.set(stageRef.current.children, { y: 40, opacity: 0 });
    const tl = gsap.timeline({ delay: 0.1 });
    tl.to(headlineRef.current, { y: 0, opacity: 1, duration: 0.6, ease: 'back.out(2)' })
      .to(stageRef.current.children, {
        y: 0, opacity: 1, stagger: 0.07, duration: 0.6, ease: 'back.out(1.8)',
      });
    return () => tl.kill();
  }, []);

  useEffect(() => {
    // each new stage, bounce the newly-filled slot
    if (stage === 0) return;
    const idx = revealOrder[stage - 1];
    const el = stageRef.current.children[idx];
    gsap.fromTo(el, { scale: 0, rotation: -40 }, { scale: 1, rotation: 0, duration: 0.7, ease: 'elastic.out(1.2, 0.5)' });
    sfx.good();
    if (stage === 4) {
      setTimeout(() => {
        sfx.win();
        // reveal the rest of Bennett
        gsap.fromTo(
          [...stageRef.current.children].filter((_, i) => ![2, 3, 5, 6].includes(i)),
          { scale: 0.5, opacity: 0.2 },
          { scale: 1, opacity: 1, duration: 0.8, stagger: 0.1, ease: 'back.out(2)' }
        );
      }, 400);
    }
  }, [stage]);

  const handleClick = () => {
    sfx.click();
    if (stage < 4) setStage(stage + 1);
    else next();
  };

  return (
    <div className="scene finale-scene dots-bg">
      <Particles count={40} />
      <h2 ref={headlineRef} style={{ fontSize: 'clamp(1.5rem,3vw,2.3rem)', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {stage < 4 ? 'Click to place the letters…' : 'And together, they spelled:'}
      </h2>
      <div className="bennett-stage" ref={stageRef}>
        {letters.map((ch, i) => {
          const isN = ch === 'n';
          const isT = ch === 't';
          const isReveal = isN || isT;
          const filled = !isReveal || revealed.has(i) || stage === 4;
          const cls = ['slot'];
          if (isN) cls.push('n');
          else if (isT) cls.push('t');
          else cls.push('fixed');
          if (filled) cls.push('filled');
          return (
            <span key={i} className={cls.join(' ')}>
              {ch}
            </span>
          );
        })}
      </div>
      <button className="btn big" onClick={handleClick}>
        {stage < 4 ? `Place ${['first n', 'second n', 'first t', 'second t'][stage]}` : 'See the end →'}
      </button>
      <p style={{ fontStyle: 'italic', color: 'var(--ink-dim)', maxWidth: 520, textAlign: 'center' }}>
        Seven letters. Four hearts that once were halves. One word — a name.
      </p>
    </div>
  );
}
