import * as THREE from 'three';
import {
  AWNINGS,
  BACK_X,
  COUNTER_X,
  AWNING_FRONT_X,
  STALL_HALF_LEN,
  PRODUCE_MAP
} from './data.js';
import {
  createAwningTexture,
  createCheckeredTexture,
  createStallSignTexture,
  createPriceTagTexture,
  createQualityBadgeTexture,
  createProducePlaqueTexture,
  createStatusBadgeTexture,
  createExitBannerTexture
} from './textures.js';

function seeded(seed) {
  let s = (seed * 9301 + 49297) % 233280;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

export function createSharedAssets(loaded) {
  const { textures, sharedTexturesSet } = loaded;

  const awningMats = {};
  const oilclothMats = {};
  for (const a of AWNINGS) {
    const aTex = createAwningTexture(a.c1, a.c2, 8);
    const oTex = createCheckeredTexture(a.c1, a.c2, 8);
    sharedTexturesSet.add(aTex);
    sharedTexturesSet.add(oTex);
    awningMats[a.id] = new THREE.MeshStandardMaterial({
      map: aTex,
      roughness: 0.78,
      metalness: 0.02,
      side: THREE.DoubleSide
    });
    oilclothMats[a.id] = new THREE.MeshStandardMaterial({
      map: oTex,
      roughness: 0.34,
      metalness: 0.04
    });
  }

  // Real Poly Haven photo PBR plaster walls tinted in warm Anatolian hues
  const stuccoPalettes = ['#f7e3c9', '#efd5b8', '#ece4d3', '#f4d6b5'].map((hex) =>
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(hex),
      map: textures.plasterDiff,
      normalMap: textures.plasterNor,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: textures.plasterRough,
      roughness: 0.92,
      metalness: 0.0
    })
  );

  // Real Poly Haven photo PBR cobblestone road
  const roadMat = new THREE.MeshStandardMaterial({
    map: textures.cobbleDiff,
    normalMap: textures.cobbleNor,
    normalScale: new THREE.Vector2(1.15, 1.15),
    roughnessMap: textures.cobbleRough,
    roughness: 0.88,
    metalness: 0.02
  });

  // Real Poly Haven photo PBR wood planks (bright warm Anatolian honey pine)
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0xf4dec4,
    map: textures.woodDiff,
    normalMap: textures.woodNor,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: textures.woodRough,
    roughness: 0.82
  });

  const crateBaseMat = new THREE.MeshStandardMaterial({
    color: 0x3b220f,
    roughness: 0.95
  });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd99b26, metalness: 0.84, roughness: 0.24 });
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.68, roughness: 0.36 });
  const brownTipMat = new THREE.MeshStandardMaterial({ color: 0x4f3016, roughness: 0.9 });

  return {
    loaded,
    sharedTexturesSet,
    awningMats,
    oilclothMats,
    stuccoPalettes,
    mats: {
      roadMat,
      woodMat,
      crateBaseMat,
      brassMat,
      poleMat,
      brownTipMat
    }
  };
}

