import * as THREE from 'three';

export const CHARACTER_DEFS = [
  {
    id: 'kepala_sppg',
    label: 'Kepala SPPG',
    skin: '#c68c60',
    hair: '#1e1b18',
    top: '#1e3a8a',      // Navy service shirt
    pants: '#1f2937',
    shoes: '#111827',
    hat: 'none',
    prop: 'clipboard',
    accent: '#f59e0b',
    bgPortrait: '#1e3a5f',
    scale: 1.02,
  },
  {
    id: 'ahli_gizi',
    label: 'Ahli Gizi',
    skin: '#d29d74',
    hair: '#1f1a17',
    top: '#f8fafc',      // White nutritionist lab coat
    inner: '#0d9488',    // Teal inner shirt
    pants: '#334155',
    shoes: '#1e293b',
    hat: 'hijab_teal',
    prop: 'tablet',
    accent: '#14b8a6',
    bgPortrait: '#0f5257',
    scale: 0.96,
  },
  {
    id: 'akuntan',
    label: 'Akuntan',
    skin: '#cb9368',
    hair: '#231f1c',
    top: '#92400e',      // Warm Indonesian batik brown-gold
    pants: '#1f2937',
    shoes: '#292524',
    hat: 'none',
    glasses: true,
    prop: 'ledger',
    accent: '#f59e0b',
    bgPortrait: '#5c3818',
    scale: 0.99,
  },
  {
    id: 'juru_masak',
    label: 'Juru Masak',
    skin: '#c1865b',
    hair: '#1c1917',
    top: '#f8fafc',      // White chef jacket
    apron: '#0284c7',    // Clean blue apron
    pants: '#334155',
    shoes: '#111827',
    hat: 'chef_toque',
    prop: 'spatula',
    accent: '#38bdf8',
    bgPortrait: '#164e63',
    scale: 1.0,
  },
  {
    id: 'petugas_pemorsian',
    label: 'Petugas Pemorsian',
    skin: '#d4a077',
    hair: '#211c19',
    top: '#10b981',      // Mint-emerald hygienic uniform
    apron: '#f1f5f9',
    pants: '#334155',
    shoes: '#f8fafc',
    hat: 'hairnet',
    mask: true,
    prop: 'tray',
    accent: '#34d399',
    bgPortrait: '#065f46',
    scale: 0.96,
  },
  {
    id: 'petugas_pencucian',
    label: 'Petugas Pencucian',
    skin: '#bd8155',
    hair: '#1c1917',
    top: '#0ea5e9',
    apron: '#1e40af',    // Waterproof dark blue apron
    pants: '#1e293b',
    shoes: '#eab308',    // Yellow rubber boots
    hat: 'hairnet',
    gloves: '#facc15',
    prop: 'sponge',
    accent: '#60a5fa',
    bgPortrait: '#1d4ed8',
    scale: 0.99,
  },
  {
    id: 'sopir',
    label: 'Sopir',
    skin: '#b87c50',
    hair: '#1c1917',
    top: '#0369a1',      // MBG logistics blue polo
    pants: '#334155',
    shoes: '#111827',
    hat: 'cap_blue',
    prop: 'clipboard',
    accent: '#fb923c',
    bgPortrait: '#0c4a6e',
    scale: 1.01,
  },
  {
    id: 'kurir',
    label: 'Kurir',
    skin: '#c48a5f',
    hair: '#1f1b18',
    top: '#ea580c',      // High-vis logistics orange vest
    pants: '#1e293b',
    shoes: '#27272a',
    hat: 'cap_orange',
    prop: 'tray_stack',
    accent: '#fdba74',
    bgPortrait: '#7c2d12',
    scale: 0.98,
  },
  {
    id: 'pedagang',
    label: 'Pedagang',
    skin: '#c08558',
    hair: '#26201c',
    top: '#d97706',      // Warm market tunic
    apron: '#7c2d12',
    pants: '#3f3f46',
    shoes: '#44403c',
    hat: 'hijab_warm',
    prop: 'basket',
    accent: '#fbbf24',
    bgPortrait: '#78350f',
    scale: 0.96,
  },
  {
    id: 'petani',
    label: 'Petani',
    skin: '#b37548',
    hair: '#1c1917',
    top: '#15803d',      // Field shirt
    pants: '#44403c',
    shoes: '#57534e',
    hat: 'caping',       // Classic Indonesian woven farmer hat!
    prop: 'basket',
    accent: '#4ade80',
    bgPortrait: '#14532d',
    scale: 1.0,
  },
  {
    id: 'guru',
    label: 'Guru',
    skin: '#cf986e',
    hair: '#221d1a',
    top: '#c2a67a',      // Indonesian khaki teacher uniform
    pants: '#786246',
    shoes: '#292524',
    hat: 'none',
    glasses: true,
    prop: 'clipboard',
    accent: '#fbbf24',
    bgPortrait: '#52402b',
    scale: 0.98,
  },
  {
    id: 'siswa',
    label: 'Siswa',
    skin: '#d39d73',
    hair: '#181512',
    top: '#f8fafc',      // Indonesian SD white shirt
    pants: '#dc2626',    // Red SD shorts/skirt!
    shoes: '#111827',
    hat: 'cap_red',
    backpack: '#0284c7',
    prop: 'none',
    accent: '#ef4444',
    bgPortrait: '#991b1b',
    scale: 0.78,         // Natural child proportion
  },
];

