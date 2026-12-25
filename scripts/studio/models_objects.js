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

// 1. Kompor Industri (2-burner high-pressure stainless wok stove)
export function buildKomporIndustri(mats) {
  const g = new THREE.Group();
  // Legs & lower shelf
  for (const x of [-0.82, 0.82]) {
    for (const z of [-0.45, 0.45]) {
      addCyl(g, 0.045, 0.045, 0.86, 10, mats.stainlessDark, x, 0.43, z);
    }
  }
  addBox(g, 1.72, 0.06, 0.96, mats.stainlessDark, 0, 0.22, 0);
  // Main stove body + rear splashback
  addBox(g, 1.85, 0.24, 1.05, mats.stainless, 0, 0.86, 0);
  addBox(g, 1.85, 0.55, 0.09, mats.stainless, 0, 1.22, -0.48);
  // Gas knobs (red/black)
  for (const kx of [-0.62, -0.28, 0.28, 0.62]) {
    addCyl(g, 0.055, 0.055, 0.08, 12, mats.makeColor('#dc2626', 0.4), kx, 0.86, 0.55).rotation.x = Math.PI / 2;
  }
  // 2 Burners with glowing blue flames + seasoned wok (wajan) & big stockpot
  for (const bx of [-0.48, 0.48]) {
    addCyl(g, 0.34, 0.36, 0.08, 18, mats.darkMetal, bx, 1.01, 0.02);
    addCyl(g, 0.22, 0.22, 0.05, 16, mats.flameBlue, bx, 1.05, 0.02);
  }
  // Left burner: Big wok with golden stir-fry veggies/chicken
  const wok = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 18, 12, 0, Math.PI * 2, Math.PI * 0.48, Math.PI * 0.52),
    mats.darkMetal
  );
  wok.position.set(-0.48, 1.32, 0.02);
  wok.castShadow = true;
  g.add(wok);
  addCyl(g, 0.34, 0.26, 0.08, 16, mats.makeColor('#d97706', 0.55), -0.48, 1.18, 0.02);
  // Right burner: Large stainless stockpot (dandang) with lid
  addCyl(g, 0.33, 0.31, 0.48, 18, mats.stainless, 0.48, 1.3, 0.02);
  addCyl(g, 0.35, 0.35, 0.05, 18, mats.stainlessDark, 0.48, 1.55, 0.02);
  addBox(g, 0.14, 0.06, 0.06, mats.darkMetal, 0.48, 1.6, 0.02);
  return g;
}

// 2. Penanak Nasi Industri (Stainless Rice Steamer Cabinet)
export function buildPenanakNasi(mats) {
  const g = new THREE.Group();
  // Caster feet
  for (const x of [-0.42, 0.42]) for (const z of [-0.36, 0.36]) addCyl(g, 0.06, 0.06, 0.14, 10, mats.rubber, x, 0.07, z);
  // Tall stainless cabinet body
  addBox(g, 1.05, 1.72, 0.92, mats.stainless, 0, 1.0, 0);
  // Recessed door panel + seal frame
  addBox(g, 0.9, 1.44, 0.06, mats.stainlessDark, 0, 1.0, 0.46);
  // Heavy locking latch handle
  addBox(g, 0.09, 0.32, 0.1, mats.darkMetal, 0.36, 1.02, 0.52);
  // Pressure steam chimney on top
  addCyl(g, 0.09, 0.11, 0.28, 12, mats.stainlessDark, -0.25, 1.98, -0.15);
  // Digital temperature gauge on top bezel
  addBox(g, 0.36, 0.14, 0.05, mats.darkMetal, 0, 1.76, 0.47);
  addBox(g, 0.14, 0.07, 0.06, mats.ledGreen, -0.06, 1.76, 0.48);
  addBox(g, 0.08, 0.07, 0.06, mats.makeColor('#f97316', 0.3), 0.09, 1.76, 0.48);
  return g;
}

