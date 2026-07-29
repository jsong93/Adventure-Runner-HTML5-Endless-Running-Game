"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Mode = "menu" | "playing" | "paused" | "over";
type Obstacle = { x: number; y: number; w: number; h: number; kind: "rock" | "pillar" | "arch" };
type Coin = { x: number; y: number; taken: boolean; phase: number };
type World = {
  mode: Mode; last: number; distance: number; score: number; coins: number; speed: number;
  spawnAt: number; playerY: number; velocityY: number; jumps: number; slideUntil: number;
  obstacles: Obstacle[]; pickups: Coin[]; sparks: { x: number; y: number; life: number }[];
};

const W = 1280;
const H = 720;
const GROUND = 584;
const PLAYER_X = 254;

function initialWorld(mode: Mode = "menu"): World {
  return {
    mode, last: 0, distance: 0, score: 0, coins: 0, speed: 390, spawnAt: 900,
    playerY: GROUND - 84, velocityY: 0, jumps: 0, slideUntil: 0,
    obstacles: [], pickups: [], sparks: [],
  };
}

function rr(min: number, max: number) { return min + Math.random() * (max - min); }

export default function Game() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const worldRef = useRef<World>(initialWorld());
  const [mode, setMode] = useState<Mode>("menu");
  const [score, setScore] = useState(0);
  const [coins, setCoins] = useState(0);
  const [best, setBest] = useState(0);

  useEffect(() => {
    setBest(Number(localStorage.getItem("adventure-runner-best") || 0));
  }, []);

  const start = useCallback(() => {
    worldRef.current = initialWorld("playing");
    setScore(0); setCoins(0); setMode("playing");
  }, []);

  const jump = useCallback(() => {
    const w = worldRef.current;
    if (w.mode === "menu" || w.mode === "over") { start(); return; }
    if (w.mode !== "playing" || w.jumps >= 2) return;
    w.velocityY = w.jumps === 0 ? -820 : -720;
    w.jumps++;
    for (let i = 0; i < 5; i++) w.sparks.push({ x: PLAYER_X + rr(0, 30), y: w.playerY + 76, life: rr(.3, .6) });
  }, [start]);

  const slide = useCallback(() => {
    const w = worldRef.current;
    if (w.mode === "playing" && w.jumps === 0) w.slideUntil = performance.now() + 620;
  }, []);

  const togglePause = useCallback(() => {
    const w = worldRef.current;
    if (w.mode === "playing") { w.mode = "paused"; setMode("paused"); }
    else if (w.mode === "paused") { w.mode = "playing"; w.last = performance.now(); setMode("playing"); }
  }, []);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (["Space", "ArrowUp", "ArrowDown"].includes(e.code)) e.preventDefault();
      if (["Space", "ArrowUp", "KeyW"].includes(e.code)) jump();
      if (["ArrowDown", "KeyS"].includes(e.code)) slide();
      if (["Escape", "KeyP"].includes(e.code)) togglePause();
    };
    window.addEventListener("keydown", down);
    return () => window.removeEventListener("keydown", down);
  }, [jump, slide, togglePause]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    let frame = 0;

    function spawn(w: World) {
      const kind = (["rock", "pillar", "arch"] as const)[Math.floor(Math.random() * 3)];
      const data = kind === "rock" ? { y: GROUND - 58, wi: 62, he: 58 }
        : kind === "pillar" ? { y: GROUND - 104, wi: 54, he: 104 }
        : { y: GROUND - 124, wi: 76, he: 44 };
      w.obstacles.push({ x: W + 40, y: data.y, w: data.wi, h: data.he, kind });
      const baseX = W + 170;
      const arc = Math.random() > .45;
      for (let i = 0; i < 5; i++) {
        w.pickups.push({ x: baseX + i * 46, y: GROUND - (arc ? 105 + Math.sin(i / 4 * Math.PI) * 95 : 72), taken: false, phase: Math.random() * 6 });
      }
      w.spawnAt = rr(550, 850);
    }

    function endGame(w: World) {
      w.mode = "over";
      const finalScore = Math.floor(w.distance + w.coins * 25);
      const newBest = Math.max(Number(localStorage.getItem("adventure-runner-best") || 0), finalScore);
      localStorage.setItem("adventure-runner-best", String(newBest));
      setScore(finalScore); setCoins(w.coins); setBest(newBest); setMode("over");
    }

    function update(w: World, dt: number, now: number) {
      if (w.mode !== "playing") return;
      w.speed = Math.min(690, 390 + w.distance * .12);
      w.distance += w.speed * dt * .02;
      w.spawnAt -= w.speed * dt;
      if (w.spawnAt <= 0) spawn(w);
      w.velocityY += 2050 * dt;
      w.playerY += w.velocityY * dt;
      if (w.playerY >= GROUND - 84) { w.playerY = GROUND - 84; w.velocityY = 0; w.jumps = 0; }
      const sliding = now < w.slideUntil;
      const py = sliding ? w.playerY + 37 : w.playerY;
      const ph = sliding ? 47 : 84;
      for (const o of w.obstacles) {
        o.x -= w.speed * dt;
        if (PLAYER_X + 52 > o.x && PLAYER_X + 10 < o.x + o.w && py + ph > o.y && py < o.y + o.h) endGame(w);
      }
      for (const c of w.pickups) {
        c.x -= w.speed * dt; c.phase += dt * 6;
        if (!c.taken && Math.hypot(c.x - (PLAYER_X + 30), c.y - (w.playerY + 40)) < 44) {
          c.taken = true; w.coins++;
          for (let i = 0; i < 7; i++) w.sparks.push({ x: c.x, y: c.y, life: rr(.25, .55) });
        }
      }
      w.obstacles = w.obstacles.filter(o => o.x > -120);
      w.pickups = w.pickups.filter(c => c.x > -50);
      for (const s of w.sparks) { s.life -= dt; s.x -= w.speed * dt * .18; s.y -= 55 * dt; }
      w.sparks = w.sparks.filter(s => s.life > 0);
      const currentScore = Math.floor(w.distance + w.coins * 25);
      if (Math.floor(w.distance) % 4 === 0) { setScore(currentScore); setCoins(w.coins); }
    }

    function rounded(x: number, y: number, width: number, height: number, r: number) {
      ctx.beginPath(); ctx.roundRect(x, y, width, height, r); ctx.closePath();
    }

    function draw(w: World, now: number) {
      const t = now / 1000;
      const scroll = w.distance * 4;
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, "#11132d"); sky.addColorStop(.52, "#49254d"); sky.addColorStop(1, "#ef7658");
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#ffd36b"; ctx.globalAlpha = .9; ctx.beginPath(); ctx.arc(1000, 235, 115, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      // distant mountain layers
      [[.08, "#28204a", 390], [.16, "#332146", 455], [.29, "#47243d", 515]].forEach(([rate, color, base], layer) => {
        ctx.fillStyle = color as string; ctx.beginPath(); ctx.moveTo(0, H);
        for (let x = -180; x <= W + 180; x += 170) {
          const xx = x - (scroll * (rate as number)) % 170;
          const peak = (base as number) - 80 - ((x / 170 + layer) % 3) * 28;
          ctx.lineTo(xx, base as number); ctx.lineTo(xx + 85, peak); ctx.lineTo(xx + 170, base as number);
        }
        ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      });
      // ruins
      ctx.fillStyle = "#3b273d";
      for (let i = -1; i < 9; i++) {
        const x = i * 210 - (scroll * .42) % 210;
        ctx.fillRect(x, 420 + (i % 2) * 35, 92, 164);
        ctx.fillRect(x - 14, 410 + (i % 2) * 35, 120, 18);
        ctx.fillStyle = "#17172d"; ctx.fillRect(x + 30, 465 + (i % 2) * 35, 30, 64); ctx.fillStyle = "#3b273d";
      }
      // teal wind trails
      ctx.strokeStyle = "rgba(83,224,193,.22)"; ctx.lineWidth = 6;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); for (let x = 0; x < W; x += 20) ctx.lineTo(x, 405 + i * 48 + Math.sin(x / 90 + t * 1.8 + i) * 13); ctx.stroke(); }
      // ground
      ctx.fillStyle = "#1b1830"; ctx.fillRect(0, GROUND, W, H - GROUND);
      ctx.fillStyle = "#d68a46"; ctx.fillRect(0, GROUND, W, 12);
      for (let x = -100; x < W + 100; x += 110) {
        const xx = x - (scroll % 110); ctx.fillStyle = x % 220 ? "#563448" : "#6d4048";
        ctx.fillRect(xx, GROUND + 13, 100, 50); ctx.strokeStyle = "#322036"; ctx.strokeRect(xx, GROUND + 13, 100, 50);
      }
      // coins
      for (const c of w.pickups) if (!c.taken) {
        const bob = Math.sin(c.phase) * 5;
        ctx.shadowColor = "#ffd45d"; ctx.shadowBlur = 18; ctx.fillStyle = "#f8c85a";
        ctx.beginPath(); ctx.arc(c.x, c.y + bob, 15, 0, 7); ctx.fill();
        ctx.shadowBlur = 0; ctx.strokeStyle = "#8a502e"; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = "#fff0a6"; ctx.fillRect(c.x - 2, c.y - 8 + bob, 4, 16);
      }
      // obstacles
      for (const o of w.obstacles) {
        ctx.fillStyle = o.kind === "arch" ? "#cc704a" : "#74404a";
        rounded(o.x, o.y, o.w, o.h, 7); ctx.fill(); ctx.strokeStyle = "#2b1b32"; ctx.lineWidth = 5; ctx.stroke();
        ctx.strokeStyle = "#e9a35b"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(o.x + 12, o.y + 12); ctx.lineTo(o.x + o.w - 12, o.y + o.h - 12); ctx.stroke();
      }
      // runner
      const sliding = now < w.slideUntil;
      ctx.save(); ctx.translate(PLAYER_X, sliding ? w.playerY + 39 : w.playerY);
      const bounce = w.jumps === 0 && !sliding && w.mode === "playing" ? Math.sin(t * 18) * 4 : 0;
      ctx.translate(0, bounce);
      ctx.strokeStyle = "#16162d"; ctx.lineCap = "round"; ctx.lineWidth = 14;
      if (sliding) { ctx.beginPath(); ctx.moveTo(18, 32); ctx.lineTo(62, 42); ctx.stroke(); ctx.beginPath(); ctx.moveTo(30, 36); ctx.lineTo(5, 50); ctx.stroke(); }
      else { const step = Math.sin(t * 18) * 18; ctx.beginPath(); ctx.moveTo(31, 57); ctx.lineTo(20 + step, 82); ctx.stroke(); ctx.beginPath(); ctx.moveTo(35, 58); ctx.lineTo(51 - step, 82); ctx.stroke(); }
      ctx.fillStyle = "#173f4b"; rounded(14, 19, 42, 46, 15); ctx.fill();
      ctx.fillStyle = "#53e0c1"; ctx.fillRect(16, 31, 37, 7);
      ctx.fillStyle = "#f8c85a"; ctx.beginPath(); ctx.arc(37, 14, 19, 0, 7); ctx.fill();
      ctx.fillStyle = "#171735"; rounded(22, 5, 31, 19, 7); ctx.fill(); ctx.fillStyle = "#53e0c1"; ctx.fillRect(42, 10, 6, 5);
      ctx.strokeStyle = "#ef7658"; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(18, 28); ctx.quadraticCurveTo(-16 - Math.sin(t * 8) * 8, 31, -29, 16); ctx.stroke();
      ctx.restore();
      // sparks
      ctx.fillStyle = "#65f2d3"; for (const s of w.sparks) { ctx.globalAlpha = Math.min(1, s.life * 3); ctx.fillRect(s.x, s.y, 6, 6); } ctx.globalAlpha = 1;
      // subtle vignette
      const vg = ctx.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 760);
      vg.addColorStop(.55, "transparent"); vg.addColorStop(1, "rgba(8,8,25,.48)"); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    }

    function loop(now: number) {
      const w = worldRef.current;
      const dt = Math.min(.032, (now - (w.last || now)) / 1000); w.last = now;
      update(w, dt, now); draw(w, now);
      frame = requestAnimationFrame(loop);
    }
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, []);

  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => { pointerStart.current = { x: e.clientX, y: e.clientY }; };
  const onPointerUp = (e: React.PointerEvent) => {
    const p = pointerStart.current; if (!p) return;
    const dy = e.clientY - p.y;
    if (dy > 44) slide(); else jump();
    pointerStart.current = null;
  };

  return (
    <main className="game-shell">
      <div className="topbar">
        <div className="brand"><span className="brand-mark">AR</span><span>ADVENTURE<br /><b>RUNNER</b></span></div>
        <div className="tagline">RUN · LEAP · GO BEYOND</div>
        <button className="icon-button" onClick={togglePause} aria-label={mode === "paused" ? "继续游戏" : "暂停游戏"}>
          {mode === "paused" ? "▶" : "Ⅱ"}
        </button>
      </div>
      <section className="game-frame" onPointerDown={onPointerDown} onPointerUp={onPointerUp}>
        <canvas ref={canvasRef} width={W} height={H} aria-label="Adventure Runner 游戏画面" />
        <div className="hud">
          <div><small>DISTANCE</small><strong>{Math.floor(score / 10).toString().padStart(4, "0")}<i>M</i></strong></div>
          <div className="coin-score"><span>◆</span><strong>{coins.toString().padStart(2, "0")}</strong></div>
          <div><small>SCORE</small><strong>{score.toString().padStart(5, "0")}</strong></div>
        </div>
        {mode === "menu" && <div className="overlay intro">
          <p className="eyebrow">THE LOST SUN TEMPLE</p>
          <h1>CHASE THE<br /><em>HORIZON</em></h1>
          <p className="lead">穿越失落遗迹，跃过危险陷阱，收集远古金币。<br />这条路没有终点——只有更远的地方。</p>
          <button className="play-button" onClick={start}><span>开始冒险</span><b>PLAY NOW</b></button>
          <div className="controls"><span>↑ / SPACE <b>跳跃 · 二段跳</b></span><span>↓ / S <b>滑行</b></span><span>P / ESC <b>暂停</b></span></div>
        </div>}
        {mode === "paused" && <div className="overlay modal">
          <p className="eyebrow">TAKE A BREATH</p><h2>旅程暂停</h2>
          <button className="play-button" onClick={togglePause}><span>继续奔跑</span><b>RESUME</b></button>
        </div>}
        {mode === "over" && <div className="overlay modal result">
          <p className="eyebrow">THE RUINS CLAIMED YOU</p><h2>本次旅程结束</h2>
          <div className="result-grid"><div><small>SCORE</small><b>{score}</b></div><div><small>BEST</small><b>{best}</b></div><div><small>COINS</small><b>{coins}</b></div></div>
          <button className="play-button" onClick={start}><span>再次挑战</span><b>RUN AGAIN</b></button>
        </div>}
        <button className="touch-button jump" onPointerDown={(e) => { e.stopPropagation(); jump(); }}>↑<small>JUMP</small></button>
        <button className="touch-button slide" onPointerDown={(e) => { e.stopPropagation(); slide(); }}>↓<small>SLIDE</small></button>
      </section>
      <footer><span>BEST RUN <b>{best.toString().padStart(5, "0")}</b></span><span className="status"><i /> EXPEDITION READY</span><span>v1.0 · HTML5</span></footer>
    </main>
  );
}
