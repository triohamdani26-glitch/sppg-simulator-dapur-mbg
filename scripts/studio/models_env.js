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
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.08), mat);
  mesh.castShadow = true;
  return mesh;
}

/** Graceful curved Indonesian tropical banana tree with arched multi-segment fronds */
export function buildBananaTree(mats, scale = 1) {
  const g = new THREE.Group();
  // Tapered ringed pseudostem
  addCyl(g, 0.09, 0.16, 1.45, 10, mats.makeColor('#6a8a3d', 0.85), 0, 0.72, 0);
  addCyl(g, 0.12, 0.17, 0.25, 10, mats.makeColor('#594732', 0.9), 0, 0.12, 0);
  const leafLight = mats.makeColor('#64b543', 0.68);
  const leafMid = mats.makeColor('#469135', 0.74);
  const leafDark = mats.makeColor('#2f6e27', 0.78);
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2 + 0.25;
    const frond = new THREE.Group();
    frond.position.set(0, 1.38 + (i % 2) * 0.1, 0);
    frond.rotation.y = angle;
    const mat = i % 3 === 0 ? leafLight : i % 3 === 1 ? leafMid : leafDark;
    // Inner leaf segment rising up
    const seg1 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.035, 0.62), mat);
    seg1.position.set(0, 0.14, 0.3);
    seg1.rotation.x = -0.35;
    seg1.castShadow = true;
    frond.add(seg1);
    // Outer leaf segment arching gracefully downward
    const seg2 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.62), mat);
    seg2.position.set(0, 0.04, 0.84);
    seg2.rotation.x = 0.52;
    seg2.castShadow = true;
    frond.add(seg2);
    // Central pale stem rib
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.045, 0.62), mats.makeColor('#a3d977', 0.7));
    rib.position.copy(seg1.position);
    rib.rotation.copy(seg1.rotation);
    frond.add(rib);
    g.add(frond);
  }
  g.scale.setScalar(scale);
  return g;
}

/** Lush sculpted tropical mango tree with layered foliage clusters and warm fruit */
export function buildMangoTree(mats, scale = 1) {
  const g = new THREE.Group();
  addCyl(g, 0.14, 0.24, 1.15, 10, mats.woodDark, 0, 0.56, 0);
  // Branches
  const b1 = addCyl(g, 0.07, 0.11, 0.65, 8, mats.woodDark, -0.22, 1.05, 0.12);
  b1.rotation.z = 0.45;
  const b2 = addCyl(g, 0.07, 0.11, 0.65, 8, mats.woodDark, 0.24, 1.08, -0.1);
  b2.rotation.z = -0.42;

  const puffs = [
    [0, 1.56, 0, 0.72, mats.foliageMid],
    [-0.44, 1.32, 0.28, 0.54, mats.foliageDark],
    [0.46, 1.34, -0.22, 0.56, mats.foliageMid],
    [0.2, 1.78, 0.26, 0.5, mats.foliageBright],
    [-0.24, 1.68, -0.32, 0.52, mats.foliageMid],
    [0.05, 1.38, 0.44, 0.44, mats.foliageBright],
    [-0.42, 1.55, -0.12, 0.46, mats.foliageBright],
  ];
  for (const [x, y, z, r, m] of puffs) {
    const s = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), m);
    s.position.set(x, y, z);
    s.scale.set(1.08, 0.86, 1.05);
    s.castShadow = true;
    s.receiveShadow = true;
    g.add(s);
  }
  // Golden mangoes peeking out
  const mangoMat = mats.makeColor('#f59e0b', 0.45);
  for (const [mx, my, mz] of [[0.38, 1.18, 0.34], [-0.35, 1.24, 0.38], [0.16, 1.48, 0.58]]) {
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), mangoMat);
    f.position.set(mx, my, mz);
    g.add(f);
  }
  g.scale.setScalar(scale);
  return g;
}

/** Detailed potted tropical shrub */
function buildPlanter(mats, x, y, z, w = 0.9) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  addBox(g, w, 0.36, 0.38, mats.woodDark, 0, 0.18, 0);
  addBox(g, w - 0.08, 0.06, 0.3, mats.soil, 0, 0.35, 0);
  for (let i = -1; i <= 1; i++) {
    const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 1), i === 0 ? mats.foliageBright : mats.foliageMid);
    s.position.set(i * (w * 0.28), 0.52, 0);
    s.scale.set(1.1, 0.85, 0.9);
    s.castShadow = true;
    g.add(s);
  }
  return g;
}