export function buildProduceItem3D(id, quality, assets) {
  const entry = assets.loaded.produce[id];
  const clone = entry.template.clone(true);
  const qMat = entry.materialsByQuality[quality] || entry.materialsByQuality[4];
  clone.traverse((o) => {
    if (o.isMesh) {
      o.material = qMat;
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  return clone;
}

function buildProduceMound(produceId, quality, seed, assets, crateTopY) {
  const g = new THREE.Group();
  const entry = assets.loaded.produce[produceId];
  const qMat = entry.materialsByQuality[quality] || entry.materialsByQuality[4];
  const rng = seeded(seed);
  const h = entry.size ? entry.size.y : 0.18;
  const yLayer1 = crateTopY + h * 0.42;
  const yLayer2 = yLayer1 + h * 0.50;

  // Two lush layers per twin crate: 3×4 bottom + 2×2 top = 16 per crate -> 32 per stall!
  const transforms = [];
  for (const czCenter of [-0.90, 0.90]) {
    for (let ix = 0; ix < 3; ix++) {
      for (let iz = 0; iz < 4; iz++) {
        const px = (ix - 1) * 0.21 + (rng() - 0.5) * 0.04;
        const py = yLayer1 + (rng() - 0.5) * 0.015;
        const pz = czCenter + (iz - 1.5) * 0.34 + (rng() - 0.5) * 0.05;
        const rx = (rng() - 0.5) * 0.30;
        const ry = rng() * Math.PI * 2;
        const rz = (rng() - 0.5) * 0.28;
        const sc = 0.92 + rng() * 0.20;
        transforms.push({ px, py, pz, rx, ry, rz, sc });
      }
    }
    for (let ix = 0; ix < 2; ix++) {
      for (let iz = 0; iz < 2; iz++) {
        const px = (ix - 0.5) * 0.22 + (rng() - 0.5) * 0.05;
        const py = yLayer2 + (rng() - 0.5) * 0.015;
        const pz = czCenter + (iz - 0.5) * 0.48 + (rng() - 0.5) * 0.07;
        const rx = (rng() - 0.5) * 0.35;
        const ry = rng() * Math.PI * 2;
        const rz = (rng() - 0.5) * 0.32;
        const sc = 0.95 + rng() * 0.16;
        transforms.push({ px, py, pz, rx, ry, rz, sc });
      }
    }
  }

  if (entry.isSingleMesh && entry.geometry) {
    const inst = new THREE.InstancedMesh(entry.geometry, qMat, transforms.length);
    inst.castShadow = true;
    inst.receiveShadow = true;
    const dummy = new THREE.Object3D();
    const mOut = new THREE.Matrix4();
    transforms.forEach((t, i) => {
      dummy.position.set(t.px, t.py, t.pz);
      dummy.rotation.set(t.rx, t.ry, t.rz);
      dummy.scale.setScalar(t.sc);
      dummy.updateMatrix();
      mOut.multiplyMatrices(dummy.matrix, entry.localTransform);
      inst.setMatrixAt(i, mOut);
    });
    inst.instanceMatrix.needsUpdate = true;
    g.add(inst);
  } else {
    // Fallback clone path (fewer pieces if multi-mesh)
    transforms.slice(0, 14).forEach((t) => {
      const piece = buildProduceItem3D(produceId, quality, assets);
      piece.position.set(t.px, t.py, t.pz);
      piece.rotation.set(t.rx, t.ry, t.rz);
      piece.scale.setScalar(t.sc);
      g.add(piece);
    });
  }
  return g;
}

function buildHangingScale(assets) {
  const g = new THREE.Group();
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 6), assets.mats.poleMat);
  chain.position.y = -0.11;
  g.add(chain);

  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 18), assets.mats.brassMat);
  dial.rotation.x = Math.PI / 2;
  dial.position.y = -0.28;
  dial.castShadow = true;
  g.add(dial);

  const face = new THREE.Mesh(
    new THREE.CircleGeometry(0.088, 16),
    new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.4 })
  );
  face.position.set(0, -0.28, 0.032);
  g.add(face);
  const faceB = face.clone();
  faceB.position.z = -0.032;
  faceB.rotation.y = Math.PI;
  g.add(faceB);

  const needleMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
  const needle = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.065, 0.006), needleMat);
  needle.position.set(0.015, -0.26, 0.036);
  needle.rotation.z = -0.4;
  g.add(needle);

  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.34, 4), assets.mats.brassMat);
    wire.position.set(Math.cos(a) * 0.075, -0.52, Math.sin(a) * 0.075);
    wire.rotation.z = -Math.cos(a) * 0.38;
    wire.rotation.x = Math.sin(a) * 0.38;
    g.add(wire);
  }
  const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.09, 0.055, 16), assets.mats.brassMat);
  pan.position.y = -0.68;
  pan.castShadow = true;
  g.add(pan);
  return g;
}

function buildBagRoll(assets) {
  const g = new THREE.Group();
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.24, 6), assets.mats.poleMat);
  rod.position.y = -0.12;
  g.add(rod);
  const rollMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    roughness: 0.22,
    transparent: true,
    opacity: 0.85,
    clearcoat: 0.6
  });
  const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.26, 12), rollMat);
  roll.position.y = -0.32;
  g.add(roll);
  const tail = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.24), rollMat);
  tail.position.set(0, -0.54, 0.02);
  g.add(tail);
  return g;
}

function buildVendor3D(vendor, assets) {
  const g = new THREE.Group();
  const key = vendor.modelKey || 'shopkeeper';
  const template = assets.loaded.humans[key] || assets.loaded.humans.shopkeeper;
  const model = template.clone(true);
  g.add(model);
  g.userData.vendorModel = model;
  return g;
}

