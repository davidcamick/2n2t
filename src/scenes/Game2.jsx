import { useEffect, useRef, useState } from 'react';
import Matter from 'matter-js';
import { useGame } from '../store.js';
import { sfx } from '../sfx.js';
import { drawCircleLetter, roundRect } from './Game1.jsx';

/**
 * GAME 2 — "Slingshot of Sorrow"
 * Angry-birds style. Drag BACK on canvas to aim, release to launch your letter.
 * Knock down a tower of bad words. Unlimited shots, need 6 blocks down.
 */
export default function Game2() {
  const { next, playerLetter } = useGame();
  const canvasRef = useRef(null);
  const [shots, setShots] = useState(0);
  const [down, setDown] = useState(0);
  const [toast, setToast] = useState(null);
  const GOAL = 6;

  useEffect(() => {
    const W = 900;
    const H = 540;
    const canvas = canvasRef.current;
    canvas.width = W;
    canvas.height = H;
    const color = playerLetter === 'N' ? '#ff3b57' : '#2bc4c4';

    const { Engine, World, Bodies, Body, Events, Runner, Composite } = Matter;
    const engine = Engine.create();
    engine.gravity.y = 1.2;
    const world = engine.world;

    const ground = Bodies.rectangle(W / 2, H - 20, W, 40, { isStatic: true, label: 'ground' });
    const wallL = Bodies.rectangle(-20, H / 2, 40, H, { isStatic: true });
    const wallR = Bodies.rectangle(W + 20, H / 2, 40, H, { isStatic: true });
    const ceil = Bodies.rectangle(W / 2, -20, W, 40, { isStatic: true });
    World.add(world, [ground, wallL, wallR, ceil]);

    // Tower of bad word blocks on the right
    const words = ['not', 'two', 'tilt', 'ton', 'nut', 'tan', 'in', 'it', 'on'];
    const blocks = [];
    const baseX = 620;
    const baseY = H - 62;
    const bw = 70, bh = 36;
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 3; col++) {
        const x = baseX + col * (bw + 6);
        const y = baseY - row * (bh + 6);
        const word = words[(row * 3 + col) % words.length];
        const b = Bodies.rectangle(x, y, bw, bh, {
          restitution: 0.15,
          friction: 0.8,
          density: 0.003,
          label: 'block',
          word,
        });
        blocks.push(b);
        World.add(world, b);
      }
    }

    // Slingshot position
    const slingX = 160, slingY = H - 180;
    let ammo = null;
    let aiming = false;
    let aimStart = { x: 0, y: 0 };
    let aimEnd = { x: 0, y: 0 };
    let shotsFired = 0;
    let won = false;

    const makeAmmo = () => {
      ammo = Bodies.circle(slingX, slingY, 22, {
        restitution: 0.5,
        friction: 0.3,
        density: 0.005,
        label: 'ammo',
      });
      Body.setStatic(ammo, true);
      World.add(world, ammo);
    };
    makeAmmo();

    let downCount = 0;
    const blocksDown = new Set();

    const checkBlocks = () => {
      if (won) return;
      let changed = false;
      for (const b of blocks) {
        if (blocksDown.has(b.id)) continue;
        if (b.position.y > H - 55 || Math.abs(b.angle) > 0.5) {
          blocksDown.add(b.id);
          downCount++;
          sfx.pop();
          changed = true;
        }
      }
      if (changed) {
        setDown(downCount);
        if (downCount >= GOAL) {
          won = true;
          setToast('SMASHED!');
          sfx.win();
          setTimeout(() => next(), 1600);
        }
      }
    };

    // Input — pull-back slingshot style
    const getPos = (e) => {
      const r = canvas.getBoundingClientRect();
      const sx = W / r.width, sy = H / r.height;
      const t = e.touches ? e.touches[0] : e;
      return { x: (t.clientX - r.left) * sx, y: (t.clientY - r.top) * sy };
    };
    const onDownE = (e) => {
      e.preventDefault();
      if (!ammo || !ammo.isStatic) return;
      const p = getPos(e);
      // generous click area around the ammo/slingshot
      if (Math.hypot(p.x - slingX, p.y - slingY) < 120) {
        aiming = true;
        aimStart = p;
        aimEnd = p;
      }
    };
    const onMoveE = (e) => {
      if (!aiming) return;
      e.preventDefault();
      aimEnd = getPos(e);
    };
    const onUpE = () => {
      if (!aiming || !ammo || won) return;
      aiming = false;

      // Pull-back direction: launch OPPOSITE to drag
      const dx = slingX - aimEnd.x;
      const dy = slingY - aimEnd.y;
      const pullDist = Math.hypot(aimEnd.x - slingX, aimEnd.y - slingY);

      if (pullDist < 15) {
        // Too small a drag, cancel
        Body.setPosition(ammo, { x: slingX, y: slingY });
        return;
      }

      const mag = Math.min(pullDist, 180);
      const ang = Math.atan2(dy, dx);
      Body.setPosition(ammo, { x: slingX, y: slingY });
      Body.setStatic(ammo, false);
      const power = 0.28;
      Body.setVelocity(ammo, {
        x: Math.cos(ang) * mag * power,
        y: Math.sin(ang) * mag * power,
      });
      sfx.launch();
      shotsFired++;
      setShots(shotsFired);

      const current = ammo;
      ammo = null;

      // Spawn new ammo after a delay
      setTimeout(() => {
        checkBlocks();
        if (!won) {
          World.remove(world, current);
          makeAmmo();
        }
      }, 2000);
    };
    canvas.addEventListener('mousedown', onDownE);
    canvas.addEventListener('mousemove', onMoveE);
    window.addEventListener('mouseup', onUpE);
    canvas.addEventListener('touchstart', onDownE, { passive: false });
    canvas.addEventListener('touchmove', onMoveE, { passive: false });
    window.addEventListener('touchend', onUpE);

    Events.on(engine, 'collisionStart', () => checkBlocks());

    const c = canvas.getContext('2d');
    const runner = Runner.create();
    Runner.run(runner, engine);

    let raf;
    const render = () => {
      // sky + hills
      const grd = c.createLinearGradient(0, 0, 0, H);
      grd.addColorStop(0, '#8fd8ff');
      grd.addColorStop(1, '#ffd8e8');
      c.fillStyle = grd;
      c.fillRect(0, 0, W, H);
      // hills
      c.fillStyle = '#7bc47f';
      c.beginPath();
      c.moveTo(0, H - 100);
      for (let x = 0; x <= W; x += 20) {
        c.lineTo(x, H - 100 - Math.sin(x / 80) * 18);
      }
      c.lineTo(W, H);
      c.lineTo(0, H);
      c.fill();
      // ground
      c.fillStyle = '#8a5a2b';
      c.fillRect(0, H - 40, W, 40);
      c.fillStyle = '#5a3a1a';
      c.fillRect(0, H - 40, W, 6);

      // slingshot Y-frame
      c.fillStyle = '#5a3a1a';
      c.fillRect(slingX - 8, slingY + 10, 16, H - slingY - 50);
      // left prong
      c.beginPath();
      c.moveTo(slingX - 6, slingY + 10);
      c.lineTo(slingX - 22, slingY - 20);
      c.lineTo(slingX - 14, slingY - 20);
      c.lineTo(slingX - 2, slingY + 10);
      c.fillStyle = '#5a3a1a';
      c.fill();
      // right prong
      c.beginPath();
      c.moveTo(slingX + 6, slingY + 10);
      c.lineTo(slingX + 22, slingY - 20);
      c.lineTo(slingX + 14, slingY - 20);
      c.lineTo(slingX + 2, slingY + 10);
      c.fill();

      // draw blocks
      blocks.forEach((b) => {
        c.save();
        c.translate(b.position.x, b.position.y);
        c.rotate(b.angle);
        roundRect(c, -35, -18, 70, 36, 8);
        c.fillStyle = '#8a5cff';
        c.fill();
        c.lineWidth = 3;
        c.strokeStyle = '#241b0f';
        c.stroke();
        c.fillStyle = '#fff';
        c.font = '900 18px Fraunces, serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(b.word, 0, 2);
        c.restore();
      });

      // draw ammo / aim
      if (ammo) {
        let px = ammo.position.x, py = ammo.position.y;

        if (aiming) {
          // Pull-back: ammo goes OPPOSITE to mouse drag direction
          const dx = aimEnd.x - slingX;
          const dy = aimEnd.y - slingY;
          const pullDist = Math.hypot(dx, dy);
          const mag = Math.min(100, pullDist);
          const ang = Math.atan2(dy, dx);
          // Ammo goes opposite direction (behind slingshot)
          px = slingX - Math.cos(ang) * mag * 0.5;
          py = slingY - Math.sin(ang) * mag * 0.5;
          Body.setPosition(ammo, { x: px, y: py });

          // Rubber bands from prongs to ammo
          c.strokeStyle = '#3a2510';
          c.lineWidth = 5;
          c.beginPath();
          c.moveTo(slingX - 22, slingY - 20);
          c.lineTo(px, py);
          c.moveTo(slingX + 22, slingY - 20);
          c.lineTo(px, py);
          c.stroke();

          // Dotted trajectory preview (launch direction = opposite of pull)
          const launchAng = Math.atan2(slingY - aimEnd.y, slingX - aimEnd.x);
          const launchMag = Math.min(pullDist, 180) * 0.28;
          c.setLineDash([4, 8]);
          c.strokeStyle = 'rgba(36,27,15,0.4)';
          c.lineWidth = 2;
          c.beginPath();
          let tx = slingX, ty = slingY;
          let vx = Math.cos(launchAng) * launchMag;
          let vy = Math.sin(launchAng) * launchMag;
          c.moveTo(tx, ty);
          for (let i = 0; i < 40; i++) {
            tx += vx * 0.5;
            ty += vy * 0.5;
            vy += 0.4;
            c.lineTo(tx, ty);
          }
          c.stroke();
          c.setLineDash([]);
        }

        drawCircleLetter(c, ammo.position.x, ammo.position.y, 22, playerLetter.toLowerCase(), color, '#241b0f', true);
      }

      // "Drag back to aim!" hint when idle
      if (ammo && ammo.isStatic && !aiming) {
        c.fillStyle = 'rgba(36,27,15,0.6)';
        c.font = '700 16px Fraunces, serif';
        c.textAlign = 'center';
        c.fillText('← drag back to aim →', slingX, slingY + 60);
      }

      raf = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(raf);
      Runner.stop(runner);
      Engine.clear(engine);
      World.clear(world);
      canvas.removeEventListener('mousedown', onDownE);
      canvas.removeEventListener('mousemove', onMoveE);
      window.removeEventListener('mouseup', onUpE);
      canvas.removeEventListener('touchstart', onDownE);
      canvas.removeEventListener('touchmove', onMoveE);
      window.removeEventListener('touchend', onUpE);
    };
  }, [next, playerLetter]);

  return (
    <div className="scene game-wrap dots-bg">
      <div className="hud">
        <span className="chapter">Chapter 2</span>
        <span>·</span>
        <span>Slingshot of Sorrow</span>
      </div>
      <div className="hud-right">
        Shots {shots} &nbsp;·&nbsp; {down} / {GOAL}
      </div>
      <div className="goal-banner">
        Drag the letter BACK & launch! Smash {GOAL} useless-word blocks.
      </div>
      <canvas className="game-canvas" ref={canvasRef} />
      {toast && <div className="toast ok">{toast}</div>}
    </div>
  );
}
