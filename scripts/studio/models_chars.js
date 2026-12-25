import * as THREE from 'three';

export const CHARACTER_DEFS = [
  { id: 'kepala_sppg', label: 'Kepala SPPG', skin: '#c98e62', hair: '#1d1916', top: '#1e3a8a', pants: '#1f2937', shoes: '#111827', hat: 'none', prop: 'clipboard', accent: '#f59e0b', bgPortrait: '#1e3a5f', scale: 1.02 },
  { id: 'ahli_gizi', label: 'Ahli Gizi', skin: '#d6a077', hair: '#1f1a17', top: '#f8fafc', inner: '#0d9488', pants: '#334155', shoes: '#1e293b', hat: 'hijab_teal', prop: 'tablet', accent: '#14b8a6', bgPortrait: '#0f5257', scale: 0.96 },
  { id: 'akuntan', label: 'Akuntan', skin: '#ce966b', hair: '#231f1c', top: '#92400e', pants: '#1f2937', shoes: '#292524', hat: 'none', glasses: true, prop: 'ledger', accent: '#f59e0b', bgPortrait: '#5c3818', scale: 0.99 },
  { id: 'juru_masak', label: 'Juru Masak', skin: '#c4895d', hair: '#1c1917', top: '#f8fafc', apron: '#0284c7', pants: '#334155', shoes: '#111827', hat: 'chef_toque', prop: 'spatula', accent: '#38bdf8', bgPortrait: '#164e63', scale: 1.0 },
  { id: 'petugas_pemorsian', label: 'Petugas Pemorsian', skin: '#d8a37a', hair: '#211c19', top: '#10b981', apron: '#f1f5f9', pants: '#334155', shoes: '#f8fafc', hat: 'hairnet', mask: true, prop: 'tray', accent: '#34d399', bgPortrait: '#065f46', scale: 0.96 },
  { id: 'petugas_pencucian', label: 'Petugas Pencucian', skin: '#c08458', hair: '#1c1917', top: '#0ea5e9', apron: '#1e40af', pants: '#1e293b', shoes: '#eab308', hat: 'hairnet', gloves: '#facc15', prop: 'sponge', accent: '#60a5fa', bgPortrait: '#1d4ed8', scale: 0.99 },
  { id: 'sopir', label: 'Sopir', skin: '#bc8054', hair: '#1c1917', top: '#0369a1', pants: '#334155', shoes: '#111827', hat: 'cap_blue', prop: 'clipboard', accent: '#fb923c', bgPortrait: '#0c4a6e', scale: 1.01 },
  { id: 'kurir', label: 'Kurir', skin: '#c68c61', hair: '#1f1b18', top: '#ea580c', pants: '#1e293b', shoes: '#27272a', hat: 'cap_orange', prop: 'tray_stack', accent: '#fdba74', bgPortrait: '#7c2d12', scale: 0.98 },
  { id: 'pedagang', label: 'Pedagang', skin: '#c3885b', hair: '#26201c', top: '#d97706', apron: '#7c2d12', pants: '#3f3f46', shoes: '#44403c', hat: 'hijab_warm', prop: 'basket', accent: '#fbbf24', bgPortrait: '#78350f', scale: 0.96 },
  { id: 'petani', label: 'Petani', skin: '#b6784b', hair: '#1c1917', top: '#15803d', pants: '#44403c', shoes: '#57534e', hat: 'caping', prop: 'basket', accent: '#4ade80', bgPortrait: '#14532d', scale: 1.0 },
  { id: 'guru', label: 'Guru', skin: '#d29b71', hair: '#221d1a', top: '#c2a67a', pants: '#786246', shoes: '#292524', hat: 'none', glasses: true, prop: 'clipboard', accent: '#fbbf24', bgPortrait: '#52402b', scale: 0.98 },
  { id: 'siswa', label: 'Siswa', skin: '#d5a076', hair: '#181512', top: '#f8fafc', pants: '#dc2626', shoes: '#111827', hat: 'cap_red', backpack: '#0284c7', prop: 'none', accent: '#ef4444', bgPortrait: '#991b1b', scale: 0.78 },
];

