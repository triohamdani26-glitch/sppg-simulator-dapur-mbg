import * as THREE from 'three';

function addBox(parent, w, h, d, mat, x = 0, y = 0, z = 0, cast = true, recv = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = recv;
  parent.add(m);
  return m;
}

function addCyl(parent, rt, rb, h, seg, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function makeSignMesh(mats, text, subtext, bg = '#1c7ed6', fg = '#ffffff', w = 1.6, h = 0.55) {
  const tex = mats.makeCanvas(512, 192, (ctx, cw, ch) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, cw, ch);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, cw - 16, ch - 16);
    ctx.fillStyle = fg;
    ctx.font = 'bold 46px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cw / 2, subtext ? ch * 0.40 : ch * 0.52);
    if (subtext) {
      ctx.font = 'bold 24px sans-serif';
      ctx.fillStyle = '#e0f2fe';
      ctx.fillText(subtext, cw / 2, ch * 0.74);
    }
  });
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 });
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.08), mat);
}

export function buildBananaTree(mats, scale = 1) {
  const g = new THREE.Group();
  addCyl(g, 0.08, 0.13, 1.35, 8, mats.makeColor('#6a8742', 0.85), 0, 0.67, 0);
  const leafMat = mats.makeColor('#4da644', 0.72);
  const leafDark = mats.makeColor('#368033', 0.78);
  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * Math.PI * 2 + 0.2;
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 1.05), i % 2 ? leafMat : leafDark);
    leaf.position.set(Math.sin(angle) * 0.45, 1.32 + (i % 2) * 0.08, Math.cos(angle) * 0.45);
    leaf.rotation.y = angle;
    leaf.rotation.x = 0.42 + (i % 3) * 0.1;
    leaf.castShadow = true;
    g.add(leaf);
  }
  g.scale.setScalar(scale);
  return g;
}

export function buildMangoTree(mats, scale = 1) {
  const g = new THREE.Group();
  addCyl(g, 0.12, 0.2, 1.1, 8, mats.woodDark, 0, 0.55, 0);
  const puffs = [
    [0, 1.45, 0, 0.72, mats.foliageMid],
    [-0.38, 1.28, 0.25, 0.52, mats.foliageDark],
    [0.4, 1.3, -0.2, 0.55, mats.foliageBright],
    [0.15, 1.65, 0.28, 0.48, mats.foliageBright],
    [-0.2, 1.58, -0.32, 0.5, mats.foliageMid],
  ];
  for (const [x, y, z, r, m] of puffs) {
    const s = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), m);
    s.position.set(x, y, z);
    s.castShadow = true;
    s.receiveShadow = true;
    g.add(s);
  }
  g.scale.setScalar(scale);
  return g;
}

// 1. Modular Room: Dapur Utama (Main Cooking Room)
export function buildRoomDapurUtama(mats) {
  const g = new THREE.Group();
  // Floor slab
  addBox(g, 4.6, 0.18, 4.0, mats.epoxyFloor, 0, 0.09, 0, false, true);
  // Back cutaway walls (NW and NE sides so camera from +X/+Z looks right inside!)
  addBox(g, 4.6, 2.2, 0.18, mats.ceramicWall, 0, 1.2, -1.91);
  addBox(g, 0.18, 2.2, 4.0, mats.ceramicWall, -2.21, 1.2, 0);
  // Wall top trim cap (cutaway architectural edge)
  addBox(g, 4.64, 0.08, 0.22, mats.creamStucco, 0, 2.32, -1.91);
  addBox(g, 0.22, 0.08, 4.04, mats.creamStucco, -2.21, 2.32, 0);
  // Stainless exhaust hood mounted on back wall
  addBox(g, 3.0, 0.45, 0.95, mats.stainless, -0.3, 1.92, -1.35);
  addBox(g, 0.45, 0.55, 0.45, mats.stainlessDark, -1.1, 2.35, -1.45);
  addBox(g, 0.45, 0.55, 0.45, mats.stainlessDark, 0.4, 2.35, -1.45);
  // Wall hanging utensils rack
  addBox(g, 1.4, 0.06, 0.08, mats.stainlessDark, -2.08, 1.45, 0.3);
  // Floor drain grating
  addBox(g, 0.35, 0.03, 1.8, mats.darkMetal, 0.2, 0.19, 0.4);
  // Two bright green/blue LPG 50kg cylinders in corner
  addCyl(g, 0.2, 0.2, 0.85, 14, mats.makeColor('#ec4899', 0.4, 0.2), 1.75, 0.6, -1.45);
  addCyl(g, 0.2, 0.2, 0.85, 14, mats.makeColor('#0ea5e9', 0.4, 0.2), 1.3, 0.6, -1.45);
  // Ventilation window on left wall
  addBox(g, 0.24, 0.55, 1.2, mats.glass, -2.21, 1.75, -0.4);
  return g;
}

