import { useEffect, useRef, useState } from 'react';
import Matter from 'matter-js';
import { gsap } from 'gsap';
import { useGame } from '../store.js';
import { sfx } from '../sfx.js';

/**
 * GAME 1 — "Word Soup"
 * Top-down WASD. Collect 5 floating copies of your own letter.
 * Avoid the "wrong words" that bounce around. Fun cartoony physics.
 */
export default function Game1() {
  const { next, playerLetter } = useGame();
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [toast, setToast] = useState(null);
  const TARGET = 20;

  useEffect(() => {
    const W = 900;
    const H = 540;
    const canvas = canvasRef.current;
    canvas.width = W;
    canvas.height = H;
    const color = playerLetter === 'N' ? '#ff3b57' : '#2bc4c4';
    const otherColor = playerLetter === 'N' ? '#2bc4c4' : '#ff3b57';

    const { Engine, World, Bodies, Body, Events, Runner } = Matter;
    const engine = Engine.create();
    engine.gravity.y = 0; // top-down
    const world = engine.world;

    // walls
    const wallOpts = { isStatic: true, restitution: 1, friction: 0 };
    World.add(world, [
      Bodies.rectangle(W / 2, -20, W, 40, wallOpts),
      Bodies.rectangle(W / 2, H + 20, W, 40, wallOpts),
      Bodies.rectangle(-20, H / 2, 40, H, wallOpts),
      Bodies.rectangle(W + 20, H / 2, 40, H, wallOpts),
    ]);

    // player
    const player = Bodies.circle(W / 2, H / 2, 26, {
      restitution: 0.4,
      frictionAir: 0.15,
      density: 0.002,
      label: 'player',
    });
    World.add(world, player);

    // collectibles (good — your letter)
    const goods = [];
    const badWords = ['not', 'two', 'tilt', 'ton', 'nut', 'tan', 'in', 'it'];
    const bads = [];

    let difficulty = 1; // ramps up as you collect
    function spawnGood() {
      const g = Bodies.circle(50 + Math.random() * (W - 100), 50 + Math.random() * (H - 100), 18, {
        restitution: 0.9,
        frictionAir: 0.001,
        label: 'good',
      });
      const spd = 3 + difficulty * 0.5;
      Body.setVelocity(g, { x: (Math.random() - 0.5) * spd * 2, y: (Math.random() - 0.5) * spd * 2 });
      World.add(world, g);
      goods.push(g);
    }
    function spawnBad() {
      const word = badWords[Math.floor(Math.random() * badWords.length)];
      const b = Bodies.rectangle(
        100 + Math.random() * (W - 200),
        100 + Math.random() * (H - 200),
        40 + word.length * 14,
        40,
        { restitution: 1, frictionAir: 0, label: 'bad', word }
      );
      const spd = 4 + difficulty * 0.8;
      Body.setVelocity(b, { x: (Math.random() - 0.5) * spd * 2, y: (Math.random() - 0.5) * spd * 2 });
      World.add(world, b);
      bads.push(b);
    }
    // Start with 6 goods on screen, 8 bad words
    for (let i = 0; i < 6; i++) spawnGood();
    for (let i = 0; i < 8; i++) spawnBad();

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

    // collisions
    let collected = 0;
    let life = 3;
    let hitCooldown = 0;
    Events.on(engine, 'collisionStart', (e) => {
      for (const pair of e.pairs) {
        const { bodyA, bodyB } = pair;
        const labels = [bodyA.label, bodyB.label];
        if (labels.includes('player') && labels.includes('good')) {
          const g = bodyA.label === 'good' ? bodyA : bodyB;
          World.remove(world, g);
          const idx = goods.indexOf(g);
          if (idx >= 0) goods.splice(idx, 1);
          collected++;
          setScore(collected);
          sfx.good();
          // Ramp difficulty every 5 collected
          difficulty = 1 + Math.floor(collected / 5);
          if (collected >= TARGET) {
            setToast('GOT \'EM ALL!');
            sfx.win();
            setTimeout(() => next(), 1600);
          } else {
            spawnGood();
            // Add an extra bad word every 4 collected
            if (collected % 4 === 0) spawnBad();
          }
        } else if (labels.includes('player') && labels.includes('bad')) {
          if (hitCooldown <= 0) {
            life--;
            setLives(life);
            sfx.bad();
            hitCooldown = 60;
            Body.setVelocity(player, { x: (Math.random() - 0.5) * 18, y: (Math.random() - 0.5) * 18 });
            if (life <= 0) {
              // reset, be kind
              life = 3;
              setLives(life);
              collected = Math.max(0, collected - 1);
              setScore(collected);
            }
          }
        }
      }
    });

    // render
    const c = canvas.getContext('2d');
    let raf;
    const runner = Runner.create();
    Runner.run(runner, engine);

    // clouds for bg movement
    const clouds = Array.from({ length: 6 }, () => ({ x: Math.random() * W, y: Math.random() * H * 0.6, s: 0.3 + Math.random() * 0.6, r: 30 + Math.random() * 30 }));

    const render = () => {
      // bg
      const grd = c.createLinearGradient(0, 0, 0, H);
      grd.addColorStop(0, '#ffe5a0');
      grd.addColorStop(1, '#ffb8d1');
      c.fillStyle = grd;
      c.fillRect(0, 0, W, H);
      // clouds
      c.fillStyle = 'rgba(255,255,255,0.6)';
      clouds.forEach((cl) => {
        cl.x += cl.s;
        if (cl.x > W + 80) cl.x = -80;
        c.beginPath();
        c.arc(cl.x, cl.y, cl.r, 0, Math.PI * 2);
        c.arc(cl.x + cl.r * 0.8, cl.y + 5, cl.r * 0.8, 0, Math.PI * 2);
        c.arc(cl.x - cl.r * 0.8, cl.y + 5, cl.r * 0.7, 0, Math.PI * 2);
        c.fill();
      });

      // apply controls
      const speed = 0.006;
      if (keys.w) Body.applyForce(player, player.position, { x: 0, y: -speed });
      if (keys.s) Body.applyForce(player, player.position, { x: 0, y: speed });
      if (keys.a) Body.applyForce(player, player.position, { x: -speed, y: 0 });
      if (keys.d) Body.applyForce(player, player.position, { x: speed, y: 0 });
      if (hitCooldown > 0) hitCooldown--;

      // draw goods (matching letters)
      goods.forEach((g) => {
        drawCircleLetter(c, g.position.x, g.position.y, 22, playerLetter.toLowerCase(), color, '#241b0f');
      });
      // draw bads (wrong words in red/teal boxes)
      bads.forEach((b) => {
        c.save();
        c.translate(b.position.x, b.position.y);
        c.rotate(b.angle);
        const w = b.bounds.max.x - b.bounds.min.x;
        const h = b.bounds.max.y - b.bounds.min.y;
        roundRect(c, -w / 2, -h / 2, w, h, 10);
        c.fillStyle = otherColor;
        c.fill();
        c.lineWidth = 3;
        c.strokeStyle = '#241b0f';
        c.stroke();
        c.fillStyle = '#fff';
        c.font = '700 22px Fraunces, serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(b.word, 0, 2);
        c.restore();
      });
      // draw player
      const blink = hitCooldown > 0 && Math.floor(hitCooldown / 5) % 2 === 0;
      if (!blink) drawCircleLetter(c, player.position.x, player.position.y, 26, playerLetter.toLowerCase(), color, '#241b0f', true);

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
  }, [playerLetter, next]);

  return (
    <div className="scene game-wrap dots-bg">
      <div className="hud">
        <span className="chapter">Chapter 1</span>
        <span>·</span>
        <span>Word Soup</span>
      </div>
      <div className="hud-right">
        ♥ {lives} &nbsp;·&nbsp; {score} / {TARGET}
      </div>
      <div className="goal-banner">
        Collect {TARGET} <b style={{ color: playerLetter === 'N' ? '#a6122a' : '#0e7474' }}>{playerLetter.toLowerCase()}</b>'s · dodge the words! &nbsp; <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.85em' }}>[WASD / arrows]</span>
      </div>
      <canvas className="game-canvas" ref={canvasRef} />
      {toast && <div className="toast ok">{toast}</div>}
    </div>
  );
}

// ---- draw helpers ----
export function drawCircleLetter(c, x, y, r, letter, fill, stroke, shadow = false) {
  if (shadow) {
    c.beginPath();
    c.arc(x + 4, y + 4, r, 0, Math.PI * 2);
    c.fillStyle = '#241b0f';
    c.fill();
  }
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
  c.lineWidth = 4;
  c.strokeStyle = stroke;
  c.stroke();
  c.fillStyle = '#fff';
  c.font = `900 ${r * 1.5}px Fraunces, serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(letter, x, y + 3);
}

export function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.lineTo(x + w - r, y);
  c.quadraticCurveTo(x + w, y, x + w, y + r);
  c.lineTo(x + w, y + h - r);
  c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  c.lineTo(x + r, y + h);
  c.quadraticCurveTo(x, y + h, x, y + h - r);
  c.lineTo(x, y + r);
  c.quadraticCurveTo(x, y, x + r, y);
  c.closePath();
}