export function buildRoomDapurUtama(mats) {
  const g = new THREE.Group();
  addBox(g, 4.6, 0.2, 4.0, mats.epoxyFloor, 0, 0.1, 0, false, true);
  addBox(g, 4.6, 2.3, 0.22, mats.ceramicWall, 0, 1.25, -1.9);
  addBox(g, 0.22, 2.3, 4.0, mats.ceramicWall, -2.2, 1.25, 0);
  addBox(g, 4.66, 0.09, 0.26, mats.creamStucco, 0, 2.42, -1.9);
  addBox(g, 0.26, 0.09, 4.06, mats.creamStucco, -2.2, 2.42, 0);
  // Dual stainless exhaust hoods with angled ducts
  addBox(g, 3.1, 0.48, 0.96, mats.stainless, -0.25, 1.98, -1.32);
  addBox(g, 3.16, 0.08, 1.0, mats.stainlessDark, -0.25, 1.74, -1.32);
  addBox(g, 0.46, 0.62, 0.46, mats.stainlessDark, -1.1, 2.45, -1.42);
  addBox(g, 0.46, 0.62, 0.46, mats.stainlessDark, 0.45, 2.45, -1.42);
  // Stainless steel floor drain grate
  addBox(g, 0.36, 0.03, 1.9, mats.darkMetal, 0.2, 0.21, 0.4);
  // Industrial pink/blue LPG gas cylinders + copper manifold pipe
  addCyl(g, 0.22, 0.22, 0.88, 16, mats.makeColor('#db2777', 0.38, 0.25), 1.75, 0.64, -1.45);
  addCyl(g, 0.22, 0.22, 0.88, 16, mats.makeColor('#0284c7', 0.38, 0.25), 1.25, 0.64, -1.45);
  addBox(g, 0.26, 0.6, 1.35, mats.glass, -2.2, 1.75, -0.3);
  return g;
}

export function buildRoomGudang(mats) {
  const g = new THREE.Group();
  addBox(g, 4.2, 0.2, 3.8, mats.pantryFloor, 0, 0.1, 0, false, true);
  addBox(g, 4.2, 2.3, 0.22, mats.ceramicWall, 0, 1.25, -1.8);
  addBox(g, 0.22, 2.3, 3.8, mats.ceramicWall, -2.0, 1.25, 0);
  addBox(g, 4.26, 0.09, 0.26, mats.creamStucco, 0, 2.42, -1.8);
  addBox(g, 0.26, 0.09, 3.86, mats.creamStucco, -2.0, 2.42, 0);
  for (let i = 0; i < 2; i++) {
    addBox(g, 1.2, 0.12, 1.2, mats.wood, -0.9 + i * 1.45, 0.26, -0.8);
    addBox(g, 0.65, 0.26, 0.82, mats.riceSack, -0.9 + i * 1.45, 0.45, -0.8);
  }
  addBox(g, 0.5, 0.38, 0.07, mats.darkMetal, 1.25, 1.6, -1.66);
  addBox(g, 0.36, 0.2, 0.08, mats.ledGreen, 1.25, 1.6, -1.65);
  addBox(g, 3.6, 0.02, 0.12, mats.makeColor('#eab308', 0.55), 0, 0.21, 1.25);
  return g;
}

export function buildRoomPemorsian(mats) {
  const g = new THREE.Group();
  addBox(g, 4.6, 0.2, 3.8, mats.cleanroomFloor, 0, 0.1, 0, false, true);
  addBox(g, 4.6, 2.3, 0.22, mats.ceramicWall, 0, 1.25, -1.8);
  addBox(g, 0.22, 2.3, 3.8, mats.ceramicWall, -2.2, 1.25, 0);
  addBox(g, 4.66, 0.09, 0.26, mats.mbgTeal, 0, 2.42, -1.8);
  addBox(g, 0.26, 0.09, 3.86, mats.mbgTeal, -2.2, 2.42, 0);
  addBox(g, 1.65, 0.92, 0.26, mats.stainless, -0.4, 1.38, -1.8);
  addBox(g, 1.45, 0.74, 0.3, mats.glass, -0.4, 1.38, -1.8);
  addBox(g, 0.56, 0.36, 0.62, mats.stainless, -1.82, 0.88, 0.6);
  const poster = makeSignMesh(mats, 'SOP GIZI', 'CEK SUHU & PORSI', '#0f766e', '#ffffff', 1.15, 0.72);
  poster.position.set(1.25, 1.5, -1.65);
  g.add(poster);
  return g;
}

