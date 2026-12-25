import * as THREE from 'three';

function makeCanvas(w, h, drawFn, repeatX = 1, repeatY = 1) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  return tex;
}

function makeBumpCanvas(w, h, drawFn, repeatX = 1, repeatY = 1) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

export function createMaterials() {
  // 1. Rich Brushed Stainless Steel SUS304 (higher contrast metallic sheen)
  const steelMap = makeCanvas(512, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#eef3f8');
    g.addColorStop(0.28, '#c5d1de');
    g.addColorStop(0.52, '#e2eaf2');
    g.addColorStop(0.78, '#adbcc9');
    g.addColorStop(1, '#dce5ee');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) {
      const a = 0.05 + ((y * 37) % 10) * 0.008;
      ctx.fillStyle = y % 4 === 0 ? `rgba(255,255,255,${a})` : `rgba(45,60,78,${a})`;
      ctx.fillRect(0, y, w, 1);
    }
    // Panel seam bevel
    ctx.strokeStyle = 'rgba(55,70,88,0.3)';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, w - 8, h - 8);
  });
  const stainless = new THREE.MeshStandardMaterial({
    map: steelMap,
    metalness: 0.72,
    roughness: 0.24,
  });
  const stainlessDark = new THREE.MeshStandardMaterial({
    map: steelMap,
    color: new THREE.Color('#8c9baa'),
    metalness: 0.78,
    roughness: 0.32,
  });

  // 2. Authentic Warm Indonesian Clay Terracotta Roof (Genteng) matching concept_sppg_cutaway
  const roofMap = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#8b371d';
    ctx.fillRect(0, 0, w, h);
    const cols = 12, rows = 8;
    const cw = w / cols, ch = h / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const shade = ((r * 17 + c * 11) % 7) - 3;
        const R = 192 + shade * 7;
        const G = 86 + shade * 5;
        const B = 48 + shade * 4;
        const x = c * cw, y = r * ch;
        // Curved cylindrical tile highlight across X, shadow at bottom overlap
        const grad = ctx.createLinearGradient(x, y, x + cw, y);
        grad.addColorStop(0, `rgb(${R - 42},${G - 26},${B - 18})`);
        grad.addColorStop(0.32, `rgb(${R + 26},${G + 18},${B + 12})`);
        grad.addColorStop(0.68, `rgb(${R},${G},${B})`);
        grad.addColorStop(1, `rgb(${R - 48},${G - 28},${B - 18})`);
        ctx.fillStyle = grad;
        ctx.fillRect(x, y, cw, ch);
        // Crisp horizontal overlap shadow
        const ov = ctx.createLinearGradient(0, y + ch - 12, 0, y + ch);
        ov.addColorStop(0, 'rgba(38,14,6,0)');
        ov.addColorStop(1, 'rgba(38,14,6,0.58)');
        ctx.fillStyle = ov;
        ctx.fillRect(x, y + ch - 12, cw, 12);
        // Subtle top rim light
        ctx.fillStyle = 'rgba(255,220,180,0.22)';
        ctx.fillRect(x + 2, y + 1, cw - 4, 3);
      }
    }
  });
  const roofBump = makeBumpCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#777';
    ctx.fillRect(0, 0, w, h);
    const cols = 12, rows = 8;
    const cw = w / cols, ch = h / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const g = ctx.createLinearGradient(c * cw, r * ch, (c + 1) * cw, r * ch);
        g.addColorStop(0, '#222');
        g.addColorStop(0.45, '#fff');
        g.addColorStop(1, '#222');
        ctx.fillStyle = g;
        ctx.fillRect(c * cw, r * ch + 2, cw, ch - 4);
      }
    }
  });
  const terracottaRoof = new THREE.MeshStandardMaterial({
    map: roofMap,
    bumpMap: roofBump,
    bumpScale: 0.14,
    roughness: 0.68,
    metalness: 0.04,
  });

  // 3. Kitchen Ceramic Tile Wall (Warm creamy white + subtle grout + strong base AO)
  const ceramicMap = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#c4cdd4';
    ctx.fillRect(0, 0, w, h);
    const step = 32;
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const v = ((x * 5 + y * 7) % 9) - 4;
        ctx.fillStyle = `rgb(${245 + v},${244 + v},${238 + v})`;
        ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
      }
    }
    // Hygienic teal ceramic wainscot band
    ctx.fillStyle = 'rgba(20, 148, 168, 0.16)';
    ctx.fillRect(0, h * 0.62, w, h * 0.38);
    ctx.fillStyle = 'rgba(14, 116, 144, 0.38)';
    ctx.fillRect(0, h * 0.62, w, 6);
    // Warm baseboard & floor-contact AO
    const ao = ctx.createLinearGradient(0, h * 0.78, 0, h);
    ao.addColorStop(0, 'rgba(30,24,18,0)');
    ao.addColorStop(1, 'rgba(30,24,18,0.42)');
    ctx.fillStyle = ao;
    ctx.fillRect(0, h * 0.78, w, h * 0.22);
  });
  const ceramicWall = new THREE.MeshStandardMaterial({
    map: ceramicMap,
    roughness: 0.36,
    metalness: 0.04,
  });

  // 4. Warm Tiled Kitchen Floors (distinct cozy tones per zone!)
  const makeTileFloor = (baseR, baseG, baseB, groutRgba) => {
    const map = makeCanvas(512, 512, (ctx, w, h) => {
      ctx.fillStyle = groutRgba;
      ctx.fillRect(0, 0, w, h);
      const step = 64;
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          const checker = ((x + y) / step) % 2 === 0 ? 5 : -4;
          const jitter = ((x * 3 + y * 11) % 7) - 3;
          const v = checker + jitter;
          ctx.fillStyle = `rgb(${baseR + v},${baseG + v},${baseB + v})`;
          ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
          // subtle specular corner bevel
          ctx.fillStyle = 'rgba(255,255,255,0.16)';
          ctx.fillRect(x + 2, y + 2, step - 4, 3);
        }
      }
      // Subtle perimeter AO vignette
      const g = ctx.createRadialGradient(w / 2, h / 2, w * 0.28, w / 2, h / 2, w * 0.68);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, 'rgba(35,28,22,0.22)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    });
    return new THREE.MeshStandardMaterial({ map, roughness: 0.36, metalness: 0.06 });
  };

  const epoxyFloor = makeTileFloor(222, 219, 210, '#96938a');       // Warm cream-stone kitchen tile
  const pantryFloor = makeTileFloor(214, 202, 184, '#8d7f6c');      // Warm pantry stone tile
  const cleanroomFloor = makeTileFloor(212, 232, 230, '#85aba7');   // Clean mint-ceramic portioning tile
  const wetTileFloor = makeTileFloor(194, 218, 232, '#7195ab');     // Hygienic wet-zone sky-slate tile

  // 5. Warm Indonesian Cream Stucco Exterior Wall (matching concept_sppg_cutaway!)
  const stuccoMap = makeCanvas(512, 512, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#f4e4c4');
    grad.addColorStop(0.75, '#e8d4ae');
    grad.addColorStop(1, '#d6be96');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 3600; i++) {
      const x = (i * 97) % w;
      const y = (i * 53) % h;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(130,98,62,0.14)' : 'rgba(255,250,235,0.18)';
      ctx.fillRect(x, y, 4, 3);
    }
    // Dark stone foundation plinth
    ctx.fillStyle = '#7e837e';
    ctx.fillRect(0, h * 0.82, w, h * 0.18);
    ctx.fillStyle = '#5c615d';
    ctx.fillRect(0, h * 0.82, w, 6);
    const ao = ctx.createLinearGradient(0, h * 0.72, 0, h);
    ao.addColorStop(0, 'rgba(25,20,14,0)');
    ao.addColorStop(1, 'rgba(25,20,14,0.34)');
    ctx.fillStyle = ao;
    ctx.fillRect(0, h * 0.72, w, h * 0.28);
  });
  const creamStucco = new THREE.MeshStandardMaterial({
    map: stuccoMap,
    roughness: 0.82,
    metalness: 0.02,
  });

  // 6. Rich Indonesian Teak Wood & Office Parquet
  const woodMap = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#a86e3b';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 28) {
      const v = ((y * 13) % 26) - 13;
      ctx.fillStyle = `rgb(${176 + v},${118 + Math.floor(v * 0.7)},${66 + Math.floor(v * 0.5)})`;
      ctx.fillRect(0, y, w, 26);
      ctx.fillStyle = 'rgba(54,28,10,0.36)';
      ctx.fillRect(0, y + 26, w, 2);
    }
    for (let i = 0; i < 400; i++) {
      ctx.fillStyle = 'rgba(72,38,14,0.12)';
      ctx.fillRect((i * 41) % w, (i * 19) % h, 110, 2);
    }
  });
  const wood = new THREE.MeshStandardMaterial({ map: woodMap, roughness: 0.62, metalness: 0.04 });
  const woodDark = new THREE.MeshStandardMaterial({ map: woodMap, color: new THREE.Color('#6e4222'), roughness: 0.72 });

  // 7. Rich Weathered Asphalt Road & Courtyard
  const asphaltMap = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#4f555e';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 7500; i++) {
      const x = (i * 89) % w;
      const y = (i * 47) % h;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(18,22,28,0.16)';
      ctx.fillRect(x, y, 3, 3);
    }
    // Subtle road tire wear bands
    ctx.fillStyle = 'rgba(20,24,30,0.12)';
    ctx.fillRect(0, h * 0.22, w, h * 0.14);
    ctx.fillRect(0, h * 0.64, w, h * 0.14);
  });
  const asphalt = new THREE.MeshStandardMaterial({ map: asphaltMap, roughness: 0.88, metalness: 0.03 });

  // 8. Lush Indonesian Tropical Lawn Grass
  const grassMap = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#639445';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 4200; i++) {
      const x = (i * 71) % w;
      const y = (i * 113) % h;
      ctx.fillStyle = i % 4 === 0 ? '#79ad52' : i % 4 === 1 ? '#4e7c34' : i % 4 === 2 ? '#88bc5c' : '#58893c';
      ctx.fillRect(x, y, 8, 4);
    }
    // Subtle clover / tropical sunlight dapples
    for (let i = 0; i < 40; i++) {
      const x = (i * 127) % w;
      const y = (i * 193) % h;
      ctx.fillStyle = 'rgba(220,245,150,0.09)';
      ctx.beginPath();
      ctx.arc(x, y, 22, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  const grass = new THREE.MeshStandardMaterial({ map: grassMap, roughness: 0.9, metalness: 0.0 });

  // 9. Paving Stone Courtyard (warm interlocking tropical paving blocks, NOT cold flat gray!)
  const pavingMap = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#7c817d';
    ctx.fillRect(0, 0, w, h);
    const bw = 32, bh = 16;
    for (let row = 0; row < h / bh; row++) {
      const offset = (row % 2) * (bw / 2);
      for (let col = -1; col <= w / bw; col++) {
        const v = ((row * 17 + col * 23) % 16) - 8;
        ctx.fillStyle = `rgb(${156 + v},${154 + v},${146 + v})`;
        ctx.fillRect(col * bw + offset + 1, row * bh + 1, bw - 2, bh - 2);
      }
    }
  });
  const paving = new THREE.MeshStandardMaterial({ map: pavingMap, roughness: 0.86, metalness: 0.02 });

  // 10. Woven Burlap Rice Sack
  const sackMap = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#d8c096';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(110,82,48,0.28)';
    for (let i = 0; i < w; i += 5) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
    }
    ctx.fillStyle = '#c83e37';
    ctx.fillRect(0, h * 0.34, w, 20);
    ctx.fillStyle = '#2d8a4e';
    ctx.fillRect(0, h * 0.45, w, 14);
  });
  const riceSack = new THREE.MeshStandardMaterial({ map: sackMap, roughness: 0.88 });

  // 11. Architectural Office Glass with diagonal shine streaks
  const glassMap = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = 'rgba(148,214,242,0.55)';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.34)';
    ctx.beginPath();
    ctx.moveTo(30, 0); ctx.lineTo(75, 0); ctx.lineTo(0, 140); ctx.lineTo(0, 95);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(120, 0); ctx.lineTo(145, 0); ctx.lineTo(0, 240); ctx.lineTo(0, 215);
    ctx.closePath(); ctx.fill();
  });
  const glass = new THREE.MeshStandardMaterial({
    map: glassMap,
    color: new THREE.Color('#b6e4f8'),
    roughness: 0.08,
    metalness: 0.25,
    transparent: true,
    opacity: 0.56,
  });

  const makeColor = (hex, roughness = 0.65, metalness = 0.05) =>
    new THREE.MeshStandardMaterial({ color: new THREE.Color(hex), roughness, metalness });

  return {
    stainless,
    stainlessDark,
    terracottaRoof,
    ceramicWall,
    epoxyFloor,
    pantryFloor,
    cleanroomFloor,
    wetTileFloor,
    creamStucco,
    wood,
    woodDark,
    asphalt,
    grass,
    paving,
    riceSack,
    glass,
    makeColor,
    makeCanvas,
    mbgBlue: makeColor('#1971c2', 0.4, 0.14),
    mbgTeal: makeColor('#0ca678', 0.45, 0.08),
    mbgWhite: makeColor('#f6f8fa', 0.38, 0.06),
    darkMetal: makeColor('#2c333d', 0.45, 0.65),
    rubber: makeColor('#1d2128', 0.88, 0.05),
    concrete: makeColor('#9da39e', 0.86, 0.02),
    soil: makeColor('#66462e', 0.94, 0.0),
    foliageDark: makeColor('#2a6331', 0.8, 0.0),
    foliageMid: makeColor('#478f3e', 0.76, 0.0),
    foliageBright: makeColor('#73b549', 0.72, 0.0),
    flameBlue: new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0284c7',
      emissiveIntensity: 2.1,
      roughness: 0.2,
    }),
    ledGreen: new THREE.MeshStandardMaterial({
      color: '#4ade80',
      emissive: '#16a34a',
      emissiveIntensity: 1.6,
    }),
    headlight: new THREE.MeshStandardMaterial({
      color: '#fef9c3',
      emissive: '#fde047',
      emissiveIntensity: 1.4,
    }),
  };
}
