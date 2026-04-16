import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';

// A generic cutscene: list of { text: JSX, art: (progress) => JSX }
export default function Cutscene({ frames, onDone, chapter }) {
  const [i, setI] = useState(0);
  const textRef = useRef(null);
  const stageRef = useRef(null);

  useEffect(() => {
    const tweens = [];
    if (textRef.current) {
      gsap.set(textRef.current, { opacity: 0, y: 20 });
      tweens.push(gsap.to(textRef.current, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' }));
    }
    if (stageRef.current) {
      gsap.set(stageRef.current, { opacity: 0.4, scale: 1.02 });
      tweens.push(gsap.to(stageRef.current, { opacity: 1, scale: 1, duration: 1.2, ease: 'power2.out' }));
    }
    return () => tweens.forEach(t => t.kill());
  }, [i]);

  const advance = () => {
    if (i < frames.length - 1) setI(i + 1);
    else onDone();
  };

  const f = frames[i];

  return (
    <div className="scene cutscene">
      {chapter && (
        <div className="hud">
          <span className="chapter">{chapter}</span>
          <span>·</span>
          <span>
            {i + 1} / {frames.length}
          </span>
        </div>
      )}
      <div className="cut-stage" ref={stageRef}>
        {f.art}
      </div>
      <div className="cut-text" ref={textRef}>
        {f.text}
      </div>
      <div className="cut-controls">
        <button className="btn" onClick={advance}>
          {i < frames.length - 1 ? 'Continue' : 'Play'}
        </button>
        <button className="btn" onClick={onDone} style={{ opacity: 0.5 }}>
          Skip
        </button>
      </div>
      <div className="vignette" />
    </div>
  );
}