export function buildRoomPencucian(mats) {
  const g = new THREE.Group();
  addBox(g, 4.0, 0.2, 3.6, mats.wetTileFloor, 0, 0.1, 0, false, true);
  addBox(g, 4.0, 2.3, 0.22, mats.ceramicWall, 0, 1.25, -1.7);
  addBox(g, 0.22, 2.3, 3.6, mats.ceramicWall, -1.9, 1.25, 0);
  addBox(g, 4.06, 0.09, 0.26, mats.mbgBlue, 0, 2.42, -1.7);
  addBox(g, 0.26, 0.09, 3.66, mats.mbgBlue, -1.9, 2.42, 0);
  addBox(g, 2.6, 0.03, 0.3, mats.darkMetal, 0, 0.21, 0.5);
  addCyl(g, 0.24, 0.24, 0.68, 16, mats.mbgWhite, 1.2, 1.68, -1.4);
  addBox(g, 0.56, 0.5, 0.56, mats.mbgBlue, -1.35, 0.45, 0.9);
  addBox(g, 0.56, 0.5, 0.56, mats.mbgTeal, -0.65, 0.45, 0.9);
  return g;
}

export function buildRoomKantor(mats) {
  const g = new THREE.Group();
  addBox(g, 4.0, 0.2, 3.6, mats.wood, 0, 0.1, 0, false, true);
  addBox(g, 4.0, 2.3, 0.22, mats.creamStucco, 0, 1.25, -1.7);
  addBox(g, 0.22, 2.3, 3.6, mats.creamStucco, -1.9, 1.25, 0);
  addBox(g, 1.9, 1.85, 0.08, mats.glass, 0.95, 1.12, 1.7);
  addBox(g, 1.96, 0.09, 0.12, mats.darkMetal, 0.95, 2.04, 1.7);
  addBox(g, 1.55, 0.09, 0.8, mats.woodDark, 0.1, 0.9, -0.35);
  addBox(g, 0.09, 0.72, 0.74, mats.darkMetal, -0.6, 0.54, -0.35);
  addBox(g, 0.09, 0.72, 0.74, mats.darkMetal, 0.8, 0.54, -0.35);
  addBox(g, 0.62, 0.38, 0.05, mats.darkMetal, 0.1, 1.22, -0.52);
  addBox(g, 0.54, 0.31, 0.06, mats.makeColor('#38bdf8', 0.2), 0.1, 1.22, -0.51);
  addBox(g, 0.48, 0.09, 0.48, mats.mbgBlue, 0.1, 0.56, 0.28);
  addBox(g, 0.48, 0.54, 0.09, mats.mbgBlue, 0.1, 0.84, 0.48);
  const wb = makeSignMesh(mats, 'JADWAL SPPG', 'TARGET HARIAN MBG', '#ffffff', '#0f172a', 1.48, 0.82);
  wb.position.set(0.2, 1.55, -1.55);
  g.add(wb);
  addBox(g, 0.64, 1.38, 0.56, mats.stainlessDark, -1.45, 0.88, -1.22);
  g.add(buildPlanter(mats, 1.45, 0.2, -1.25, 0.5));
  return g;
}

/**
 * Centerpiece SPPG Cutaway Building — modeled directly after concept_sppg_cutaway.jpg!
 * Features warm stone foundation, 5 distinct interior room floors, exposed timber roof rafters,
 * dual stainless exhaust hoods, framed glass office with furniture, loading bay, signboard & planters.
 */