// 2. Modular Room: Gudang Pangan (Food Pantry)
export function buildRoomGudang(mats) {
  const g = new THREE.Group();
  addBox(g, 4.2, 0.18, 3.8, mats.epoxyFloor, 0, 0.09, 0, false, true);
  addBox(g, 4.2, 2.2, 0.18, mats.ceramicWall, 0, 1.2, -1.81);
  addBox(g, 0.18, 2.2, 3.8, mats.ceramicWall, -2.01, 1.2, 0);
  addBox(g, 4.24, 0.08, 0.22, mats.creamStucco, 0, 2.32, -1.81);
  addBox(g, 0.22, 0.08, 3.84, mats.creamStucco, -2.01, 2.32, 0);
  // Wooden floor pallets for dry rice sacks
  for (let i = 0; i < 2; i++) {
    addBox(g, 1.15, 0.1, 1.15, mats.wood, -0.9 + i * 1.4, 0.23, -0.8);
  }
  // Wall temperature monitor panel
  addBox(g, 0.45, 0.35, 0.06, mats.darkMetal, 1.2, 1.55, -1.69);
  addBox(g, 0.32, 0.18, 0.07, mats.ledGreen, 1.2, 1.55, -1.68);
  // Vent louver
  addBox(g, 0.9, 0.42, 0.1, mats.stainlessDark, -0.4, 1.85, -1.7);
  // Yellow safety floor stripe
  addBox(g, 3.6, 0.02, 0.1, mats.makeColor('#eab308', 0.6), 0, 0.19, 1.2);
  return g;
}

// 3. Modular Room: Ruang Pemorsian (Hygienic Portioning Room)
export function buildRoomPemorsian(mats) {
  const g = new THREE.Group();
  addBox(g, 4.6, 0.18, 3.8, mats.cleanroomFloor, 0, 0.09, 0, false, true);
  addBox(g, 4.6, 2.2, 0.18, mats.ceramicWall, 0, 1.2, -1.81);
  addBox(g, 0.18, 2.2, 3.8, mats.ceramicWall, -2.21, 1.2, 0);
  addBox(g, 4.64, 0.08, 0.22, mats.mbgTeal, 0, 2.32, -1.81);
  addBox(g, 0.22, 0.08, 3.84, mats.mbgTeal, -2.21, 2.32, 0);
  // Glass pass-through hatch from cooking area
  addBox(g, 1.6, 0.9, 0.24, mats.stainless, -0.4, 1.35, -1.81);
  addBox(g, 1.4, 0.72, 0.28, mats.glass, -0.4, 1.35, -1.81);
  // Handwashing stainless basin on left wall
  addBox(g, 0.52, 0.35, 0.6, mats.stainless, -1.85, 0.85, 0.6);
  addBox(g, 0.18, 0.32, 0.22, mats.mbgBlue, -2.06, 1.35, 0.6); // soap dispenser
  // SOP nutrition chart poster on back wall
  const poster = makeSignMesh(mats, 'SOP GIZI', 'CEK SUHU & PORSI', '#0f766e', '#ffffff', 1.1, 0.7);
  poster.position.set(1.25, 1.45, -1.68);
  g.add(poster);
  return g;
}