export function buildShopper3D(cfg, assets) {
  const g = new THREE.Group();
  const key = cfg.modelKey || 'mid_woman';
  const template = assets.loaded.humans[key] || assets.loaded.humans.mid_woman;
  const model = template.clone(true);
  g.add(model);

  // Authentic checkered wheeled *Pazar Arabası* trolley beside shopper
  const wheels = [];
  if (cfg.trolley) {
    const trolley = new THREE.Group();
    trolley.position.set(0.42, 0, -0.15);
    const bagTex = createCheckeredTexture(cfg.bagColor, '#ffffff', 6);
    assets.sharedTexturesSet.add(bagTex);
    const bagMat = new THREE.MeshStandardMaterial({
      map: bagTex,
      roughness: 0.58
    });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.46, 0.24), bagMat);
    body.position.y = 0.38;
    body.castShadow = true;
    trolley.add(body);
    const leekMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.62 });
    for (let i = 0; i < 2; i++) {
      const leek = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.018, 0.28, 6), leekMat);
      leek.position.set(-0.05 + i * 0.09, 0.70, 0);
      leek.rotation.z = (i - 0.5) * 0.35;
      trolley.add(leek);
    }
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.44, 6), assets.mats.poleMat);
    rod.position.set(0, 0.76, 0.08);
    trolley.add(rod);
    const wMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.9 });
    for (const wx of [-0.15, 0.15]) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 12), wMat);
      wh.rotation.z = Math.PI / 2;
      wh.position.set(wx, 0.08, -0.05);
      trolley.add(wh);
      wheels.push(wh);
    }
    g.add(trolley);
  }

  g.userData = { model, wheels, phase: Math.random() * Math.PI * 2, zOff: cfg.zOff, x: cfg.x };
  return g;
}