// 3. Meja Stainless Steel (Commercial Work & Portioning Table)
export function buildMejaStainless(mats) {
  const g = new THREE.Group();
  for (const x of [-0.92, 0.92]) {
    for (const z of [-0.42, 0.42]) {
      addCyl(g, 0.04, 0.04, 0.88, 10, mats.stainlessDark, x, 0.44, z);
    }
  }
  addBox(g, 1.96, 0.05, 0.94, mats.stainlessDark, 0, 0.24, 0);
  addBox(g, 2.05, 0.08, 1.02, mats.stainless, 0, 0.9, 0);
  // Hygienic green cutting board + prep bowls + stainless ompreng trays on top
  addBox(g, 0.52, 0.04, 0.36, mats.mbgTeal, -0.58, 0.96, 0.08);
  addBox(g, 0.28, 0.06, 0.04, mats.stainless, -0.52, 0.99, 0.06); // knife
  // Two silver ompreng trays neatly aligned
  for (const tx of [0.15, 0.65]) {
    addBox(g, 0.4, 0.07, 0.32, mats.stainless, tx, 0.97, 0.02);
    addBox(g, 0.14, 0.04, 0.12, mats.mbgWhite, tx - 0.09, 1.01, -0.06); // rice
    addBox(g, 0.14, 0.04, 0.12, mats.makeColor('#b45309', 0.6), tx + 0.09, 1.01, -0.06); // chicken
    addBox(g, 0.14, 0.04, 0.12, mats.foliageBright, tx - 0.09, 1.01, 0.08); // veggies
    addBox(g, 0.14, 0.04, 0.12, mats.makeColor('#facc15', 0.5), tx + 0.09, 1.01, 0.08); // fruit
  }
  return g;
}

// 4. Kulkas dan Freezer Industri (Double-door Chiller/Freezer)
export function buildKulkasFreezer(mats) {
  const g = new THREE.Group();
  addBox(g, 1.48, 2.05, 0.92, mats.stainless, 0, 1.08, 0);
  // Top louver ventilation grille
  addBox(g, 1.38, 0.26, 0.06, mats.darkMetal, 0, 1.92, 0.46);
  addBox(g, 0.26, 0.1, 0.07, mats.ledGreen, 0.45, 1.92, 0.47);
  // Two vertical stainless doors (Left Chiller + Right Freezer)
  addBox(g, 0.66, 1.62, 0.06, mats.stainlessDark, -0.36, 0.94, 0.46);
  addBox(g, 0.66, 1.62, 0.06, mats.stainlessDark, 0.36, 0.94, 0.46);
  // Blue cold indicator stripe
  addBox(g, 0.64, 0.05, 0.07, mats.mbgBlue, -0.36, 1.68, 0.47);
  addBox(g, 0.64, 0.05, 0.07, mats.makeColor('#0284c7', 0.3), 0.36, 1.68, 0.47);
  // Vertical handles
  addBox(g, 0.05, 0.42, 0.08, mats.darkMetal, -0.08, 1.05, 0.52);
  addBox(g, 0.05, 0.42, 0.08, mats.darkMetal, 0.08, 1.05, 0.52);
  return g;
}

// 5. Troli Stainless Steel (3-tier Mobile Food Trolley)
export function buildTroli(mats) {
  const g = new THREE.Group();
  // 4 swivel wheels
  for (const x of [-0.52, 0.52]) {
    for (const z of [-0.32, 0.32]) {
      addCyl(g, 0.08, 0.08, 0.06, 12, mats.rubber, x, 0.08, z).rotation.x = Math.PI / 2;
      addCyl(g, 0.03, 0.03, 1.02, 8, mats.stainlessDark, x, 0.62, z);
    }
  }
  // 3 stainless shelves
  for (const sy of [0.22, 0.58, 0.94]) {
    addBox(g, 1.16, 0.05, 0.72, mats.stainless, 0, sy, 0);
  }
  // Push bar handle
  addCyl(g, 0.03, 0.03, 0.68, 8, mats.stainless, 0.54, 1.12, 0).rotation.x = Math.PI / 2;
  // Stacks of silver ompreng trays on shelves
  for (const sy of [0.28, 0.64, 1.0]) {
    for (const tx of [-0.26, 0.24]) {
      addBox(g, 0.4, 0.14, 0.32, mats.stainless, tx, sy + 0.05, 0);
      addBox(g, 0.42, 0.03, 0.34, mats.mbgBlue, tx, sy + 0.13, 0);
    }
  }
  return g;
}