// 4. Modular Room: Ruang Pencucian (Dishwashing Bay)
export function buildRoomPencucian(mats) {
  const g = new THREE.Group();
  addBox(g, 4.0, 0.18, 3.6, mats.wetTileFloor, 0, 0.09, 0, false, true);
  addBox(g, 4.0, 2.2, 0.18, mats.ceramicWall, 0, 1.2, -1.71);
  addBox(g, 0.18, 2.2, 3.6, mats.ceramicWall, -1.91, 1.2, 0);
  addBox(g, 4.04, 0.08, 0.22, mats.mbgBlue, 0, 2.32, -1.71);
  addBox(g, 0.22, 0.08, 3.64, mats.mbgBlue, -1.91, 2.32, 0);
  // Drainage channel
  addBox(g, 2.6, 0.03, 0.28, mats.darkMetal, 0, 0.19, 0.5);
  // Wall water heater & pipes
  addCyl(g, 0.22, 0.22, 0.65, 14, mats.mbgWhite, 1.2, 1.65, -1.42);
  addCyl(g, 0.04, 0.04, 1.3, 8, mats.stainlessDark, 1.0, 1.0, -1.55);
  // Blue sanitization bins
  addBox(g, 0.55, 0.48, 0.55, mats.mbgBlue, -1.35, 0.42, 0.9);
  addBox(g, 0.55, 0.48, 0.55, mats.mbgTeal, -0.65, 0.42, 0.9);
  return g;
}

// 5. Modular Room: Kantor Pengelola (Manager Office)
export function buildRoomKantor(mats) {
  const g = new THREE.Group();
  addBox(g, 4.0, 0.18, 3.6, mats.wood, 0, 0.09, 0, false, true);
  addBox(g, 4.0, 2.2, 0.18, mats.creamStucco, 0, 1.2, -1.71);
  addBox(g, 0.18, 2.2, 3.6, mats.creamStucco, -1.91, 1.2, 0);
  // Glass front partition accent
  addBox(g, 1.8, 1.8, 0.08, mats.glass, 1.0, 1.08, 1.72);
  addBox(g, 1.86, 0.08, 0.12, mats.darkMetal, 1.0, 1.98, 1.72);
  // Manager desk + PC monitor + chair
  addBox(g, 1.5, 0.08, 0.78, mats.woodDark, 0.1, 0.88, -0.35);
  addBox(g, 0.08, 0.72, 0.72, mats.darkMetal, -0.58, 0.52, -0.35);
  addBox(g, 0.08, 0.72, 0.72, mats.darkMetal, 0.78, 0.52, -0.35);
  addBox(g, 0.58, 0.36, 0.05, mats.darkMetal, 0.1, 1.18, -0.52);
  addBox(g, 0.52, 0.3, 0.06, mats.makeColor('#38bdf8', 0.2), 0.1, 1.18, -0.51);
  // Office chair
  addBox(g, 0.46, 0.08, 0.46, mats.mbgBlue, 0.1, 0.55, 0.25);
  addBox(g, 0.46, 0.52, 0.08, mats.mbgBlue, 0.1, 0.82, 0.45);
  // Whiteboard schedule on back wall
  const wb = makeSignMesh(mats, 'JADWAL SPPG', 'TARGET HARIAN MBG', '#ffffff', '#0f172a', 1.45, 0.8);
  wb.position.set(0.2, 1.5, -1.58);
  g.add(wb);
  // Filing cabinet
  addBox(g, 0.62, 1.35, 0.55, mats.stainlessDark, -1.45, 0.85, -1.25);
  // Indoor potted plant
  addCyl(g, 0.2, 0.15, 0.35, 10, mats.makeColor('#b45309', 0.8), 1.5, 0.35, -1.2);
  const plant = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 1), mats.foliageMid);
  plant.position.set(1.5, 0.75, -1.2);
  plant.castShadow = true;
  g.add(plant);
  return g;
}

