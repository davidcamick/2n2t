import React, { useEffect, useRef, useState } from 'react';
import Matter from 'matter-js';
import { useGame } from '../store.js';
import { sfx } from '../sfx.js';
import { drawCircleLetter } from './Game1.jsx';

/**
 * GAME 4 — "The Reunion Run"
 * Top-down maze/gauntlet with obstacles. Reach your counterpart letter at the far side.
 * WASD controls, bouncy obstacles drift around.
 */
export default function Game4() {
  const { next, playerLetter } = useGame();
  const canvasRef = useRef(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const W = 900;
    const H = 540;
    const canvas = canvasRef.current;
    canvas.width = W;
    canvas.height = H;
    const color = playerLetter === 'N' ? '#ff3b57' : '#2bc4c4';

    const { Engine, World, Bodies, Body, Events, Runner } = Matter;
    const engine = Engine.create();
    engine.gravity.y = 0;
    const world = engine.world;

    World.add(world, [
      Bodies.rectangle(W / 2, -20, W, 40, { isStatic: true }),
      Bodies.rectangle(W / 2, H + 20, W, 40, { isStatic: true }),
      Bodies.rectangle(-20, H / 2, 40, H, { isStatic: true }),
      Bodies.rectangle(W + 20, H / 2, 40, H, { isStatic: true }),
    ]);

    // Static wall obstacles (maze-ish)
    const walls = [
      [200, 150, 20, 200],
      [350, 380, 20, 220],
      [500, 150, 20, 200],
      [650, 380, 20, 220],
      [270, 250, 140, 20],
      [430, 250, 140, 20],
      [580, 250, 140, 20],
    ];
    walls.forEach(([x, y, w, h]) => {
      World.add(world, Bodies.rectangle(x, y, w, h, { isStatic: true, label: 'wall' }));
    });

    // Moving bouncy obstacles (hearts, tears)
    const bouncers = [];
    for (let i = 0; i < 5; i++) {
      const b = Bodies.circle(150 + i * 150, 70 + (i % 2) * 400, 18, { restitution: 1, frictionAir: 0, friction: 0, label: 'bounce' });
      Body.setVelocity(b, { x: (Math.random() - 0.5) * 6, y: (Math.random() - 0.5) * 6 });
      bouncers.push(b);
      World.add(world, b);
    }

    // player on the left
    const player = Bodies.circle(60, H / 2, 24, { restitution: 0.3, frictionAir: 0.15, density: 0.003, label: 'player' });
    World.add(world, player);

    // counterpart (your same letter — you meet your twin!) on the right
    const twinX = W - 80;
    const twinY = H / 2;
    const twin = Bodies.circle(twinX, twinY, 28, { isStatic: true, isSensor: true, label: 'twin' });
    World.add(world, twin);
    // the other letter is also there, cheering
    const otherLetter = playerLetter === 'N' ? 't' : 'n';
    const otherColor = playerLetter === 'N' ? '#2bc4c4' : '#ff3b57';
    let otherX = W - 140, otherY = H / 2 - 60;

    // controls
    const keys = { w: false, a: false, s: false, d: false };
    const down = (e) => {
      const k = e.key.toLowerCase();
      if (k === 'arrowup') keys.w = true;
      if (k === 'arrowdown') keys.s = true;
      if (k === 'arrowleft') keys.a = true;
      if (k === 'arrowright') keys.d = true;
      if (k in keys) keys[k] = true;
    };
    const up = (e) => {
      const k = e.key.toLowerCase();
      if (k === 'arrowup') keys.w = false;
      if (k === 'arrowdown') keys.s = false;
      if (k === 'arrowleft') keys.a = false;
      if (k === 'arrowright') keys.d = false;
      if (k in keys) keys[k] = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);

    let finished = false;
    let hitCooldown = 0;
    Events.on(engine, 'collisionStart', (e) => {
      for (const p of e.pairs) {
        const labels = [p.bodyA.label, p.bodyB.label];
        if (labels.includes('player') && labels.includes('twin') && !finished) {
          finished = true;
          setToast('REUNITED!');
          sfx.win();
          setTimeout(() => next(), 1800);
        }
        if (labels.includes('player') && labels.includes('bounce') && hitCooldown <= 0) {
          sfx.bad();
          hitCooldown = 30;
        }
      }
    });

    const c = canvas.getContext('2d');
    const runner = Runner.create();
    Runner.run(runner, engine);
    let raf, t = 0;

    const render = () => {
      t++;
      if (hitCooldown > 0) hitCooldown--;
      const speed = 0.008;
      if (keys.w) Body.applyForce(player, player.position, { x: 0, y: -speed });
      if (keys.s) Body.applyForce(player, player.position, { x: 0, y: speed });
      if (keys.a) Body.applyForce(player, player.position, { x: -speed, y: 0 });
      if (keys.d) Body.applyForce(player, player.position, { x: speed, y: 0 });

      // bg gradient — golden reunion
      const grd = c.createRadialGradient(W - 120, H / 2, 40, W / 2, H / 2, W);
      grd.addColorStop(0, '#fff0c2');
      grd.addColorStop(0.5, '#ffd8e8');
      grd.addColorStop(1, '#cdeaff');
      c.fillStyle = grd;
      c.fillRect(0, 0, W, H);
      // radiating rays
      c.save();
      c.translate(twinX, twinY);
      c.rotate(t * 0.003);
      c.fillStyle = 'rgba(255,204,43,0.15)';
      for (let i = 0; i < 12; i++) {
        c.save();
        c.rotate((i / 12) * Math.PI * 2);
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(600, -40);
        c.lineTo(600, 40);
        c.closePath();
        c.fill();
        c.restore();
      }
      c.restore();

      // walls
      c.fillStyle = '#8a5cff';
      walls.forEach(([x, y, w, h]) => {
        c.fillRect(x - w / 2, y - h / 2, w, h);
        c.lineWidth = 3;
        c.strokeStyle = '#241b0f';
        c.strokeRect(x - w / 2, y - h / 2, w, h);
      });

      // bouncers as little hearts
      bouncers.forEach((b) => {
        c.save();
        c.translate(b.position.x, b.position.y);
        c.fillStyle = '#ff3b57';
        c.beginPath();
        c.moveTo(0, 6);
        c.bezierCurveTo(-18, -8, -18, -22, 0, -12);
        c.bezierCurveTo(18, -22, 18, -8, 0, 6);
        c.fill();
        c.lineWidth = 2;
        c.strokeStyle = '#241b0f';
        c.stroke();
        c.restore();
      });

      // twin (pulse)
      const pulse = 28 + Math.sin(t * 0.08) * 4;
      drawCircleLetter(c, twinX, twinY, pulse, playerLetter.toLowerCase(), color, '#241b0f', true);
      // other letter cheering nearby (the AI twin completing its journey)
      otherY = H / 2 - 60 + Math.sin(t * 0.1) * 8;
      drawCircleLetter(c, otherX, otherY, 22, otherLetter, otherColor, '#241b0f', true);

      // player (blink when recently bumped)
      const blink = hitCooldown > 0 && Math.floor(hitCooldown / 4) % 2 === 0;
      if (!blink) drawCircleLetter(c, player.position.x, player.position.y, 24, playerLetter.toLowerCase(), color, '#241b0f', true);

      // direction arrow
      c.save();
      c.globalAlpha = 0.5 + Math.sin(t * 0.1) * 0.3;
      c.fillStyle = '#ffcc2b';
      c.strokeStyle = '#241b0f';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(twinX - 80, twinY);
      c.lineTo(twinX - 110, twinY - 15);
      c.lineTo(twinX - 110, twinY + 15);
      c.closePath();
      c.fill(); c.stroke();
      c.restore();

      raf = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(raf);
      Runner.stop(runner);
      Engine.clear(engine);
      World.clear(world);
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [next, playerLetter]);

  return (
    <div className="scene game-wrap dots-bg">
      <div className="hud">
        <span className="chapter">Final Chapter</span>
        <span>·</span>
        <span>The Reunion Run</span>
      </div>
      <div className="hud-right">destiny awaits</div>
      <div className="goal-banner">
        Reach your <b style={{ color: playerLetter === 'N' ? '#a6122a' : '#0e7474' }}>{playerLetter.toLowerCase()}</b>·twin across the room. · <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.9em' }}>[WASD]</span>
      </div>
      <canvas className="game-canvas" ref={canvasRef} />
      {toast && <div className="toast ok">{toast}</div>}
    </div>
  );
}