// 6. Rak Gudang (4-tier Pantry Storage Rack with supplies)
export function buildRakGudang(mats) {
  const g = new THREE.Group();
  for (const x of [-0.78, 0.78]) {
    for (const z of [-0.34, 0.34]) {
      addBox(g, 0.06, 1.95, 0.06, mats.stainlessDark, x, 0.98, z);
    }
  }
  const levels = [0.2, 0.72, 1.24, 1.76];
  levels.forEach((ly) => addBox(g, 1.62, 0.05, 0.72, mats.stainless, 0, ly, 0));
  // Bottom: Rice sacks
  addBox(g, 0.64, 0.28, 0.52, mats.riceSack, -0.38, 0.36, 0);
  addBox(g, 0.64, 0.28, 0.52, mats.riceSack, 0.38, 0.36, 0);
  // Level 2: Yellow cooking oil jerrycans + cardboard boxes
  addBox(g, 0.26, 0.36, 0.24, mats.makeColor('#facc15', 0.4), -0.5, 0.92, 0);
  addBox(g, 0.26, 0.36, 0.24, mats.makeColor('#facc15', 0.4), -0.18, 0.92, 0);
  addBox(g, 0.6, 0.34, 0.46, mats.wood, 0.38, 0.91, 0);
  // Level 3: Green veggie crates & egg trays
  addBox(g, 0.55, 0.28, 0.48, mats.mbgTeal, -0.4, 1.4, 0);
  addBox(g, 0.5, 0.24, 0.45, mats.makeColor('#d6c096', 0.8), 0.36, 1.38, 0);
  // Level 4: Clean milk & spice cartons
  addBox(g, 0.46, 0.26, 0.44, mats.mbgBlue, -0.36, 1.92, 0);
  addBox(g, 0.46, 0.26, 0.44, mats.makeColor('#ef4444', 0.6), 0.32, 1.92, 0);
  return g;
}

// 7. Bak Cuci & Rak Pengering Ompreng (Dishwashing & Drying Station)
export function buildBakCuci(mats) {
  const g = new THREE.Group();
  for (const x of [-0.95, 0.95]) for (const z of [-0.42, 0.42]) addCyl(g, 0.04, 0.04, 0.86, 8, mats.stainlessDark, x, 0.43, z);
  // Double sink basin
  addBox(g, 1.3, 0.36, 0.96, mats.stainless, -0.35, 0.78, 0);
  addBox(g, 0.52, 0.05, 0.68, mats.makeColor('#38bdf8', 0.15, 0.1), -0.66, 0.94, 0.04); // soapy water
  addBox(g, 0.52, 0.05, 0.68, mats.makeColor('#bae6fd', 0.15, 0.1), -0.04, 0.94, 0.04); // rinse water
  // Splashback & gooseneck faucet
  addBox(g, 2.02, 0.32, 0.08, mats.stainless, 0, 1.1, -0.44);
  addCyl(g, 0.03, 0.03, 0.45, 8, mats.stainless, -0.35, 1.22, -0.34);
  addCyl(g, 0.025, 0.025, 0.26, 8, mats.stainless, -0.35, 1.42, -0.22).rotation.x = Math.PI / 2;
  // Right side vertical ompreng drying rack
  addBox(g, 0.68, 0.08, 0.92, mats.stainlessDark, 0.68, 0.92, 0);
  for (let i = 0; i < 6; i++) {
    addBox(g, 0.05, 0.34, 0.46, mats.stainless, 0.42 + i * 0.1, 1.14, 0);
  }
  return g;
}

// 8. Ompreng SUS304 (Empty Stack & Filled 5-Compartment Meal Tray)
export function buildOmpreng(mats, filled = true) {
  const g = new THREE.Group();
  if (!filled) {
    for (let i = 0; i < 5; i++) {
      addBox(g, 1.1, 0.11, 0.82, mats.stainless, 0, 0.08 + i * 0.12, 0);
      addBox(g, 1.14, 0.025, 0.86, mats.stainlessDark, 0, 0.14 + i * 0.12, 0);
    }
    return g;
  }
  // Open gleaming 5-compartment SUS304 stainless steel meal tray!
  addBox(g, 1.35, 0.14, 1.0, mats.stainless, 0, 0.08, 0);
  addBox(g, 1.24, 0.04, 0.88, mats.stainlessDark, 0, 0.15, 0);
  // Divider ribs
  addBox(g, 1.24, 0.07, 0.05, mats.stainless, 0, 0.17, -0.02);
  addBox(g, 0.05, 0.07, 0.45, mats.stainless, -0.1, 0.17, -0.22);
  addBox(g, 0.05, 0.07, 0.45, mats.stainless, 0.24, 0.17, -0.22);
  addBox(g, 0.05, 0.07, 0.44, mats.stainless, 0.12, 0.17, 0.22);
  // 1. White Steamed Rice mound
  const rice = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), mats.mbgWhite);
  rice.position.set(-0.32, 0.2, 0.22);
  rice.scale.set(1.2, 0.55, 0.9);
  g.add(rice);
  // 2. Golden Fried Chicken / Protein
  const chicken = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 1), mats.makeColor('#c26318', 0.6));
  chicken.position.set(0.36, 0.22, 0.22);
  chicken.scale.set(1.25, 0.7, 0.9);
  g.add(chicken);
  // 3. Green Stir-fried Veggies (Capcay/Tumis Kangkung)
  addBox(g, 0.36, 0.09, 0.28, mats.foliageBright, -0.36, 0.2, -0.24);
  // 4. Sliced Fruit (Banana/Orange)
  addCyl(g, 0.12, 0.12, 0.07, 12, mats.makeColor('#f97316', 0.5), 0.07, 0.2, -0.24);
  // 5. UHT Milk box
  addBox(g, 0.2, 0.26, 0.16, mats.mbgBlue, 0.42, 0.26, -0.24);
  addBox(g, 0.21, 0.08, 0.17, mats.mbgWhite, 0.42, 0.29, -0.24);
  return g;
}