export function buildSppgCutawayBuilding(mats) {
  const g = new THREE.Group();

  // Warm paved apron perimeter + foundation plinth
  addBox(g, 12.2, 0.16, 9.5, mats.paving, 0, 0.08, 0, false, true);
  addBox(g, 10.9, 0.22, 8.2, mats.concrete, 0, 0.22, 0, false, true);

  // 5 Distinct Tiled Interior Room Floors (high visual contrast!)
  addBox(g, 4.7, 0.06, 4.0, mats.epoxyFloor, -2.75, 0.35, -1.85, false, true);    // Dapur Utama
  addBox(g, 4.6, 0.06, 4.0, mats.pantryFloor, 2.4, 0.35, -1.85, false, true);     // Gudang Pangan
  addBox(g, 4.7, 0.06, 3.6, mats.cleanroomFloor, -2.75, 0.35, 2.05, false, true); // Pemorsian
  addBox(g, 2.9, 0.06, 3.6, mats.wetTileFloor, 1.15, 0.35, 2.05, false, true);    // Pencucian
  addBox(g, 2.5, 0.06, 3.6, mats.wood, 3.85, 0.35, 2.05, false, true);            // Kantor Pengelola

  // Exterior warm cream stucco cutaway walls (tall back walls, waist cutaway front walls)
  addBox(g, 10.7, 2.55, 0.26, mats.creamStucco, 0, 1.6, -3.95);
  addBox(g, 0.26, 2.55, 8.0, mats.creamStucco, -5.22, 1.6, 0);
  // Warm interior ceramic cladding inside kitchen & pantry back walls
  addBox(g, 10.2, 2.25, 0.06, mats.ceramicWall, 0, 1.5, -3.79);
  addBox(g, 0.06, 2.25, 7.6, mats.ceramicWall, -5.06, 1.5, 0);

  // Inner room partitions (cutaway mid-height with crisp plaster cap)
  addBox(g, 0.2, 1.95, 4.0, mats.ceramicWall, -0.32, 1.32, -1.85);
  addBox(g, 0.24, 0.08, 4.04, mats.creamStucco, -0.32, 2.31, -1.85);
  addBox(g, 10.3, 1.62, 0.2, mats.ceramicWall, 0, 1.15, 0.2);
  addBox(g, 10.34, 0.08, 0.24, mats.creamStucco, 0, 1.98, 0.2);
  addBox(g, 0.2, 1.55, 3.6, mats.ceramicWall, -0.38, 1.12, 2.05);

  // Glass-walled Manager Office partition (framed aluminum + desk + monitor + whiteboard!)
  addBox(g, 0.1, 1.95, 3.55, mats.glass, 2.58, 1.32, 2.05);
  addBox(g, 0.14, 0.1, 3.62, mats.darkMetal, 2.58, 2.3, 2.05);
  addBox(g, 0.14, 1.98, 0.1, mats.darkMetal, 2.58, 1.32, 0.35);
  addBox(g, 0.14, 1.98, 0.1, mats.darkMetal, 2.58, 1.32, 2.05);
  addBox(g, 0.14, 1.98, 0.1, mats.darkMetal, 2.58, 1.32, 3.78);
  // Office desk, monitor & whiteboard inside Kantor Pengelola
  addBox(g, 1.25, 0.08, 0.68, mats.woodDark, 3.9, 0.96, 1.6);
  addBox(g, 0.08, 0.62, 0.62, mats.darkMetal, 3.35, 0.64, 1.6);
  addBox(g, 0.08, 0.62, 0.62, mats.darkMetal, 4.45, 0.64, 1.6);
  addBox(g, 0.48, 0.32, 0.05, mats.darkMetal, 3.9, 1.22, 1.45);
  addBox(g, 0.42, 0.26, 0.06, mats.makeColor('#38bdf8', 0.2), 3.9, 1.22, 1.44);
  const officeBoard = makeSignMesh(mats, 'TARGET MBG', 'EVALUASI & GIZI', '#ffffff', '#0f172a', 1.35, 0.66);
  officeBoard.position.set(3.9, 1.42, 0.36);
  g.add(officeBoard);

  // Front cutaway waist walls + glazed entrance doors + loading bay opening
  addBox(g, 5.4, 0.62, 0.24, mats.creamStucco, -2.6, 0.66, 3.92);
  addBox(g, 3.2, 0.62, 0.24, mats.creamStucco, 3.7, 0.66, 3.92);
  // Double glass entrance doors in front-middle
  addBox(g, 1.85, 1.55, 0.14, mats.glass, 1.05, 1.12, 3.92);
  addBox(g, 1.95, 0.12, 0.2, mats.darkMetal, 1.05, 1.92, 3.92);
  addBox(g, 0.24, 0.62, 7.9, mats.creamStucco, 5.22, 0.66, 0);

  // Exposed wooden timber roof rafters under cutaway terracotta roof!
  for (let rx = -5.0; rx <= 5.0; rx += 1.05) {
    const beam = addBox(g, 0.14, 0.14, 2.55, mats.woodDark, rx, 2.95, -3.35);
    beam.rotation.x = 0.3;
  }
  for (let rz = -3.4; rz <= 3.6; rz += 1.05) {
    const beam = addBox(g, 2.35, 0.14, 0.14, mats.woodDark, -4.65, 2.9, rz);
    beam.rotation.z = -0.3;
  }

  // Cutaway Indonesian Clay Terracotta Roof Overhang + Ridge Cap
  const backRoof1 = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.18, 2.65), mats.terracottaRoof);
  backRoof1.position.set(0, 3.16, -3.38);
  backRoof1.rotation.x = 0.3;
  backRoof1.castShadow = true;
  backRoof1.receiveShadow = true;
  g.add(backRoof1);

  const backRoof2 = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.18, 8.95), mats.terracottaRoof);
  backRoof2.position.set(-4.72, 3.12, 0);
  backRoof2.rotation.z = -0.3;
  backRoof2.castShadow = true;
  backRoof2.receiveShadow = true;
  g.add(backRoof2);

  // Clay ridge crest beam (wuwungan genteng)
  addBox(g, 11.7, 0.22, 0.28, mats.makeColor('#9e4024', 0.72), 0, 3.55, -4.52);
  addBox(g, 0.28, 0.22, 9.0, mats.makeColor('#9e4024', 0.72), -5.82, 3.5, 0);

  // Twin Commercial Exhaust Hoods & Ducts inside Dapur Utama
  addBox(g, 3.4, 0.5, 0.96, mats.stainless, -2.75, 2.22, -3.32);
  addBox(g, 3.48, 0.08, 1.02, mats.stainlessDark, -2.75, 1.96, -3.32);
  addBox(g, 0.45, 0.55, 0.45, mats.stainlessDark, -3.7, 2.62, -3.4);
  addBox(g, 0.45, 0.55, 0.45, mats.stainlessDark, -1.8, 2.62, -3.4);

  // Monument pillar signboard "DAPUR MBG" matching concept art!
  addBox(g, 2.95, 1.15, 0.34, mats.creamStucco, -2.75, 0.92, 4.02);
  const sign = makeSignMesh(mats, 'DAPUR MBG', 'SPPG — GIZI NUSANTARA', '#0284c7', '#ffffff', 2.75, 0.82);
  sign.position.set(-2.75, 0.96, 4.18);
  g.add(sign);

  // Lush tropical planter boxes along front and side
  g.add(buildPlanter(mats, -4.55, 0.2, 4.32, 0.95));
  g.add(buildPlanter(mats, -0.55, 0.2, 4.32, 0.95));
  g.add(buildPlanter(mats, 3.25, 0.2, 4.32, 1.05));
  g.add(buildPlanter(mats, 5.55, 0.2, 2.4, 0.85));

  return g;
}

