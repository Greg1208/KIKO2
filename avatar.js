/* Kiko : coach 3D stylisé, entièrement généré par code (aucun fichier externe). Nécessite THREE (r128). */
(function (global) {
  "use strict";
  const T = global.THREE;

  function createKiko(canvas, opts) {
    opts = opts || {};
    const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(2, global.devicePixelRatio || 1));
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(30, 1, 0.1, 60);
    camera.position.set(0, 0.2, 8);

    scene.add(new T.HemisphereLight(0xffffff, 0x6677aa, 0.95));
    const key = new T.DirectionalLight(0xffffff, 0.85); key.position.set(2.5, 3.5, 5); scene.add(key);
    const rim = new T.DirectionalLight(0x7fe9ff, 0.7); rim.position.set(-3, 2, -3); scene.add(rim);

    const root = new T.Group(); scene.add(root);
    const bodyMat = new T.MeshStandardMaterial({ color: opts.color || 0x1fb5a8, roughness: 0.38, metalness: 0.05 });
    const lightMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, metalness: 0 });
    const visorMat = new T.MeshStandardMaterial({ color: 0x0b1430, roughness: 0.12, metalness: 0.35 });
    const glowMat = new T.MeshBasicMaterial({ color: 0x7fe9ff });

    /* tête */
    const head = new T.Group(); head.position.y = 0.95; root.add(head);
    const skull = new T.Mesh(new T.SphereGeometry(1, 48, 36), bodyMat); skull.scale.set(1.22, 1.0, 1.06); head.add(skull);
    const visor = new T.Mesh(new T.SphereGeometry(1, 48, 36), visorMat); visor.scale.set(1.0, 0.78, 0.5); visor.position.set(0, 0.02, 0.63); head.add(visor);
    for (const s of [-1, 1]) {
      const cup = new T.Mesh(new T.CylinderGeometry(0.3, 0.3, 0.24, 28), lightMat);
      cup.rotation.z = Math.PI / 2; cup.position.set(s * 1.25, 0, 0); head.add(cup);
      const cap2 = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.26, 24), bodyMat);
      cap2.rotation.z = Math.PI / 2; cap2.position.set(s * 1.27, 0, 0); head.add(cap2);
    }
    const stalk = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 0.42, 10), lightMat); stalk.position.set(0, 1.18, 0); head.add(stalk);
    const bulbMat = new T.MeshBasicMaterial({ color: 0x7fe9ff });
    const bulb = new T.Mesh(new T.SphereGeometry(0.13, 20, 16), bulbMat); bulb.position.set(0, 1.46, 0); head.add(bulb);

    /* visage dessiné sur une texture, posé sur la visière */
    const fc = document.createElement("canvas"); fc.width = 512; fc.height = 384;
    const fx = fc.getContext("2d");
    const faceTex = new T.CanvasTexture(fc); faceTex.anisotropy = 4;
    const face = new T.Mesh(new T.PlaneGeometry(1.7, 1.275), new T.MeshBasicMaterial({ map: faceTex, transparent: true }));
    face.position.set(0, 0.03, 1.145); head.add(face);

    /* corps, mains, ombre */
    const body = new T.Mesh(new T.SphereGeometry(1, 40, 30), bodyMat); body.scale.set(0.82, 0.88, 0.7); body.position.y = -0.85; root.add(body);
    const belly = new T.Mesh(new T.SphereGeometry(1, 32, 24), lightMat); belly.scale.set(0.5, 0.55, 0.3); belly.position.set(0, -0.82, 0.5); root.add(belly);
    const hands = [];
    for (const s of [-1, 1]) {
      const h = new T.Mesh(new T.SphereGeometry(0.21, 24, 18), lightMat); h.position.set(s * 1.0, -0.75, 0.2); root.add(h); hands.push(h);
    }
    const shCv = document.createElement("canvas"); shCv.width = shCv.height = 64;
    const sx = shCv.getContext("2d"); const g = sx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, "rgba(0,0,0,.45)"); g.addColorStop(1, "rgba(0,0,0,0)"); sx.fillStyle = g; sx.fillRect(0, 0, 64, 64);
    const shadow = new T.Mesh(new T.PlaneGeometry(2.6, 2.6), new T.MeshBasicMaterial({ map: new T.CanvasTexture(shCv), transparent: true, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.95; scene.add(shadow);

    /* accessoires */
    const acc = new T.Group(); root.add(acc);
    const mk = (geo, color) => new T.Mesh(geo, new T.MeshStandardMaterial({ color, roughness: 0.5 }));
    const ACC = {
      cap() { const g2 = new T.Group();
        const dome = mk(new T.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), 0xe5484d); dome.scale.set(1.26, 0.62, 1.1); dome.position.set(0, 0.6, 0); g2.add(dome);
        const brim = mk(new T.BoxGeometry(1.5, 0.07, 0.7), 0xc23a3e); brim.position.set(0, 0.62, 1.05); g2.add(brim); head.add(g2); return g2; },
      chef() { const g2 = new T.Group();
        const band = mk(new T.CylinderGeometry(0.85, 0.9, 0.3, 28), 0xffffff); band.position.set(0, 0.88, 0); g2.add(band);
        const top = mk(new T.SphereGeometry(0.85, 24, 18), 0xffffff); top.scale.set(1, 0.8, 1); top.position.set(0, 1.35, 0); g2.add(top); head.add(g2); return g2; },
      glasses() { const g2 = new T.Group();
        for (const s of [-1, 1]) { const r = mk(new T.TorusGeometry(0.27, 0.035, 10, 32), 0x222a44); r.position.set(s * 0.36, 0.1, 1.2); g2.add(r); }
        const br = mk(new T.BoxGeometry(0.2, 0.035, 0.035), 0x222a44); br.position.set(0, 0.12, 1.2); g2.add(br); head.add(g2); return g2; },
      tie() { const g2 = new T.Group();
        const knot = mk(new T.BoxGeometry(0.2, 0.16, 0.12), 0x2f5bd8); knot.position.set(0, -0.36, 0.72); g2.add(knot);
        const blade = mk(new T.BoxGeometry(0.2, 0.5, 0.06), 0x3a6bf0); blade.position.set(0, -0.68, 0.83); g2.add(blade); root.add(g2); return g2; },
      headset() { const g2 = new T.Group();
        const arc = mk(new T.TorusGeometry(1.26, 0.06, 10, 40, Math.PI), 0x222a44); arc.position.set(0, 0.05, 0); g2.add(arc);
        const boom = mk(new T.CylinderGeometry(0.03, 0.03, 0.8, 8), 0x222a44); boom.position.set(1.3, -0.35, 0.45); boom.rotation.set(0.9, 0, 0.1); g2.add(boom);
        const mic = mk(new T.SphereGeometry(0.09, 12, 10), 0xe5484d); mic.position.set(1.3, -0.62, 0.78); g2.add(mic); head.add(g2); return g2; },
      pack() { const g2 = new T.Group();
        const p = mk(new T.BoxGeometry(1.0, 1.2, 0.45), 0xffb703); p.position.set(0, -0.8, -0.65); g2.add(p); root.add(g2); return g2; },
      crown() { const g2 = new T.Group();
        const ring = mk(new T.CylinderGeometry(0.62, 0.7, 0.28, 24), 0xffc93c); ring.position.set(0, 1.12, 0); g2.add(ring);
        for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, c = mk(new T.ConeGeometry(0.13, 0.36, 8), 0xffc93c); c.position.set(Math.sin(a) * 0.62, 1.4, Math.cos(a) * 0.62); g2.add(c); const j = mk(new T.SphereGeometry(0.06, 8, 8), [0xe5484d, 0x3a6bf0, 0x2fd18b][i % 3]); j.position.set(Math.sin(a) * 0.66, 1.1, Math.cos(a) * 0.66); g2.add(j); }
        head.add(g2); return g2; },
      wizard() { const g2 = new T.Group();
        const brim = mk(new T.CylinderGeometry(1.0, 1.0, 0.06, 28), 0x5b3fd1); brim.position.set(0, 1.0, 0); g2.add(brim);
        const cone = mk(new T.ConeGeometry(0.66, 1.05, 24), 0x6d4df2); cone.position.set(0.05, 1.52, 0); cone.rotation.z = -0.12; g2.add(cone);
        const st = mk(new T.SphereGeometry(0.11, 10, 8), 0xffd166); st.position.set(0.1, 1.45, 0.62); g2.add(st);
        head.add(g2); return g2; },
      halo() { const g2 = new T.Group();
        const m = new T.Mesh(new T.TorusGeometry(0.55, 0.06, 12, 36), new T.MeshStandardMaterial({ color: 0xffe27a, emissive: 0xffc93c, emissiveIntensity: 0.9, roughness: 0.3 }));
        m.rotation.x = Math.PI / 2; m.position.set(0, 1.55, 0); g2.add(m); head.add(g2); return g2; },
      shades() { const g2 = new T.Group();
        for (const s of [-1, 1]) { const fr = mk(new T.BoxGeometry(0.62, 0.34, 0.07), 0xff7a59); fr.position.set(s * 0.38, 0.1, 1.22); g2.add(fr); const ln = new T.Mesh(new T.BoxGeometry(0.5, 0.24, 0.08), new T.MeshStandardMaterial({ color: 0x2a3f9e, emissive: 0x1a2a7a, emissiveIntensity: 0.8, roughness: 0.2 })); ln.position.set(s * 0.38, 0.1, 1.25); g2.add(ln); }
        const br = mk(new T.BoxGeometry(0.2, 0.05, 0.06), 0xff7a59); br.position.set(0, 0.16, 1.22); g2.add(br); head.add(g2); return g2; },
      bowtie() { const g2 = new T.Group();
        for (const s of [-1, 1]) { const w = mk(new T.ConeGeometry(0.2, 0.38, 4), 0xe5484d); w.rotation.z = s * Math.PI / 2; w.position.set(s * 0.2, -0.4, 0.78); g2.add(w); }
        const k = mk(new T.SphereGeometry(0.09, 10, 8), 0xb3262b); k.position.set(0, -0.4, 0.8); g2.add(k); root.add(g2); return g2; },
      scarf() { const g2 = new T.Group();
        const r = mk(new T.TorusGeometry(0.8, 0.14, 12, 32), 0x2f9e8f); r.rotation.x = Math.PI / 2; r.position.set(0, -0.46, 0); g2.add(r);
        const t = mk(new T.BoxGeometry(0.26, 0.7, 0.07), 0x2f9e8f); t.position.set(0.4, -0.85, 0.7); t.rotation.z = 0.12; g2.add(t); root.add(g2); return g2; },
      cape() { const g2 = new T.Group();
        const c = new T.Mesh(new T.CylinderGeometry(0.84, 1.12, 1.5, 28, 1, true, Math.PI - 1.15, 2.3), new T.MeshStandardMaterial({ color: 0xd7263d, roughness: 0.6, side: T.DoubleSide })); c.position.set(0, -0.82, 0); g2.add(c);
        const cl = mk(new T.SphereGeometry(0.1, 10, 8), 0xffc93c); cl.position.set(0, -0.2, 0.74); g2.add(cl); root.add(g2); return g2; }
    };
    let accNodes = [];
    function setAccessories(list) {
      accNodes.forEach(n => { if (n.parent) n.parent.remove(n); });
      accNodes = (list || []).filter(k => ACC[k]).map(k => ACC[k]());
      const tall = (list || []).some(k => k === "crown" || k === "wizard" || k === "halo"); stalk.visible = !tall; bulb.visible = !tall;
    }

    /* état d'animation */
    const A = { mode: "idle", t: 0, blink: 0, nextBlink: 2.2, lookX: 0, lookY: 0, tx: 0, ty: 0, happy: 0, brow: 0, wow: 0, hop: 0, spin: 0,
                mouth: 0, mouthTarget: 0, mouthTimer: 0, lvl: 0, lvlT: 0, tilt: 0, pulse: 0, react: null, reactT: 0 };

    function setMode(m) { A.mode = m; }
    function react(kind) {
      A.react = kind; A.reactT = 0;
      if (kind === "celebrate") { A.spin = 1; A.hop = 1; }
      if (kind === "happy") A.hop = 0.6;
    }
    function setLevel(v) { A.lvl = Math.max(0, Math.min(1, v)); A.lvlT = 0.18; }
    function pulse() { A.pulse = 1; }
    function setColor(hex) { bodyMat.color.set(hex); }

    function drawFace() {
      const w = 512, h = 384; fx.clearRect(0, 0, w, h);
      const cyan = A.mode === "listening" ? "#9dffc9" : A.mode === "thinking" ? "#ffd27f" : "#8ff1ff";
      fx.save(); fx.shadowColor = cyan; fx.shadowBlur = 22; fx.fillStyle = cyan; fx.strokeStyle = cyan; fx.lineCap = "round"; fx.lineJoin = "round";
      const cx = 256, ey = 160 + A.lookY * 14;
      const open = 1 - A.blink;
      const grow = 1 + A.wow * 0.35 + (A.mode === "listening" ? 0.1 : 0);
      for (const s of [-1, 1]) {
        const ex = cx + s * 108 + A.lookX * 20;
        if (A.happy > 0.5) {
          fx.lineWidth = 17; fx.beginPath(); fx.arc(ex, ey + 22, 38, Math.PI * 1.1, Math.PI * 1.9); fx.stroke();
        } else {
          const ew = 40 * grow, eh = Math.max(5, 56 * grow * open);
          fx.beginPath(); fx.ellipse(ex, ey, ew, eh, 0, 0, Math.PI * 2); fx.fill();
          fx.shadowBlur = 0; fx.fillStyle = "rgba(10,20,50,.85)";
          fx.beginPath(); fx.ellipse(ex + A.lookX * 8, ey + A.lookY * 8, ew * 0.45, eh * 0.55, 0, 0, Math.PI * 2); fx.fill();
          fx.fillStyle = "#fff"; fx.beginPath(); fx.arc(ex - 9 + A.lookX * 8, ey - 14 * open + A.lookY * 8, 8, 0, Math.PI * 2); fx.fill();
          fx.fillStyle = cyan; fx.shadowBlur = 22;
        }
        /* sourcils */
        fx.lineWidth = 10; fx.beginPath();
        const by = ey - 74 - A.wow * 10 - (A.mode === "thinking" ? 8 : 0), tilt = -A.brow * 22 * s;
        fx.moveTo(ex - 34, by + tilt); fx.lineTo(ex + 34, by - tilt); fx.stroke();
      }
      /* joues */
      fx.shadowBlur = 0; fx.fillStyle = "rgba(255,120,150," + (0.25 + A.happy * 0.35) + ")";
      for (const s of [-1, 1]) { fx.beginPath(); fx.ellipse(cx + s * 160, 248, 28, 15, 0, 0, Math.PI * 2); fx.fill(); }
      /* bouche */
      fx.shadowBlur = 18; fx.shadowColor = cyan; fx.strokeStyle = cyan; fx.lineWidth = 12;
      const m = A.mouth, my = 292;
      if (m > 0.06) {
        const mw = 52 + m * 22 - A.wow * 12, mh = 8 + m * 46 + A.wow * 18;
        fx.fillStyle = "#06202a"; fx.beginPath(); fx.ellipse(cx, my + mh * 0.35, mw, mh, 0, 0, Math.PI * 2); fx.fill(); fx.stroke();
        fx.fillStyle = "rgba(255,110,140,.9)"; fx.shadowBlur = 0;
        fx.beginPath(); fx.ellipse(cx, my + mh * 0.85, mw * 0.5, mh * 0.35, 0, 0, Math.PI * 2); fx.fill();
      } else {
        const smile = 10 + A.happy * 26 + (A.mode === "listening" ? 6 : 0) - A.brow * (A.react === "oops" ? 10 : 0);
        fx.beginPath(); fx.moveTo(cx - 54, my); fx.quadraticCurveTo(cx, my + smile * 1.6, cx + 54, my); fx.stroke();
      }
      /* points de réflexion */
      if (A.mode === "thinking") {
        fx.shadowBlur = 0; fx.fillStyle = cyan;
        for (let i = 0; i < 3; i++) { const a = 0.4 + 0.6 * Math.max(0, Math.sin(A.t * 6 - i * 0.9)); fx.globalAlpha = a; fx.beginPath(); fx.arc(cx - 40 + i * 40, 352, 8, 0, Math.PI * 2); fx.fill(); }
        fx.globalAlpha = 1;
      }
      fx.restore(); faceTex.needsUpdate = true;
    }

    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    function update(dt) {
      A.t += dt; const t = A.t;
      /* clignement */
      A.nextBlink -= dt; if (A.nextBlink <= 0) { A.blink = 1; A.nextBlink = 1.8 + Math.random() * 3.2; }
      A.blink = Math.max(0, A.blink - dt * 7);
      /* réactions */
      if (A.react) {
        A.reactT += dt;
        const k = A.react, rt = A.reactT, dur = k === "celebrate" ? 2.2 : 1.4;
        A.happy = (k === "happy" || k === "celebrate") ? 1 : A.happy * 0.9;
        A.brow = k === "oops" ? 0.8 : k === "happy" || k === "celebrate" ? 0 : A.brow * 0.9;
        A.wow = k === "wow" ? 1 : A.wow * 0.9;
        if (rt > dur) { A.react = null; }
      } else { A.happy *= 0.85; A.brow *= 0.88; A.wow *= 0.85; if (A.happy < 0.05) A.happy = 0; }
      /* bouche */
      if (A.mode === "speaking" && A.lvlT > 0) { A.lvlT -= dt; A.mouthTarget = A.lvl; }
      else if (A.mode === "speaking") {
        A.mouthTimer -= dt;
        if (A.mouthTimer <= 0) { A.mouthTarget = Math.random() < 0.18 ? 0.05 : 0.3 + Math.random() * 0.7; A.mouthTimer = 0.07 + Math.random() * 0.09; }
        if (A.pulse > 0) { A.mouthTarget = Math.max(A.mouthTarget, 0.9); A.pulse = Math.max(0, A.pulse - dt * 6); }
      } else A.mouthTarget = A.react === "wow" ? 0.6 : 0;
      A.mouth += (A.mouthTarget - A.mouth) * Math.min(1, dt * 22);
      /* regard et tête */
      const wantX = A.mode === "thinking" ? -0.7 : A.tx, wantY = A.mode === "thinking" ? -0.8 : A.ty;
      A.lookX += (wantX - A.lookX) * Math.min(1, dt * 6); A.lookY += (wantY - A.lookY) * Math.min(1, dt * 6);
      const tiltTarget = A.mode === "listening" ? 0.16 : A.mode === "thinking" ? -0.12 : A.react === "oops" ? 0.18 : 0;
      A.tilt += (tiltTarget - A.tilt) * Math.min(1, dt * 5);
      head.rotation.z = A.tilt + Math.sin(t * 0.9) * 0.015;
      head.rotation.y = A.lookX * 0.28; head.rotation.x = A.lookY * 0.12 + (A.mode === "speaking" ? Math.sin(t * 5.2) * 0.04 : 0);
      /* flottement, saut, pirouette */
      A.hop = Math.max(0, A.hop - dt * 1.2);
      root.position.y = Math.sin(t * 1.7) * 0.07 + Math.abs(Math.sin(A.hop * Math.PI)) * 0.55 * (A.hop > 0 ? 1 : 0);
      if (A.spin > 0) { A.spin = Math.max(0, A.spin - dt * 0.8); root.rotation.y = (1 - A.spin) * Math.PI * 2; if (A.spin === 0) root.rotation.y = 0; }
      else root.rotation.y = A.lookX * 0.12;
      const br = 1 + Math.sin(t * 2.1) * 0.012; body.scale.set(0.82 * br, 0.88 * br, 0.7);
      shadow.scale.setScalar(1 - Math.abs(root.position.y) * 0.25);
      /* mains */
      const talk = A.mode === "speaking" ? 1 : 0;
      hands[0].position.set(-1.0 - talk * 0.12, -0.75 + Math.sin(t * 6.3) * 0.16 * talk + Math.sin(t * 1.7) * 0.03, 0.2 + talk * 0.25);
      hands[1].position.set(1.0 + talk * 0.12, -0.75 + Math.sin(t * 5.1 + 1) * 0.2 * talk + Math.sin(t * 1.7 + 1) * 0.03, 0.2 + talk * 0.25);
      if (A.react === "celebrate" || A.react === "happy") { hands[0].position.y = -0.1 + Math.sin(t * 14) * 0.12; hands[1].position.y = -0.1 + Math.cos(t * 14) * 0.12; }
      /* antenne */
      const ac = A.mode === "listening" ? 0x58f29a : A.mode === "thinking" ? 0xffc24b : A.mode === "speaking" ? 0x7fe9ff : 0x8fa7ff;
      bulbMat.color.setHex(ac);
      const bs = 1 + (A.mode === "listening" ? 0.28 * (0.5 + 0.5 * Math.sin(t * 7)) : A.mode === "thinking" ? 0.2 * Math.sin(t * 9) : 0);
      bulb.scale.setScalar(bs); stalk.rotation.z = Math.sin(t * 2.3) * 0.12; bulb.position.x = Math.sin(t * 2.3) * -0.05;
      drawFace();
    }

    function resize() {
      const w = canvas.clientWidth || 300, h = canvas.clientHeight || 300;
      renderer.setSize(w, h, false); camera.aspect = w / h;
      const fit = Math.min(1, camera.aspect * 1.15);
      camera.position.z = 9.2 / Math.max(0.55, fit); camera.position.y = 0.55;
      camera.lookAt(0, 0.35, 0);
      camera.updateProjectionMatrix();
    }
    let last = performance.now(), raf = 0, running = true;
    function loop(now) {
      if (!running) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      update(dt); renderer.render(scene, camera); raf = requestAnimationFrame(loop);
    }
    resize(); raf = requestAnimationFrame(loop);
    if (global.ResizeObserver) new ResizeObserver(resize).observe(canvas); else global.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) { running = false; cancelAnimationFrame(raf); }
      else if (!running) { running = true; last = performance.now(); raf = requestAnimationFrame(loop); }
    });
    global.addEventListener("pointermove", e => {
      const r = canvas.getBoundingClientRect();
      A.tx = clamp(((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2, -1, 1);
      A.ty = clamp(((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2, -1, 1);
    }, { passive: true });
    return { setMode, react, pulse, setLevel, setColor, setAccessories, resize, _state: A, _update: update, _render: () => renderer.render(scene, camera) };
  }
  global.createKiko = createKiko;
})(window);