export function buildStall3D(stall, assets, lap, level) {
  const g = new THREE.Group();
  const s = stall.side; // +1 Sol (+X), -1 Sağ (-X)
  const z = stall.z;
  g.position.set(0, 0, z);

  const fx = s * COUNTER_X;
  const bx = s * BACK_X;
  const ax = s * AWNING_FRONT_X;
  const L = STALL_HALF_LEN * 2;
  const prod = PRODUCE_MAP[stall.produceId];

  // Steel corner poles
  for (const pz of [-STALL_HALF_LEN + 0.08, STALL_HALF_LEN - 0.08]) {
    const pFront = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 2.42, 8), assets.mats.poleMat);
    pFront.position.set(fx, 1.21, pz);
    pFront.castShadow = true;
    g.add(pFront);
    const pBack = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 2.86, 8), assets.mats.poleMat);
    pBack.position.set(bx, 1.43, pz);
    g.add(pBack);
  }

  // Rear wooden slatted backdrop (Poly Haven PBR wood planks)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.82, L), assets.mats.woodMat);
  backWall.position.set(bx, 1.41, 0);
  backWall.receiveShadow = true;
  g.add(backWall);

  // Real Poly Haven wooden_crate_01 stacked reserve crates in back
  const crateHeight = assets.loaded.crate.userData.size.y;
  for (const cz of [-1.26, 1.26]) {
    const c1 = assets.loaded.crate.clone(true);
    c1.scale.set(0.75, 1.0, 1.05);
    c1.rotation.y = Math.PI / 2;
    c1.position.set(s * 3.55, 0, cz);
    g.add(c1);

    const c2 = assets.loaded.crate.clone(true);
    c2.scale.set(0.75, 1.0, 1.05);
    c2.rotation.y = Math.PI / 2 + 0.08 * s;
    c2.position.set(s * 3.55, crateHeight, cz);
    g.add(c2);

    // Cute real 3D Turkish Angora Cat lounging on top of rear crate on stalls #3 and #8!
    if ((stall.stallNumber === 3 || stall.stallNumber === 8) && cz === -1.26) {
      const cat = assets.loaded.cat.clone(true);
      cat.position.set(s * 3.55, crateHeight * 2, cz);
      cat.rotation.y = s === 1 ? -Math.PI / 2 : Math.PI / 2;
      g.add(cat);
    }
  }

  // Real 3D Human Vendor standing on 22cm wooden platform behind counter so full face & torso shine clearly!
  const platform = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.22, 0.92), assets.mats.woodMat);
  platform.position.set(s * 3.16, 0.11, 0);
  platform.receiveShadow = true;
  g.add(platform);

  const vendor3D = buildVendor3D(stall.vendor, assets);
  vendor3D.position.set(s * 3.16, 0.22, 0);
  vendor3D.rotation.y = s === -1 ? Math.PI / 2 : -Math.PI / 2;
  g.add(vendor3D);

  // Wooden Counter Base (Poly Haven PBR wood planks)
  const counterDepth = 0.96;
  const counterMesh = new THREE.Mesh(new THREE.BoxGeometry(counterDepth, 0.92, L), assets.mats.woodMat);
  counterMesh.position.set(s * (COUNTER_X + counterDepth * 0.5), 0.46, 0);
  counterMesh.castShadow = true;
  counterMesh.receiveShadow = true;
  g.add(counterMesh);

  // Checkered *muşamba* oilcloth valance draped cleanly along counter front
  const valance = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.20, L + 0.04), assets.oilclothMats[stall.awning.id]);
  valance.position.set(fx - s * 0.02, 0.82, 0);
  g.add(valance);

  // Emerald/Amber selection highlight frame
  const hlMat = new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.0 });
  const hlFrame = new THREE.Mesh(new THREE.BoxGeometry(1.08, 1.06, L + 0.14), hlMat);
  hlFrame.position.set(s * (COUNTER_X + counterDepth * 0.5), 0.52, 0);
  g.add(hlFrame);

  // Twin Slanted REAL Poly Haven Display Crates
  const crateScaleY = 0.58;
  const crateTopY = crateHeight * crateScaleY;
  const crateGroup = new THREE.Group();
  crateGroup.position.set(s * (COUNTER_X + 0.44), 1.02, 0);
  crateGroup.rotation.z = s * 0.24; // Tilt down gently toward aisle
  for (const cz of [-0.90, 0.90]) {
    const cr = assets.loaded.crate.clone(true);
    cr.rotation.y = Math.PI / 2;
    cr.scale.set(2.02, crateScaleY, 1.96);
    cr.position.set(0, 0, cz);
    crateGroup.add(cr);
  }
  g.add(crateGroup);

  // Lush Real 3D Instanced Produce Mound sitting cleanly ON TOP of crates
  const mound = buildProduceMound(
    stall.produceId,
    stall.quality,
    stall.stallNumber * 97 + stall.price * 11,
    assets,
    crateTopY
  );
  crateGroup.add(mound);

  // Live 3D buzzing flies for 1★ crates
  let flies = null;
  if (stall.quality === 1) {
    flies = new THREE.Group();
    flies.position.set(s * (COUNTER_X + 0.35), 1.56, 0);
    const bodyMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
    const wingMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.72, side: THREE.DoubleSide });
    for (let i = 0; i < 4; i++) {
      const f = new THREE.Group();
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 5), bodyMat);
      b.scale.set(1.4, 0.85, 0.85);
      const w1 = new THREE.Mesh(new THREE.PlaneGeometry(0.032, 0.016), wingMat);
      w1.position.set(0, 0.014, 0.014);
      const w2 = w1.clone(); w2.position.z = -0.014;
      f.add(b, w1, w2);
      f.userData = { phase: i * 1.65 + stall.stallNumber, w1, w2 };
      flies.add(f);
    }
    g.add(flies);
  }

  // Live twinkling golden sparkles for 5★ crates
  let sparkles = null;
  if (stall.quality === 5) {
    sparkles = new THREE.Group();
    sparkles.position.set(s * (COUNTER_X + 0.32), 1.48, 0);
    const spMat = new THREE.MeshBasicMaterial({ color: 0xfff8b0, transparent: true, opacity: 0.9 });
    for (let i = 0; i < 3; i++) {
      const sp = new THREE.Mesh(new THREE.OctahedronGeometry(0.034, 0), spMat);
      sp.userData = { phase: i * 2.1 + stall.stallNumber };
      sparkles.add(sp);
    }
    g.add(sparkles);
  }

  // Pitched Striped Canvas Awning Roof
  const awningWidth = Math.hypot(BACK_X - AWNING_FRONT_X, 2.86 - 2.38);
  const awning = new THREE.Mesh(new THREE.BoxGeometry(awningWidth, 0.04, L + 0.24), assets.awningMats[stall.awning.id]);
  awning.position.set(s * ((BACK_X + AWNING_FRONT_X) * 0.5), 2.62, 0);
  awning.rotation.z = s * Math.atan2(2.86 - 2.38, BACK_X - AWNING_FRONT_X);
  awning.castShadow = true;
  awning.receiveShadow = true;
  g.add(awning);

  const frontFlap = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.22, L + 0.24), assets.awningMats[stall.awning.id]);
  frontFlap.position.set(ax, 2.28, 0);
  g.add(frontFlap);

  // Hanging Brass Scale (far edge) & Bag Roll (raised high & near edge so signs are 100% clear)
  const scale = buildHangingScale(assets);
  scale.position.set(ax - s * 0.02, 2.20, STALL_HALF_LEN - 0.14);
  g.add(scale);

  const bags = buildBagRoll(assets);
  bags.scale.setScalar(0.76);
  bags.position.set(ax - s * 0.02, 2.40, -STALL_HALF_LEN + 0.06);
  g.add(bags);

  // Enamel Stall Nameplate (#N Vendor) — rounded transparent corners!
  const signMat = new THREE.MeshBasicMaterial({
    map: createStallSignTexture(stall.stallNumber, stall.vendor.name, stall.awning.badge),
    side: THREE.DoubleSide,
    transparent: true,
    alphaTest: 0.05
  });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.52, 0.38), signMat);
  sign.position.set(ax - s * 0.26, 2.60, 0);
  sign.rotation.y = s === -1 ? Math.PI * 0.72 : -Math.PI * 0.72;
  g.add(sign);

  // Status badge (LİSTEDE / ALINDI ✓) — rounded transparent corners!
  const listBadgeMat = new THREE.MeshBasicMaterial({
    map: createStatusBadgeTexture('LİSTEDE', '#f59e0b', '#451a03'),
    side: THREE.DoubleSide,
    transparent: true,
    alphaTest: 0.05
  });
  const boughtBadgeMat = new THREE.MeshBasicMaterial({
    map: createStatusBadgeTexture('ALINDI ✓', '#059669', '#ffffff'),
    side: THREE.DoubleSide,
    transparent: true,
    alphaTest: 0.05
  });
  const statusMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.21), listBadgeMat);
  statusMesh.position.set(ax - s * 0.26, 2.92, 0);
  statusMesh.rotation.y = sign.rotation.y;
  statusMesh.visible = lap === 1 && stall.isList && level.showListTagLap1;
  g.add(statusMesh);

  // Produce Name Plaque mounted FLUSH against wooden counter front (zero clipping!)
  const plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(1.18, 0.29),
    new THREE.MeshBasicMaterial({
      map: createProducePlaqueTexture(prod.name),
      side: THREE.DoubleSide,
      transparent: true,
      alphaTest: 0.05
    })
  );
  plaque.position.set(fx - s * 0.035, 0.45, 0);
  plaque.rotation.y = s === 1 ? -Math.PI / 2 : Math.PI / 2;
  g.add(plaque);

  // Kraft Cardboard Price Sign on Wooden Skewer — placed on NEAR front corner so vendor face is completely clear!
  const obscured = lap === 2 && stall.obscuredLap2;
  const priceGroup = new THREE.Group();
  priceGroup.position.set(s * (COUNTER_X - 0.06), 1.54, -1.28);
  priceGroup.rotation.y = s === -1 ? Math.PI * 0.80 : -Math.PI * 0.80;
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.36, 6), assets.mats.brownTipMat);
  stick.position.set(0, -0.36, 0);
  priceGroup.add(stick);
  const priceCard = new THREE.Mesh(
    new THREE.PlaneGeometry(0.62, 0.39),
    new THREE.MeshBasicMaterial({
      map: createPriceTagTexture(stall.price, obscured),
      side: THREE.DoubleSide,
      transparent: true,
      alphaTest: 0.05
    })
  );
  priceCard.rotation.z = -0.04;
  priceGroup.add(priceCard);
  g.add(priceGroup);

  // Quality Star Plaque — placed on FAR front corner so vendor face stands proudly centered!
  let qualityMesh = null;
  if (lap === 1 || !level.hideBadgesLap2) {
    qualityMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.68, 0.30),
      new THREE.MeshBasicMaterial({
        map: createQualityBadgeTexture(stall.quality),
        side: THREE.DoubleSide,
        transparent: true,
        alphaTest: 0.05
      })
    );
    qualityMesh.position.set(s * (COUNTER_X - 0.06), 1.54, 1.24);
    qualityMesh.rotation.y = priceGroup.rotation.y;
    g.add(qualityMesh);
  }

  // Invisible generous raycast hitbox covering entire booth
  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 2.75, L + 0.1),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.position.set(s * (COUNTER_X + 0.7), 1.38, 0);
  hitMesh.userData.stall = stall;
  g.add(hitMesh);

  g.userData = {
    stall,
    hitMesh,
    hlMat,
    statusMesh,
    boughtBadgeMat,
    scale,
    flies,
    sparkles,
    vendorModel: vendor3D.userData.vendorModel,
    vendorBaseRotY: vendor3D.userData.vendorModel.rotation.y,
    flashTimer: 0
  };
  return g;
}

