// File: src/pages/landing/BooksScene3D.jsx
// Fixed 3D background with 4 refined architectural book structures (no rings/cubes/spheres/globes):
//   0: Open Folio Book (leather hardcover, metallic spine, arched cream pages, silk ribbon)
//   1: Stacked Hardcover Volumes (3 staggered academic books with ribbed spines)
//   2: Standing Thesis Volume (leather-bound ledger with clasp straps & foil frame)
//   3: Blueprint Open Folio (futuristic architectural wireframe open book)
// Supports theme palettes: "navy" (Home), "forest" (Programs), "burgundy" (Contact).
import { useEffect, useRef } from "react";
import * as THREE from "three";

const THEMES = {
  navy: {
    cover: 0x262c4a,
    coverLight: 0x3b4266,
    metal: 0xc8a66a,
    metalLight: 0xead9b3,
    bronze: 0x8a5a14,
    cream: 0xfff8ea,
    pageEdge: 0xefe3c8,
    inkLine: 0x8a5a14,
    metalLine: 0xc8a66a,
    hemiGround: 0x292e4d,
  },
  forest: {
    cover: 0x163832,
    coverLight: 0x235347,
    metal: 0xc9a86a,
    metalLight: 0xefe1c0,
    bronze: 0x8c621b,
    cream: 0xfbfaf4,
    pageEdge: 0xebe6d6,
    inkLine: 0x1f5246,
    metalLine: 0xc9a86a,
    hemiGround: 0x163832,
  },
  burgundy: {
    cover: 0x4a1f2d,
    coverLight: 0x632c3e,
    metal: 0xc8946e,
    metalLight: 0xedd4bf,
    bronze: 0x8e5534,
    cream: 0xfcf8f5,
    pageEdge: 0xf0e3d8,
    inkLine: 0x6b2f41,
    metalLine: 0xc8946e,
    hemiGround: 0x3a1824,
  },
};

// [scroll, openFolio, bookStack, thesisVolume, blueprintFolio] with x,y as % of screen
const KEYS = [
  [0.0, [85, 20], [8, 70], [92, 75], [70, 45]],
  [0.2, [75, 15], [5, 30], [90, 60], [92, 70]],
  [0.4, [6, 45], [94, 50], [15, 15], [90, 20]],
  [0.6, [50, 10], [8, 85], [92, 85], [5, 60]],
  [0.8, [92, 50], [6, 50], [80, 10], [20, 15]],
  [1.0, [58, 30], [42, 30], [50, 15], [50, 50]],
];

function pointAt(p, idx) {
  let i = 0;
  while (i < KEYS.length - 2 && p > KEYS[i + 1][0]) i++;
  const a = KEYS[i];
  const b = KEYS[i + 1];
  const t = THREE.MathUtils.smoothstep(p, a[0], b[0]);
  return [
    a[idx + 1][0] + (b[idx + 1][0] - a[idx + 1][0]) * t,
    a[idx + 1][1] + (b[idx + 1][1] - a[idx + 1][1]) * t,
  ];
}

function makeMats(pal) {
  return {
    navy: new THREE.MeshStandardMaterial({
      color: pal.cover,
      roughness: 0.38,
      metalness: 0.18,
    }),
    navyLight: new THREE.MeshStandardMaterial({
      color: pal.coverLight,
      roughness: 0.42,
      metalness: 0.15,
    }),
    gold: new THREE.MeshStandardMaterial({
      color: pal.metal,
      roughness: 0.28,
      metalness: 0.78,
    }),
    goldLight: new THREE.MeshStandardMaterial({
      color: pal.metalLight,
      roughness: 0.32,
      metalness: 0.62,
    }),
    bronze: new THREE.MeshStandardMaterial({
      color: pal.bronze,
      roughness: 0.42,
      metalness: 0.68,
    }),
    cream: new THREE.MeshStandardMaterial({
      color: pal.cream,
      roughness: 0.85,
      metalness: 0.02,
    }),
    pageEdge: new THREE.MeshStandardMaterial({
      color: pal.pageEdge,
      roughness: 0.88,
      metalness: 0.02,
    }),
    inkLine: new THREE.LineBasicMaterial({
      color: pal.inkLine,
      transparent: true,
      opacity: 0.6,
    }),
    goldLine: new THREE.LineBasicMaterial({
      color: pal.metalLine,
      transparent: true,
      opacity: 0.76,
    }),
  };
}