/** Authentic Indonesian Pasar Rakyat with terracotta gable, wooden beams, colorful awnings & produce */
export function buildPasarTradisional(mats) {
  const g = new THREE.Group();
  addBox(g, 5.8, 0.2, 4.7, mats.paving, 0, 0.1, 0, false, true);
  // Warm cream masonry half-walls + timber columns
  addBox(g, 5.1, 0.85, 0.2, mats.creamStucco, 0, 0.62, -1.75);
  for (const x of [-2.2, 0, 2.2]) {
    for (const z of [-1.65, 1.65]) {
      addBox(g, 0.22, 2.2, 0.22, mats.creamStucco, x, 1.3, z);
      addBox(g, 0.28, 0.35, 0.28, mats.concrete, x, 0.36, z);
    }
  }
  // Wooden roof tie beams
  addBox(g, 5.2, 0.14, 0.14, mats.woodDark, 0, 2.38, -1.65);
  addBox(g, 5.2, 0.14, 0.14, mats.woodDark, 0, 2.38, 1.65);

  const r1 = new THREE.Mesh(new THREE.BoxGeometry(5.85, 0.18, 2.55), mats.terracottaRoof);
  r1.position.set(0, 2.86, -1.04);
  r1.rotation.x = -0.36;
  r1.castShadow = true;
  g.add(r1);
  const r2 = new THREE.Mesh(new THREE.BoxGeometry(5.85, 0.18, 2.55), mats.terracottaRoof);
  r2.position.set(0, 2.86, 1.04);
  r2.rotation.x = 0.36;
  r2.castShadow = true;
  g.add(r2);
  addBox(g, 5.9, 0.22, 0.26, mats.makeColor('#8c351b', 0.7), 0, 3.34, 0);

  // Colorful striped tarpaulin awnings + wooden stalls brimming with veggies/fruit/rice
  const awningColors = ['#ea580c', '#0284c7', '#15803d'];
  awningColors.forEach((hex, idx) => {
    const cx = -1.65 + idx * 1.65;
    const aw = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.08, 1.15), mats.makeColor(hex, 0.72));
    aw.position.set(cx, 1.88, 2.02);
    aw.rotation.x = 0.26;
    aw.castShadow = true;
    g.add(aw);
    // Stall table
    addBox(g, 1.4, 0.72, 0.82, mats.wood, cx, 0.56, 1.45);
    const produceColors = ['#22c55e', '#dc2626', '#facc15', '#f97316'];
    for (let c = 0; c < 3; c++) {
      addBox(g, 0.38, 0.2, 0.48, mats.woodDark, cx - 0.42 + c * 0.42, 0.98, 1.45);
      const mound = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), mats.makeColor(produceColors[(idx + c) % 4], 0.65));
      mound.position.set(cx - 0.42 + c * 0.42, 1.1, 1.45);
      mound.scale.set(1.05, 0.65, 1.15);
      g.add(mound);
    }
  });
  // Stacked rice sacks inside market
  for (let i = 0; i < 3; i++) addBox(g, 0.6, 0.26, 0.82, mats.riceSack, -1.8, 0.34 + i * 0.26, -0.45);
  const sign = makeSignMesh(mats, 'PASAR RAKYAT', 'BAHAN PANGAN SEGAR', '#c2410c', '#ffffff', 2.35, 0.66);
  sign.position.set(0, 2.48, 2.05);
  g.add(sign);
  return g;
}

