import * as THREE from 'three';

function addBox(parent, w, h, d, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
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

// 1. Kompor Industri (Heavy-duty 2-burner wok range with glowing blue flame, simmering Indonesian stir-fry & dandang)
export function buildKomporIndustri(mats) {
  const g = new THREE.Group();
  for (const x of [-0.84, 0.84]) for (const z of [-0.46, 0.46]) addCyl(g, 0.048, 0.048, 0.86, 12, mats.stainlessDark, x, 0.43, z);
  addBox(g, 1.76, 0.06, 0.98, mats.stainlessDark, 0, 0.24, 0);
  addBox(g, 1.9, 0.26, 1.08, mats.stainless, 0, 0.86, 0);
  addBox(g, 1.9, 0.58, 0.1, mats.stainless, 0, 1.24, -0.49);
  addBox(g, 1.92, 0.06, 0.14, mats.stainlessDark, 0, 1.54, -0.48);
  // Front control strip & red industrial gas valves
  addBox(g, 1.84, 0.14, 0.06, mats.darkMetal, 0, 0.86, 0.54);
  for (const kx of [-0.64, -0.28, 0.28, 0.64]) {
    addCyl(g, 0.058, 0.058, 0.09, 14, mats.makeColor('#dc2626', 0.35), kx, 0.86, 0.59).rotation.x = Math.PI / 2;
  }
  // Cast-iron spider grates & bright blue gas flames
  for (const bx of [-0.48, 0.48]) {
    addCyl(g, 0.36, 0.38, 0.09, 18, mats.darkMetal, bx, 1.02, 0.02);
    addCyl(g, 0.24, 0.24, 0.06, 16, mats.flameBlue, bx, 1.07, 0.02);
  }
  // Left burner: Deep seasoned wok (wajan) with ear handles + golden ayam/veggies inside
  const wok = new THREE.Mesh(
    new THREE.SphereGeometry(0.44, 20, 14, 0, Math.PI * 2, Math.PI * 0.46, Math.PI * 0.54),
    mats.darkMetal
  );
  wok.position.set(-0.48, 1.36, 0.02);
  wok.castShadow = true;
  g.add(wok);
  addCyl(g, 0.36, 0.28, 0.09, 16, mats.makeColor('#d97706', 0.48), -0.48, 1.2, 0.02);
  // Colorful food chunks simmering in wok
  for (const [fx, fz, col] of [[-0.58, 0.08, '#22c55e'], [-0.36, -0.05, '#ef4444'], [-0.46, 0.12, '#facc15'], [-0.54, -0.09, '#b45309']]) {
    const bit = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), mats.makeColor(col, 0.5));
    bit.position.set(fx, 1.25, fz);
    g.add(bit);
  }
  // Right burner: Large gleaming stainless stockpot (dandang) with side handles & dome lid
  addCyl(g, 0.34, 0.32, 0.52, 20, mats.stainless, 0.48, 1.32, 0.02);
  addCyl(g, 0.36, 0.36, 0.05, 20, mats.stainlessDark, 0.48, 1.59, 0.02);
  addBox(g, 0.16, 0.07, 0.06, mats.darkMetal, 0.48, 1.65, 0.02);
  return g;
}

// 2. Penanak Nasi Industri (Stainless Rice Steamer Cabinet with gauges & steam pipe)
export function buildPenanakNasi(mats) {
  const g = new THREE.Group();
  for (const x of [-0.44, 0.44]) for (const z of [-0.38, 0.38]) addCyl(g, 0.065, 0.065, 0.15, 12, mats.rubber, x, 0.075, z);
  addBox(g, 1.1, 1.78, 0.96, mats.stainless, 0, 1.04, 0);
  // Dark thermal rubber gasket & recessed door
  addBox(g, 0.96, 1.5, 0.05, mats.darkMetal, 0, 1.02, 0.47);
  addBox(g, 0.88, 1.42, 0.07, mats.stainlessDark, 0, 1.02, 0.49);
  // Heavy stainless latch lever
  addBox(g, 0.1, 0.38, 0.12, mats.darkMetal, 0.36, 1.04, 0.55);
  addCyl(g, 0.09, 0.11, 0.32, 14, mats.stainlessDark, -0.25, 2.06, -0.14);
  addBox(g, 0.42, 0.16, 0.06, mats.darkMetal, 0, 1.82, 0.48);
  addBox(g, 0.16, 0.08, 0.07, mats.ledGreen, -0.08, 1.82, 0.49);
  addBox(g, 0.1, 0.08, 0.07, mats.makeColor('#f97316', 0.3), 0.1, 1.82, 0.49);
  return g;
}

