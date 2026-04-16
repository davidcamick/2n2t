import React, { useEffect, useRef } from 'react';

export default function Particles({ count = 50 }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const parts = [];
    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      p.className = 'particle';
      p.style.left = Math.random() * 100 + '%';
      p.style.top = Math.random() * 100 + '%';
      p.style.opacity = 0.1 + Math.random() * 0.4;
      p.style.transform = `scale(${0.5 + Math.random() * 2})`;
      el.appendChild(p);
      parts.push({
        el: p,
        vx: (Math.random() - 0.5) * 0.05,
        vy: -0.05 - Math.random() * 0.1,
        x: parseFloat(p.style.left),
        y: parseFloat(p.style.top),
      });
    }
    let raf;
    const tick = () => {
      for (const p of parts) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -5) p.y = 105;
        if (p.x < -5) p.x = 105;
        if (p.x > 105) p.x = -5;
        p.el.style.left = p.x + '%';
        p.el.style.top = p.y + '%';
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => {
      cancelAnimationFrame(raf);
      parts.forEach((p) => p.el.remove());
    };
  }, [count]);

  return <div className="particles" ref={ref} />;
}