export function buildCorridorEnvironment(endZ, assets) {
  const env = new THREE.Group();
  const totalLen = endZ + 18;
  const midZ = totalLen * 0.5 - 6;

  // Real Poly Haven photo PBR cobblestone road
  const road = new THREE.Mesh(new THREE.PlaneGeometry(10.5, totalLen), assets.mats.roadMat);
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0, midZ);
  road.receiveShadow = true;
  env.add(road);

  // Stone curbs along x = ±2.22
  const curbMat = new THREE.MeshStandardMaterial({ color: 0xa4947e, roughness: 0.9 });
  for (const s of [-1, 1]) {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.07, totalLen), curbMat);
    curb.position.set(s * 2.26, 0.035, midZ);
    curb.receiveShadow = true;
    env.add(curb);
  }

  // Flanking pastel Anatolian apartment buildings with real photo PBR plaster
  const shutterCols = [0x2f6f5e, 0x4b6584, 0x7f4f24, 0x386641];
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.65, roughness: 0.4 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x6ea8c9, roughness: 0.1, metalness: 0.2, clearcoat: 1.0 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });
  const potMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.85 });
  const flowerMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.6 });

  let bayIdx = 0;
  for (let z = -4; z < endZ + 10; z += 5.4) {
    for (const s of [-1, 1]) {
      const bH = 5.4 + ((bayIdx + (s === 1 ? 1 : 0)) % 2) * 0.9;
      const bMat = assets.stuccoPalettes[(bayIdx + (s === 1 ? 2 : 0)) % assets.stuccoPalettes.length];
      const bldg = new THREE.Mesh(new THREE.BoxGeometry(1.1, bH, 5.42), bMat);
      bldg.position.set(s * 4.6, bH / 2, z);
      bldg.receiveShadow = true;
      env.add(bldg);

      const wx = s * 4.02;
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.25, 1.35), glassMat);
      win.position.set(wx, 3.25, z);
      env.add(win);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.38, 1.48), frameMat);
      frame.position.set(wx + s * 0.02, 3.25, z);
      env.add(frame);
      const shMat = new THREE.MeshStandardMaterial({ color: shutterCols[(bayIdx + (s === 1 ? 1 : 0)) % 4], roughness: 0.78 });
      for (const sz of [-0.92, 0.92]) {
        const sh = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.32, 0.34), shMat);
        sh.position.set(wx, 3.25, z + sz);
        env.add(sh);
      }

      if (bayIdx % 2 === (s === -1 ? 0 : 1)) {
        const slab = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.10, 2.2), frameMat);
        slab.position.set(s * 3.82, 2.55, z);
        slab.castShadow = true;
        env.add(slab);
        const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 2.18), ironMat);
        topRail.position.set(s * 3.57, 3.12, z);
        env.add(topRail);
        for (let rz = -0.96; rz <= 0.96; rz += 0.32) {
          const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.56, 5), ironMat);
          bar.position.set(s * 3.57, 2.84, z + rz);
          env.add(bar);
        }
        const pot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.54), potMat);
        pot.position.set(s * 3.64, 2.66, z);
        env.add(pot);
        for (const fz of [-0.16, 0, 0.16]) {
          const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.09, 0), flowerMat);
          fl.position.set(s * 3.64, 2.82, z + fz);
          env.add(fl);
        }
      }
    }
    bayIdx++;
  }

  // Overhead Tarpaulin Canopy Sails
  const tarpWhite = new THREE.MeshStandardMaterial({ color: 0xf4f8fc, roughness: 0.85, side: THREE.DoubleSide, transparent: true, opacity: 0.92 });
  const tarpCream = new THREE.MeshStandardMaterial({ color: 0xfaf0d7, roughness: 0.85, side: THREE.DoubleSide, transparent: true, opacity: 0.90 });
  const flagCols = [0xdc2626, 0xf59e0b, 0x16a34a, 0x2563eb, 0xec4899];
  const bulbMat = new THREE.MeshStandardMaterial({ color: 0xfff8d6, emissive: 0xffd166, emissiveIntensity: 1.8, roughness: 0.2 });

  let tIdx = 0;
  for (let z = 0; z < endZ + 4; z += 5.4) {
    const mat = tIdx % 2 === 0 ? tarpWhite : tarpCream;
    const sailL = new THREE.Mesh(new THREE.BoxGeometry(4.35, 0.03, 3.6), mat);
    sailL.position.set(-2.12, 3.85, z);
    sailL.rotation.z = 0.14;
    sailL.castShadow = true;
    env.add(sailL);

    const sailR = new THREE.Mesh(new THREE.BoxGeometry(4.35, 0.03, 3.6), mat);
    sailR.position.set(2.12, 3.85, z);
    sailR.rotation.z = -0.14;
    sailR.castShadow = true;
    env.add(sailR);

    const fz = z + 2.7;
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 7.6, 5), ironMat);
    rope.rotation.z = Math.PI / 2;
    rope.position.set(0, 3.22, fz);
    env.add(rope);

    for (let i = 0; i < 9; i++) {
      const fx = -2.4 + i * 0.6;
      const flag = new THREE.Mesh(
        new THREE.ConeGeometry(0.14, 0.28, 3),
        new THREE.MeshStandardMaterial({ color: flagCols[(i + tIdx) % flagCols.length], roughness: 0.8 })
      );
      flag.rotation.x = Math.PI;
      flag.scale.set(1, 1, 0.18);
      flag.position.set(fx, 3.06, fz);
      env.add(flag);

      if (i % 2 === 1) {
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), bulbMat);
        bulb.position.set(fx + 0.3, 3.16, fz);
        env.add(bulb);
      }
    }
    tIdx++;
  }

  // Festive Exit Archway
  const archZ = endZ + 1.8;
  const archP1 = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 3.9, 10), assets.mats.poleMat);
  archP1.position.set(-2.35, 1.95, archZ);
  const archP2 = archP1.clone(); archP2.position.x = 2.35;
  env.add(archP1, archP2);

  const bannerMat1 = new THREE.MeshBasicMaterial({ map: createExitBannerTexture('1. TUR ÇIKIŞI', '#d97706'), side: THREE.DoubleSide });
  const bannerMat2 = new THREE.MeshBasicMaterial({ map: createExitBannerTexture('PAZAR ÇIKIŞI', '#059669'), side: THREE.DoubleSide });
  const archBanner = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.95, 0.14), bannerMat1);
  archBanner.position.set(0, 3.42, archZ);
  env.add(archBanner);

  env.userData = { archBanner, bannerMat1, bannerMat2 };
  return env;
}