// 6. Full SPPG Cutaway Compound Building
export function buildSppgCutawayBuilding(mats) {
  const g = new THREE.Group();
  // Base concrete courtyard plinth
  addBox(g, 11.4, 0.24, 8.8, mats.concrete, 0, 0.12, 0, false, true);
  // 5 Interior Floor Zones
  addBox(g, 4.6, 0.06, 4.0, mats.epoxyFloor, -2.8, 0.26, -1.8, false, true);      // Dapur Utama
  addBox(g, 4.2, 0.06, 3.8, mats.epoxyFloor, 2.2, 0.26, -1.9, false, true);       // Gudang
  addBox(g, 4.6, 0.06, 3.6, mats.cleanroomFloor, -2.8, 0.26, 2.1, false, true);   // Pemorsian
  addBox(g, 3.0, 0.06, 3.6, mats.wetTileFloor, 1.1, 0.26, 2.1, false, true);      // Pencucian
  addBox(g, 2.6, 0.06, 3.6, mats.wood, 3.9, 0.26, 2.1, false, true);              // Kantor

  // Exterior back walls (cutaway style: taller in back, low waist cutaway in front)
  addBox(g, 10.6, 2.4, 0.22, mats.creamStucco, 0, 1.44, -3.95);
  addBox(g, 0.22, 2.4, 7.9, mats.creamStucco, -5.2, 1.44, 0);
  // Inner room partition walls (cutaway mid-height for clear interior readability)
  addBox(g, 0.18, 1.85, 4.0, mats.ceramicWall, -0.35, 1.15, -1.9);
  addBox(g, 10.3, 1.6, 0.18, mats.ceramicWall, 0, 1.05, 0.25);
  addBox(g, 0.18, 1.5, 3.6, mats.ceramicWall, -0.45, 1.0, 2.1);
  addBox(g, 0.12, 1.8, 3.5, mats.glass, 2.6, 1.15, 2.1);

  // Low front cutaway perimeter curb walls
  addBox(g, 10.6, 0.55, 0.2, mats.creamStucco, 0, 0.52, 3.95);
  addBox(g, 0.2, 0.55, 7.9, mats.creamStucco, 5.2, 0.52, 0);

  // Partial cutaway terracotta Indonesian roof overhang on back edges!
  const backRoof1 = new THREE.Mesh(new THREE.BoxGeometry(11.3, 0.18, 2.4), mats.terracottaRoof);
  backRoof1.position.set(0, 3.05, -3.35);
  backRoof1.rotation.x = 0.28;
  backRoof1.castShadow = true;
  backRoof1.receiveShadow = true;
  g.add(backRoof1);

  const backRoof2 = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.18, 8.6), mats.terracottaRoof);
  backRoof2.position.set(-4.7, 3.0, 0);
  backRoof2.rotation.z = -0.28;
  backRoof2.castShadow = true;
  g.add(backRoof2);

  // SPPG Signboard on front right
  const sign = makeSignMesh(mats, 'SPPG — DAPUR MBG', 'SATUAN PELAYANAN PEMENUHAN GIZI', '#0284c7', '#ffffff', 2.8, 0.85);
  sign.position.set(2.8, 1.15, 4.05);
  g.add(sign);

  // Exhaust hood in kitchen wing
  addBox(g, 3.2, 0.45, 0.9, mats.stainless, -2.8, 2.15, -3.35);
  // Decorative tropical planter boxes along front curb
  for (const px of [-4.2, -1.6, 0.4]) {
    addBox(g, 0.9, 0.35, 0.35, mats.woodDark, px, 0.42, 4.25);
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 1), mats.foliageBright);
    bush.position.set(px, 0.72, 4.25);
    bush.scale.set(1.5, 0.8, 0.8);
    g.add(bush);
  }
  return g;
}