// 9. Bahan Pangan Mentah (Raw Ingredients Pallet)
export function buildBahanPangan(mats) {
  const g = new THREE.Group();
  addBox(g, 1.5, 0.12, 1.35, mats.wood, 0, 0.06, 0);
  // Stacked rice sacks
  addBox(g, 0.65, 0.26, 0.85, mats.riceSack, -0.32, 0.25, -0.15);
  addBox(g, 0.65, 0.26, 0.85, mats.riceSack, -0.32, 0.51, -0.15);
  // Egg trays
  addBox(g, 0.52, 0.24, 0.52, mats.makeColor('#d6c096', 0.82), 0.38, 0.24, -0.32);
  // Fresh leafy vegetable crate
  addBox(g, 0.62, 0.26, 0.52, mats.woodDark, 0.34, 0.25, 0.3);
  for (let i = 0; i < 4; i++) {
    const v = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), i % 2 ? mats.foliageBright : mats.makeColor('#ef4444', 0.5));
    v.position.set(0.18 + (i % 2) * 0.28, 0.42, 0.18 + Math.floor(i / 2) * 0.22);
    g.add(v);
  }
  return g;
}

// 10. Makanan Matang (Cooked Food Gastronorm Pans & Pots)
export function buildMakananMatang(mats) {
  const g = new THREE.Group();
  addBox(g, 1.55, 0.1, 1.05, mats.stainless, 0, 0.06, 0);
  // Pan 1: Rice
  addBox(g, 0.44, 0.18, 0.42, mats.stainlessDark, -0.46, 0.18, -0.22);
  addBox(g, 0.38, 0.08, 0.36, mats.mbgWhite, -0.46, 0.26, -0.22);
  // Pan 2: Ayam Goreng / Rendang
  addBox(g, 0.44, 0.18, 0.42, mats.stainlessDark, 0.04, 0.18, -0.22);
  addBox(g, 0.38, 0.08, 0.36, mats.makeColor('#b45309', 0.55), 0.04, 0.26, -0.22);
  // Pan 3: Sayur Hijau
  addBox(g, 0.44, 0.18, 0.42, mats.stainlessDark, 0.52, 0.18, -0.22);
  addBox(g, 0.38, 0.08, 0.36, mats.foliageBright, 0.52, 0.26, -0.22);
  // Pan 4: Tahu Tempe & Buah
  addBox(g, 0.62, 0.16, 0.38, mats.stainlessDark, -0.18, 0.17, 0.26);
  addBox(g, 0.56, 0.07, 0.32, mats.makeColor('#eab308', 0.6), -0.18, 0.24, 0.26);
  // Big Soup Stockpot
  addCyl(g, 0.24, 0.22, 0.34, 16, mats.stainless, 0.48, 0.26, 0.26);
  return g;
}