/** Authentic Indonesian Elementary School (SDN Nusantara) with veranda, terracotta gables, Merah Putih flag & courtyard */
export function buildSekolahIndonesia(mats) {
  const g = new THREE.Group();
  // Warm stone courtyard + grass lawn strip + low brick school wall
  addBox(g, 6.8, 0.18, 5.5, mats.paving, 0, 0.09, 0, false, true);
  addBox(g, 6.8, 0.2, 1.15, mats.grass, 0, 0.1, -2.18, false, true);
  addBox(g, 6.8, 0.45, 0.18, mats.creamStucco, 0, 0.4, 2.66);

  // L-shaped Indonesian school building with front covered veranda pillars
  addBox(g, 5.5, 2.2, 1.85, mats.creamStucco, -0.2, 1.28, -1.22);
  addBox(g, 1.85, 2.2, 2.55, mats.creamStucco, -2.02, 1.28, 0.92);
  // Veranda columns
  for (const px of [-0.6, 0.8, 2.2]) addBox(g, 0.18, 2.1, 0.18, mats.creamStucco, px, 1.22, -0.05);

  // Flush pitched terracotta gable roofs with dark ridge beams
  const rMain1 = new THREE.Mesh(new THREE.BoxGeometry(5.85, 0.16, 1.45), mats.terracottaRoof);
  rMain1.position.set(-0.2, 2.68, -1.78);
  rMain1.rotation.x = -0.38;
  rMain1.castShadow = true;
  g.add(rMain1);
  const rMain2 = new THREE.Mesh(new THREE.BoxGeometry(5.85, 0.16, 1.65), mats.terracottaRoof);
  rMain2.position.set(-0.2, 2.64, -0.58);
  rMain2.rotation.x = 0.38;
  rMain2.castShadow = true;
  g.add(rMain2);
  addBox(g, 5.9, 0.2, 0.24, mats.makeColor('#8c351b', 0.7), -0.2, 3.04, -1.18);

  const rWing1 = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.16, 2.85), mats.terracottaRoof);
  rWing1.position.set(-2.55, 2.62, 0.92);
  rWing1.rotation.z = 0.38;
  rWing1.castShadow = true;
  g.add(rWing1);
  const rWing2 = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.16, 2.85), mats.terracottaRoof);
  rWing2.position.set(-1.48, 2.62, 0.92);
  rWing2.rotation.z = -0.38;
  rWing2.castShadow = true;
  g.add(rWing2);
  addBox(g, 0.24, 0.2, 2.9, mats.makeColor('#8c351b', 0.7), -2.02, 2.98, 0.92);

  // Classic Indonesian school green window frames, glass, and teak doors
  const trim = mats.makeColor('#0f766e', 0.58);
  for (let i = 0; i < 4; i++) {
    addBox(g, 0.74, 0.78, 0.1, trim, -1.65 + i * 1.12, 1.42, -0.28);
    addBox(g, 0.6, 0.64, 0.12, mats.glass, -1.65 + i * 1.12, 1.42, -0.27);
  }
  addBox(g, 0.72, 1.38, 0.12, mats.woodDark, -1.08, 0.9, 0.92);

  // Ceremonial Flagpole + Merah Putih Indonesian Flag
  addBox(g, 0.72, 0.32, 0.72, mats.mbgWhite, 1.55, 0.34, 1.15);
  addCyl(g, 0.04, 0.055, 3.3, 10, mats.stainless, 1.55, 2.0, 1.15);
  addBox(g, 0.82, 0.25, 0.04, mats.makeColor('#dc2626', 0.65), 1.98, 3.45, 1.15);
  addBox(g, 0.82, 0.25, 0.04, mats.mbgWhite, 1.98, 3.2, 1.15);

  const sign = makeSignMesh(mats, 'SDN NUSANTARA', 'PENERIMA MANFAAT MBG', '#15803d', '#ffffff', 2.25, 0.62);
  sign.position.set(1.25, 1.0, 2.66);
  g.add(sign);
  g.add(buildPlanter(mats, -0.5, 0.18, 2.45, 0.95));
  return g;
}