function buildOpenFolio(m) {
  const g = new THREE.Group();
  const coverGeo = new THREE.BoxGeometry(1.18, 0.065, 1.56);
  const leftCover = new THREE.Mesh(coverGeo, m.navy);
  leftCover.position.set(-0.62, -0.02, 0);
  leftCover.rotation.z = 0.24;
  g.add(leftCover);

  const rightCover = new THREE.Mesh(coverGeo, m.navy);
  rightCover.position.set(0.62, -0.02, 0);
  rightCover.rotation.z = -0.24;
  g.add(rightCover);

  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.09, 1.58), m.bronze);
  spine.position.set(0, -0.15, 0);
  g.add(spine);

  const spineBar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 1.62), m.gold);
  spineBar.position.set(0, -0.13, 0);
  g.add(spineBar);

  const blockGeo = new THREE.BoxGeometry(1.06, 0.16, 1.44);
  const leftBlock = new THREE.Mesh(blockGeo, m.pageEdge);
  leftBlock.position.set(-0.56, 0.11, 0);
  leftBlock.rotation.z = 0.24;
  g.add(leftBlock);

  const rightBlock = new THREE.Mesh(blockGeo, m.pageEdge);
  rightBlock.position.set(0.56, 0.11, 0);
  rightBlock.rotation.z = -0.24;
  g.add(rightBlock);

  const makeLeaf = (side, lift, rotZ) => {
    const curve = new THREE.Shape();
    curve.moveTo(0, 0);
    curve.quadraticCurveTo(side * 0.45, lift, side * 1.0, 0.05);
    curve.lineTo(side * 1.0, 0.02);
    curve.quadraticCurveTo(side * 0.45, lift - 0.03, 0, -0.03);
    const geo = new THREE.ExtrudeGeometry(curve, { depth: 1.4, bevelEnabled: false, curveSegments: 14 });
    geo.translate(0, 0, -0.7);
    const leaf = new THREE.Mesh(geo, m.cream);
    leaf.position.y = 0.11;
    leaf.rotation.z = rotZ;
    return leaf;
  };
  g.add(makeLeaf(-1, 0.26, -0.06));
  g.add(makeLeaf(1, 0.26, 0.06));
  g.add(makeLeaf(-1, 0.34, -0.16));
  g.add(makeLeaf(1, 0.34, 0.16));

  const lineGeo = new THREE.BoxGeometry(0.62, 0.012, 0.028);
  for (let i = 0; i < 6; i++) {
    const l = new THREE.Mesh(lineGeo, m.gold);
    l.position.set(0.52, 0.27 - Math.abs(i - 2.5) * 0.008, -0.45 + i * 0.18);
    l.rotation.z = -0.14;
    l.scale.x = i === 5 ? 0.65 : 1;
    g.add(l);
  }

  const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 1.88), m.gold);
  ribbon.position.set(0.04, 0.14, 0.22);
  ribbon.rotation.y = -0.06;
  g.add(ribbon);

  const cornerGeo = new THREE.BoxGeometry(0.16, 0.08, 0.16);
  [[-1.12, -0.14, -0.68], [-1.12, -0.14, 0.68], [1.12, -0.14, -0.68], [1.12, -0.14, 0.68]].forEach(([x, y, z]) => {
    const c = new THREE.Mesh(cornerGeo, m.gold);
    c.position.set(x, y, z);
    c.rotation.z = x < 0 ? 0.24 : -0.24;
    g.add(c);
  });

  g.rotation.set(0.45, -0.35, 0.08);
  g.scale.setScalar(0.95);
  return g;
}

function buildVolume(m, w, h, d, coverMat, bandMat) {
  const v = new THREE.Group();
  const page = new THREE.Mesh(new THREE.BoxGeometry(w - 0.12, h - 0.09, d - 0.08), m.pageEdge);
  page.position.x = 0.04;
  v.add(page);

  const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, d), coverMat);
  top.position.y = (h - 0.05) / 2;
  v.add(top);

  const bot = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, d), coverMat);
  bot.position.y = -(h - 0.05) / 2;
  v.add(bot);

  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.08, h, d), coverMat);
  spine.position.x = -w / 2 + 0.03;
  v.add(spine);

  [-d * 0.34, -d * 0.12, d * 0.14, d * 0.36].forEach((z) => {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.11, h + 0.01, 0.055), bandMat);
    rib.position.set(-w / 2 + 0.03, 0, z);
    v.add(rib);
  });

  const plate = new THREE.Mesh(new THREE.BoxGeometry(w * 0.42, 0.016, d * 0.5), bandMat);
  plate.position.set(0.08, h / 2 + 0.008, 0);
  v.add(plate);

  return v;
}