// 3. Meja Stainless Steel (Long portioning table lined with gleaming filled ompreng!)
export function buildMejaStainless(mats) {
  const g = new THREE.Group();
  for (const x of [-0.94, 0.94]) for (const z of [-0.44, 0.44]) addCyl(g, 0.042, 0.042, 0.88, 10, mats.stainlessDark, x, 0.44, z);
  addBox(g, 1.98, 0.06, 0.96, mats.stainlessDark, 0, 0.24, 0);
  addBox(g, 2.08, 0.09, 1.06, mats.stainless, 0, 0.9, 0);
  addBox(g, 0.52, 0.045, 0.38, mats.mbgTeal, -0.62, 0.97, 0.06);
  // 3 aligned filled 5-compartment ompreng trays on top
  for (const tx of [-0.04, 0.42, 0.82]) {
    addBox(g, 0.36, 0.06, 0.3, mats.stainless, tx, 0.97, 0.02);
    addBox(g, 0.12, 0.04, 0.11, mats.mbgWhite, tx - 0.08, 1.01, -0.06);
    addBox(g, 0.12, 0.04, 0.11, mats.makeColor('#b45309', 0.55), tx + 0.08, 1.01, -0.06);
    addBox(g, 0.12, 0.04, 0.11, mats.foliageBright, tx - 0.08, 1.01, 0.07);
    addBox(g, 0.12, 0.04, 0.11, mats.makeColor('#f97316', 0.45), tx + 0.08, 1.01, 0.07);
  }
  return g;
}

// 4. Kulkas & Freezer Industri (Commercial double-door chiller with dark seals & temp display)
export function buildKulkasFreezer(mats) {
  const g = new THREE.Group();
  addBox(g, 1.54, 2.1, 0.96, mats.stainless, 0, 1.1, 0);
  addBox(g, 1.44, 0.28, 0.07, mats.darkMetal, 0, 1.96, 0.47);
  addBox(g, 0.3, 0.11, 0.08, mats.ledGreen, 0.46, 1.96, 0.48);
  // Recessed dark seal frames + double doors
  addBox(g, 1.42, 1.68, 0.05, mats.darkMetal, 0, 0.95, 0.46);
  addBox(g, 0.66, 1.62, 0.07, mats.stainlessDark, -0.35, 0.95, 0.48);
  addBox(g, 0.66, 1.62, 0.07, mats.stainlessDark, 0.35, 0.95, 0.48);
  addBox(g, 0.64, 0.06, 0.08, mats.mbgBlue, -0.35, 1.68, 0.49);
  addBox(g, 0.64, 0.06, 0.08, mats.makeColor('#0284c7', 0.3), 0.35, 1.68, 0.49);
  addBox(g, 0.06, 0.48, 0.1, mats.darkMetal, -0.09, 1.06, 0.54);
  addBox(g, 0.06, 0.48, 0.1, mats.darkMetal, 0.09, 1.06, 0.54);
  return g;
}

// 5. Troli Stainless Steel (3-tier trolley with stacked sealed ompreng)
export function buildTroli(mats) {
  const g = new THREE.Group();
  for (const x of [-0.54, 0.54]) for (const z of [-0.34, 0.34]) {
    addCyl(g, 0.085, 0.085, 0.07, 14, mats.rubber, x, 0.085, z).rotation.x = Math.PI / 2;
    addCyl(g, 0.035, 0.035, 1.06, 10, mats.stainlessDark, x, 0.64, z);
  }
  for (const sy of [0.22, 0.58, 0.96]) addBox(g, 1.2, 0.055, 0.76, mats.stainless, 0, sy, 0);
  addCyl(g, 0.035, 0.035, 0.72, 10, mats.stainless, 0.56, 1.15, 0).rotation.x = Math.PI / 2;
  for (const sy of [0.29, 0.65, 1.02]) {
    for (const tx of [-0.28, 0.26]) {
      addBox(g, 0.42, 0.15, 0.34, mats.stainless, tx, sy + 0.05, 0);
      addBox(g, 0.44, 0.035, 0.36, mats.mbgBlue, tx, sy + 0.14, 0);
    }
  }
  return g;
}

