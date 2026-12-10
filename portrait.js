/* Coachs "portrait" : photo illustrée animée (mâchoire, clignement, respiration) avec un maillage déformé en WebGL. Nécessite THREE (r128). */
(function (global) {
  "use strict";
  const T = global.THREE;
  const COACHES = {
    emma: { name: "Emily", src: "coach-emma.jpg", voice: "Aoede", mouth: { x: 0.497, y: 0.452, w: 0.167 }, eyes: [{ x: 0.40, y: 0.335, w: 0.055, h: 0.022 }, { x: 0.595, y: 0.335, w: 0.055, h: 0.022 }], chin: 0.55, focus: 0.42 },
    lucas: { name: "Jake", src: "coach-lucas.jpg", voice: "Charon", mouth: { x: 0.5, y: 0.482, w: 0.2 }, eyes: [{ x: 0.40, y: 0.346, w: 0.05, h: 0.02 }, { x: 0.60, y: 0.346, w: 0.05, h: 0.02 }], chin: 0.6, focus: 0.42 }
  };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

  function createPortrait(canvas, id, onReady) {
    const C = COACHES[id], M = C.mouth, NX = 30, NY = 40, JAW = 0.034;
    const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(2, global.devicePixelRatio || 1));
    const scene = new T.Scene(), camera = new T.OrthographicCamera(-1, 1, 1, -1, -10, 10);
    const grp = new T.Group(); scene.add(grp);
    let IA = 0.75, ready = false, failed = false;
    const pos = new Float32Array((NX + 1) * (NY + 1) * 3), uv = new Float32Array((NX + 1) * (NY + 1) * 2), idx = [];
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
      const k = j * (NX + 1) + i; uv[k * 2] = i / NX; uv[k * 2 + 1] = 1 - j / NY;
      if (i < NX && j < NY) { const a = k, b = k + 1, c = k + NX + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.BufferAttribute(pos, 3)); geo.setAttribute("uv", new T.BufferAttribute(uv, 2)); geo.setIndex(idx);
    const mat = new T.MeshBasicMaterial({ color: 0xffffff });
    const face = new T.Mesh(geo, mat); grp.add(face);
    /* intérieur de la bouche */
    const mc = document.createElement("canvas"); mc.width = 256; mc.height = 128; const g = mc.getContext("2d");
    const shape = () => { g.beginPath(); g.moveTo(16, 44); g.quadraticCurveTo(128, 22, 240, 44); g.bezierCurveTo(240, 104, 196, 120, 128, 120); g.bezierCurveTo(60, 120, 16, 104, 16, 44); g.closePath(); };
    g.save(); g.shadowColor = "rgba(160,60,72,.9)"; g.shadowBlur = 10; shape(); g.fillStyle = "#9c3a47"; g.fill(); g.restore();
    g.save(); g.translate(128, 76); g.scale(0.9, 0.82); g.translate(-128, -76); shape(); g.clip();
    const rg = g.createLinearGradient(0, 30, 0, 120); rg.addColorStop(0, "#4a1119"); rg.addColorStop(1, "#2a070c"); g.fillStyle = rg; g.fillRect(0, 0, 256, 128);
    g.fillStyle = "#f4efe9"; g.beginPath(); g.ellipse(128, 38, 96, 24, 0, 0, Math.PI); g.fill();
    g.fillStyle = "#c85a68"; g.beginPath(); g.ellipse(128, 124, 62, 30, 0, 0, 7); g.fill(); g.restore();
    const mtex = new T.CanvasTexture(mc);
    const mouthMesh = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: mtex, transparent: true, depthTest: false })); mouthMesh.position.z = 0.1; mouthMesh.visible = false; grp.add(mouthMesh);
    new T.TextureLoader().load(C.src, t => {
      t.minFilter = T.LinearFilter; t.generateMipmaps = false; mat.map = t; mat.needsUpdate = true;
      IA = t.image.width / t.image.height; ready = true; resize(); if (onReady) onReady(true);
    }, undefined, () => { failed = true; if (onReady) onReady(false); });

    const A = { mode: "idle", t: 0, nextBlink: 1.8, blT: 0, mouth: 0, mouthTarget: 0, mouthTimer: 0, pulse: 0, lvl: 0, lvlT: 0, tilt: 0, tiltT: 0, hop: 0, react: null, reactT: 0, wow: 0, tx: 0, ty: 0 };
    function setMode(m) { A.mode = m; }
    function react(k) { A.react = k; A.reactT = 0; }
    function pulse() { A.pulse = 1; }
    function setLevel(v) { A.lvl = clamp(v, 0, 1); A.lvlT = 0.18; }
    function mesh(o, b, wow) {
      for (let j = 0; j <= NY; j++) {
        const v = j / NY;
        for (let i = 0; i <= NX; i++) {
          const u = i / NX; let dy = 0;
          if (o > 0.003) {
            const gx = Math.exp(-Math.pow((u - M.x) / (M.w * 1.25), 2));
            dy += o * JAW * gx * smooth(M.y - 0.004, M.y + 0.03, v) * (1 - smooth(C.chin + 0.02, C.chin + 0.11, v));
            dy -= o * 0.004 * gx * smooth(M.y - 0.03, M.y - 0.006, v) * (1 - smooth(M.y - 0.006, M.y + 0.004, v));
          }
          if (b > 0.01 || wow > 0.01) for (let e = 0; e < C.eyes.length; e++) {
            const E = C.eyes[e], ex = Math.exp(-Math.pow((u - E.x) / (E.w * 1.3), 2)), ey = Math.exp(-Math.pow((v - E.y) / (E.h * 2.2), 2));
            dy += (-(v - E.y) * 0.9 * b + (v - E.y) * 0.12 * wow) * ex * ey;
          }
          const k = (j * (NX + 1) + i) * 3; pos[k] = (u - 0.5) * 2 * IA; pos[k + 1] = (0.5 - (v + dy)) * 2; pos[k + 2] = 0;
        }
      }
      geo.attributes.position.needsUpdate = true;
    }
    function update(dt) {
      A.t += dt; const t = A.t;
      A.nextBlink -= dt; if (A.nextBlink <= 0) { A.blT = 0.16; A.nextBlink = 2 + Math.random() * 3.2; }
      let b = 0; if (A.blT > 0) { A.blT -= dt; b = Math.sin(Math.PI * clamp(1 - A.blT / 0.16, 0, 1)); }
      if (A.react) { A.reactT += dt; const rt = A.reactT, k = A.react;
        if (k === "happy") A.hop = Math.max(A.hop, Math.sin(clamp(rt / 0.35, 0, 1) * Math.PI) * 0.02);
        if (k === "celebrate") A.hop = Math.abs(Math.sin(rt * 9)) * 0.03 * clamp(1 - rt / 1.4, 0, 1);
        A.tiltT = k === "oops" ? 0.04 : 0; A.wow = k === "wow" ? 1 : A.wow * 0.9;
        if (rt > (k === "celebrate" ? 1.4 : 0.7)) A.react = null;
      } else { A.hop *= 0.8; A.wow *= 0.85; A.tiltT = A.mode === "listening" ? 0.025 : A.mode === "thinking" ? -0.02 : 0; }
      A.tilt += (A.tiltT - A.tilt) * Math.min(1, dt * 6);
      if (A.mode === "speaking") {
        if (A.lvlT > 0) { A.lvlT -= dt; A.mouthTarget = A.lvl; }
        else {
          A.mouthTimer -= dt;
          if (A.mouthTimer <= 0) { A.mouthTarget = Math.random() < 0.18 ? 0.05 : 0.3 + Math.random() * 0.7; A.mouthTimer = 0.07 + Math.random() * 0.09; }
          if (A.pulse > 0) { A.mouthTarget = Math.max(A.mouthTarget, 0.9); A.pulse = Math.max(0, A.pulse - dt * 6); }
        }
      } else A.mouthTarget = A.react === "wow" ? 0.5 : 0;
      A.mouth += (A.mouthTarget - A.mouth) * Math.min(1, dt * 24);
      mesh(A.mouth, b, A.wow);
      const sp = A.mode === "speaking" ? Math.sin(t * 5.2) * 0.004 * A.mouth : 0;
      grp.rotation.z = Math.sin(t * 0.7) * 0.008 + A.tilt + (A.mode === "speaking" ? Math.sin(t * 2.1) * 0.006 : 0);
      grp.position.set(A.tx * 0.012 + (A.mode === "thinking" ? 0.012 : 0), Math.sin(t * 1.1) * 0.006 + A.hop + sp, 0);
      grp.scale.setScalar(1.02 + Math.sin(t * 1.1) * 0.003);
      const o = A.mouth;
      if (o > 0.14) {
        mouthMesh.visible = true;
        mouthMesh.position.set((M.x - 0.5) * 2 * IA, (0.5 - (M.y + o * JAW * 0.5)) * 2, 0.1);
        mouthMesh.scale.set(M.w * 2 * IA * 1.0 * (0.85 + 0.1 * o), Math.max(0.001, o * JAW * 2 * 1.35), 1);
      } else mouthMesh.visible = false;
    }
    function resize() {
      const w = canvas.clientWidth || 300, h = canvas.clientHeight || 300, a = w / h; renderer.setSize(w, h, false);
      let vw, vh; if (a >= IA) { vw = 2 * IA; vh = vw / a; } else { vh = 2; vw = vh * a; }
      const cy = clamp((0.5 - C.focus) * 2, -(1 - vh / 2), 1 - vh / 2);
      camera.left = -vw / 2; camera.right = vw / 2; camera.top = cy + vh / 2; camera.bottom = cy - vh / 2; camera.updateProjectionMatrix();
    }
    let last = performance.now(), raf = 0, running = true;
    function loop(now) { if (!running) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; if (ready && canvas.style.display !== "none") { update(dt); renderer.render(scene, camera); } raf = requestAnimationFrame(loop); }
    raf = requestAnimationFrame(loop);
    if (global.ResizeObserver) new ResizeObserver(resize).observe(canvas); else global.addEventListener("resize", resize);
    global.addEventListener("pointermove", e => { const r = canvas.getBoundingClientRect(); A.tx = clamp(((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2, -1, 1); }, { passive: true });
    return { setMode, react, pulse, setLevel, setColor() {}, setAccessories() {}, resize, get ready() { return ready; }, get failed() { return failed; }, _state: A, _update: update, _render: () => renderer.render(scene, camera) };
  }
  global.createPortrait = createPortrait; global.KIKO_COACHES = COACHES;
})(window);