function buildBookStack(m) {
  const g = new THREE.Group();
  const b1 = buildVolume(m, 1.85, 0.34, 1.38, m.navy, m.gold);
  b1.position.set(0, -0.34, 0);
  b1.rotation.y = 0.08;
  g.add(b1);

  const b2 = buildVolume(m, 1.62, 0.30, 1.24, m.goldLight, m.bronze);
  b2.position.set(0.04, 0.0, -0.02);
  b2.rotation.y = -0.22;
  g.add(b2);

  const b3 = buildVolume(m, 1.44, 0.28, 1.12, m.navyLight, m.gold);
  b3.position.set(-0.04, 0.31, 0.04);
  b3.rotation.y = 0.3;
  g.add(b3);

  const tab = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.09), m.gold);
  tab.position.set(0.84, 0.01, 0.28);
  tab.rotation.y = -0.22;
  g.add(tab);

  g.rotation.set(0.35, 0.45, -0.08);
  g.scale.setScalar(0.95);
  return g;
}

function buildThesisVolume(m) {
  const g = new THREE.Group();
  const vol = buildVolume(m, 1.56, 0.44, 2.02, m.navy, m.gold);
  [-0.56, 0.56].forEach((z) => {
    const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.46, 0.14), m.gold);
    clasp.position.set(0.76, 0, z);
    vol.add(clasp);
  });

  const frameOuter = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(1.12, 0.018, 1.54)),
    m.goldLine
  );
  frameOuter.position.set(0.08, 0.23, 0);
  vol.add(frameOuter);

  vol.rotation.set(Math.PI * 0.42, 0.0, Math.PI * 0.12);
  g.add(vol);
  g.scale.setScalar(0.92);
  return g;
}

function buildBlueprintFolio(m) {
  const g = new THREE.Group();
  const addWireBox = (w, h, d, x, y, z, rz = 0, mat = m.inkLine) => {
    const lines = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)), mat);
    lines.position.set(x, y, z);
    lines.rotation.z = rz;
    g.add(lines);
  };

  addWireBox(1.42, 0.06, 1.88, -0.74, -0.05, 0, 0.22, m.goldLine);
  addWireBox(1.42, 0.06, 1.88, 0.74, -0.05, 0, -0.22, m.goldLine);
  addWireBox(0.24, 0.12, 1.9, 0, -0.18, 0, 0, m.inkLine);

  for (let i = 0; i < 4; i++) {
    const angle = 0.08 + i * 0.13;
    const mat = i % 2 === 0 ? m.inkLine : m.goldLine;
    addWireBox(1.26, 0.012, 1.72, -0.62 * Math.cos(angle), 0.16 + Math.sin(angle) * 0.48, 0, angle + 0.12, mat);
    addWireBox(1.26, 0.012, 1.72, 0.62 * Math.cos(angle), 0.16 + Math.sin(angle) * 0.48, 0, -(angle + 0.12), mat);
  }

  const axisGeo = new THREE.CylinderGeometry(0.016, 0.016, 2.02, 8);
  axisGeo.rotateX(Math.PI / 2);
  const axis = new THREE.Mesh(axisGeo, m.gold);
  axis.position.y = -0.14;
  g.add(axis);

  g.rotation.set(0.42, -0.28, 0.06);
  g.scale.setScalar(1.06);
  return g;
}

