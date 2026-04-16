import { useEffect, useRef, useState } from 'react';
import Matter from 'matter-js';
import { useGame } from '../store.js';
import { sfx } from '../sfx.js';
import { drawCircleLetter, roundRect } from './Game1.jsx';

/**
 * GAME 2 — "Heartbreak Castle"
 * Click anywhere & drag in the direction you want to launch. Longer drag = more power.
 * Trajectory arc is previewed. Blocks are destroyed by getting hit hard by your letter
 * (tracked via collisionStart + velocity) OR by falling off the ground.
 * Tower is a BROKEN HEART of word-blocks with gradient colors.
 */
export default function Game2() {
  const { next, playerLetter } = useGame();
  const canvasRef = useRef(null);
  const [shots, setShots] = useState(0);
  const [down, setDown] = useState(0);
  const [toast, setToast] = useState(null);
  const GOAL = 8;

  useEffect(() => {
    const W = 900;
    const H = 540;
    const canvas = canvasRef.current;
    canvas.width = W;
    canvas.height = H;
    const color = playerLetter === 'N' ? '#ff3b57' : '#2bc4c4';

    const { Engine, World, Bodies, Body, Events, Runner } = Matter;
    const engine = Engine.create();
    engine.gravity.y = 1.1;
    const world = engine.world;

    const ground = Bodies.rectangle(W / 2, H - 20, W, 40, { isStatic: true, label: 'ground', friction: 0.8 });
    const wallR = Bodies.rectangle(W + 30, H / 2, 40, H * 2, { isStatic: true });
    const ceil = Bodies.rectangle(W / 2, -220, W * 2, 40, { isStatic: true });
    World.add(world, [ground, wallR, ceil]);

    // Broken-heart tower of word-blocks
    const words = [
      'not', 'two', 'tilt', 'ton', 'nut', 'tan',
      'in', 'it', 'on', 'no', 'to', 'at',
      'ant', 'nit', 'toe', 'one', 'tie', 'oat',
    ];
    const blocks = [];
    const cx = 640;
    const floorY = H - 42;
    const bw = 56, bh = 36;

    const heart = [
      '..XX.XX..',
      '.XXXXXXX.',
      'XXXXXXXXX',
      'XXXXXXXXX',
      '.XXXXXXX.',
      '..XXXXX..',
      '...XXX...',
      '....X....',
    ];
    const cols = heart[0].length;
    const rows = heart.length;
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        if (heart[r][col] !== 'X') continue;
        const x = cx + (col - (cols - 1) / 2) * (bw + 2);
        const y = floorY - (rows - r) * (bh + 2) + bh / 2;
        const word = words[(r * cols + col) % words.length];
        const b = Bodies.rectangle(x, y, bw, bh, {
          restitution: 0.12,
          friction: 0.85,
          density: 0.0028,
          label: 'block',
          word,
          hue: 260 + ((r * cols + col) * 23) % 80,
        });
        b.alive = true;
        blocks.push(b);
        World.add(world, b);
      }
    }

    const slingX = 150;
    const slingY = H - 170;
    let ammo = null;
    let aiming = false;
    let aimStart = { x: slingX, y: slingY };
    let aimCur = { x: slingX, y: slingY };
    let shotsFired = 0;
    let won = false;

    const makeAmmo = () => {
      ammo = Bodies.circle(slingX, slingY, 22, {
        restitution: 0.55,
        friction: 0.4,
        density: 0.006,
        label: 'ammo',
      });
      Body.setStatic(ammo, true);
      World.add(world, ammo);
    };
    makeAmmo();

    // Particles
    const particles = [];
    const spawnParticles = (x, y, n = 14, col = '#ffcc2b') => {
      for (let i = 0; i < n; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 2 + Math.random() * 5;
        particles.push({
          x, y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 1,
          life: 30 + Math.random() * 20,
          maxLife: 50,
          col,
          size: 2 + Math.random() * 3,
        });
      }
    };

    let shake = 0;
    let downCount = 0;

    const killBlock = (b) => {
      if (!b.alive) return;
      b.alive = false;
      downCount++;
      setDown(downCount);
      sfx.pop();
      spawnParticles(b.position.x, b.position.y, 18, `hsl(${b.hue},80%,62%)`);
      shake = 10;
      World.remove(world, b);
      if (downCount >= GOAL && !won) {
        won = true;
        setToast('HEARTBREAKER!');
        sfx.win();
        setTimeout(() => next(), 1600);
      }
    };

    // Collision-based destruction: ammo hits block hard = destroyed.
    Events.on(engine, 'collisionStart', (evt) => {
      for (const pair of evt.pairs) {
        const a = pair.bodyA, b = pair.bodyB;
        const isAmmoBlock =
          (a.label === 'ammo' && b.label === 'block') ||
          (b.label === 'ammo' && a.label === 'block');
        if (!isAmmoBlock) continue;
        const blk = a.label === 'block' ? a : b;
        const amo = a.label === 'ammo' ? a : b;
        const spd = Math.hypot(amo.velocity.x, amo.velocity.y);
        if (spd > 5.5 && blk.alive) killBlock(blk);

        // block-on-block can also destroy (cascading damage)
        const bothBlock = a.label === 'block' && b.label === 'block';
        if (bothBlock) {
          const rv = Math.hypot(a.velocity.x - b.velocity.x, a.velocity.y - b.velocity.y);
          if (rv > 8) {
            // destroy the slower/lighter one with some probability
            if (Math.random() < 0.5) killBlock(a);
            else killBlock(b);
          }
        }
      }
    });

    const checkFallen = () => {
      for (const b of blocks) {
        if (!b.alive) continue;
        if (b.position.y > H + 80 || b.position.x > W + 80 || b.position.x < -80) {
          killBlock(b);
        }
      }
    };

    const getPos = (e) => {
      const r = canvas.getBoundingClientRect();
      const sx = W / r.width, sy = H / r.height;
      const t = e.touches ? e.touches[0] : e;
      return { x: (t.clientX - r.left) * sx, y: (t.clientY - r.top) * sy };
    };
    const onDownE = (e) => {
      if (won || !ammo || !ammo.isStatic) return;
      e.preventDefault();
      aiming = true;
      aimStart = getPos(e);
      aimCur = aimStart;
    };
    const onMoveE = (e) => {
      if (!aiming) return;
      e.preventDefault();
      aimCur = getPos(e);
    };
    const onUpE = () => {
      if (!aiming || !ammo || won) return;
      aiming = false;
      const dx = aimCur.x - aimStart.x;
      const dy = aimCur.y - aimStart.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 20) return;
      const mag = Math.min(dist, 260);
      const ang = Math.atan2(dy, dx);
      const power = 0.24;
      Body.setPosition(ammo, { x: slingX, y: slingY });
      Body.setStatic(ammo, false);
      Body.setVelocity(ammo, {
        x: Math.cos(ang) * mag * power,
        y: Math.sin(ang) * mag * power,
      });
      sfx.launch();
      shotsFired++;
      setShots(shotsFired);

      const current = ammo;
      ammo = null;
      setTimeout(() => {
        checkFallen();
        if (!won) {
          World.remove(world, current);
          makeAmmo();
        }
      }, 2200);
    };
    canvas.addEventListener('mousedown', onDownE);
    canvas.addEventListener('mousemove', onMoveE);
    window.addEventListener('mouseup', onUpE);
    canvas.addEventListener('touchstart', onDownE, { passive: false });
    canvas.addEventListener('touchmove', onMoveE, { passive: false });
    window.addEventListener('touchend', onUpE);

    const c = canvas.getContext('2d');
    const runner = Runner.create();
    Runner.run(runner, engine);

    const trail = [];

    let raf;
    const render = () => {
      const shX = shake > 0 ? (Math.random() - 0.5) * shake : 0;
      const shY = shake > 0 ? (Math.random() - 0.5) * shake : 0;
      if (shake > 0) shake *= 0.85;
      if (shake < 0.3) shake = 0;

      c.save();
      c.translate(shX, shY);

      // Sunset sky
      const grd = c.createLinearGradient(0, 0, 0, H);
      grd.addColorStop(0, '#ff9ec7');
      grd.addColorStop(0.45, '#ffb88e');
      grd.addColorStop(0.85, '#ffe7a8');
      grd.addColorStop(1, '#b8e5c0');
      c.fillStyle = grd;
      c.fillRect(0, 0, W, H);

      // Sun
      c.fillStyle = '#ffe066';
      c.beginPath();
      c.arc(W * 0.75, 120, 45, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#241b0f';
      c.lineWidth = 3;
      c.stroke();

      // Distant mountains
      c.fillStyle = '#8a70a6';
      c.beginPath();
      c.moveTo(0, H - 140);
      for (let x = 0; x <= W; x += 30) {
        c.lineTo(x, H - 140 - Math.abs(Math.sin(x / 60)) * 60);
      }
      c.lineTo(W, H);
      c.lineTo(0, H);
      c.fill();

      // Hills
      c.fillStyle = '#7bc47f';
      c.beginPath();
      c.moveTo(0, H - 80);
      for (let x = 0; x <= W; x += 20) {
        c.lineTo(x, H - 80 - Math.sin(x / 80) * 16);
      }
      c.lineTo(W, H);
      c.lineTo(0, H);
      c.fill();

      // Wood ground
      c.fillStyle = '#6b3d1a';
      c.fillRect(0, H - 42, W, 42);
      c.fillStyle = '#4a2a10';
      for (let x = 0; x < W; x += 60) {
        c.fillRect(x, H - 42, 2, 42);
      }
      c.fillStyle = '#3a1f0c';
      c.fillRect(0, H - 42, W, 4);

      // Blocks
      blocks.forEach((b) => {
        if (!b.alive) return;
        c.save();
        c.translate(b.position.x, b.position.y);
        c.rotate(b.angle);
        const g2 = c.createLinearGradient(0, -bh / 2, 0, bh / 2);
        g2.addColorStop(0, `hsl(${b.hue}, 80%, 68%)`);
        g2.addColorStop(1, `hsl(${b.hue}, 75%, 48%)`);
        roundRect(c, -bw / 2, -bh / 2, bw, bh, 8);
        c.fillStyle = g2;
        c.fill();
        c.lineWidth = 3;
        c.strokeStyle = '#241b0f';
        c.stroke();
        c.strokeStyle = 'rgba(255,255,255,0.35)';
        c.lineWidth = 1.5;
        c.setLineDash([3, 3]);
        c.strokeRect(-bw / 2 + 5, -bh / 2 + 5, bw - 10, bh - 10);
        c.setLineDash([]);
        c.fillStyle = '#fff';
        c.font = '900 16px Fraunces, serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(b.word, 0, 2);
        c.restore();
      });

      // Particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.25;
        p.life--;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        c.fillStyle = p.col;
        c.globalAlpha = Math.max(0, p.life / p.maxLife);
        c.beginPath();
        c.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        c.fill();
      }
      c.globalAlpha = 1;

      // Slingshot Y
      c.strokeStyle = '#3a1f0c';
      c.fillStyle = '#6b3d1a';
      c.lineWidth = 3;
      c.beginPath();
      c.rect(slingX - 9, slingY + 10, 18, H - 42 - (slingY + 10));
      c.fill();
      c.stroke();
      // left fork
      c.beginPath();
      c.moveTo(slingX - 9, slingY + 10);
      c.lineTo(slingX - 26, slingY - 26);
      c.lineTo(slingX - 14, slingY - 26);
      c.lineTo(slingX, slingY + 10);
      c.closePath();
      c.fill();
      c.stroke();
      // right fork
      c.beginPath();
      c.moveTo(slingX + 9, slingY + 10);
      c.lineTo(slingX + 26, slingY - 26);
      c.lineTo(slingX + 14, slingY - 26);
      c.lineTo(slingX, slingY + 10);
      c.closePath();
      c.fill();
      c.stroke();

      // Aim preview
      if (aiming) {
        const dx = aimCur.x - aimStart.x;
        const dy = aimCur.y - aimStart.y;
        const dist = Math.hypot(dx, dy);

        // aim line
        c.strokeStyle = 'rgba(36,27,15,0.85)';
        c.lineWidth = 3;
        c.setLineDash([6, 6]);
        c.beginPath();
        c.moveTo(aimStart.x, aimStart.y);
        c.lineTo(aimCur.x, aimCur.y);
        c.stroke();
        c.setLineDash([]);

        // arrowhead
        const ang = Math.atan2(dy, dx);
        c.save();
        c.translate(aimCur.x, aimCur.y);
        c.rotate(ang);
        c.fillStyle = '#241b0f';
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(-14, -7);
        c.lineTo(-14, 7);
        c.closePath();
        c.fill();
        c.restore();

        // trajectory arc
        if (dist > 20) {
          const mag = Math.min(dist, 260);
          const a2 = Math.atan2(dy, dx);
          const power = 0.24;
          let px = slingX, py = slingY;
          let vx = Math.cos(a2) * mag * power;
          let vy = Math.sin(a2) * mag * power;
          c.fillStyle = 'rgba(36,27,15,0.55)';
          for (let i = 0; i < 50; i++) {
            vy += engine.gravity.y * 0.4;
            px += vx * 0.5;
            py += vy * 0.5;
            if (py > H - 50 || px > W || px < 0) break;
            if (i % 2 === 0) {
              c.beginPath();
              c.arc(px, py, 3, 0, Math.PI * 2);
              c.fill();
            }
          }
        }

        // power meter
        const pct = Math.min(1, dist / 260);
        c.fillStyle = 'rgba(36,27,15,0.2)';
        c.fillRect(20, H - 80, 180, 12);
        c.fillStyle = pct > 0.7 ? '#ff3b57' : pct > 0.4 ? '#ffcc2b' : '#7bc47f';
        c.fillRect(20, H - 80, 180 * pct, 12);
        c.strokeStyle = '#241b0f';
        c.lineWidth = 2;
        c.strokeRect(20, H - 80, 180, 12);
        c.fillStyle = '#241b0f';
        c.font = '700 12px JetBrains Mono, monospace';
        c.textAlign = 'left';
        c.fillText(`POWER ${Math.round(pct * 100)}%`, 20, H - 90);
      }

      // Ammo & trail
      if (ammo) {
        if (!ammo.isStatic) {
          trail.push({ x: ammo.position.x, y: ammo.position.y, life: 20 });
        }
        for (let i = trail.length - 1; i >= 0; i--) {
          const t = trail[i];
          t.life--;
          if (t.life <= 0) { trail.splice(i, 1); continue; }
          c.globalAlpha = (t.life / 20) * 0.5;
          c.fillStyle = color;
          c.beginPath();
          c.arc(t.x, t.y, 10 * (t.life / 20), 0, Math.PI * 2);
          c.fill();
        }
        c.globalAlpha = 1;

        if (ammo.isStatic) {
          c.strokeStyle = '#3a1f0c';
          c.lineWidth = 4;
          c.beginPath();
          c.moveTo(slingX - 22, slingY - 22);
          c.lineTo(ammo.position.x - 4, ammo.position.y);
          c.moveTo(slingX + 22, slingY - 22);
          c.lineTo(ammo.position.x + 4, ammo.position.y);
          c.stroke();
        }

        drawCircleLetter(c, ammo.position.x, ammo.position.y, 22, playerLetter.toLowerCase(), color, '#241b0f', true);
      }

      // Hint
      if (ammo && ammo.isStatic && !aiming && shotsFired === 0) {
        c.fillStyle = 'rgba(36,27,15,0.8)';
        c.font = '700 18px Fraunces, serif';
        c.textAlign = 'center';
        c.fillText('click anywhere & drag where you want to shoot', W / 2, 60);
        c.font = '500 13px JetBrains Mono, monospace';
        c.fillText('longer drag = more power', W / 2, 82);
      }

      c.restore();

      raf = requestAnimationFrame(render);
    };
    render();

    const fallTimer = setInterval(checkFallen, 500);

    return () => {
      cancelAnimationFrame(raf);
      clearInterval(fallTimer);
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
        <span>Heartbreak Castle</span>
      </div>
      <div className="hud-right">
        Shots {shots} &nbsp;·&nbsp; {down} / {GOAL}
      </div>
      <div className="goal-banner">
        Shatter the heart. Smash {GOAL} word-blocks!
      </div>
      <canvas className="game-canvas" ref={canvasRef} />
      {toast && <div className="toast ok">{toast}</div>}
    </div>
  );
}