// 7. Pasar Tradisional Indonesia
export function buildPasarTradisional(mats) {
  const g = new THREE.Group();
  addBox(g, 5.4, 0.18, 4.4, mats.concrete, 0, 0.09, 0, false, true);
  // Main market pavilion columns
  for (const x of [-2.1, 0, 2.1]) {
    for (const z of [-1.5, 1.5]) {
      addBox(g, 0.18, 2.1, 0.18, mats.creamStucco, x, 1.2, z);
    }
  }
  // Double pitched terracotta roof
  const r1 = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.16, 2.4), mats.terracottaRoof);
  r1.position.set(0, 2.68, -0.98);
  r1.rotation.x = -0.34;
  r1.castShadow = true;
  g.add(r1);
  const r2 = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.16, 2.4), mats.terracottaRoof);
  r2.position.set(0, 2.68, 0.98);
  r2.rotation.x = 0.34;
  r2.castShadow = true;
  g.add(r2);
  // Colorful Indonesian market tarpaulin awnings
  const awningColors = ['#f97316', '#0ea5e9', '#16a34a'];
  awningColors.forEach((hex, idx) => {
    const aw = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.07, 1.05), mats.makeColor(hex, 0.75));
    aw.position.set(-1.6 + idx * 1.6, 1.78, 1.9);
    aw.rotation.x = 0.25;
    aw.castShadow = true;
    g.add(aw);
    // Wooden produce stall under awning
    addBox(g, 1.35, 0.65, 0.72, mats.wood, -1.6 + idx * 1.6, 0.52, 1.45);
    // Colorful veggies & fruits crates
    const produceColors = ['#22c55e', '#ef4444', '#facc15', '#fb923c'];
    for (let c = 0; c < 3; c++) {
      addBox(g, 0.36, 0.22, 0.44, mats.makeColor(produceColors[(idx + c) % 4], 0.8), -2.0 + idx * 1.6 + c * 0.4, 0.95, 1.45);
    }
  });
  // Rice sacks stacked on side
  addBox(g, 0.55, 0.26, 0.75, mats.riceSack, -2.0, 0.31, -0.3);
  addBox(g, 0.55, 0.26, 0.75, mats.riceSack, -2.0, 0.57, -0.3);
  // Signboard
  const sign = makeSignMesh(mats, 'PASAR RAKYAT', 'BAHAN PANGAN SEGAR', '#ea580c', '#ffffff', 2.2, 0.62);
  sign.position.set(0, 2.35, 1.95);
  g.add(sign);
  return g;
}

