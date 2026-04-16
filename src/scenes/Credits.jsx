import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { useGame } from '../store.js';
import Particles from '../components/Particles.jsx';

export default function Credits() {
  const { reset } = useGame();
  const ref = useRef(null);
  useEffect(() => {
    gsap.set(ref.current.children, { y: 30, opacity: 0 });
    const tween = gsap.to(ref.current.children, { y: 0, opacity: 1, stagger: 0.12, duration: 0.7, ease: 'back.out(1.6)' });
    return () => tween.kill();
  }, []);
  return (
    <div className="scene credits-scene dots-bg">
      <Particles count={60} />
      <div ref={ref} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.2rem' }}>
        <h1 className="wobble" style={{ display: 'inline-block' }}>BENNETT</h1>
        <p>
          The <b style={{ color: 'var(--n-dk)' }}>n</b>'s and <b style={{ color: 'var(--t-dk)' }}>t</b>'s lived happily after,
          tucked snugly into a name that finally felt like <em>home</em>.
        </p>
        <p style={{ fontSize: '0.9rem', opacity: 0.75 }}>
          a game about letters, love, and the long way home · made with react + vite + gsap + matter.js
        </p>
        <button className="btn big pink" onClick={reset}>
          Play again
        </button>
      </div>
    </div>
  );
}