// 6. Rak Gudang (4-tier industrial rack loaded with sacks, oil, veggie crates & milk cartons)
export function buildRakGudang(mats) {
  const g = new THREE.Group();
  for (const x of [-0.8, 0.8]) for (const z of [-0.36, 0.36]) addBox(g, 0.07, 2.0, 0.07, mats.stainlessDark, x, 1.0, z);
  [0.2, 0.74, 1.28, 1.8].forEach((ly) => addBox(g, 1.66, 0.06, 0.76, mats.stainless, 0, ly, 0));
  addBox(g, 0.68, 0.28, 0.56, mats.riceSack, -0.38, 0.37, 0);
  addBox(g, 0.68, 0.28, 0.56, mats.riceSack, 0.38, 0.37, 0);
  addBox(g, 0.28, 0.38, 0.26, mats.makeColor('#facc15', 0.38), -0.52, 0.95, 0);
  addBox(g, 0.28, 0.38, 0.26, mats.makeColor('#facc15', 0.38), -0.18, 0.95, 0);
  addBox(g, 0.64, 0.36, 0.48, mats.wood, 0.38, 0.94, 0);
  addBox(g, 0.58, 0.28, 0.5, mats.woodDark, -0.4, 1.44, 0);
  for (const ox of [-0.52, -0.28]) {
    const veg = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), mats.foliageBright);
    veg.position.set(ox, 1.6, 0);
    g.add(veg);
  }
  addBox(g, 0.54, 0.26, 0.48, mats.makeColor('#d6c096', 0.8), 0.36, 1.43, 0);
  addBox(g, 0.48, 0.28, 0.46, mats.mbgBlue, -0.36, 1.96, 0);
  addBox(g, 0.48, 0.28, 0.46, mats.makeColor('#dc2626', 0.55), 0.34, 1.96, 0);
  return g;
}

// 7. Bak Cuci & Rak Pengering Ompreng
export function buildBakCuci(mats) {
  const g = new THREE.Group();
  for (const x of [-0.96, 0.96]) for (const z of [-0.44, 0.44]) addCyl(g, 0.042, 0.042, 0.88, 10, mats.stainlessDark, x, 0.44, z);
  addBox(g, 1.34, 0.38, 0.98, mats.stainless, -0.35, 0.78, 0);
  addBox(g, 0.54, 0.05, 0.7, mats.makeColor('#38bdf8', 0.14, 0.1), -0.66, 0.95, 0.04);
  addBox(g, 0.54, 0.05, 0.7, mats.makeColor('#bae6fd', 0.14, 0.1), -0.04, 0.95, 0.04);
  addBox(g, 2.06, 0.36, 0.09, mats.stainless, 0, 1.12, -0.45);
  addCyl(g, 0.032, 0.032, 0.48, 10, mats.stainless, -0.35, 1.24, -0.34);
  addCyl(g, 0.028, 0.028, 0.28, 10, mats.stainless, -0.35, 1.45, -0.22).rotation.x = Math.PI / 2;
  addBox(g, 0.7, 0.09, 0.94, mats.stainlessDark, 0.68, 0.92, 0);
  for (let i = 0; i < 6; i++) addBox(g, 0.055, 0.36, 0.48, mats.stainless, 0.42 + i * 0.1, 1.15, 0);
  return g;
}

// 8. Ompreng SUS304 (Empty Stack & Filled 5-Compartment Meal Tray)
export function buildOmpreng(mats, filled = true) {
  const g = new THREE.Group();
  if (!filled) {
    for (let i = 0; i < 5; i++) {
      addBox(g, 1.14, 0.11, 0.84, mats.stainless, 0, 0.08 + i * 0.125, 0);
      addBox(g, 1.18, 0.028, 0.88, mats.stainlessDark, 0, 0.14 + i * 0.125, 0);
    }
    return g;
  }
  addBox(g, 1.38, 0.15, 1.02, mats.stainless, 0, 0.08, 0);
  addBox(g, 1.26, 0.04, 0.9, mats.stainlessDark, 0, 0.16, 0);
  addBox(g, 1.26, 0.075, 0.055, mats.stainless, 0, 0.18, -0.02);
  addBox(g, 0.055, 0.075, 0.45, mats.stainless, -0.1, 0.18, -0.22);
  addBox(g, 0.055, 0.075, 0.45, mats.stainless, 0.24, 0.18, -0.22);
  addBox(g, 0.055, 0.075, 0.45, mats.stainless, 0.12, 0.18, 0.22);
  const rice = new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 10), mats.mbgWhite);
  rice.position.set(-0.32, 0.21, 0.22);
  rice.scale.set(1.22, 0.56, 0.92);
  g.add(rice);
  const chicken = new THREE.Mesh(new THREE.IcosahedronGeometry(0.19, 1), mats.makeColor('#b85614', 0.52));
  chicken.position.set(0.36, 0.23, 0.22);
  chicken.scale.set(1.25, 0.72, 0.92);
  g.add(chicken);
  addBox(g, 0.36, 0.09, 0.28, mats.foliageBright, -0.36, 0.21, -0.24);
  addCyl(g, 0.125, 0.125, 0.075, 14, mats.makeColor('#f97316', 0.45), 0.07, 0.21, -0.24);
  addBox(g, 0.2, 0.28, 0.16, mats.mbgBlue, 0.42, 0.27, -0.24);
  addBox(g, 0.21, 0.09, 0.17, mats.mbgWhite, 0.42, 0.3, -0.24);
  return g;
}

