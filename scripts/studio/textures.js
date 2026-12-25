import * as THREE from 'three';

function makeCanvas(w, h, drawFn) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

function makeBumpCanvas(w, h, drawFn) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createMaterials() {
  // 1. Brushed Stainless Steel SUS304
  const steelMap = makeCanvas(512, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#dde4ec');
    g.addColorStop(0.5, '#c6d0db');
    g.addColorStop(1, '#dce3eb');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) {
      const a = 0.04 + ((y * 37) % 10) * 0.006;
      ctx.fillStyle = y % 4 === 0 ? `rgba(255,255,255,${a})` : `rgba(80,95,115,${a})`;
      ctx.fillRect(0, y, w, 1);
    }
  });
  const stainless = new THREE.MeshStandardMaterial({
    map: steelMap,
    metalness: 0.78,
    roughness: 0.28,
  });
  const stainlessDark = new THREE.MeshStandardMaterial({
    map: steelMap,
    color: new THREE.Color('#8e9bab'),
    metalness: 0.82,
    roughness: 0.34,
  });

  // 2. Indonesian Terracotta Clay Roof (Genteng)
  const roofMap = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#a8472a';
    ctx.fillRect(0, 0, w, h);
    const cols = 10, rows = 8;
    const cw = w / cols, ch = h / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const shade = ((r * 13 + c * 7) % 5) - 2;
        const R = 186 + shade * 8;
        const G = 82 + shade * 5;
        const B = 49 + shade * 4;
        const x = c * cw, y = r * ch;
        const grad = ctx.createLinearGradient(x, y, x + cw, y + ch);
        grad.addColorStop(0, `rgb(${R + 18},${G + 14},${B + 8})`);
        grad.addColorStop(0.55, `rgb(${R},${G},${B})`);
        grad.addColorStop(1, `rgb(${R - 36},${G - 22},${B - 14})`);
        ctx.fillStyle = grad;
        ctx.fillRect(x + 1, y + 1, cw - 2, ch - 2);
        // bottom overlap shadow
        ctx.fillStyle = 'rgba(40,14,6,0.36)';
        ctx.fillRect(x, y + ch - 4, cw, 4);
      }
    }
  });
  const roofBump = makeBumpCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    const cols = 10, rows = 8;
    const cw = w / cols, ch = h / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const g = ctx.createLinearGradient(c * cw, r * ch, (c + 1) * cw, r * ch);
        g.addColorStop(0, '#444');
        g.addColorStop(0.5, '#eee');
        g.addColorStop(1, '#333');
        ctx.fillStyle = g;
        ctx.fillRect(c * cw, r * ch + 2, cw, ch - 4);
      }
    }
  });
  const terracottaRoof = new THREE.MeshStandardMaterial({
    map: roofMap,
    bumpMap: roofBump,
    bumpScale: 0.08,
    roughness: 0.72,
    metalness: 0.04,
  });

  // 3. Kitchen Ceramic Tile Wall
  const ceramicMap = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#edf3f7';
    ctx.fillRect(0, 0, w, h);
    const step = 32;
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const v = ((x * 3 + y * 5) % 7) - 3;
        ctx.fillStyle = `rgb(${242 + v},${247 + v},${250 + v})`;
        ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
      }
    }
    // Lower hygiene band (light teal-blue)
    ctx.fillStyle = 'rgba(14,165,233,0.16)';
    ctx.fillRect(0, h * 0.65, w, h * 0.35);
    // Floor AO gradient at bottom
    const ao = ctx.createLinearGradient(0, h * 0.85, 0, h);
    ao.addColorStop(0, 'rgba(20,30,45,0)');
    ao.addColorStop(1, 'rgba(20,30,45,0.28)');
    ctx.fillStyle = ao;
    ctx.fillRect(0, h * 0.85, w, h * 0.15);
  });
  const ceramicWall = new THREE.MeshStandardMaterial({
    map: ceramicMap,
    roughness: 0.35,
    metalness: 0.05,
  });

  // 4. Hygienic Epoxy Kitchen Floor
  const epoxyMap = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#cfdbe3';
    ctx.fillRect(0, 0, w, h);
    const step = 64;
    ctx.strokeStyle = 'rgba(110,130,148,0.32)';
    ctx.lineWidth = 2;
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const v = ((x + y) / step) % 2 === 0 ? 4 : -3;
        ctx.fillStyle = `rgb(${208 + v},${219 + v},${228 + v})`;
        ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
        ctx.strokeRect(x, y, step, step);
      }
    }
    // anti-slip micro speckles
    for (let i = 0; i < 900; i++) {
      const px = (i * 73) % w;
      const py = (i * 131) % h;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(70,90,110,0.12)';
      ctx.fillRect(px, py, 2, 2);
    }
  });
  const epoxyFloor = new THREE.MeshStandardMaterial({
    map: epoxyMap,
    roughness: 0.42,
    metalness: 0.08,
  });

  const cleanroomFloor = new THREE.MeshStandardMaterial({
    map: epoxyMap,
    color: new THREE.Color('#d7f3ec'),
    roughness: 0.32,
    metalness: 0.08,
  });

  const wetTileFloor = new THREE.MeshStandardMaterial({
    map: epoxyMap,
    color: new THREE.Color('#b8d6e8'),
    roughness: 0.22,
    metalness: 0.14,
  });

  // 5. Cream Indonesian Stucco Exterior Wall
  const stuccoMap = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#f2e6cf';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 2400; i++) {
      const x = (i * 97) % w;
      const y = (i * 53) % h;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(180,155,120,0.12)' : 'rgba(255,250,240,0.16)';
      ctx.fillRect(x, y, 4, 4);
    }
    // Stone plinth at base
    ctx.fillStyle = '#9aa19e';
    ctx.fillRect(0, h * 0.84, w, h * 0.16);
    const ao = ctx.createLinearGradient(0, h * 0.78, 0, h);
    ao.addColorStop(0, 'rgba(30,25,18,0)');
    ao.addColorStop(1, 'rgba(30,25,18,0.26)');
    ctx.fillStyle = ao;
    ctx.fillRect(0, h * 0.78, w, h * 0.22);
  });
  const creamStucco = new THREE.MeshStandardMaterial({
    map: stuccoMap,
    roughness: 0.85,
    metalness: 0.02,
  });

  // 6. Warm Wood / Teak & Laminate
  const woodMap = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#b9834e';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) {
      const v = ((y * 7) % 24) - 12;
      ctx.fillStyle = `rgb(${184 + v},${132 + Math.floor(v * 0.7)},${78 + Math.floor(v * 0.5)})`;
      ctx.fillRect(0, y, w, 31);
      ctx.fillStyle = 'rgba(65,38,16,0.25)';
      ctx.fillRect(0, y + 31, w, 1);
    }
    for (let i = 0; i < 300; i++) {
      ctx.fillStyle = 'rgba(90,52,20,0.08)';
      ctx.fillRect((i * 41) % w, (i * 19) % h, 90, 2);
    }
  });
  const wood = new THREE.MeshStandardMaterial({
    map: woodMap,
    roughness: 0.68,
    metalness: 0.03,
  });
  const woodDark = new THREE.MeshStandardMaterial({
    map: woodMap,
    color: new THREE.Color('#7a5130'),
    roughness: 0.75,
  });

  // 7. Asphalt Road
  const asphaltMap = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#474d56';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 5000; i++) {
      const x = (i * 89) % w;
      const y = (i * 47) % h;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(15,18,22,0.12)';
      ctx.fillRect(x, y, 3, 3);
    }
  });
  const asphalt = new THREE.MeshStandardMaterial({
    map: asphaltMap,
    roughness: 0.9,
    metalness: 0.02,
  });

  // 8. Lush Indonesian Grass
  const grassMap = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#6da34d';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 3000; i++) {
      const x = (i * 71) % w;
      const y = (i * 113) % h;
      ctx.fillStyle = i % 3 === 0 ? '#7fb95a' : i % 3 === 1 ? '#5b8f3e' : '#8ac463';
      ctx.fillRect(x, y, 6, 4);
    }
  });
  const grass = new THREE.MeshStandardMaterial({
    map: grassMap,
    roughness: 0.92,
    metalness: 0.0,
  });

  // 9. Woven Rice Sack
  const sackMap = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#dfd0b4';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(130,105,72,0.22)';
    for (let i = 0; i < w; i += 6) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
    }
    ctx.fillStyle = '#c83e37';
    ctx.fillRect(0, h * 0.36, w, 18);
    ctx.fillStyle = '#2d8a4e';
    ctx.fillRect(0, h * 0.45, w, 12);
  });
  const riceSack = new THREE.MeshStandardMaterial({
    map: sackMap,
    roughness: 0.88,
  });

  // 10. Architectural Glass
  const glass = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#9ad7f5'),
    roughness: 0.1,
    metalness: 0.25,
    transparent: true,
    opacity: 0.48,
  });

  const makeColor = (hex, roughness = 0.65, metalness = 0.05) =>
    new THREE.MeshStandardMaterial({ color: new THREE.Color(hex), roughness, metalness });

  return {
    stainless,
    stainlessDark,
    terracottaRoof,
    ceramicWall,
    epoxyFloor,
    cleanroomFloor,
    wetTileFloor,
    creamStucco,
    wood,
    woodDark,
    asphalt,
    grass,
    riceSack,
    glass,
    makeColor,
    makeCanvas,
    // Common semantic solids
    mbgBlue: makeColor('#1c7ed6', 0.4, 0.12),
    mbgTeal: makeColor('#12b886', 0.45, 0.08),
    mbgWhite: makeColor('#f4f7fa', 0.38, 0.06),
    darkMetal: makeColor('#2c343e', 0.5, 0.6),
    rubber: makeColor('#1e2228', 0.9, 0.05),
    concrete: makeColor('#adb5bd', 0.88, 0.02),
    soil: makeColor('#6b4c35', 0.95, 0.0),
    foliageDark: makeColor('#2e6f38', 0.82, 0.0),
    foliageMid: makeColor('#499c47', 0.78, 0.0),
    foliageBright: makeColor('#74be51', 0.75, 0.0),
    flameBlue: new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0284c7',
      emissiveIntensity: 1.8,
      roughness: 0.2,
    }),
    ledGreen: new THREE.MeshStandardMaterial({
      color: '#4ade80',
      emissive: '#16a34a',
      emissiveIntensity: 1.4,
    }),
    headlight: new THREE.MeshStandardMaterial({
      color: '#fef9c3',
      emissive: '#fde047',
      emissiveIntensity: 1.2,
    }),
  };
}
