import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { useGame } from '../store.js';
import Particles from '../components/Particles.jsx';

export default function Title() {
  const { next } = useGame();
  const containerRef = useRef(null);
  const logoRef = useRef(null);
  const subRef = useRef(null);
  const btnRef = useRef(null);
  const tagRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const spans = logoRef.current.querySelectorAll('span');
      // set everything to initial hidden state first
      gsap.set(spans, { y: 80, opacity: 0, scale: 0.5, rotation: -15 });
      gsap.set(subRef.current, { opacity: 0, y: 20 });
      gsap.set(btnRef.current, { opacity: 0, y: 30, scale: 0.8 });
      gsap.set(tagRef.current, { opacity: 0, y: 10, scaleX: 0 });

      const tl = gsap.timeline({ delay: 0.2 });
      tl.to(spans, {
        y: 0,
        opacity: 1,
        scale: 1,
        rotation: 0,
        stagger: 0.1,
        duration: 0.8,
        ease: 'back.out(2)',
      })
        .to(subRef.current, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, '-=0.2')
        .to(tagRef.current, { opacity: 1, y: 0, scaleX: 1, duration: 0.5, ease: 'back.out(2)' }, '-=0.1')
        .to(btnRef.current, { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.6)' }, '-=0.1');

      // Gentle float on logo
      gsap.to(logoRef.current, {
        y: -8,
        duration: 2.5,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      });

      // Wobble on tagline
      gsap.to(tagRef.current, {
        rotation: -3,
        duration: 1.8,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
        delay: 1,
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div className="scene title-scene dots-bg" ref={containerRef}>
      <Particles count={40} />
      <h1 className="title-logo" ref={logoRef}>
        <span className="n">2</span>
        <span className="n">n</span>
        <span className="sep">—</span>
        <span className="t">2</span>
        <span className="t">t</span>
      </h1>
      <p className="title-sub" ref={subRef}>a story of letters, lost &amp; found</p>
      <div className="tagline" ref={tagRef}>The Game</div>
      <button className="btn big" ref={btnRef} onClick={next}>
        Begin
      </button>
      <div className="hint">press begin to start your journey</div>
    </div>
  );
}