export function buildBahanPangan(mats) {
  const g = new THREE.Group();
  addBox(g, 1.54, 0.13, 1.38, mats.woodDark, 0, 0.065, 0);
  addBox(g, 0.68, 0.26, 0.88, mats.riceSack, -0.32, 0.26, -0.15);
  addBox(g, 0.68, 0.26, 0.88, mats.riceSack, -0.32, 0.53, -0.15);
  addBox(g, 0.54, 0.25, 0.54, mats.makeColor('#d6c096', 0.8), 0.38, 0.25, -0.32);
  addBox(g, 0.64, 0.28, 0.54, mats.wood, 0.34, 0.26, 0.3);
  for (let i = 0; i < 4; i++) {
    const v = new THREE.Mesh(new THREE.IcosahedronGeometry(0.15, 1), i % 2 ? mats.foliageBright : mats.makeColor('#dc2626', 0.5));
    v.position.set(0.18 + (i % 2) * 0.28, 0.44, 0.18 + Math.floor(i / 2) * 0.22);
    g.add(v);
  }
  return g;
}

export function buildMakananMatang(mats) {
  const g = new THREE.Group();
  addBox(g, 1.58, 0.1, 1.08, mats.stainless, 0, 0.06, 0);
  addBox(g, 0.45, 0.19, 0.43, mats.stainlessDark, -0.46, 0.18, -0.22);
  addBox(g, 0.39, 0.09, 0.37, mats.mbgWhite, -0.46, 0.27, -0.22);
  addBox(g, 0.45, 0.19, 0.43, mats.stainlessDark, 0.04, 0.18, -0.22);
  addBox(g, 0.39, 0.09, 0.37, mats.makeColor('#b45309', 0.5), 0.04, 0.27, -0.22);
  addBox(g, 0.45, 0.19, 0.43, mats.stainlessDark, 0.52, 0.18, -0.22);
  addBox(g, 0.39, 0.09, 0.37, mats.foliageBright, 0.52, 0.27, -0.22);
  addBox(g, 0.64, 0.17, 0.39, mats.stainlessDark, -0.18, 0.17, 0.26);
  addBox(g, 0.58, 0.08, 0.33, mats.makeColor('#eab308', 0.55), -0.18, 0.25, 0.26);
  addCyl(g, 0.25, 0.23, 0.36, 18, mats.stainless, 0.48, 0.27, 0.26);
  return g;
}

/** High-detail Indonesian MBG Refrigerated Box Van with sculpted cab, grille, mirrors, wheel arches & crisp livery */
export function buildMobilMBG(mats, yaw = 0) {
  const g = new THREE.Group();
  const root = new THREE.Group();
  addBox(root, 2.75, 0.24, 1.24, mats.darkMetal, 0, 0.36, 0);
  // Insulated rear cargo box with aluminum edge trim
  addBox(root, 1.9, 1.32, 1.36, mats.mbgWhite, -0.42, 1.14, 0);
  addBox(root, 1.92, 0.08, 1.38, mats.stainlessDark, -0.42, 1.78, 0);
  addBox(root, 1.92, 0.2, 1.38, mats.mbgBlue, -0.42, 0.72, 0);
  addBox(root, 1.92, 0.09, 1.38, mats.mbgTeal, -0.42, 0.89, 0);
  // Refrigeration cooling unit above cab
  addBox(root, 0.42, 0.26, 0.78, mats.mbgWhite, 0.42, 1.62, 0);
  addBox(root, 0.06, 0.18, 0.62, mats.darkMetal, 0.64, 1.62, 0);

  const decalTex = mats.makeCanvas(256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#f6f8fa';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#0284c7';
    ctx.font = 'bold 64px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('MBG', w / 2, h * 0.46);
    ctx.fillStyle = '#15803d';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('DAPUR GIZI', w / 2, h * 0.82);
  });
  const decalMat = new THREE.MeshStandardMaterial({ map: decalTex, roughness: 0.35 });
  addBox(root, 1.15, 0.56, 1.39, decalMat, -0.42, 1.34, 0);

  // Sculpted Forward Truck Cab
  addBox(root, 0.94, 1.04, 1.24, mats.mbgWhite, 0.94, 0.96, 0);
  // Hood snout + dark front radiator grille + bumper
  addBox(root, 0.28, 0.52, 1.2, mats.mbgWhite, 1.46, 0.72, 0);
  addBox(root, 0.08, 0.24, 0.78, mats.darkMetal, 1.58, 0.72, 0);
  addBox(root, 0.18, 0.2, 1.28, mats.darkMetal, 1.54, 0.46, 0);
  // Tinted sloped windshield & side windows
  const winMat = mats.makeColor('#1e3a5f', 0.12, 0.35);
  const ws = addBox(root, 0.14, 0.5, 1.12, winMat, 1.36, 1.18, 0);
  ws.rotation.z = 0.24;
  addBox(root, 0.48, 0.44, 1.27, winMat, 0.96, 1.16, 0);
  // Side wing mirrors
  addBox(root, 0.08, 0.22, 0.08, mats.darkMetal, 1.28, 1.12, -0.72);
  addBox(root, 0.08, 0.22, 0.08, mats.darkMetal, 1.28, 1.12, 0.72);
  // Headlights & amber turn signals
  addBox(root, 0.08, 0.16, 0.22, mats.headlight, 1.58, 0.74, -0.46);
  addBox(root, 0.08, 0.16, 0.22, mats.headlight, 1.58, 0.74, 0.46);

  for (const wx of [-0.82, 0.94]) {
    for (const wz of [-0.62, 0.62]) {
      addCyl(root, 0.29, 0.29, 0.19, 18, mats.rubber, wx, 0.29, wz).rotation.x = Math.PI / 2;
      addCyl(root, 0.16, 0.16, 0.21, 14, mats.stainless, wx, 0.29, wz).rotation.x = Math.PI / 2;
    }
  }
  root.rotation.y = yaw;
  g.add(root);
  return g;
}