export function buildPermukiman(mats) {
  const g = new THREE.Group();
  addBox(g, 5.8, 0.16, 4.9, mats.grass, 0, 0.08, 0, false, true);
  const houses = [
    { x: -1.35, z: -0.95, w: 2.2, d: 1.85, wall: '#f6e7cb', accent: '#0284c7' },
    { x: 1.38, z: -0.65, w: 2.0, d: 1.75, wall: '#e4f3e5', accent: '#15803d' },
    { x: -0.15, z: 1.25, w: 2.3, d: 1.65, wall: '#ffefd5', accent: '#c2410c' },
  ];
  for (const h of houses) {
    addBox(g, h.w + 0.18, 0.24, h.d + 0.18, mats.concrete, h.x, 0.26, h.z);
    addBox(g, h.w, 1.38, h.d, mats.makeColor(h.wall, 0.82), h.x, 1.02, h.z);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(h.w, h.d) * 0.86, 1.02, 4), mats.terracottaRoof);
    roof.position.set(h.x, 2.2, h.z);
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    g.add(roof);
    addBox(g, 0.5, 0.92, 0.1, mats.woodDark, h.x - 0.34, 0.82, h.z + h.d / 2 + 0.03);
    addBox(g, 0.52, 0.5, 0.1, mats.makeColor(h.accent, 0.6), h.x + 0.38, 1.15, h.z + h.d / 2 + 0.02);
    addBox(g, 0.42, 0.4, 0.12, mats.glass, h.x + 0.38, 1.15, h.z + h.d / 2 + 0.03);
  }
  const tree = buildBananaTree(mats, 0.9);
  tree.position.set(2.05, 0.16, 1.45);
  g.add(tree);
  return g;
}