// 8. Sekolah Indonesia (SD/SMP)
export function buildSekolahIndonesia(mats) {
  const g = new THREE.Group();
  // Courtyard + grass strip
  addBox(g, 6.4, 0.18, 5.2, mats.concrete, 0, 0.09, 0, false, true);
  addBox(g, 6.4, 0.19, 1.0, mats.grass, 0, 0.09, -2.1, false, true);
  // L-shaped school classroom building
  addBox(g, 5.4, 2.1, 1.8, mats.creamStucco, -0.2, 1.2, -1.2);
  addBox(g, 1.8, 2.1, 2.4, mats.creamStucco, -2.0, 1.2, 0.9);
  // Clean pitched terracotta gable roofs flush over both L-shaped classroom wings
  const rMain1 = new THREE.Mesh(new THREE.BoxGeometry(5.65, 0.14, 1.25), mats.terracottaRoof);
  rMain1.position.set(-0.2, 2.52, -1.68);
  rMain1.rotation.x = -0.38;
  rMain1.castShadow = true;
  g.add(rMain1);
  const rMain2 = new THREE.Mesh(new THREE.BoxGeometry(5.65, 0.14, 1.25), mats.terracottaRoof);
  rMain2.position.set(-0.2, 2.52, -0.72);
  rMain2.rotation.x = 0.38;
  rMain2.castShadow = true;
  g.add(rMain2);
  const rWing1 = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.14, 2.65), mats.terracottaRoof);
  rWing1.position.set(-2.48, 2.48, 0.9);
  rWing1.rotation.z = 0.38;
  rWing1.castShadow = true;
  g.add(rWing1);
  const rWing2 = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.14, 2.65), mats.terracottaRoof);
  rWing2.position.set(-1.52, 2.48, 0.9);
  rWing2.rotation.z = -0.38;
  rWing2.castShadow = true;
  g.add(rWing2);
  // Classroom windows & doors (classic Indonesian teal-green trim)
  const trim = mats.makeColor('#0f766e', 0.6);
  for (let i = 0; i < 4; i++) {
    addBox(g, 0.65, 0.72, 0.1, mats.glass, -1.7 + i * 1.1, 1.35, -0.28);
    addBox(g, 0.75, 0.08, 0.14, trim, -1.7 + i * 1.1, 1.72, -0.28);
  }
  addBox(g, 0.62, 1.25, 0.1, mats.woodDark, -1.08, 0.82, 0.9);
  // Flagpole with Indonesian Merah Putih flag in courtyard!
  addBox(g, 0.6, 0.25, 0.6, mats.mbgWhite, 1.5, 0.3, 1.1);
  addCyl(g, 0.035, 0.045, 3.1, 8, mats.stainless, 1.5, 1.85, 1.1);
  addBox(g, 0.72, 0.22, 0.04, mats.makeColor('#dc2626', 0.7), 1.88, 3.22, 1.1);
  addBox(g, 0.72, 0.22, 0.04, mats.mbgWhite, 1.88, 3.0, 1.1);
  // School signboard
  const sign = makeSignMesh(mats, 'SDN NUSANTARA', 'PENERIMA MANFAAT MBG', '#15803d', '#ffffff', 2.1, 0.58);
  sign.position.set(1.2, 0.95, 2.45);
  g.add(sign);
  return g;
}

// 9. Permukiman Indonesia
export function buildPermukiman(mats) {
  const g = new THREE.Group();
  addBox(g, 5.4, 0.16, 4.6, mats.grass, 0, 0.08, 0, false, true);
  const houses = [
    { x: -1.3, z: -0.9, w: 2.1, d: 1.8, wall: '#f5e6cc', accent: '#0284c7' },
    { x: 1.3, z: -0.6, w: 1.9, d: 1.7, wall: '#e8f5e9', accent: '#16a34a' },
    { x: -0.2, z: 1.2, w: 2.2, d: 1.6, wall: '#fff3e0', accent: '#ea580c' },
  ];
  for (const h of houses) {
    addBox(g, h.w, 1.35, h.d, mats.makeColor(h.wall, 0.85), h.x, 0.82, h.z);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(h.w, h.d) * 0.84, 0.95, 4), mats.terracottaRoof);
    roof.position.set(h.x, 1.95, h.z);
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    g.add(roof);
    addBox(g, 0.45, 0.85, 0.08, mats.woodDark, h.x - 0.3, 0.6, h.z + h.d / 2 + 0.02);
    addBox(g, 0.45, 0.45, 0.08, mats.glass, h.x + 0.38, 0.95, h.z + h.d / 2 + 0.02);
    addBox(g, h.w * 0.9, 0.14, 0.08, mats.makeColor(h.accent, 0.6), h.x, 1.48, h.z + h.d / 2 + 0.04);
  }
  const tree = buildBananaTree(mats, 0.85);
  tree.position.set(1.9, 0.16, 1.35);
  g.add(tree);
  return g;
}