/** High-detail Indonesian Supplier Pickup loaded with burlap sacks & colorful wooden produce crates */
export function buildKendaraanPemasok(mats, yaw = 0) {
  const g = new THREE.Group();
  const root = new THREE.Group();
  const cabMat = mats.makeColor('#2563eb', 0.4, 0.22);
  addBox(root, 2.6, 0.2, 1.2, mats.darkMetal, 0, 0.34, 0);
  // Cargo bed with wooden slatted side rails
  addBox(root, 1.72, 0.42, 1.24, cabMat, -0.42, 0.62, 0);
  addBox(root, 1.72, 0.24, 0.08, mats.wood, -0.42, 0.96, -0.58);
  addBox(root, 1.72, 0.24, 0.08, mats.wood, -0.42, 0.96, 0.58);
  // Rice sacks & overflowing veggie/fruit crates
  addBox(root, 0.68, 0.28, 0.88, mats.riceSack, -0.82, 0.88, 0);
  addBox(root, 0.68, 0.28, 0.88, mats.riceSack, -0.82, 1.15, 0);
  addBox(root, 0.58, 0.44, 0.52, mats.wood, -0.06, 0.92, -0.26);
  addBox(root, 0.58, 0.44, 0.52, mats.woodDark, -0.06, 0.92, 0.26);
  const greens = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 1), mats.foliageBright);
  greens.position.set(-0.06, 1.22, 0.26);
  root.add(greens);
  const tomatoes = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 1), mats.makeColor('#ef4444', 0.45));
  tomatoes.position.set(-0.06, 1.2, -0.26);
  root.add(tomatoes);

  // Forward cab with grille, mirrors & headlights
  addBox(root, 0.88, 0.96, 1.2, cabMat, 0.88, 0.9, 0);
  addBox(root, 0.14, 0.46, 1.08, mats.makeColor('#1e293b', 0.14, 0.3), 1.3, 1.08, 0);
  addBox(root, 0.46, 0.42, 1.23, mats.makeColor('#1e293b', 0.14, 0.3), 0.9, 1.08, 0);
  addBox(root, 0.14, 0.18, 1.24, mats.darkMetal, 1.36, 0.44, 0);
  addBox(root, 0.08, 0.14, 0.22, mats.headlight, 1.34, 0.68, -0.42);
  addBox(root, 0.08, 0.14, 0.22, mats.headlight, 1.34, 0.68, 0.42);
  for (const wx of [-0.78, 0.86]) {
    for (const wz of [-0.58, 0.58]) {
      addCyl(root, 0.27, 0.27, 0.18, 16, mats.rubber, wx, 0.27, wz).rotation.x = Math.PI / 2;
      addCyl(root, 0.14, 0.14, 0.2, 12, mats.stainless, wx, 0.27, wz).rotation.x = Math.PI / 2;
    }
  }
  root.rotation.y = yaw;
  g.add(root);
  return g;
}