export function buildFirstPersonNotepad() {
  const g = new THREE.Group();
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 640;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  // Hard cardboard backing (clean, NO fake procedural thumb!)
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(0.25, 0.31, 0.012),
    new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.85 })
  );
  g.add(board);

  // Cream spiral paper sheet
  const paper = new THREE.Mesh(
    new THREE.PlaneGeometry(0.23, 0.285),
    new THREE.MeshBasicMaterial({ map: tex })
  );
  paper.position.z = 0.008;
  g.add(paper);

  // Metallic spiral rings along top edge
  const ringMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.85, roughness: 0.25 });
  for (let i = -4; i <= 4; i++) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.009, 0.0022, 6, 10), ringMat);
    r.position.set(i * 0.023, 0.145, 0.008);
    r.rotation.y = Math.PI / 2;
    g.add(r);
  }

  g.userData = { canvas, tex };
  return g;
}

export function buildFirstPersonBasket(assets) {
  const g = new THREE.Group();

  // Real Poly Haven photo-scanned wicker_basket_01 (NO fake sphere/egg hand!)
  const basketModel = assets.loaded.basket.clone(true);
  basketModel.rotation.x = 0.22; // Tilt subtly toward camera so contents are clearly visible
  g.add(basketModel);

  // Container for real 3D bought produce piling inside!
  const itemsGroup = new THREE.Group();
  itemsGroup.position.set(0, 0.03, 0);
  g.add(itemsGroup);

  g.userData = { itemsGroup };
  return g;
}