// 10. Peternakan dan Kebun (Farm & Garden)
export function buildPeternakanKebun(mats) {
  const g = new THREE.Group();
  addBox(g, 5.4, 0.16, 4.6, mats.grass, 0, 0.08, 0, false, true);
  // Vegetable raised beds (4 rows)
  for (let r = 0; r < 4; r++) {
    const z = -1.35 + r * 0.85;
    addBox(g, 2.4, 0.16, 0.56, mats.soil, -1.1, 0.24, z);
    for (let c = 0; c < 5; c++) {
      const crop = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.18, 0),
        r % 2 === 0 ? mats.foliageBright : mats.foliageMid
      );
      crop.position.set(-2.0 + c * 0.45, 0.4, z);
      crop.castShadow = true;
      g.add(crop);
    }
  }
  // Wooden chicken coop (kandang ayam petelur)
  addBox(g, 1.85, 1.1, 1.5, mats.wood, 1.45, 0.72, -0.95);
  const coopRoof = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.12, 1.8), mats.terracottaRoof);
  coopRoof.position.set(1.45, 1.38, -0.95);
  coopRoof.rotation.x = 0.2;
  coopRoof.castShadow = true;
  g.add(coopRoof);
  // Wooden fence pen + little white/brown chickens
  addBox(g, 1.9, 0.35, 0.08, mats.woodDark, 1.45, 0.34, 1.45);
  addBox(g, 0.08, 0.35, 1.7, mats.woodDark, 0.5, 0.34, 0.65);
  addBox(g, 0.08, 0.35, 1.7, mats.woodDark, 2.4, 0.34, 0.65);
  const chickenPos = [[1.0, 0.5], [1.6, 0.9], [1.9, 0.4], [1.25, 1.1]];
  chickenPos.forEach(([cx, cz], idx) => {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), idx % 2 ? mats.mbgWhite : mats.makeColor('#b45309'));
    body.position.set(cx, 0.3, cz);
    body.scale.set(1.2, 0.9, 0.85);
    body.castShadow = true;
    g.add(body);
  });
  const banana = buildBananaTree(mats, 0.9);
  banana.position.set(-2.1, 0.16, 1.55);
  g.add(banana);
  return g;
}

// 11. Modular Isometric Road & Ground Tiles
export function buildRoadTile(mats, type = 'ne') {
  const g = new THREE.Group();
  // Grass verge base
  addBox(g, 3.2, 0.14, 3.2, mats.grass, 0, 0.07, 0, false, true);
  if (type === 'ne') {
    addBox(g, 3.2, 0.16, 1.95, mats.asphalt, 0, 0.08, 0, false, true);
    // Sidewalk curbs
    addBox(g, 3.2, 0.2, 0.16, mats.concrete, 0, 0.1, -1.04, false, true);
    addBox(g, 3.2, 0.2, 0.16, mats.concrete, 0, 0.1, 1.04, false, true);
    // Dashed center line
    addBox(g, 0.85, 0.02, 0.1, mats.mbgWhite, -0.75, 0.17, 0, false, true);
    addBox(g, 0.85, 0.02, 0.1, mats.mbgWhite, 0.75, 0.17, 0, false, true);
  } else if (type === 'nw') {
    addBox(g, 1.95, 0.16, 3.2, mats.asphalt, 0, 0.08, 0, false, true);
    addBox(g, 0.16, 0.2, 3.2, mats.concrete, -1.04, 0.1, 0, false, true);
    addBox(g, 0.16, 0.2, 3.2, mats.concrete, 1.04, 0.1, 0, false, true);
    addBox(g, 0.1, 0.02, 0.85, mats.mbgWhite, 0, 0.17, -0.75, false, true);
    addBox(g, 0.1, 0.02, 0.85, mats.mbgWhite, 0, 0.17, 0.75, false, true);
  } else if (type === 'cross') {
    addBox(g, 3.2, 0.16, 1.95, mats.asphalt, 0, 0.08, 0, false, true);
    addBox(g, 1.95, 0.16, 3.2, mats.asphalt, 0, 0.08, 0, false, true);
    // Zebra cross stripes
    for (let i = -2; i <= 2; i++) {
      addBox(g, 0.35, 0.02, 0.16, mats.mbgWhite, -1.25, 0.17, i * 0.34, false, true);
      addBox(g, 0.16, 0.02, 0.35, mats.mbgWhite, i * 0.34, 0.17, 1.25, false, true);
    }
  } else {
    // Courtyard paving tile
    addBox(g, 3.2, 0.16, 3.2, mats.concrete, 0, 0.08, 0, false, true);
  }
  return g;
}
