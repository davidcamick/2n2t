import React, { useEffect, useRef, useState } from 'react';
import Matter from 'matter-js';
import { useGame } from '../store.js';
import { sfx } from '../sfx.js';
import { drawCircleLetter, roundRect } from './Game1.jsx';

/**
 * GAME 3 — "Memory Lane"
 * Side-scrolling platformer. A/D to move, W/Space to jump.
 * Hop across floating word-platforms (past-love memories).
 * Reach the flag on the far right.
 */
export default function Game3() {
  const { next, playerLetter } = useGame();
  const canvasRef = useRef(null);
  const [toast, setToast] = useState(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const W = 900;
    const H = 540;
    const WORLD_W = 2600;
    const canvas = canvasRef.current;
    canvas.width = W;
    canvas.height = H;
    const color = playerLetter === 'N' ? '#ff3b57' : '#2bc4c4';

    const { Engine, World, Bodies, Body, Events, Runner } = Matter;
    const engine = Engine.create();
    engine.gravity.y = 1.4;
    const world = engine.world;

    // player
    const player = Bodies.circle(80, 300, 22, { restitution: 0.1, friction: 0.01, frictionAir: 0.01, density: 0.004, label: 'player', inertia: Infinity });
    World.add(world, player);

    // boundaries
    World.add(world, [
      Bodies.rectangle(-20, H / 2, 40, H * 2, { isStatic: true }),
      Bodies.rectangle(WORLD_W + 20, H / 2, 40, H * 2, { isStatic: true }),
    ]);

    // Platforms with memory words
    const memoryWords = [
      'the first kiss',
      'summer, 2018',
      'a goodbye note',
      'burned letters',
      'phone in the sea',
      'empty chair',
      'wedding ring',
      'late at night',
      'the old café',
    ];
    const platforms = [];
    const platX = [50, 280, 470, 680, 900, 1120, 1350, 1580, 1820, 2060, 2300, 2500];
    const platY = [420, 360, 420, 320, 400, 340, 430, 360, 300, 380, 420, 420];
    const platW = [200, 160, 160, 140, 160, 140, 160, 160, 140, 180, 180, 160];
    for (let i = 0; i < platX.length; i++) {
      const p = Bodies.rectangle(platX[i] + platW[i] / 2, platY[i], platW[i], 24, { isStatic: true, label: 'plat' });
      p.word = memoryWords[i % memoryWords.length];
      platforms.push(p);
      World.add(world, p);
    }
    // Hazards (falling tears) — thin spikes
    const hazards = [];
    [600, 1200, 1700, 2150].forEach((x) => {
      const h = Bodies.rectangle(x, 480, 30, 40, { isStatic: true, label: 'spike' });
      hazards.push(h);
      World.add(world, h);
    });

    // Goal flag
    const goalX = 2500, goalY = 380;
    const goal = Bodies.rectangle(goalX, goalY - 30, 30, 40, { isStatic: true, isSensor: true, label: 'goal' });
    World.add(world, goal);

    // Controls
    const keys = { a: false, d: false, jump: false };
    let grounded = false;
    let jumpCooldown = 0;
    const down = (e) => {
      const k = e.key.toLowerCase();
      if (k === 'a' || k === 'arrowleft') keys.a = true;
      if (k === 'd' || k === 'arrowright') keys.d = true;
      if (k === 'w' || k === ' ' || k === 'arrowup') keys.jump = true;
    };
    const up = (e) => {
      const k = e.key.toLowerCase();
      if (k === 'a' || k === 'arrowleft') keys.a = false;
      if (k === 'd' || k === 'arrowright') keys.d = false;
      if (k === 'w' || k === ' ' || k === 'arrowup') keys.jump = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);

    // Collision detection for grounded + hazards + goal
    Events.on(engine, 'collisionActive', (e) => {
      grounded = false;
      for (const p of e.pairs) {
        const labels = [p.bodyA.label, p.bodyB.label];
        if (labels.includes('player') && labels.includes('plat')) {
          // check that player is above platform
          const plat = p.bodyA.label === 'plat' ? p.bodyA : p.bodyB;
          if (player.position.y < plat.position.y - 5) grounded = true;
        }
      }
    });
    let finished = false;
    Events.on(engine, 'collisionStart', (e) => {
      for (const p of e.pairs) {
        const labels = [p.bodyA.label, p.bodyB.label];
        if (labels.includes('player') && labels.includes('spike')) {
          Body.setPosition(player, { x: 80, y: 300 });
          Body.setVelocity(player, { x: 0, y: 0 });
          sfx.bad();
        }
        if (labels.includes('player') && labels.includes('goal') && !finished) {
          finished = true;
          setToast('REUNITED IN MEMORY');
          sfx.win();
          setTimeout(() => next(), 1700);
        }
      }
    });

    const c = canvas.getContext('2d');
    const runner = Runner.create();
    Runner.run(runner, engine);
    let raf;

    const render = () => {
      // move
      const speed = 0.004;
      if (keys.a) Body.applyForce(player, player.position, { x: -speed, y: 0 });
      if (keys.d) Body.applyForce(player, player.position, { x: speed, y: 0 });
      // cap horizontal speed
      const maxV = 6;
      if (player.velocity.x > maxV) Body.setVelocity(player, { x: maxV, y: player.velocity.y });
      if (player.velocity.x < -maxV) Body.setVelocity(player, { x: -maxV, y: player.velocity.y });
      if (keys.jump && grounded && jumpCooldown <= 0) {
        Body.setVelocity(player, { x: player.velocity.x, y: -11 });
        sfx.jump();
        jumpCooldown = 20;
      }
      if (jumpCooldown > 0) jumpCooldown--;
      // respawn if fell
      if (player.position.y > H + 100) {
        Body.setPosition(player, { x: 80, y: 300 });
        Body.setVelocity(player, { x: 0, y: 0 });
        sfx.bad();
      }

      // camera follows
      const camX = Math.max(0, Math.min(WORLD_W - W, player.position.x - W / 2));
      setProgress(Math.min(100, Math.round((player.position.x / WORLD_W) * 100)));

      // bg — dusk gradient
      const grd = c.createLinearGradient(0, 0, 0, H);
      grd.addColorStop(0, '#3a1a4a');
      grd.addColorStop(0.5, '#8a5cff');
      grd.addColorStop(1, '#ff9ecf');
      c.fillStyle = grd;
      c.fillRect(0, 0, W, H);
      // stars
      for (let i = 0; i < 40; i++) {
        const x = (i * 137 - camX * 0.2) % W;
        const y = (i * 53) % 200;
        c.fillStyle = 'rgba(255,255,255,0.8)';
        c.fillRect(((x % W) + W) % W, y, 2, 2);
      }
      // distant mountains parallax
      c.fillStyle = '#2a1a3a';
      c.beginPath();
      c.moveTo(0, H - 120);
      for (let x = 0; x <= W; x += 30) {
        c.lineTo(x, H - 120 - Math.abs(Math.sin((x + camX * 0.3) / 80)) * 40);
      }
      c.lineTo(W, H); c.lineTo(0, H); c.fill();

      c.save();
      c.translate(-camX, 0);

      // draw platforms
      platforms.forEach((p) => {
        roundRect(c, p.position.x - 100, p.position.y - 12, 200, 24, 12);
        c.fillStyle = '#fffaf0';
        c.fill();
        c.lineWidth = 3;
        c.strokeStyle = '#241b0f';
        c.stroke();
        // use platform's actual width
        const w = p.bounds.max.x - p.bounds.min.x;
        c.beginPath();
        roundRect(c, p.position.x - w / 2, p.position.y - 12, w, 24, 12);
        c.fillStyle = '#fffaf0';
        c.fill();
        c.stroke();
        c.fillStyle = '#5a4a35';
        c.font = 'italic 700 16px Fraunces, serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(p.word, p.position.x, p.position.y + 1);
      });

      // hazards
      hazards.forEach((h) => {
        c.fillStyle = '#ff3b57';
        c.beginPath();
        c.moveTo(h.position.x - 15, h.position.y + 20);
        c.lineTo(h.position.x + 15, h.position.y + 20);
        c.lineTo(h.position.x, h.position.y - 20);
        c.closePath();
        c.fill();
        c.lineWidth = 3;
        c.strokeStyle = '#241b0f';
        c.stroke();
      });

      // goal flag
      c.fillStyle = '#241b0f';
      c.fillRect(goalX - 2, goalY - 80, 4, 80);
      c.fillStyle = '#ffcc2b';
      c.beginPath();
      c.moveTo(goalX + 2, goalY - 80);
      c.lineTo(goalX + 50, goalY - 65);
      c.lineTo(goalX + 2, goalY - 50);
      c.closePath();
      c.fill();
      c.lineWidth = 3;
      c.strokeStyle = '#241b0f';
      c.stroke();
      c.fillStyle = '#241b0f';
      c.font = '900 14px Fraunces, serif';
      c.textAlign = 'center';
      c.fillText('HOME', goalX + 20, goalY - 62);

      // player
      drawCircleLetter(c, player.position.x, player.position.y, 22, playerLetter.toLowerCase(), color, '#241b0f', true);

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
        <span className="chapter">Chapter 3</span>
        <span>·</span>
        <span>Memory Lane</span>
      </div>
      <div className="hud-right">{progress}%</div>
      <div className="goal-banner">
        Hop across the memories · <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.9em' }}>[A/D move · W/Space jump]</span>
      </div>
      <canvas className="game-canvas" ref={canvasRef} />
      {toast && <div className="toast ok">{toast}</div>}
    </div>
  );
}