/** Sculpted tapered natural-proportioned human characters (rounded shoulders, contoured torso, expressive features) */
export function buildCharacter(mats, def, frameIndex = 0, yaw = Math.PI * 0.18) {
  const g = new THREE.Group();
  const root = new THREE.Group();

  const skinMat = mats.makeColor(def.skin, 0.72, 0.02);
  const hairMat = mats.makeColor(def.hair, 0.78, 0.05);
  const topMat = mats.makeColor(def.top, 0.76, 0.03);
  const pantsMat = mats.makeColor(def.pants, 0.82, 0.02);
  const shoeMat = mats.makeColor(def.shoes, 0.62, 0.08);
  const handMat = def.gloves ? mats.makeColor(def.gloves, 0.55) : skinMat;

  const phase = (frameIndex / 4) * Math.PI * 2;
  const legSwing = Math.sin(phase) * 0.36;
  const armSwing = Math.sin(phase) * 0.3;
  const bob = Math.abs(Math.sin(phase)) * 0.045;

  function makeLeg(side, swing) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.125, 0.76, 0);
    hip.rotation.x = swing;
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.082, 0.28, 8, 12), pantsMat);
    thigh.position.y = -0.18;
    thigh.castShadow = true;
    hip.add(thigh);
    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.066, 0.28, 8, 12), pantsMat);
    shin.position.set(0, -0.48, -Math.max(0, -swing) * 0.12);
    shin.castShadow = true;
    hip.add(shin);
    const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.12, 6, 10), shoeMat);
    shoe.rotation.x = Math.PI / 2;
    shoe.position.set(0, -0.68, 0.05);
    shoe.castShadow = true;
    hip.add(shoe);
    return hip;
  }
  root.add(makeLeg(-1, legSwing));
  root.add(makeLeg(1, -legSwing));

  // Tapered Sculpted Torso (Cylinder + Rounded Shoulders — NOT a boxy cube!)
  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = 0.8 + bob;
  root.add(torsoGroup);

  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.22, 14), pantsMat);
  pelvis.scale.set(1.08, 1, 0.74);
  pelvis.castShadow = true;
  torsoGroup.add(pelvis);

  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.18, 0.52, 16), topMat);
  chest.position.y = 0.34;
  chest.scale.set(1.12, 1, 0.72);
  chest.castShadow = true;
  torsoGroup.add(chest);

  // Rounded shoulder cap
  const shoulders = new THREE.Mesh(new THREE.CapsuleGeometry(0.135, 0.26, 8, 12), topMat);
  shoulders.rotation.z = Math.PI / 2;
  shoulders.position.y = 0.52;
  shoulders.scale.set(1, 1, 0.78);
  shoulders.castShadow = true;
  torsoGroup.add(shoulders);

  if (def.inner) {
    const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.44, 12), mats.makeColor(def.inner, 0.72));
    inner.position.set(0, 0.36, 0.09);
    torsoGroup.add(inner);
  }
  if (def.apron) {
    const apron = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.215, 0.56, 14, 1, false, -Math.PI * 0.42, Math.PI * 0.84), mats.makeColor(def.apron, 0.72));
    apron.position.set(0, 0.16, 0.025);
    apron.scale.set(1.12, 1, 0.76);
    apron.castShadow = true;
    torsoGroup.add(apron);
  }
  const badge = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.065, 0.03), mats.makeColor(def.accent, 0.4));
  badge.position.set(-0.11, 0.42, 0.16);
  torsoGroup.add(badge);

  if (def.backpack) {
    const pack = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.16, 8, 12), mats.makeColor(def.backpack, 0.72));
    pack.position.set(0, 0.32, -0.2);
    pack.scale.set(1.1, 1.0, 0.65);
    pack.castShadow = true;
    torsoGroup.add(pack);
  }

  function makeArm(side, swing, holdForward = false) {
    const sh = new THREE.Group();
    sh.position.set(side * 0.27, 0.51, 0);
    sh.rotation.x = holdForward ? -0.75 + swing * 0.32 : -swing;
    sh.rotation.z = side * 0.1;
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.22, 8, 10), topMat);
    upper.position.y = -0.14;
    upper.castShadow = true;
    sh.add(upper);
    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.2, 8, 10), skinMat);
    forearm.position.set(0, -0.36, holdForward ? 0.06 : 0);
    forearm.rotation.x = holdForward ? -0.45 : -0.12;
    forearm.castShadow = true;
    sh.add(forearm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 8), handMat);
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

  if (def.prop === 'clipboard' || def.prop === 'ledger') {
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.03), mats.woodDark);
    board.position.set(0, -0.5, 0.18); board.rotation.x = -0.9; rightArm.add(board);
    const paper = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.036), mats.mbgWhite);
    paper.position.copy(board.position); paper.rotation.copy(board.rotation); rightArm.add(paper);
  } else if (def.prop === 'tablet') {
    const tab = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.03), mats.darkMetal);
    tab.position.set(0, -0.5, 0.18); tab.rotation.x = -0.85; rightArm.add(tab);
    const scr = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.036), mats.makeColor('#38bdf8', 0.2));
    scr.position.copy(tab.position); scr.rotation.copy(tab.rotation); rightArm.add(scr);
  } else if (def.prop === 'spatula') {
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.44, 8), mats.stainlessDark);
    handle.position.set(0, -0.52, 0.24); handle.rotation.x = Math.PI / 2.6; rightArm.add(handle);
    const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.02, 0.15), mats.stainless);
    scoop.position.set(0, -0.56, 0.45); rightArm.add(scoop);
  } else if (def.prop === 'tray' || def.prop === 'tray_stack') {
    const count = def.prop === 'tray_stack' ? 3 : 1;
    for (let i = 0; i < count; i++) {
      const tr = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.34), mats.stainless);
      tr.position.set(0, 0.26 + i * 0.075, 0.44); tr.castShadow = true; torsoGroup.add(tr);
    }
  } else if (def.prop === 'basket') {
    const bsk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.22, 12), mats.wood);
    bsk.position.set(0, 0.22, 0.44); bsk.castShadow = true; torsoGroup.add(bsk);
    const veg = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 1), mats.foliageBright);
    veg.position.set(0, 0.35, 0.44); torsoGroup.add(veg);
  }

  // Sculpted Neck & Head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.078, 0.13, 12), skinMat);
  neck.position.y = 0.64;
  torsoGroup.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.y = 0.82;
  torsoGroup.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.178, 20, 16), skinMat);
  head.scale.set(0.94, 1.05, 0.96);
  head.castShadow = true;
  headGroup.add(head);

  for (const sx of [-0.162, 0.162]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), skinMat);
    ear.position.set(sx, 0, 0); ear.scale.set(0.55, 1, 0.8); headGroup.add(ear);
  }

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), skinMat);
  nose.position.set(0, -0.012, 0.165);
  headGroup.add(nose);

  const eyePupil = mats.makeColor('#1a1512', 0.15);
  for (const ex of [-0.056, 0.056]) {
    const ep = new THREE.Mesh(new THREE.SphereGeometry(0.019, 10, 8), eyePupil);
    ep.position.set(ex, 0.022, 0.156); headGroup.add(ep);
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.006, 6, 6), mats.mbgWhite);
    gl.position.set(ex - 0.006, 0.028, 0.171); headGroup.add(gl);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.011, 0.014), hairMat);
    brow.position.set(ex, 0.058, 0.156); headGroup.add(brow);
  }
  if (!def.mask) {
    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.006, 6, 12, Math.PI), mats.makeColor('#7f3f32', 0.6));
    smile.position.set(0, -0.055, 0.154); smile.rotation.z = Math.PI; headGroup.add(smile);
  }

  if (def.glasses) {
    for (const ex of [-0.056, 0.056]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.007, 6, 14), mats.darkMetal);
      ring.position.set(ex, 0.022, 0.172); headGroup.add(ring);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.008, 0.008), mats.darkMetal);
    bridge.position.set(0, 0.025, 0.172); headGroup.add(bridge);
  }

  if (def.mask) {
    const mask = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.08), mats.makeColor('#e0f2fe', 0.65));
    mask.position.set(0, -0.055, 0.145); headGroup.add(mask);
  }

  if (def.hat === 'hijab_teal' || def.hat === 'hijab_warm') {
    const hMat = mats.makeColor(def.hat === 'hijab_teal' ? '#0f766e' : '#b45309', 0.75);
    const wrap = new THREE.Mesh(new THREE.SphereGeometry(0.196, 18, 14), hMat);
    wrap.position.set(0, 0.01, -0.025); wrap.castShadow = true; headGroup.add(wrap);
    const drape = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.23, 0.25, 14), hMat);
    drape.position.set(0, -0.17, -0.01); headGroup.add(drape);
  } else {
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.188, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat);
    hair.position.set(0, 0.016, -0.015); hair.castShadow = true; headGroup.add(hair);
  }

  if (def.hat === 'chef_toque') {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.17, 0.1, 16), mats.mbgWhite);
    band.position.y = 0.17; headGroup.add(band);
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.215, 16, 12), mats.mbgWhite);
    puff.position.y = 0.3; puff.scale.set(1.06, 0.8, 1.06); puff.castShadow = true; headGroup.add(puff);
  } else if (def.hat === 'hairnet') {
    const net = new THREE.Mesh(new THREE.SphereGeometry(0.198, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), mats.makeColor('#bae6fd', 0.6));
    net.position.set(0, 0.02, -0.01); headGroup.add(net);
  } else if (def.hat === 'cap_blue' || def.hat === 'cap_orange' || def.hat === 'cap_red') {
    const cHex = def.hat === 'cap_blue' ? '#0284c7' : def.hat === 'cap_orange' ? '#ea580c' : '#dc2626';
    const cMat = mats.makeColor(cHex, 0.7);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.192, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), cMat);
    dome.position.y = 0.04; headGroup.add(dome);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.025, 0.17), cMat);
    visor.position.set(0, 0.06, 0.17); headGroup.add(visor);
  } else if (def.hat === 'caping') {
    const caping = new THREE.Mesh(new THREE.ConeGeometry(0.44, 0.25, 18), mats.makeColor('#d6b984', 0.82));
    caping.position.y = 0.22; caping.castShadow = true; headGroup.add(caping);
  }

  root.rotation.y = yaw;
  root.scale.setScalar(def.scale || 1.0);
  g.add(root);
  return g;
}
