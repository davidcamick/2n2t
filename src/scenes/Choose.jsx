import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { useGame } from '../store.js';
import Particles from '../components/Particles.jsx';

export default function Choose() {
  const { choose } = useGame();
  const containerRef = useRef(null);
  const rowRef = useRef(null);
  const titleRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.set(titleRef.current, { y: -30, opacity: 0 });
      gsap.set(rowRef.current.children, { y: 80, opacity: 0, scale: 0.7, rotation: -20 });
      const tl = gsap.timeline({ delay: 0.1 });
      tl.to(titleRef.current, { y: 0, opacity: 1, duration: 0.6, ease: 'back.out(2)' })
        .to(rowRef.current.children, {
          y: 0, opacity: 1, scale: 1, rotation: 0,
          stagger: 0.15, duration: 0.7, ease: 'back.out(1.8)',
        });
    }, containerRef);
    return () => ctx.revert();
  }, []);

  return (
    <div className="scene choose-scene dots-bg" ref={containerRef}>
      <Particles count={30} />
      <h2 className="choose-title" ref={titleRef}>
        Who will you <em>play as?</em>
      </h2>
      <div className="choose-row" ref={rowRef}>
        <button className="choose-card n" onClick={() => choose('N')}>
          <span className="glyph">n</span>
          <span className="label">Play as N</span>
        </button>
        <button className="choose-card t" onClick={() => choose('T')}>
          <span className="glyph">t</span>
          <span className="label">Play as T</span>
        </button>
      </div>
      <p className="hint">the other will complete their journey in parallel</p>
    </div>
  );
}