export function buildPeternakanKebun(mats) {
  const g = new THREE.Group();
  addBox(g, 5.8, 0.16, 4.9, mats.grass, 0, 0.08, 0, false, true);
  // Vegetable beds with timber edging & varied lush crops
  for (let r = 0; r < 4; r++) {
    const z = -1.42 + r * 0.9;
    addBox(g, 2.6, 0.2, 0.62, mats.woodDark, -1.15, 0.26, z);
    addBox(g, 2.48, 0.22, 0.52, mats.soil, -1.15, 0.28, z);
    for (let c = 0; c < 5; c++) {
      const crop = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.19, 1),
        r === 3 ? mats.makeColor('#dc2626', 0.55) : r % 2 === 0 ? mats.foliageBright : mats.foliageMid
      );
      crop.position.set(-2.08 + c * 0.47, 0.46, z);
      crop.scale.set(1.1, 0.78, 1.0);
      crop.castShadow = true;
      g.add(crop);
    }
  }
  // Wooden chicken coop (kandang ayam petelur) + fenced yard + chickens
  addBox(g, 1.95, 1.18, 1.55, mats.wood, 1.55, 0.76, -0.95);
  const coopRoof = new THREE.Mesh(new THREE.BoxGeometry(2.28, 0.14, 1.9), mats.terracottaRoof);
  coopRoof.position.set(1.55, 1.48, -0.95);
  coopRoof.rotation.x = 0.22;
  coopRoof.castShadow = true;
  g.add(coopRoof);
  addBox(g, 1.98, 0.4, 0.09, mats.woodDark, 1.55, 0.36, 1.55);
  addBox(g, 0.09, 0.4, 1.8, mats.woodDark, 0.56, 0.36, 0.7);
  addBox(g, 0.09, 0.4, 1.8, mats.woodDark, 2.54, 0.36, 0.7);
  [[1.05, 0.55], [1.65, 0.95], [1.98, 0.42], [1.3, 1.18]].forEach(([cx, cz], idx) => {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), idx % 2 ? mats.mbgWhite : mats.makeColor('#b45309'));
    body.position.set(cx, 0.32, cz);
    body.scale.set(1.25, 0.9, 0.85);
    body.castShadow = true;
    g.add(body);
  });
  const banana = buildBananaTree(mats, 0.95);
  banana.position.set(-2.2, 0.16, 1.65);
  g.add(banana);
  return g;
}

export function buildRoadTile(mats, type = 'ne') {
  const g = new THREE.Group();
  // Lush Indonesian green tropical grass base (NEVER cold flat gray!)
  addBox(g, 3.2, 0.14, 3.2, mats.grass, 0, 0.07, 0, false, true);
  if (type === 'ne') {
    addBox(g, 3.2, 0.16, 1.95, mats.asphalt, 0, 0.08, 0, false, true);
    addBox(g, 3.2, 0.21, 0.18, mats.concrete, 0, 0.1, -1.04, false, true);
    addBox(g, 3.2, 0.21, 0.18, mats.concrete, 0, 0.1, 1.04, false, true);
    addBox(g, 0.85, 0.02, 0.1, mats.mbgWhite, -0.78, 0.17, 0, false, true);
    addBox(g, 0.85, 0.02, 0.1, mats.mbgWhite, 0.78, 0.17, 0, false, true);
  } else if (type === 'nw') {
    addBox(g, 1.95, 0.16, 3.2, mats.asphalt, 0, 0.08, 0, false, true);
    addBox(g, 0.18, 0.21, 3.2, mats.concrete, -1.04, 0.1, 0, false, true);
    addBox(g, 0.18, 0.21, 3.2, mats.concrete, 1.04, 0.1, 0, false, true);
    addBox(g, 0.1, 0.02, 0.85, mats.mbgWhite, 0, 0.17, -0.78, false, true);
    addBox(g, 0.1, 0.02, 0.85, mats.mbgWhite, 0, 0.17, 0.78, false, true);
  } else if (type === 'cross') {
    addBox(g, 3.2, 0.16, 1.95, mats.asphalt, 0, 0.08, 0, false, true);
    addBox(g, 1.95, 0.16, 3.2, mats.asphalt, 0, 0.08, 0, false, true);
    for (let i = -2; i <= 2; i++) {
      addBox(g, 0.36, 0.02, 0.16, mats.mbgWhite, -1.25, 0.17, i * 0.34, false, true);
      addBox(g, 0.16, 0.02, 0.36, mats.mbgWhite, i * 0.34, 0.17, 1.25, false, true);
    }
  } else {
    // Lush sunlit tropical grass tile with subtle garden tufts
    const tuft1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), mats.foliageBright);
    tuft1.position.set(-0.9, 0.15, 0.7);
    tuft1.scale.set(1.4, 0.35, 1.2);
    g.add(tuft1);
    const tuft2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.12, 0), mats.foliageMid);
    tuft2.position.set(0.85, 0.15, -0.65);
    tuft2.scale.set(1.3, 0.35, 1.1);
    g.add(tuft2);
  }
  return g;
}
