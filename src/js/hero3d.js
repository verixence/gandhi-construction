// Procedural slab-formwork build: props -> primary beams -> secondary beams -> deck -> rebar -> concrete pour.
import { Scene, PerspectiveCamera, WebGLRenderer, Color, Fog, HemisphereLight, DirectionalLight, AmbientLight, BoxGeometry, CylinderGeometry, PlaneGeometry,
  MeshStandardMaterial, MeshBasicMaterial, InstancedMesh, Mesh, Object3D, Matrix4, Vector3, Quaternion, Euler, GridHelper, SRGBColorSpace, ACESFilmicToneMapping, PCFSoftShadowMap } from "three";

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const outCubic = (t) => 1 - Math.pow(1 - t, 3);
const outBack = (t) => { const c = 1.4; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

export function init(el, { still = false, mobile = false } = {}) {
  const renderer = new WebGLRenderer({ antialias: !mobile, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.5 : 1.75));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const shadows = !mobile;
  renderer.shadowMap.enabled = shadows;
  renderer.shadowMap.type = PCFSoftShadowMap;
  el.appendChild(renderer.domElement);

  const scene = new Scene();
  scene.background = new Color(0x0b0c0d);
  scene.fog = new Fog(0x0b0c0d, 22, 48);
  const camera = new PerspectiveCamera(34, 1, 0.1, 120);

  scene.add(new HemisphereLight(0xdfe6ee, 0x15171a, 0.75));
  scene.add(new AmbientLight(0xffffff, 0.18));
  const sun = new DirectionalLight(0xfff1d6, 2.4);
  sun.position.set(9, 16, 7);
  if (shadows) { sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 }); sun.shadow.bias = -0.0008; }
  scene.add(sun);
  const rim = new DirectionalLight(0xf6c200, 0.6); rim.position.set(-10, 4, -8); scene.add(rim);

  const ground = new Mesh(new PlaneGeometry(80, 80), new MeshStandardMaterial({ color: 0x141618, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = shadows; scene.add(ground);
  const grid = new GridHelper(40, 40, 0x3a3420, 0x222426); grid.position.y = 0.002; grid.material.transparent = true; grid.material.opacity = 0.55; scene.add(grid);

  const M = {
    steel: new MeshStandardMaterial({ color: 0x9aa3ab, metalness: 0.75, roughness: 0.38 }),
    steelDark: new MeshStandardMaterial({ color: 0x5d656c, metalness: 0.7, roughness: 0.45 }),
    yellow: new MeshStandardMaterial({ color: 0xf6c200, roughness: 0.62, metalness: 0.02 }),
    yellowDeep: new MeshStandardMaterial({ color: 0xd9a400, roughness: 0.7 }),
    deck: new MeshStandardMaterial({ color: 0x7f8990, metalness: 0.55, roughness: 0.5 }),
    rebar: new MeshStandardMaterial({ color: 0x6e4c3a, metalness: 0.5, roughness: 0.6 }),
    concrete: new MeshStandardMaterial({ color: 0x6b6e70, roughness: 0.95 }),
    edge: new MeshStandardMaterial({ color: 0xc98f00, roughness: 0.7 }),
  };
  const H = 2.6, NX = 7, NZ = 5, SX = 1.5, SZ = 1.5;
  const X0 = -((NX - 1) * SX) / 2, Z0 = -((NZ - 1) * SZ) / 2;
  const W = (NX - 1) * SX + 1.4, D = (NZ - 1) * SZ + 1.4;
  const groups = [];
  const dummy = new Object3D();
  function group(geo, mat, items, { start, dur, stagger, mode }) {
    const mesh = new InstancedMesh(geo, mat, items.length);
    mesh.castShadow = shadows; mesh.receiveShadow = shadows;
    mesh.frustumCulled = false;
    scene.add(mesh);
    groups.push({ mesh, items, start, dur, stagger, mode });
  }
  // props
  const props = [];
  for (let i = 0; i < NX; i++) for (let k = 0; k < NZ; k++) props.push({ x: X0 + i * SX, z: Z0 + k * SZ, order: (i + k) / (NX + NZ - 2) });
  const P = (o, extra) => props.map((p) => ({ ...p, ...extra, order: p.order }));
  group(new CylinderGeometry(0.05, 0.05, 1.55, 12), M.steelDark, P(0, { y: 0.8 }), { start: 0.0, dur: 0.1, stagger: 0.1, mode: "rise" });
  group(new CylinderGeometry(0.034, 0.034, 1.25, 10), M.steel, P(0, { y: H - 0.62 - 0.03 }), { start: 0.08, dur: 0.1, stagger: 0.1, mode: "telescope" });
  group(new CylinderGeometry(0.075, 0.075, 0.08, 12), M.yellow, P(0, { y: 1.58 }), { start: 0.06, dur: 0.08, stagger: 0.1, mode: "pop" });
  group(new BoxGeometry(0.2, 0.025, 0.2), M.steelDark, P(0, { y: 0.0125 }), { start: 0.0, dur: 0.06, stagger: 0.1, mode: "pop" });
  group(new BoxGeometry(0.18, 0.08, 0.14), M.steel, P(0, { y: H - 0.0 }), { start: 0.12, dur: 0.08, stagger: 0.1, mode: "pop" });
  // tripod legs
  const legs = [];
  props.forEach((p) => { for (let a = 0; a < 3; a++) { const ang = a * (Math.PI * 2) / 3 + 0.4; legs.push({ x: p.x + Math.cos(ang) * 0.22, z: p.z + Math.sin(ang) * 0.22, y: 0.26, rx: Math.sin(ang) * 0.55, rz: -Math.cos(ang) * 0.55, order: p.order }); } });
  group(new CylinderGeometry(0.016, 0.016, 0.62, 6), M.steelDark, legs, { start: 0.03, dur: 0.08, stagger: 0.1, mode: "pop" });
  // primary beams (along x)
  const prim = Array.from({ length: NZ }, (_, k) => ({ x: 0, z: Z0 + k * SZ, y: H + 0.04 + 0.11, order: k / (NZ - 1) }));
  group(new BoxGeometry(W, 0.22, 0.1), M.yellow, prim, { start: 0.2, dur: 0.08, stagger: 0.07, mode: "drop" });
  // secondary beams (along z)
  const sec = []; for (let x = -W / 2 + 0.2, i = 0; x <= W / 2 - 0.15; x += 0.45, i++) sec.push({ x, z: 0, y: H + 0.04 + 0.22 + 0.09, order: 0 });
  sec.forEach((s, i) => (s.order = i / (sec.length - 1)));
  group(new BoxGeometry(0.08, 0.18, D), M.yellowDeep, sec, { start: 0.33, dur: 0.06, stagger: 0.09, mode: "drop" });
  // deck panels
  const deckY = H + 0.04 + 0.22 + 0.18 + 0.015;
  const PW = W / 8, PD = D / 6, deck = [];
  for (let i = 0; i < 8; i++) for (let k = 0; k < 6; k++) deck.push({ x: -W / 2 + PW / 2 + i * PW, z: -D / 2 + PD / 2 + k * PD, y: deckY, order: (i + k * 0.7) / 12.5 });
  group(new BoxGeometry(PW - 0.015, 0.03, PD - 0.015), M.deck, deck, { start: 0.47, dur: 0.06, stagger: 0.11, mode: "fly" });
  // edge formwork
  const eh = 0.26, edges = [{ x: 0, z: -D / 2, y: deckY + eh / 2, sx: W, sz: 1, order: 0 }, { x: W / 2, z: 0, y: deckY + eh / 2, sx: 1, sz: D, order: 0.33 }, { x: 0, z: D / 2, y: deckY + eh / 2, sx: W, sz: 1, order: 0.66 }, { x: -W / 2, z: 0, y: deckY + eh / 2, sx: 1, sz: D, order: 1 }];
  group(new BoxGeometry(1, eh, 1), M.edge, edges.map((e) => ({ ...e, thick: 0.04 })), { start: 0.6, dur: 0.04, stagger: 0.03, mode: "edge" });
  // rebar: bottom + top mesh
  const bars = [], sp = 0.3;
  [0.06, 0.16].forEach((lift, layer) => {
    for (let z = -D / 2 + 0.15; z <= D / 2 - 0.15; z += sp) bars.push({ x: 0, z, y: deckY + 0.015 + lift, len: W - 0.2, dir: "x", order: layer * 0.5 + ((z + D / 2) / D) * 0.25 });
    for (let x = -W / 2 + 0.15; x <= W / 2 - 0.15; x += sp) bars.push({ x, z: 0, y: deckY + 0.015 + lift + 0.024, len: D - 0.2, dir: "z", order: layer * 0.5 + 0.25 + ((x + W / 2) / W) * 0.25 });
  });
  group(new CylinderGeometry(0.012, 0.012, 1, 5), M.rebar, bars, { start: 0.64, dur: 0.04, stagger: 0.14, mode: "bar" });
  // concrete slab
  const slabH = 0.24;
  const slab = new Mesh(new BoxGeometry(1, 1, 1), M.concrete);
  slab.castShadow = shadows; slab.receiveShadow = shadows; slab.visible = false; scene.add(slab);
  const wet = new Color(0x55595c), dry = new Color(0xc4c4bf);

  const m4 = new Matrix4(), q = new Quaternion(), e = new Euler(), v = new Vector3(), s = new Vector3();
  function apply(p) {
    for (const g of groups) {
      const n = g.items.length;
      g.items.forEach((it, i) => {
        const t = clamp((p - g.start - it.order * g.stagger) / g.dur);
        const k = outCubic(t);
        let x = it.x, y = it.y, z = it.z, sx = 1, sy = 1, sz = 1; e.set(it.rx || 0, 0, it.rz || 0);
        if (t <= 0) { sx = sy = sz = 0.0001; }
        else if (g.mode === "rise") { sy = k; y = it.y * k; }
        else if (g.mode === "telescope") { y = it.y - (1 - k) * 0.9; sy = Math.max(0.0001, 0.3 + 0.7 * k); }
        else if (g.mode === "pop") { const b = outBack(t); sx = sy = sz = Math.max(0.0001, b); }
        else if (g.mode === "drop") { y = it.y + (1 - k) * 3.2; sx = sz = 1; if (g.mesh.geometry.parameters.width > 2) sx = Math.max(0.0001, 0.2 + 0.8 * k); else sz = Math.max(0.0001, 0.2 + 0.8 * k); }
        else if (g.mode === "fly") { y = it.y + (1 - k) * 2.6; e.set((1 - k) * 0.9, (1 - k) * 0.6, 0); }
        else if (g.mode === "edge") { sx = it.sx === 1 ? it.thick : it.sx; sz = it.sz === 1 ? it.thick : it.sz; sy = Math.max(0.0001, k); y = it.y - (1 - k) * 0.13; }
        else if (g.mode === "bar") { y = it.y + (1 - k) * 1.4; sy = it.len; if (it.dir === "x") e.set(0, 0, Math.PI / 2); else e.set(Math.PI / 2, 0, 0); }
        if (g.mode !== "edge" && g.mode !== "bar" && g.mode !== "drop" && g.mode !== "fly" && t >= 1) { sx = sy = sz = 1; }
        q.setFromEuler(e); v.set(x, y, z); s.set(sx, sy, sz);
        g.mesh.setMatrixAt(i, m4.compose(v, q, s));
      });
      g.mesh.instanceMatrix.needsUpdate = true;
    }
    const tc = clamp((p - 0.82) / 0.15), kc = outCubic(tc);
    slab.visible = tc > 0;
    if (slab.visible) {
      const w = W * kc;
      slab.scale.set(Math.max(0.001, w), slabH * (0.4 + 0.6 * kc), D);
      slab.position.set(-W / 2 + w / 2, deckY + 0.015 + (slabH * (0.4 + 0.6 * kc)) / 2, 0);
      M.concrete.color.copy(wet).lerp(dry, clamp((p - 0.93) / 0.07));
    }
  }

  let w = 1, h = 1, target = still ? 1 : 0, cur = still ? 1 : 0, intro = still ? 1 : 0, raf = 0, visible = true, t0 = performance.now(), mx = 0, my = 0, dirty = true, alive = true;
  function resize() {
    w = el.clientWidth || innerWidth; h = el.clientHeight || innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const portrait = w / h < 0.9;
    camera.fov = portrait ? 46 : 34;
    if (portrait) camera.setViewOffset(w, h, 0, h * 0.2, w, h); else camera.setViewOffset(w, h, -w * 0.22, -h * 0.04, w, h);
    camera.updateProjectionMatrix();
    dirty = true;
    if (still) frame(performance.now());
  }
  function placeCamera(p, time) {
    const portrait = w / h < 0.9;
    const az = 0.95 - p * 0.55 + Math.sin(time * 0.00012) * 0.05 + mx * 0.06;
    const el2 = 0.42 + p * 0.12 + my * 0.03;
    const r = portrait ? 26 : 21.5 - p * 1.5;
    camera.position.set(Math.cos(az) * Math.cos(el2) * r, Math.sin(el2) * r + 1.2, Math.sin(az) * Math.cos(el2) * r);
    camera.lookAt(0, H * 0.7, 0);
  }
  function frame(now) {
    if (!alive) return;
    if (!still && intro < 0.2) { intro = Math.min(0.2, ((now - t0) / 2200) * 0.2); dirty = true; }
    const goal = Math.max(target, intro);
    const prev = cur;
    cur += (goal - cur) * (still ? 1 : 0.085);
    if (Math.abs(goal - cur) < 0.0005) cur = goal;
    if (cur !== prev || dirty) apply(cur);
    dirty = false;
    placeCamera(cur, still ? 0 : now);
    renderer.render(scene, camera);
  }
  function loop(now) { if (!visible || !alive) { raf = 0; return; } frame(now); raf = requestAnimationFrame(loop); }
  const start = () => { if (!raf && !still && alive) raf = requestAnimationFrame(loop); };
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting && !document.hidden; if (visible) start(); }, { rootMargin: "100px" });
  io.observe(el);
  const vis = () => { visible = !document.hidden; if (visible) start(); };
  document.addEventListener("visibilitychange", vis);
  const pm = (ev) => { mx = (ev.clientX / innerWidth - 0.5) * 2; my = (ev.clientY / innerHeight - 0.5) * 2; };
  if (!still && matchMedia("(pointer:fine)").matches) addEventListener("pointermove", pm, { passive: true });
  const ro = new ResizeObserver(resize); ro.observe(el);
  resize(); apply(cur); frame(performance.now()); start();

  const api = {
    canvas: renderer.domElement,
    setProgress(p) { target = clamp(p); if (still) { cur = target; dirty = true; frame(performance.now()); } },
    destroy() {
      alive = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); document.removeEventListener("visibilitychange", vis); removeEventListener("pointermove", pm);
      scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); Object.values(M).forEach((m) => m.dispose()); renderer.dispose(); renderer.domElement.remove();
    },
  };
  return api;
}