// 11. Mobil Distribusi MBG (Clean White-Blue-Green Indonesian Box Van)
export function buildMobilMBG(mats, yaw = 0) {
  const g = new THREE.Group();
  const root = new THREE.Group();
  // Chassis
  addBox(root, 2.7, 0.22, 1.24, mats.darkMetal, 0, 0.38, 0);
  // Insulated clean food cargo box (rear)
  addBox(root, 1.85, 1.28, 1.32, mats.mbgWhite, -0.42, 1.12, 0);
  // Livery stripes (MBG Blue + Nutrition Green)
  addBox(root, 1.87, 0.18, 1.34, mats.mbgBlue, -0.42, 0.72, 0);
  addBox(root, 1.87, 0.09, 1.34, mats.mbgTeal, -0.42, 0.87, 0);
  // Side MBG logo decal panels
  const decalTex = mats.makeCanvas(256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#f4f7fa';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#0284c7';
    ctx.font = 'bold 64px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('MBG', w / 2, h * 0.46);
    ctx.fillStyle = '#16a34a';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('DAPUR GIZI', w / 2, h * 0.82);
  });
  const decalMat = new THREE.MeshStandardMaterial({ map: decalTex, roughness: 0.35 });
  addBox(root, 1.1, 0.56, 1.35, decalMat, -0.42, 1.32, 0);

  // Forward Truck Cab (+X is front)
  addBox(root, 0.92, 1.05, 1.24, mats.mbgWhite, 0.94, 0.98, 0);
  // Sloped windshield + side windows
  addBox(root, 0.14, 0.48, 1.12, mats.makeColor('#1e3a5f', 0.12, 0.3), 1.38, 1.16, 0);
  addBox(root, 0.48, 0.44, 1.26, mats.makeColor('#1e3a5f', 0.12, 0.3), 0.98, 1.16, 0);
  // Front bumper, grille & glowing headlights
  addBox(root, 0.14, 0.22, 1.26, mats.darkMetal, 1.42, 0.48, 0);
  addBox(root, 0.08, 0.16, 0.22, mats.headlight, 1.42, 0.72, -0.42);
  addBox(root, 0.08, 0.16, 0.22, mats.headlight, 1.42, 0.72, 0.42);
  // 4 Wheels with metallic rims
  for (const wx of [-0.82, 0.88]) {
    for (const wz of [-0.62, 0.62]) {
      addCyl(root, 0.28, 0.28, 0.18, 16, mats.rubber, wx, 0.28, wz).rotation.x = Math.PI / 2;
      addCyl(root, 0.15, 0.15, 0.2, 12, mats.stainless, wx, 0.28, wz).rotation.x = Math.PI / 2;
    }
  }
  root.rotation.y = yaw;
  g.add(root);
  return g;
}

// 12. Kendaraan Pemasok (Indonesian Supplier Pickup loaded with sacks & veggies)
export function buildKendaraanPemasok(mats, yaw = 0) {
  const g = new THREE.Group();
  const root = new THREE.Group();
  const cabMat = mats.makeColor('#1d4ed8', 0.42, 0.22);
  addBox(root, 2.55, 0.2, 1.18, mats.darkMetal, 0, 0.34, 0);
  // Open cargo bed (bak terbuka)
  addBox(root, 1.68, 0.44, 1.22, cabMat, -0.42, 0.64, 0);
  // Loaded rice sacks & produce baskets inside cargo bed!
  addBox(root, 0.68, 0.28, 0.88, mats.riceSack, -0.82, 0.88, 0);
  addBox(root, 0.68, 0.28, 0.88, mats.riceSack, -0.82, 1.14, 0);
  addBox(root, 0.58, 0.44, 0.52, mats.wood, -0.08, 0.92, -0.25);
  addBox(root, 0.58, 0.44, 0.52, mats.mbgTeal, -0.08, 0.92, 0.28);
  const greens = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 1), mats.foliageBright);
  greens.position.set(-0.08, 1.2, 0.28);
  root.add(greens);
  // Front cab
  addBox(root, 0.86, 0.95, 1.18, cabMat, 0.86, 0.9, 0);
  addBox(root, 0.12, 0.44, 1.06, mats.makeColor('#1e293b', 0.15, 0.25), 1.26, 1.08, 0);
  addBox(root, 0.44, 0.4, 1.2, mats.makeColor('#1e293b', 0.15, 0.25), 0.9, 1.08, 0);
  addBox(root, 0.08, 0.14, 0.2, mats.headlight, 1.3, 0.66, -0.4);
  addBox(root, 0.08, 0.14, 0.2, mats.headlight, 1.3, 0.66, 0.4);
  for (const wx of [-0.78, 0.82]) {
    for (const wz of [-0.58, 0.58]) {
      addCyl(root, 0.26, 0.26, 0.17, 14, mats.rubber, wx, 0.26, wz).rotation.x = Math.PI / 2;
      addCyl(root, 0.13, 0.13, 0.19, 10, mats.stainlessDark, wx, 0.26, wz).rotation.x = Math.PI / 2;
    }
  }
  root.rotation.y = yaw;
  g.add(root);
  return g;
}