export default function BooksScene3D({ theme = "navy" }) {
  const mount = useRef(null);

  useEffect(() => {
    const el = mount.current;
    if (!el) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    } catch {
      return undefined;
    }

    const pal = THEMES[theme] || THEMES.navy;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    el.appendChild(renderer.domElement);

    const onContextLost = (e) => e.preventDefault();
    renderer.domElement.addEventListener("webglcontextlost", onContextLost, false);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(0, 1, 1, 0, -2400, 2400);
    camera.position.z = 1200;

    scene.add(new THREE.AmbientLight(0xfff8ea, 1.35));
    scene.add(new THREE.HemisphereLight(0xfffaf0, pal.hemiGround, 0.78));
    const key = new THREE.DirectionalLight(0xfff1d2, 2.1);
    key.position.set(-1.2, 1.4, 1.8);
    scene.add(key);
    const rim = new THREE.DirectionalLight(pal.metalLight, 1.15);
    rim.position.set(1.5, -0.6, 1.0);
    scene.add(rim);

    const mats = makeMats(pal);
    const structures = [
      buildOpenFolio(mats),
      buildBookStack(mats),
      buildThesisVolume(mats),
      buildBlueprintFolio(mats),
    ];
    structures.forEach((s) => scene.add(s));

    const count = window.innerWidth < 800 || coarse ? 110 : 280;
    const seeds = new Float32Array(count * 3).map(() => Math.random());
    const dotGeo = new THREE.BufferGeometry();
    dotGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    const dotMat = new THREE.PointsMaterial({
      color: pal.metal,
      size: 3,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0.72,
    });
    const dots = new THREE.Points(dotGeo, dotMat);
    dots.frustumCulled = false;
    scene.add(dots);

    let w = 1;
    let h = 1;
    let lastW = 0;
    let raf = 0;
    let last = 0;
    let first = true;
    let px = 0;
    let py = 0;
    let spx = 0;
    let spy = 0;
    let scrollY = window.scrollY;
    let maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 0);

    const draw = (time) => {
      const dt = Math.min((time - last) / 1000 || 0, 0.05);
      last = time;
      const p = maxScroll <= 0 ? 0 : THREE.MathUtils.clamp(scrollY / maxScroll, 0, 1);
      const small = w < 800;
      const unit = Math.min(w, h) * (small ? 0.072 : 0.11);
      const ease = first || still ? 1 : 1 - Math.pow(0.001, dt);

      spx += (px - spx) * ease;
      spy += (py - spy) * ease;

      const tSec = still ? 0 : time / 1000;
      structures.forEach((s, i) => {
        let [x, y] = pointAt(p, i);
        if (small) x = x < 50 ? x * 0.45 : 100 - (100 - x) * 0.45;
        const depthMul = i === 3 ? 0.6 : 1.0 + i * 0.14;
        const targetX = (x / 100) * w + (coarse || still ? 0 : spx * 16 * depthMul);
        const targetY = (1 - y / 100) * h - (coarse || still ? 0 : spy * 12 * depthMul);
        s.position.x += (targetX - s.position.x) * ease;
        s.position.y += (targetY - s.position.y) * ease;
        s.scale.setScalar(unit * (i === 3 ? 1.12 : 0.94));

        if (!still) {
          s.position.y += Math.sin(tSec * 0.9 + i * 1.7) * (small ? 3 : 6);
          s.rotation.x = 0.34 + Math.sin(tSec * 0.38 + i * 1.1) * 0.14 + p * 0.45;
          s.rotation.y += dt * (0.28 + (i % 2 === 0 ? 0.06 : -0.05));
          s.rotation.z = Math.cos(tSec * 0.28 + i) * 0.1;
        } else {
          s.rotation.set(0.38, 0.42 + i * 0.5, 0.06);
        }
      });

      const pos = dotGeo.attributes.position;
      for (let i = 0; i < count; i++) {
        const depth = 0.3 + seeds[i * 3 + 2];
        const y = (seeds[i * 3 + 1] + tSec * 0.008 * depth + p * depth * 0.55) % 1;
        const xOff = coarse || still ? 0 : spx * 14 * depth;
        pos.setXY(i, seeds[i * 3] * w + xOff, y * h);
      }
      pos.needsUpdate = true;
      renderer.render(scene, camera);
      first = false;
    };

    const loop = (t) => {
      draw(t);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      cancelAnimationFrame(raf);
      if (still) draw(0);
      else if (!document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };
    const resize = (force = false) => {
      const nextW = el.clientWidth || window.innerWidth || 1;
      if (!force && coarse && nextW === lastW) return;
      lastW = nextW;
      w = nextW;
      h = el.clientHeight || window.innerHeight || 1;
      maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 0);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 800 ? 1.25 : 1.5));
      renderer.setSize(w, h);
      camera.right = w;
      camera.top = h;
      camera.updateProjectionMatrix();
      first = true;
      start();
    };
    const onPointerMove = (e) => {
      if (coarse || e.pointerType !== "mouse") return;
      px = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      py = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };
    const onScroll = () => {
      scrollY = window.scrollY;
      if (still) draw(0);
    };
    const onResize = () => resize(false);
    const bodyObserver = typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(() => {
          maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 0);
        })
      : null;
    if (bodyObserver) bodyObserver.observe(document.body);

    resize(true);
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", start);

    return () => {
      cancelAnimationFrame(raf);
      if (bodyObserver) bodyObserver.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", start);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);

      const geos = new Set();
      const matSet = new Set();
      scene.traverse((obj) => {
        if (obj.geometry) geos.add(obj.geometry);
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((mm) => matSet.add(mm));
          else matSet.add(obj.material);
        }
      });
      geos.forEach((gg) => gg.dispose());
      matSet.forEach((mm) => mm.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, [theme]);

  return <div ref={mount} style={{ position: "absolute", inset: 0, pointerEvents: "none" }} />;
}