export function buildCharacter(mats, def, frameIndex = 0, yaw = Math.PI * 0.15) {
  const g = new THREE.Group();
  const root = new THREE.Group();

  const skinMat = mats.makeColor(def.skin, 0.72, 0.02);
  const hairMat = mats.makeColor(def.hair, 0.8, 0.05);
  const topMat = mats.makeColor(def.top, 0.78, 0.03);
  const pantsMat = mats.makeColor(def.pants, 0.82, 0.02);
  const shoeMat = mats.makeColor(def.shoes, 0.65, 0.08);
  const handMat = def.gloves ? mats.makeColor(def.gloves, 0.55) : skinMat;

  // Animation phase (4 smooth frames: 0, 1, 2, 3)
  const phase = (frameIndex / 4) * Math.PI * 2;
  const legSwing = Math.sin(phase) * 0.34;
  const armSwing = Math.sin(phase) * 0.28;
  const bob = Math.abs(Math.sin(phase)) * 0.045;

  // Legs (articulated thighs + shins + shoes)
  function makeLeg(side, swing) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.13, 0.76, 0);
    hip.rotation.x = swing;
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.082, 0.28, 6, 10), pantsMat);
    thigh.position.y = -0.18;
    thigh.castShadow = true;
    hip.add(thigh);
    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.28, 6, 10), pantsMat);
    shin.position.set(0, -0.48, -Math.max(0, -swing) * 0.12);
    shin.castShadow = true;
    hip.add(shin);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.24), shoeMat);
    shoe.position.set(0, -0.68, 0.04);
    shoe.castShadow = true;
    hip.add(shoe);
    return hip;
  }
  root.add(makeLeg(-1, legSwing));
  root.add(makeLeg(1, -legSwing));

  // Pelvis / Waist + Upper Torso
  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = 0.82 + bob;
  root.add(torsoGroup);

  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 0.24), pantsMat);
  pelvis.castShadow = true;
  torsoGroup.add(pelvis);

  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.5, 0.25), topMat);
  chest.position.y = 0.32;
  chest.castShadow = true;
  torsoGroup.add(chest);

  // Inner shirt / collar V detail for Lab Coat or uniform
  if (def.inner) {
    const inner = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 0.27), mats.makeColor(def.inner, 0.75));
    inner.position.set(0, 0.33, 0.01);
    torsoGroup.add(inner);
  }
  // Apron overlay
  if (def.apron) {
    const apron = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.56, 0.27), mats.makeColor(def.apron, 0.75));
    apron.position.set(0, 0.14, 0.015);
    apron.castShadow = true;
    torsoGroup.add(apron);
  }
  // ID Badge / tie detail
  const badge = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.07, 0.03), mats.makeColor(def.accent, 0.4));
  badge.position.set(-0.12, 0.4, 0.135);
  torsoGroup.add(badge);

  // School Backpack for Siswa
  if (def.backpack) {
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.38, 0.18), mats.makeColor(def.backpack, 0.75));
    pack.position.set(0, 0.3, -0.2);
    pack.castShadow = true;
    torsoGroup.add(pack);
  }

  // Arms (articulated shoulder -> upper arm -> forearm -> hand)
  function makeArm(side, swing, holdForward = false) {
    const sh = new THREE.Group();
    sh.position.set(side * 0.29, 0.5, 0);
    sh.rotation.x = holdForward ? -0.75 + swing * 0.35 : -swing;
    sh.rotation.z = side * 0.08;
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.22, 6, 10), topMat);
    upper.position.y = -0.14;
    upper.castShadow = true;
    sh.add(upper);
    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.2, 6, 10), skinMat);
    forearm.position.set(0, -0.36, holdForward ? 0.06 : 0);
    forearm.rotation.x = holdForward ? -0.45 : -0.12;
    forearm.castShadow = true;
    sh.add(forearm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), handMat);
    hand.position.set(0, -0.5, holdForward ? 0.12 : 0.03);
    sh.add(hand);
    return sh;
  }

  const holdsRight = def.prop && def.prop !== 'none';
  const holdsBoth = def.prop === 'tray' || def.prop === 'tray_stack' || def.prop === 'basket';
  const leftArm = makeArm(-1, armSwing, holdsBoth);
  const rightArm = makeArm(1, -armSwing, holdsRight);
  torsoGroup.add(leftArm);
  torsoGroup.add(rightArm);

  // Props held naturally in hand(s)
  if (def.prop === 'clipboard' || def.prop === 'ledger') {
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.03), mats.woodDark);
    board.position.set(0, -0.5, 0.18);
    board.rotation.x = -0.9;
    rightArm.add(board);
    const paper = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.035), mats.mbgWhite);
    paper.position.copy(board.position);
    paper.rotation.copy(board.rotation);
    rightArm.add(paper);
  } else if (def.prop === 'tablet') {
    const tab = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.03), mats.darkMetal);
    tab.position.set(0, -0.5, 0.18);
    tab.rotation.x = -0.85;
    rightArm.add(tab);
    const scr = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.035), mats.makeColor('#38bdf8', 0.2));
    scr.position.copy(tab.position);
    scr.rotation.copy(tab.rotation);
    rightArm.add(scr);
  } else if (def.prop === 'spatula') {
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.42, 8), mats.stainlessDark);
    handle.position.set(0, -0.52, 0.24);
    handle.rotation.x = Math.PI / 2.6;
    rightArm.add(handle);
    const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 0.14), mats.stainless);
    scoop.position.set(0, -0.56, 0.44);
    rightArm.add(scoop);
  } else if (def.prop === 'tray' || def.prop === 'tray_stack') {
    const count = def.prop === 'tray_stack' ? 3 : 1;
    for (let i = 0; i < count; i++) {
      const tr = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.34), mats.stainless);
      tr.position.set(0, 0.26 + i * 0.075, 0.44);
      tr.castShadow = true;
      torsoGroup.add(tr);
    }
  } else if (def.prop === 'basket') {
    const bsk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.22, 10), mats.wood);
    bsk.position.set(0, 0.22, 0.44);
    bsk.castShadow = true;
    torsoGroup.add(bsk);
    const veg = new THREE.Mesh(new THREE.DodecahedronGeometry(0.15, 0), mats.foliageBright);
    veg.position.set(0, 0.34, 0.44);
    torsoGroup.add(veg);
  }

  // Neck + Sculpted Head (natural human proportion)
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.078, 0.12, 10), skinMat);
  neck.position.y = 0.62;
  torsoGroup.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.y = 0.8;
  torsoGroup.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.175, 18, 14), skinMat);
  head.scale.set(0.94, 1.05, 0.96);
  head.castShadow = true;
  headGroup.add(head);

  // Ears
  for (const sx of [-0.165, 0.165]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), skinMat);
    ear.position.set(sx, 0.0, 0.0);
    ear.scale.set(0.55, 1.0, 0.8);
    headGroup.add(ear);
  }

  // Subtle nose, expressive natural eyes + warm smile
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), skinMat);
  nose.position.set(0, -0.012, 0.165);
  headGroup.add(nose);

  const eyePupil = mats.makeColor('#1a1614', 0.18);
  const eyeGlint = mats.mbgWhite;
  for (const ex of [-0.056, 0.056]) {
    const ep = new THREE.Mesh(new THREE.SphereGeometry(0.019, 10, 8), eyePupil);
    ep.position.set(ex, 0.022, 0.156);
    headGroup.add(ep);
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.006, 6, 6), eyeGlint);
    gl.position.set(ex - 0.006, 0.028, 0.171);
    headGroup.add(gl);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.011, 0.014), hairMat);
    brow.position.set(ex, 0.058, 0.156);
    headGroup.add(brow);
  }
  if (!def.mask) {
    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.006, 6, 12, Math.PI), mats.makeColor('#7f3f32', 0.6));
    smile.position.set(0, -0.055, 0.154);
    smile.rotation.z = Math.PI;
    headGroup.add(smile);
  }

  // Glasses (Akuntan / Guru)
  if (def.glasses) {
    const frameMat = mats.darkMetal;
    for (const ex of [-0.06, 0.06]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.007, 6, 14), frameMat);
      ring.position.set(ex, 0.025, 0.172);
      headGroup.add(ring);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.008, 0.008), frameMat);
    bridge.position.set(0, 0.028, 0.172);
    headGroup.add(bridge);
  }

  // Hygienic face mask (Petugas Pemorsian)
  if (def.mask) {
    const mask = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.08), mats.makeColor('#e0f2fe', 0.7));
    mask.position.set(0, -0.055, 0.145);
    headGroup.add(mask);
  }

  // Hair / Hijab / Hats
  if (def.hat === 'hijab_teal' || def.hat === 'hijab_warm') {
    const hMat = mats.makeColor(def.hat === 'hijab_teal' ? '#0f766e' : '#b45309', 0.78);
    const wrap = new THREE.Mesh(new THREE.SphereGeometry(0.195, 16, 14), hMat);
    wrap.position.set(0, 0.01, -0.025);
    wrap.castShadow = true;
    headGroup.add(wrap);
    const drape = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.24, 12), hMat);
    drape.position.set(0, -0.17, -0.01);
    headGroup.add(drape);
  } else {
    // Natural sculpted hair cap
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.186, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62),
      hairMat
    );
    hair.position.set(0, 0.015, -0.015);
    hair.castShadow = true;
    headGroup.add(hair);
  }

  if (def.hat === 'chef_toque') {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.17, 0.1, 16), mats.mbgWhite);
    band.position.y = 0.17;
    headGroup.add(band);
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 12), mats.mbgWhite);
    puff.position.y = 0.3;
    puff.scale.set(1.05, 0.8, 1.05);
    puff.castShadow = true;
    headGroup.add(puff);
  } else if (def.hat === 'hairnet') {
    const net = new THREE.Mesh(
      new THREE.SphereGeometry(0.196, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
      mats.makeColor('#bae6fd', 0.6)
    );
    net.position.set(0, 0.02, -0.01);
    headGroup.add(net);
  } else if (def.hat === 'cap_blue' || def.hat === 'cap_orange' || def.hat === 'cap_red') {
    const cHex = def.hat === 'cap_blue' ? '#0284c7' : def.hat === 'cap_orange' ? '#ea580c' : '#dc2626';
    const cMat = mats.makeColor(cHex, 0.7);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), cMat);
    dome.position.y = 0.04;
    headGroup.add(dome);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.025, 0.16), cMat);
    visor.position.set(0, 0.06, 0.17);
    headGroup.add(visor);
  } else if (def.hat === 'caping') {
    const caping = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.24, 16), mats.makeColor('#d6b984', 0.85));
    caping.position.y = 0.22;
    caping.castShadow = true;
    headGroup.add(caping);
  }

  root.rotation.y = yaw;
  root.scale.setScalar(def.scale || 1.0);
  g.add(root);
  return g;
}
