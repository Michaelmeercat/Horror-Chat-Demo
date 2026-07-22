'use strict';
/* ============================================================
   NEON RUSH — game.js
   3-lane synthwave hover-racer. Swipe to dodge, jump, slide.
   Collect gems, grab power-ups, unlock ships, chase the crown.
   ============================================================ */
(function () {

  const $ = (id) => document.getElementById(id);

  /* ---------------- persistence ---------------- */
  function lsGet(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, String(v)); } catch (e) { /* private mode */ } }

  /* ---------------- constants ---------------- */
  const LANES = [-2.2, 0, 2.2];
  const SPAWN_Z = -165;
  const KILL_Z = 10;
  const GRAVITY = 30;
  const JUMP_V = 10.4;
  const SLIDE_TIME = 0.58;
  const REVIVE_COST = 100;

  const SHIPS = [
    { name: 'VECTOR',  hull: '#22d3ee', accent: '#67e8f9', cost: 0 },
    { name: 'RASPBERRY', hull: '#f472b6', accent: '#fbcfe8', cost: 200 },
    { name: 'VOLT',    hull: '#a3e635', accent: '#d9f99d', cost: 500 },
    { name: 'SOLAR',   hull: '#fbbf24', accent: '#fed7aa', cost: 1200 },
    { name: 'PHANTOM', hull: '#c084fc', accent: '#e9d5ff', cost: 3000 },
  ];

  // world moods cycle as you travel: [skyTop, skyBottom, fog, grid]
  const WORLDS = [
    { top: [0.05, 0.01, 0.12], bot: [0.55, 0.10, 0.45], fog: [0.22, 0.05, 0.26], grid: [1.0, 0.25, 0.85] },
    { top: [0.01, 0.03, 0.10], bot: [0.08, 0.32, 0.52], fog: [0.06, 0.18, 0.30], grid: [0.25, 0.95, 1.0] },
    { top: [0.10, 0.03, 0.12], bot: [0.72, 0.24, 0.16], fog: [0.32, 0.11, 0.14], grid: [1.0, 0.55, 0.2] },
    { top: [0.01, 0.05, 0.04], bot: [0.04, 0.42, 0.28], fog: [0.04, 0.20, 0.15], grid: [0.35, 1.0, 0.55] },
  ];
  const WORLD_LEN = 650; // meters per mood

  /* ---------------- boot renderer ---------------- */
  let R;
  try {
    R = new Renderer($('gl'));
  } catch (e) {
    $('no-webgl').classList.remove('hidden');
    return;
  }
  const gl = R.gl;
  const sfx = new AudioEngine();

  /* ---------------- meshes ---------------- */
  const cube = new MeshBuilder().box(0, 0, 0, 1, 1, 1).build(gl);
  const gemMesh = new MeshBuilder().octahedron(0.34, 1.5).build(gl);
  const octMesh = new MeshBuilder().octahedron(0.5, 1).build(gl);
  const ballMesh = new MeshBuilder().sphere(1, 12, 8).build(gl);

  const hullMesh = new MeshBuilder()
    .box(0, 0, 0, 0.95, 0.30, 1.55)
    .box(0, 0.03, -0.92, 0.48, 0.20, 0.55)
    .box(-0.66, -0.02, 0.32, 0.52, 0.07, 0.85)
    .box(0.66, -0.02, 0.32, 0.52, 0.07, 0.85)
    .box(0, 0.28, 0.60, 0.06, 0.34, 0.5)
    .build(gl);
  const accentMesh = new MeshBuilder()
    .box(0, 0.23, -0.22, 0.30, 0.18, 0.58)
    .box(-0.94, -0.02, 0.32, 0.09, 0.11, 0.62)
    .box(0.94, -0.02, 0.32, 0.09, 0.11, 0.62)
    .build(gl);
  const glowMesh = new MeshBuilder()
    .box(-0.30, -0.02, 0.82, 0.24, 0.15, 0.2)
    .box(0.30, -0.02, 0.82, 0.24, 0.15, 0.2)
    .build(gl);

  // scrolling neon grid
  const gridPts = [];
  for (let z = 8; z >= -172; z -= 4) gridPts.push(-26, 0.015, z, 26, 0.015, z);
  for (let x = -26; x <= 26; x += 2) gridPts.push(x, 0.015, 8, x, 0.015, -172);
  const gridMesh = buildLines(gl, gridPts);

  /* ---------------- game state ---------------- */
  let state = 'menu'; // menu | play | pause | over
  let bank = parseInt(lsGet('nr_gems', '0'), 10) || 0;
  let best = parseInt(lsGet('nr_best', '0'), 10) || 0;
  let owned = (() => { try { return JSON.parse(lsGet('nr_owned', '[0]')); } catch (e) { return [0]; } })();
  let shipIdx = Math.min(parseInt(lsGet('nr_ship', '0'), 10) || 0, SHIPS.length - 1);
  if (!owned.includes(shipIdx)) shipIdx = 0;
  let seenTutorial = lsGet('nr_tut', '0') === '1';

  const player = {
    lane: 1, x: 0, jumpY: 0, vy: 0, grounded: true,
    slideT: 0, tilt: 0, alive: true,
    shield: false, magnetT: 0, boostT: 0, invulnT: 0,
  };

  let obstacles = [], gems = [], powerups = [], particles = [], buildings = [];
  let dist = 0, score = 0, runGems = 0, streak = 0, bestStreak = 0;
  let speed = 16, frontier = -26, bFrontier = -10;
  let powerClock = 0, reviveUsed = false, deathT = -1, timeScale = 1;
  let shake = 0, time = 0, newBest = false, tutT = 0, tutActions = 0;
  let hue = { top: [0, 0, 0], bot: [0, 0, 0], fog: [0, 0, 0], grid: [0, 0, 0] };

  const mult = () => (1 + Math.min(4, Math.floor(dist / 450))) * (player.boostT > 0 ? 2 : 1);
  const shipCol = () => hexRGB(SHIPS[shipIdx].hull);
  const shipAcc = () => hexRGB(SHIPS[shipIdx].accent);

  /* ---------------- helpers ---------------- */
  function lerp(a, b, t) { return a + (b - a) * t; }
  function mix3(o, a, b, t) { o[0] = lerp(a[0], b[0], t); o[1] = lerp(a[1], b[1], t); o[2] = lerp(a[2], b[2], t); return o; }
  function vibrate(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { } }

  function popup(text, cls, wx, wy, wz) {
    const p = R.project(wx, wy, wz);
    if (!p.visible) return;
    const el = document.createElement('div');
    el.className = 'popup ' + (cls || '');
    el.textContent = text;
    el.style.left = p.x + 'px';
    el.style.top = p.y + 'px';
    $('popups').appendChild(el);
    setTimeout(() => el.remove(), 950);
  }

  function flash(color) {
    const f = $('flash');
    f.style.background = color;
    f.classList.remove('go');
    void f.offsetWidth;
    f.classList.add('go');
  }

  function burst(x, y, z, color, n, spd, grav) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, b = Math.random() * Math.PI - Math.PI / 2;
      const v = spd * (0.4 + Math.random() * 0.8);
      particles.push({
        x, y, z,
        vx: Math.cos(a) * Math.cos(b) * v,
        vy: Math.sin(b) * v + spd * 0.3,
        vz: Math.sin(a) * Math.cos(b) * v,
        life: 0, max: 0.5 + Math.random() * 0.5,
        size: 0.08 + Math.random() * 0.14,
        color, grav: grav == null ? 18 : grav,
      });
    }
  }

  /* ---------------- spawning ---------------- */
  function addObstacle(kind, lane, z) {
    if (kind === 'bar') {
      obstacles.push({ kind, x: 0, z, hw: 3.7, hd: 0.35, y0: 1.15, y1: 2.35, passed: false });
    } else if (kind === 'block') {
      obstacles.push({ kind, x: LANES[lane], z, hw: 0.95, hd: 0.6, y0: 0, y1: 1.02, passed: false });
    } else { // wall
      obstacles.push({ kind, x: LANES[lane], z, hw: 0.95, hd: 0.45, y0: 0, y1: 2.9, passed: false });
    }
  }
  function addGem(lane, z, y) { gems.push({ x: LANES[lane], z, y: y == null ? 0.95 : y, vx: 0, vy: 0 }); }
  function addPower(lane, z) {
    const kinds = ['magnet', 'shield', 'boost'];
    powerups.push({ kind: kinds[(Math.random() * 3) | 0], x: LANES[lane], z, y: 1.15 });
  }

  const PATTERNS = [
    { tier: 0, w: 2, len: 18, fn(z) { const l = (Math.random() * 3) | 0; for (let i = 0; i < 7; i++) addGem(l, z - i * 2.4); } },
    { tier: 0, w: 2, len: 26, fn(z) { let l = (Math.random() * 3) | 0; for (let i = 0; i < 9; i++) { addGem(l, z - i * 2.8); if (i % 3 === 2) l = Math.max(0, Math.min(2, l + (Math.random() < 0.5 ? -1 : 1))); } } },
    { tier: 0, w: 3, len: 16, fn(z) { for (let l = 0; l < 3; l++) addObstacle('block', l, z - 4); for (let i = 0; i < 5; i++) addGem(1, z - 4 + (i - 2) * 1.7, 0.95 + Math.cos((i - 2) * 0.75) * 1.45); } },
    { tier: 0, w: 3, len: 14, fn(z) { const l = (Math.random() * 3) | 0; addObstacle('wall', l, z - 4); const o = l === 1 ? (Math.random() < 0.5 ? 0 : 2) : 1; for (let i = 0; i < 4; i++) addGem(o, z - 1 - i * 2.2); } },
    { tier: 1, w: 3, len: 16, fn(z) { addObstacle('bar', 0, z - 5); for (let i = 0; i < 4; i++) addGem(1, z - 2 - i * 2, 0.7); } },
    { tier: 1, w: 3, len: 16, fn(z) { const open = (Math.random() * 3) | 0; for (let l = 0; l < 3; l++) if (l !== open) addObstacle('wall', l, z - 5); for (let i = 0; i < 5; i++) addGem(open, z - 1 - i * 2.2); } },
    { tier: 1, w: 2, len: 26, fn(z) { for (let l = 0; l < 3; l++) addObstacle('block', l, z - 4); for (let l = 0; l < 3; l++) addObstacle('block', l, z - 13); addGem(1, z - 8.5); addGem(1, z - 17.5); } },
    { tier: 2, w: 3, len: 32, fn(z) { let l = Math.random() < 0.5 ? 0 : 2; for (let i = 0; i < 3; i++) { addObstacle('wall', l, z - 4 - i * 9); addObstacle('wall', l === 0 ? 1 : 1, z - 4 - i * 9); l = l === 0 ? 2 : 0; addGem(l, z - 6 - i * 9); } } },
    { tier: 2, w: 2, len: 26, fn(z) { addObstacle('bar', 0, z - 4); for (let l = 0; l < 3; l++) addObstacle('block', l, z - 14); for (let i = 0; i < 3; i++) addGem((Math.random() * 3) | 0, z - 7 - i * 2); } },
    { tier: 3, w: 2, len: 40, fn(z) {
        const o1 = (Math.random() * 3) | 0;
        for (let l = 0; l < 3; l++) if (l !== o1) addObstacle('wall', l, z - 4);
        for (let l = 0; l < 3; l++) addObstacle('block', l, z - 15);
        const o2 = (Math.random() * 3) | 0;
        for (let l = 0; l < 3; l++) if (l !== o2) addObstacle('wall', l, z - 26);
        addGem(o1, z - 6); addGem(1, z - 19, 1.0); addGem(o2, z - 28);
      } },
    { tier: 3, w: 2, len: 34, fn(z) { let l = Math.random() < 0.5 ? 0 : 2; for (let i = 0; i < 4; i++) { addObstacle('wall', l, z - 4 - i * 7.5); addGem(l === 0 ? 2 : 0, z - 5.5 - i * 7.5); l = l === 0 ? 2 : 0; } } },
  ];

  function spawnChunk() {
    const tier = Math.min(4, Math.floor(dist / 450));
    if (powerClock > 15) {
      powerClock = 0;
      const l = (Math.random() * 3) | 0;
      addPower(l, frontier - 6);
      addGem(l, frontier - 3); addGem(l, frontier - 9);
      frontier -= 14;
      return;
    }
    const pool = PATTERNS.filter(p => p.tier <= tier);
    let total = 0;
    for (const p of pool) total += p.w;
    let r = Math.random() * total, pick = pool[0];
    for (const p of pool) { r -= p.w; if (r <= 0) { pick = p; break; } }
    const gap = Math.max(12, 26 - tier * 3);
    pick.fn(frontier - gap);
    frontier -= gap + pick.len;
  }

  function spawnBuildings() {
    while (bFrontier > SPAWN_Z) {
      const gap = 5 + Math.random() * 9;
      for (const side of [-1, 1]) {
        if (Math.random() < 0.75) {
          buildings.push({
            x: side * (8.5 + Math.random() * 11),
            z: bFrontier - gap,
            w: 2.5 + Math.random() * 4,
            h: 3.5 + Math.random() * 14,
            d: 2.5 + Math.random() * 4,
          });
        }
      }
      bFrontier -= gap;
    }
  }

  /* ---------------- run lifecycle ---------------- */
  function resetRun() {
    obstacles = []; gems = []; powerups = []; particles = [];
    dist = 0; score = 0; runGems = 0; streak = 0; bestStreak = 0;
    speed = 16; frontier = -26; powerClock = 0;
    reviveUsed = false; deathT = -1; timeScale = 1; shake = 0; newBest = false;
    player.lane = 1; player.x = 0; player.jumpY = 0; player.vy = 0;
    player.grounded = true; player.slideT = 0; player.tilt = 0; player.alive = true;
    player.shield = false; player.magnetT = 0; player.boostT = 0; player.invulnT = 0;
  }

  function startGame() {
    resetRun();
    state = 'play';
    $('menu').classList.add('hidden');
    $('over').classList.add('hidden');
    $('hud').classList.remove('hidden');
    sfx.ensure();
    sfx.startMusic();
    if (!seenTutorial) { tutT = 6; tutActions = 0; $('tutorial').classList.remove('hidden'); }
    refreshHud(true);
  }

  function die() {
    player.alive = false;
    deathT = 0;
    timeScale = 0.18;
    shake = 1;
    sfx.crash();
    sfx.duckMusic();
    vibrate([60, 40, 120]);
    flash('rgba(255,40,60,0.35)');
    burst(player.x, 1 + player.jumpY, 0, shipCol(), 36, 9, 14);
    burst(player.x, 1 + player.jumpY, 0, [1, 0.7, 0.2], 22, 7, 10);
  }

  function showGameOver() {
    state = 'over';
    deathT = -1;
    sfx.stopMusic();
    sfx.gameOverSting();
    bank += runGems;
    lsSet('nr_gems', bank);
    const s = Math.floor(score);
    if (s > best) { best = s; newBest = true; lsSet('nr_best', best); }
    $('ov-score').textContent = s.toLocaleString();
    $('ov-best').textContent = best.toLocaleString();
    $('ov-new').classList.toggle('hidden', !newBest);
    $('ov-dist').textContent = Math.floor(dist) + 'm';
    $('ov-gems').textContent = '+' + runGems;
    $('ov-streak').textContent = 'x' + bestStreak;
    const canRevive = !reviveUsed && bank >= REVIVE_COST;
    $('btn-revive').classList.toggle('hidden', !canRevive);
    if (canRevive) $('rev-cost').textContent = REVIVE_COST;
    $('hud').classList.add('hidden');
    $('over').classList.remove('hidden');
  }

  function revive() {
    if (reviveUsed || bank < REVIVE_COST) return;
    reviveUsed = true;
    bank -= REVIVE_COST;
    lsSet('nr_gems', bank);
    obstacles = obstacles.filter(o => o.z < -55);
    player.alive = true;
    player.jumpY = 0; player.vy = 0; player.slideT = 0;
    player.invulnT = 2.5;
    deathT = -1; timeScale = 1;
    state = 'play';
    $('over').classList.add('hidden');
    $('hud').classList.remove('hidden');
    sfx.revive();
    sfx.startMusic();
    flash('rgba(80,255,180,0.25)');
    refreshHud(true);
  }

  /* ---------------- input ---------------- */
  function doLane(dir) {
    if (state !== 'play' || !player.alive) return;
    const n = Math.max(0, Math.min(2, player.lane + dir));
    if (n !== player.lane) { player.lane = n; sfx.lane(); tutAction(); }
  }
  function doJump() {
    if (state !== 'play' || !player.alive) return;
    if (player.grounded) {
      player.vy = JUMP_V; player.grounded = false; player.slideT = 0;
      sfx.jump(); tutAction();
      burst(player.x, 0.3, 0.5, hue.grid, 6, 3, 8);
    }
  }
  function doSlide() {
    if (state !== 'play' || !player.alive) return;
    if (!player.grounded) player.vy = Math.min(player.vy, -16); // fast-fall
    player.slideT = SLIDE_TIME;
    sfx.slide(); tutAction();
  }
  function tutAction() {
    if (tutT > 0 && ++tutActions >= 3) hideTutorial();
  }
  function hideTutorial() {
    tutT = 0;
    if (!seenTutorial) { seenTutorial = true; lsSet('nr_tut', '1'); }
    $('tutorial').classList.add('hidden');
  }

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    switch (e.code) {
      case 'ArrowLeft': case 'KeyA': doLane(-1); break;
      case 'ArrowRight': case 'KeyD': doLane(1); break;
      case 'ArrowUp': case 'KeyW': case 'Space': doJump(); e.preventDefault(); break;
      case 'ArrowDown': case 'KeyS': doSlide(); break;
      case 'KeyP': case 'Escape': if (state === 'play') pauseGame(); else if (state === 'pause') resumeGame(); break;
      case 'KeyM': toggleSound(); break;
      case 'Enter': if (state === 'menu') startGame(); break;
    }
  });

  let tStart = null;
  const ui = $('ui');
  ui.addEventListener('touchstart', (e) => {
    sfx.ensure();
    if (e.target.closest('button')) return;
    const t = e.changedTouches[0];
    tStart = { x: t.clientX, y: t.clientY, id: t.identifier, used: false };
  }, { passive: true });
  ui.addEventListener('touchmove', (e) => {
    if (!tStart || tStart.used) return;
    for (const t of e.changedTouches) {
      if (t.identifier !== tStart.id) continue;
      const dx = t.clientX - tStart.x, dy = t.clientY - tStart.y;
      if (Math.abs(dx) < 26 && Math.abs(dy) < 26) continue;
      tStart.used = true;
      if (Math.abs(dx) > Math.abs(dy)) doLane(dx > 0 ? 1 : -1);
      else if (dy < 0) doJump();
      else doSlide();
    }
  }, { passive: true });
  ui.addEventListener('touchend', () => { tStart = null; }, { passive: true });

  // mouse swipes for desktop testing
  let mStart = null;
  ui.addEventListener('mousedown', (e) => { if (!e.target.closest('button')) mStart = { x: e.clientX, y: e.clientY }; });
  ui.addEventListener('mouseup', (e) => {
    if (!mStart) return;
    const dx = e.clientX - mStart.x, dy = e.clientY - mStart.y;
    mStart = null;
    if (Math.abs(dx) < 24 && Math.abs(dy) < 24) return;
    if (Math.abs(dx) > Math.abs(dy)) doLane(dx > 0 ? 1 : -1);
    else if (dy < 0) doJump(); else doSlide();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state === 'play') pauseGame();
  });

  /* ---------------- pause / sound ---------------- */
  function pauseGame() {
    state = 'pause';
    sfx.stopMusic();
    $('pause').classList.remove('hidden');
  }
  function resumeGame() {
    state = 'play';
    sfx.ensure();
    sfx.startMusic();
    $('pause').classList.add('hidden');
    last = performance.now();
  }
  function toggleSound() {
    sfx.ensure();
    sfx.setEnabled(!sfx.enabled);
    for (const b of document.querySelectorAll('.btn-sound')) {
      b.textContent = sfx.enabled ? '🔊' : '🔇';
    }
  }

  /* ---------------- menu / ships ---------------- */
  function buildShipRow() {
    const row = $('ships');
    row.innerHTML = '';
    SHIPS.forEach((s, i) => {
      const b = document.createElement('button');
      b.className = 'ship';
      const isOwned = owned.includes(i);
      if (i === shipIdx) b.classList.add('sel');
      if (!isOwned) b.classList.add('locked');
      b.innerHTML = `<span class="swatch" style="background:${s.hull}"></span>` +
        `<span class="sname">${s.name}</span>` +
        (isOwned ? '' : `<span class="cost">◆${s.cost}</span>`);
      b.addEventListener('click', () => {
        sfx.ensure();
        if (owned.includes(i)) {
          shipIdx = i; lsSet('nr_ship', i); sfx.click(); buildShipRow();
        } else if (bank >= s.cost) {
          bank -= s.cost; lsSet('nr_gems', bank);
          owned.push(i); lsSet('nr_owned', JSON.stringify(owned));
          shipIdx = i; lsSet('nr_ship', i);
          sfx.power(); buildShipRow(); refreshMenu();
        } else {
          b.classList.remove('deny'); void b.offsetWidth; b.classList.add('deny');
          sfx.click();
        }
      });
      row.appendChild(b);
    });
  }

  function refreshMenu() {
    $('menu-best').textContent = best.toLocaleString();
    $('menu-gems').textContent = bank.toLocaleString();
  }

  function goMenu() {
    state = 'menu';
    sfx.stopMusic();
    resetRun();
    $('over').classList.add('hidden');
    $('pause').classList.add('hidden');
    $('hud').classList.add('hidden');
    $('tutorial').classList.add('hidden');
    refreshMenu();
    buildShipRow();
    $('menu').classList.remove('hidden');
  }

  /* ---------------- HUD ---------------- */
  let hudScore = -1, hudGems = -1, hudMult = -1;
  function refreshHud(force) {
    const s = Math.floor(score);
    if (force || s !== hudScore) { hudScore = s; $('hud-score').textContent = s.toLocaleString(); }
    if (force || runGems !== hudGems) { hudGems = runGems; $('hud-gems').textContent = runGems; }
    const m = mult();
    if (force || m !== hudMult) {
      hudMult = m;
      const el = $('hud-mult');
      el.textContent = 'x' + m;
      el.classList.toggle('hot', m >= 4);
    }
    setPowBar('pow-magnet', player.magnetT / 8);
    setPowBar('pow-shield', player.shield ? 1 : 0);
    setPowBar('pow-boost', player.boostT / 3);
  }
  function setPowBar(id, f) {
    const el = $(id);
    if (f > 0) {
      el.classList.remove('hidden');
      el.querySelector('i').style.transform = `scaleX(${Math.min(1, f)})`;
    } else el.classList.add('hidden');
  }

  /* ---------------- update ---------------- */
  function update(dt) {
    time += dt;
    const menuMode = state === 'menu';
    const dying = state === 'play' && deathT >= 0;
    if (dying) {
      deathT += dt;
      timeScale = lerp(timeScale, 0.05, dt * 2);
      if (deathT > 1.15) { showGameOver(); return; }
    }
    const wdt = dt * (menuMode ? 1 : timeScale);
    const spd = menuMode ? 9 : speed * (player.boostT > 0 ? 1.55 : 1);
    const dz = spd * wdt;

    if (!menuMode && player.alive) {
      dist += dz;
      speed = Math.min(42, 16 + dist * 0.013);
      score += dz * 1.35 * mult();
      powerClock += wdt;
      if (tutT > 0) { tutT -= dt; if (tutT <= 0) hideTutorial(); }
    }

    // world scroll
    frontier += dz;
    bFrontier += dz;
    for (const o of obstacles) o.z += dz;
    for (const g of gems) g.z += dz;
    for (const p of powerups) p.z += dz;
    for (const b of buildings) b.z += dz;
    obstacles = obstacles.filter(o => o.z < KILL_Z);
    powerups = powerups.filter(p => p.z < KILL_Z);
    buildings = buildings.filter(b => b.z < KILL_Z + 30);

    if (!menuMode && player.alive) {
      while (frontier > SPAWN_Z) spawnChunk();
    }
    spawnBuildings();

    // player physics
    const targetX = LANES[player.lane];
    player.x = lerp(player.x, targetX, Math.min(1, wdt * 11));
    player.tilt = lerp(player.tilt, (targetX - player.x) * -0.35, Math.min(1, wdt * 10));
    if (!player.grounded) {
      player.vy -= GRAVITY * wdt;
      player.jumpY += player.vy * wdt;
      if (player.jumpY <= 0) { player.jumpY = 0; player.grounded = true; player.vy = 0; }
    }
    if (player.slideT > 0) player.slideT -= wdt;
    if (player.magnetT > 0) player.magnetT -= wdt;
    if (player.boostT > 0) { player.boostT -= wdt; if (player.boostT <= 0) sfx.duckMusic(0.22, 0); }
    if (player.invulnT > 0) player.invulnT -= wdt;

    // gems: magnet pull, pickup, miss
    const px = player.x, pyC = 0.9 + player.jumpY;
    const kept = [];
    for (const g of gems) {
      if (player.magnetT > 0 && player.alive && !menuMode) {
        const dx = px - g.x, dy = pyC - g.y, dzz = 0 - g.z;
        const d = Math.hypot(dx, dy, dzz);
        if (d < 7) {
          const pull = 26 * wdt / Math.max(d, 0.4);
          g.x += dx * pull; g.y += dy * pull; g.z += dzz * pull;
        }
      }
      const d3 = Math.hypot(px - g.x, pyC - g.y, g.z);
      if (!menuMode && player.alive && d3 < 1.15) {
        runGems++;
        streak++;
        if (streak > bestStreak) bestStreak = streak;
        score += 50 * mult();
        sfx.gem(streak % 14);
        burst(g.x, g.y, g.z, [1, 0.9, 0.3], 6, 4, 10);
        if (streak > 0 && streak % 10 === 0) {
          popup('STREAK x' + streak + '!', 'gold', g.x, g.y + 0.6, g.z);
          vibrate(20);
        }
        continue;
      }
      if (g.z > 4) { if (!menuMode) streak = 0; continue; }
      kept.push(g);
    }
    gems = kept;

    // powerups
    const keptP = [];
    for (const p of powerups) {
      p.y = 1.15 + Math.sin(time * 3 + p.z) * 0.12;
      const d3 = Math.hypot(px - p.x, pyC - p.y, p.z);
      if (!menuMode && player.alive && d3 < 1.35) {
        if (p.kind === 'magnet') { player.magnetT = 8; popup('MAGNET!', 'cyan', p.x, p.y + 0.5, p.z); sfx.power(); }
        else if (p.kind === 'shield') { player.shield = true; popup('SHIELD!', 'cyan', p.x, p.y + 0.5, p.z); sfx.power(); }
        else { player.boostT = 3; popup('BOOST!', 'gold', p.x, p.y + 0.5, p.z); sfx.boost(); sfx.duckMusic(0.1, 3); }
        burst(p.x, p.y, p.z, [0.6, 1, 1], 12, 5, 6);
        vibrate(30);
        continue;
      }
      if (p.z < KILL_Z) keptP.push(p);
    }
    powerups = keptP;

    // collisions + near-miss
    if (!menuMode && player.alive) {
      const pyMin = player.jumpY + 0.12;
      const pyMax = player.jumpY + (player.slideT > 0 ? 0.72 : 1.32);
      for (const o of obstacles) {
        if (o.z > -3 && o.z < 3) {
          const hitX = Math.abs(o.x - px) < o.hw + 0.5;
          const hitZ = Math.abs(o.z) < o.hd + 0.75;
          const hitY = pyMin < o.y1 && pyMax > o.y0;
          if (hitX && hitZ && hitY) {
            if (player.boostT > 0 || player.invulnT > 0) {
              o.z = 99; // smashed through
              score += 150 * mult();
              popup('SMASH!', 'gold', o.x, 1.4, o.z);
              burst(o.x, 1.2, 0, hue.grid, 16, 8, 12);
              shake = Math.max(shake, 0.35);
              sfx.nearMiss();
            } else if (player.shield) {
              player.shield = false;
              o.z = 99;
              popup('SHIELD DOWN', 'cyan', px, 1.8, 0);
              burst(px, 1.2, 0, [0.4, 0.9, 1], 20, 7, 8);
              player.invulnT = 1.2;
              shake = Math.max(shake, 0.4);
              sfx.shieldPop();
              vibrate(50);
            } else {
              die();
            }
            break;
          }
        }
        // near-miss / trick bonuses once obstacle is behind the player
        if (!o.passed && o.z - o.hd > 1.2) {
          o.passed = true;
          if (o.kind === 'bar' && player.slideT > 0) {
            score += 100 * mult(); popup('SLICK!', 'cyan', px, 1.6, 0);
          } else if (o.kind === 'block' && Math.abs(o.x - px) < o.hw + 0.5 && !player.grounded) {
            score += 100 * mult(); popup('AIR!', 'cyan', px, 1.9 + player.jumpY, 0);
          } else if (o.kind === 'wall') {
            const gapd = Math.abs(o.x - px) - (o.hw + 0.5);
            if (gapd > 0 && gapd < 0.75) {
              score += 100 * mult(); popup('CLOSE!', 'gold', px, 1.7, 0);
              sfx.nearMiss();
            }
          }
        }
      }
    }

    // particles
    const keptPar = [];
    for (const p of particles) {
      p.life += dt;
      if (p.life < p.max) {
        p.vy -= p.grav * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt + dz * 0.4;
        if (p.y < 0.05) { p.y = 0.05; p.vy *= -0.4; }
        keptPar.push(p);
      }
    }
    particles = keptPar;

    // engine trail
    if (player.alive && !menuMode && Math.random() < wdt * 40) {
      particles.push({
        x: player.x + (Math.random() - 0.5) * 0.5, y: 0.55 + player.jumpY, z: 1,
        vx: 0, vy: 0.5, vz: 6 + Math.random() * 4,
        life: 0, max: 0.35, size: 0.07 + (player.boostT > 0 ? 0.09 : 0),
        color: player.boostT > 0 ? [1, 0.6, 0.15] : shipAcc(), grav: 0,
      });
    }

    shake = Math.max(0, shake - dt * 2.2);

    // world mood blend
    const wPos = dist / WORLD_LEN;
    const wi = Math.floor(wPos) % WORLDS.length;
    const wj = (wi + 1) % WORLDS.length;
    const wt = Math.min(1, Math.max(0, (wPos - Math.floor(wPos) - 0.75) * 4));
    mix3(hue.top, WORLDS[wi].top, WORLDS[wj].top, wt);
    mix3(hue.bot, WORLDS[wi].bot, WORLDS[wj].bot, wt);
    mix3(hue.fog, WORLDS[wi].fog, WORLDS[wj].fog, wt);
    mix3(hue.grid, WORLDS[wi].grid, WORLDS[wj].grid, wt);

    if (state === 'play') refreshHud(false);
  }

  /* ---------------- render ---------------- */
  function render() {
    const menuMode = state === 'menu';
    const spdN = (speed - 16) / 26;
    const sx = (Math.random() - 0.5) * shake * 0.5;
    const sy = (Math.random() - 0.5) * shake * 0.35;
    const eye = menuMode
      ? [Math.sin(time * 0.25) * 2.2, 2.6 + Math.sin(time * 0.7) * 0.15, 6.8]
      : [player.x * 0.55 + sx, 3.05 + sy + player.jumpY * 0.18, 6.4];
    const tgt = menuMode
      ? [0, 1.2, -6]
      : [player.x * 0.78, 1.05 + player.jumpY * 0.3, -8];
    const fov = 60 + spdN * 14 + (player.boostT > 0 ? 8 : 0);

    R.fogColor = hue.fog;
    R.begin(eye, tgt, fov, time, hue.top, hue.bot);

    // road
    R.drawAt(cube, [0.05, 0.03, 0.09], 0, -0.06, -75, 0, 0, 0, 7.8, 0.12, 190);
    // neon grid, scrolled
    m4Compose(R.model, 0, 0, (dist % 4), 0, 0, 0, 1, 1, 1);
    R.draw(gridMesh, R.model, hue.grid, 1, 0.5);
    // edge rails + lane guides
    R.drawAt(cube, hue.grid, -3.75, 0.05, -75, 0, 0, 0, 0.14, 0.1, 190, 1, 0.9);
    R.drawAt(cube, hue.grid, 3.75, 0.05, -75, 0, 0, 0, 0.14, 0.1, 190, 1, 0.9);
    R.drawAt(cube, hue.grid, -1.1, 0.01, -75, 0, 0, 0, 0.05, 0.02, 190, 1, 0.35);
    R.drawAt(cube, hue.grid, 1.1, 0.01, -75, 0, 0, 0, 0.05, 0.02, 190, 1, 0.35);

    // buildings
    for (const b of buildings) {
      R.drawAt(cube, [0.09, 0.05, 0.16], b.x, b.h / 2, b.z, 0, 0, 0, b.w, b.h, b.d);
      R.drawAt(cube, hue.grid, b.x, b.h + 0.06, b.z, 0, 0, 0, b.w + 0.15, 0.12, b.d + 0.15, 1);
    }

    // obstacles
    for (const o of obstacles) {
      if (o.z > 9 || o.z < -170) continue;
      if (o.kind === 'bar') {
        R.drawAt(cube, [0.95, 0.2, 0.4], 0, (o.y0 + o.y1) / 2, o.z, 0, 0, 0, 7.4, o.y1 - o.y0, 0.7, 0.25);
        R.drawAt(cube, [0.4, 0.1, 0.3], -3.55, o.y1 / 2, o.z, 0, 0, 0, 0.35, o.y1, 0.5);
        R.drawAt(cube, [0.4, 0.1, 0.3], 3.55, o.y1 / 2, o.z, 0, 0, 0, 0.35, o.y1, 0.5);
        R.drawAt(cube, hue.grid, 0, o.y0 + 0.04, o.z, 0, 0, 0, 7.4, 0.08, 0.74, 1);
      } else if (o.kind === 'block') {
        R.drawAt(cube, [0.9, 0.3, 0.15], o.x, o.y1 / 2, o.z, 0, 0, 0, 1.9, o.y1, 1.2, 0.2);
        R.drawAt(cube, [1, 0.8, 0.3], o.x, o.y1 + 0.04, o.z, 0, 0, 0, 1.94, 0.08, 1.24, 1);
      } else {
        R.drawAt(cube, [0.55, 0.12, 0.75], o.x, o.y1 / 2, o.z, 0, 0, 0, 1.9, o.y1, 0.9, 0.15);
        R.drawAt(cube, [1, 0.3, 0.9], o.x, o.y1 / 2, o.z, 0, 0, 0, 1.98, o.y1 - 0.3, 0.6, 0.8, 0.35);
      }
    }

    // gems
    for (const g of gems) {
      if (g.z > 9 || g.z < -170) continue;
      R.drawAt(gemMesh, [1, 0.85, 0.25], g.x, g.y + Math.sin(time * 4 + g.z * 0.5) * 0.08, g.z, 0, time * 3 + g.z, 0, 1, 1, 1, 0.75);
    }

    // powerups
    for (const p of powerups) {
      if (p.z > 9 || p.z < -170) continue;
      const c = p.kind === 'magnet' ? [1, 0.3, 0.7] : p.kind === 'shield' ? [0.35, 0.85, 1] : [1, 0.55, 0.15];
      R.drawAt(octMesh, c, p.x, p.y, p.z, time * 2, time * 2.6, 0, 1, 1, 1, 0.85);
      R.drawAt(ballMesh, c, p.x, p.y, p.z, 0, 0, 0, 0.55, 0.55, 0.55, 0.9, 0.18);
    }

    // ship
    if (player.alive || state === 'menu' || state === 'pause') {
      const bob = Math.sin(time * 6) * 0.05;
      const py = 0.62 + bob + player.jumpY;
      const pitch = player.grounded
        ? (player.slideT > 0 ? 0.35 : 0)
        : Math.max(-0.45, Math.min(0.4, -player.vy * 0.045));
      const squash = player.slideT > 0 ? 0.55 : 1;
      const blink = player.invulnT > 0 && Math.floor(time * 12) % 2 === 0;
      if (!blink) {
        m4Compose(R.model, player.x, py, 0, pitch, 0, player.tilt, 1, squash, 1);
        R.draw(hullMesh, R.model, shipCol(), 0.12);
        R.draw(accentMesh, R.model, shipAcc(), 0.55);
        const pulse = 0.75 + Math.sin(time * 20) * 0.25 + (player.boostT > 0 ? 0.6 : 0);
        R.draw(glowMesh, R.model, player.boostT > 0 ? [1, 0.6, 0.15] : shipAcc(), 1, Math.min(1, pulse));
      }
      if (player.shield) {
        R.drawAt(ballMesh, [0.4, 0.9, 1], player.x, py + 0.25, 0, 0, time * 1.5, 0, 1.5, 1.1, 1.9, 0.9, 0.16);
      }
    }

    // particles
    for (const p of particles) {
      const f = 1 - p.life / p.max;
      R.drawAt(octMesh, p.color, p.x, p.y, p.z, p.life * 6, p.life * 8, 0, p.size * f + 0.02, p.size * f + 0.02, p.size * f + 0.02, 1, f);
    }
  }

  /* ---------------- main loop ---------------- */
  let last = performance.now();
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (state === 'pause') return;
    update(dt);
    render();
  }

  /* ---------------- wire UI ---------------- */
  $('btn-play').addEventListener('click', () => { sfx.ensure(); sfx.click(); startGame(); });
  $('btn-pause').addEventListener('click', () => { sfx.click(); pauseGame(); });
  $('btn-resume').addEventListener('click', () => { sfx.click(); resumeGame(); });
  $('btn-restart').addEventListener('click', () => { sfx.click(); startGame(); });
  $('btn-restart2').addEventListener('click', () => { sfx.click(); startGame(); });
  $('btn-menu').addEventListener('click', () => { sfx.click(); goMenu(); });
  $('btn-menu2').addEventListener('click', () => { sfx.click(); goMenu(); });
  $('btn-revive').addEventListener('click', () => { sfx.ensure(); revive(); });
  for (const b of document.querySelectorAll('.btn-sound')) {
    b.textContent = sfx.enabled ? '🔊' : '🔇';
    b.addEventListener('click', toggleSound);
  }

  window.addEventListener('resize', () => R.resize());
  document.addEventListener('contextmenu', (e) => e.preventDefault());

  goMenu();
  requestAnimationFrame(loop);
})();
