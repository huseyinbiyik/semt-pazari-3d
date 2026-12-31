import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  START_Z,
  BOOST_MULT,
  REACH_MIN_Z,
  REACH_MAX_Z,
  EYE_Y,
  YAW_MAX,
  PITCH_MAX,
  LEVELS,
  PRODUCE_MAP,
  generateBazaar,
  loadProgress,
  saveProgress,
  clamp
} from './data.js';
import { SoundFX } from './audio.js';
import {
  setMaxAnisotropy,
  createSkyTexture,
  drawNotepadCanvas
} from './textures.js';
import { loadAllGameAssets } from './assetLoader.js';
import {
  createSharedAssets,
  buildStall3D,
  buildCorridorEnvironment,
  buildShopper3D,
  buildProduceItem3D,
  buildFirstPersonNotepad,
  buildFirstPersonBasket
} from './models.js';

/* ============================================================
   1. RENDERER, SCENE, LIGHTING & PMREM ENVIRONMENT
============================================================ */
const canvas = document.getElementById('webgl');
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance'
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
setMaxAnisotropy(renderer.capabilities.getMaxAnisotropy());

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0xf4e3c3, 0.0155);

// Warm sunlit Anatolian sky dome
const skyMesh = new THREE.Mesh(
  new THREE.SphereGeometry(110, 24, 16),
  new THREE.MeshBasicMaterial({ map: createSkyTexture(), side: THREE.BackSide, fog: false })
);
scene.add(skyMesh);

// Temporary fallback environment until sunny HDRI finishes loading
const pmrem = new THREE.PMREMGenerator(renderer);
const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environment = envTex;
scene.environmentIntensity = 0.55;
pmrem.dispose();

// Lighting
const hemiLight = new THREE.HemisphereLight(0xfff5dc, 0x8a6d4b, 0.78);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff1cf, 2.35);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 2;
sunLight.shadow.camera.far = 52;
sunLight.shadow.camera.left = -15;
sunLight.shadow.camera.right = 15;
sunLight.shadow.camera.top = 15;
sunLight.shadow.camera.bottom = -15;
sunLight.shadow.bias = -0.0005;
sunLight.shadow.normalBias = 0.025;
scene.add(sunLight);
scene.add(sunLight.target);

// Camera
const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 140);
camera.rotation.order = 'YXZ';
scene.add(camera);

let assets = null;

// Camera-attached 3D First-Person Viewmodels (Left notepad + Right real wicker basket)
const notepad = buildFirstPersonNotepad();
notepad.position.set(-0.42, -0.29, -0.68);
notepad.rotation.set(-0.18, 0.34, -0.10);
notepad.visible = false;
camera.add(notepad);

let basket = null;

function adjustViewmodelsForAspect() {
  const portrait = window.innerWidth / window.innerHeight < 0.82;
  if (portrait) {
    camera.fov = 72;
    notepad.position.set(-0.155, -0.32, -0.68);
    notepad.rotation.set(-0.16, 0.22, -0.06);
    notepad.scale.setScalar(0.62);
    if (basket) {
      basket.position.set(0.18, -0.33, -0.68);
      basket.scale.setScalar(0.64);
    }
  } else {
    camera.fov = 60;
    notepad.position.set(-0.42, -0.29, -0.68);
    notepad.rotation.set(-0.18, 0.34, -0.10);
    notepad.scale.setScalar(0.95);
    if (basket) {
      basket.position.set(0.42, -0.31, -0.68);
      basket.scale.setScalar(0.78);
    }
  }
  camera.updateProjectionMatrix();
}
adjustViewmodelsForAspect();

// World containers
let worldGroup = new THREE.Group();
scene.add(worldGroup);

/* ============================================================
   2. GAME STATE & DOM REFS
============================================================ */
const dom = {
  startScreen: document.getElementById('startScreen'),
  hud: document.getElementById('hud'),
  crosshairWrap: document.getElementById('crosshairWrap'),
  aimPrompt: document.getElementById('aimPrompt'),
  toastStack: document.getElementById('toastStack'),
  speedVignette: document.getElementById('speedVignette'),
  lapOverlay: document.getElementById('lapOverlay'),
  resultScreen: document.getElementById('resultScreen'),
  levelCards: document.getElementById('levelCards'),
  selectedLevelSummary: document.getElementById('selectedLevelSummary'),
  overallStats: document.getElementById('overallStats'),
  btnPlay: document.getElementById('btnPlay'),
  btnStartMute: document.getElementById('btnStartMute'),
  hudBazaarName: document.getElementById('hudBazaarName'),
  hudLapBadge: document.getElementById('hudLapBadge'),
  hudSpent: document.getElementById('hudSpent'),
  minimapFill: document.getElementById('minimapFill'),
  minimapTicks: document.getElementById('minimapTicks'),
  minimapPlayer: document.getElementById('minimapPlayer'),
  minimapWedge: document.getElementById('minimapWedge'),
  btnPointerLock: document.getElementById('btnPointerLock'),
  btnRestart: document.getElementById('btnRestart'),
  btnGameMute: document.getElementById('btnGameMute'),
  btnMenu: document.getElementById('btnMenu'),
  reachInfo: document.getElementById('reachInfo'),
  btnLookLeft: document.getElementById('btnLookLeft'),
  btnLookRight: document.getElementById('btnLookRight'),
  btnSpeedBoost: document.getElementById('btnSpeedBoost'),
  btnBuy: document.getElementById('btnBuy'),
  lapOverlaySub: document.getElementById('lapOverlaySub'),
  lapOverlayItems: document.getElementById('lapOverlayItems'),
  lapOverlayWarning: document.getElementById('lapOverlayWarning'),
  btnStartLap2: document.getElementById('btnStartLap2'),
  resBazaarName: document.getElementById('resBazaarName'),
  resStars: document.getElementById('resStars'),
  resScore: document.getElementById('resScore'),
  resRank: document.getElementById('resRank'),
  resCount: document.getElementById('resCount'),
  resSpent: document.getElementById('resSpent'),
  resOptimal: document.getElementById('resOptimal'),
  resTableBody: document.getElementById('resTableBody'),
  btnNextLevel: document.getElementById('btnNextLevel'),
  btnRetryLevel: document.getElementById('btnRetryLevel'),
  btnResultMenu: document.getElementById('btnResultMenu'),
  assetLoadingBox: document.getElementById('assetLoadingBox'),
  assetLoadingText: document.getElementById('assetLoadingText'),
  assetLoadingFill: document.getElementById('assetLoadingFill')
};

const state = {
  ready: false,
  screen: 'start', // 'start' | 'playing' | 'lapOverlay' | 'result'
  selectedLevelIdx: 0,
  bazaar: null,
  env: null,
  stallObjects: [],
  hitMeshes: [],
  shoppers: [],
  lap: 1,
  camZ: START_Z,
  yaw: 0,
  targetYaw: 0,
  pitch: 0,
  targetPitch: 0,
  walkPhase: 0,
  basketBounce: 0,
  purchases: {},
  totalSpent: 0,
  aimedStall: null,
  flyingItems: [],
  sparkles: [],
  keys: { left: false, right: false, boost: false },
  boostingBtn: false,
  lookLeftBtn: false,
  lookRightBtn: false,
  dragging: false,
  lastDragX: 0,
  lastDragY: 0,
  dragMoved: false,
  pointerLocked: false,
  timeSec: 0
};

const raycaster = new THREE.Raycaster();
const centerNDC = new THREE.Vector2(0, 0);
const ptrNDC = new THREE.Vector2();

/* ============================================================
   3. WORLD BUILD & CLEAN DISPOSAL
============================================================ */
function clearWorld() {
  worldGroup.traverse((obj) => {
    if (obj.isMesh && !obj.isInstancedMesh) {
      // Keep shared PBR/GLTF textures intact; only dispose per-level generated CanvasTextures
      if (obj.material && obj.material.map && !isSharedTexture(obj.material.map)) {
        obj.material.map.dispose();
        obj.material.dispose();
      }
    }
  });
  scene.remove(worldGroup);
  worldGroup = new THREE.Group();
  scene.add(worldGroup);
  state.stallObjects = [];
  state.hitMeshes = [];
  state.shoppers = [];
  state.flyingItems = [];
  state.sparkles = [];
  if (basket) {
    while (basket.userData.itemsGroup.children.length > 0) {
      basket.userData.itemsGroup.remove(basket.userData.itemsGroup.children[0]);
    }
  }
}

function isSharedTexture(tex) {
  return !!(assets && assets.sharedTexturesSet && assets.sharedTexturesSet.has(tex));
}

function buildWorld(lap) {
  clearWorld();
  state.env = buildCorridorEnvironment(state.bazaar.endZ, assets);
  state.env.userData.archBanner.material = lap === 1 ? state.env.userData.bannerMat1 : state.env.userData.bannerMat2;
  worldGroup.add(state.env);

  for (const stall of state.bazaar.stalls) {
    const obj = buildStall3D(stall, assets, lap, state.bazaar.level);
    worldGroup.add(obj);
    state.stallObjects.push(obj);
    state.hitMeshes.push(obj.userData.hitMesh);
  }

  // 6 Real 3D Human Crowd Shoppers (2 pulling checkered *pazar arabası* trolleys!)
  const shopperCfgs = [
    { modelKey: 'mid_man',     trolley: true,  bagColor: '#dc2626', x: -0.92, zOff: 6.4 },
    { modelKey: 'woman_hijab', trolley: false, bagColor: '#f59e0b', x:  0.90, zOff: 11.6 },
    { modelKey: 'old_man',     trolley: false, bagColor: '#10b981', x: -0.62, zOff: 17.0 },
    { modelKey: 'old_woman',   trolley: true,  bagColor: '#2563eb', x:  0.78, zOff: 22.8 },
    { modelKey: 'mid_woman',   trolley: false, bagColor: '#ef4444', x: -0.95, zOff: 28.4 },
    { modelKey: 'farmer_f',    trolley: false, bagColor: '#eab308', x:  0.66, zOff: 33.8 }
  ];
  for (const cfg of shopperCfgs) {
    const sh = buildShopper3D(cfg, assets);
    sh.position.set(cfg.x, 0, state.camZ + cfg.zOff);
    worldGroup.add(sh);
    state.shoppers.push(sh);
  }

  refreshNotepad();
  rebuildMinimapTicks();
}

function refreshNotepad() {
  drawNotepadCanvas(notepad.userData.canvas, state.bazaar.listProduce, state.purchases);
  notepad.userData.tex.needsUpdate = true;
}

function addBoughtItemToBasket(stall) {
  if (!basket) return;
  const grp = basket.userData.itemsGroup;
  const idx = grp.children.length;
  const mini = buildProduceItem3D(stall.produceId, stall.quality, assets);
  mini.scale.setScalar(0.58);
  mini.position.set(((idx % 3) - 1) * 0.08, Math.floor(idx / 3) * 0.055, ((idx % 2) - 0.5) * 0.05);
  mini.rotation.set(0.2 * idx, idx * 1.1, 0.12);
  grp.add(mini);
}

/* ============================================================
   4. UI HELPERS & SCREENS
============================================================ */
function updateMuteButtons() {
  document.querySelectorAll('.mute-icon').forEach(el => { el.textContent = SoundFX.muted ? '🔇' : '🔊'; });
  document.querySelectorAll('.mute-label').forEach(el => { el.textContent = SoundFX.muted ? 'Ses Kapalı' : 'Ses Açık'; });
}

function pushToast(text, bg = '#059669') {
  const el = document.createElement('div');
  el.className = 'toast';
  el.style.background = bg;
  el.textContent = text;
  dom.toastStack.appendChild(el);
  setTimeout(() => el.remove(), 1300);
}

function renderStartScreen() {
  const progress = loadProgress();
  let totalStars = 0;
  LEVELS.forEach(lv => { if (progress[lv.id]) totalStars += progress[lv.id].stars; });
  dom.overallStats.textContent = totalStars > 0 ? `Toplam Yıldız: ${totalStars} / ${LEVELS.length * 3} ⭐` : 'Henüz kayıtlı skor yok';

  dom.levelCards.innerHTML = '';
  LEVELS.forEach((lv, idx) => {
    const p = progress[lv.id];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `level-card ${idx === state.selectedLevelIdx ? 'selected' : ''}`;
    const stars = p ? ('⭐'.repeat(p.stars) + '☆'.repeat(3 - p.stars)) : '☆☆☆';
    btn.innerHTML = `
      <div class="level-top">
        <span class="level-name">${lv.name}</span>
        <span class="diff-pill diff-${lv.diffKey}">${lv.diff}</span>
      </div>
      <p class="level-desc">${lv.desc}</p>
      <div class="level-meta">
        <span>${stars}</span>
        <span>${p ? `En iyi: ${p.score}` : 'Yeni'}</span>
      </div>
    `;
    btn.addEventListener('click', () => {
      state.selectedLevelIdx = idx;
      SoundFX.clickNote();
      renderStartScreen();
    });
    dom.levelCards.appendChild(btn);
  });

  const cur = LEVELS[state.selectedLevelIdx];
  dom.selectedLevelSummary.innerHTML = `Seçili: <strong>${cur.name}</strong> · ${cur.listCount} ürün · ${cur.distractors} yan tezgah · <strong>${cur.diff}</strong>`;
}

function showScreen(name) {
  state.screen = name;
  dom.startScreen.classList.toggle('hidden', name !== 'start');
  dom.hud.classList.toggle('hidden', name !== 'playing' && name !== 'lapOverlay');
  dom.crosshairWrap.classList.toggle('hidden', name !== 'playing');
  dom.lapOverlay.classList.toggle('hidden', name !== 'lapOverlay');
  dom.resultScreen.classList.toggle('hidden', name !== 'result');

  const showHands = (name === 'playing' || name === 'lapOverlay');
  notepad.visible = showHands;
  if (basket) basket.visible = showHands;

  if (name !== 'playing' && document.pointerLockElement === canvas) {
    document.exitPointerLock?.();
  }
}

function renderHUD() {
  if (!state.bazaar) return;
  dom.hudBazaarName.textContent = state.bazaar.level.name;
  if (state.lap === 1) {
    dom.hudLapBadge.textContent = '1. TUR: KEŞİF';
    dom.hudLapBadge.className = 'lap-badge lap-1';
    dom.minimapFill.style.background = '#f59e0b';
  } else {
    dom.hudLapBadge.textContent = '2. TUR: ALIŞVERİŞ!';
    dom.hudLapBadge.className = 'lap-badge lap-2';
    dom.minimapFill.style.background = '#10b981';
  }
  dom.hudSpent.textContent = `${state.totalSpent} ₺`;
}

function rebuildMinimapTicks() {
  dom.minimapTicks.innerHTML = '';
  const span = state.bazaar.endZ - START_Z;
  for (const s of state.bazaar.stalls) {
    const t = document.createElement('div');
    const pct = clamp(((s.z - START_Z) / span) * 100, 2, 98);
    t.className = `mm-tick ${s.side === 1 ? 'left' : 'right'} ${s.bought ? 'bought' : ''}`;
    t.style.left = `${pct}%`;
    t.style.background = s.isList ? s.awning.c1 : '#9ca3af';
    dom.minimapTicks.appendChild(t);
  }
}

function updateMinimap() {
  const span = state.bazaar.endZ - START_Z;
  const pct = clamp(((state.camZ - START_Z) / span) * 100, 0, 100);
  dom.minimapFill.style.width = `${pct}%`;
  dom.minimapPlayer.style.left = `${pct}%`;
  dom.minimapWedge.style.transform = `translateY(-50%) rotate(${(-state.yaw * 57.3).toFixed(1)}deg)`;
}

function updateReachUI() {
  if (state.screen !== 'playing') return;
  const t = state.aimedStall;
  dom.crosshairWrap.classList.remove('aim-buy', 'aim-watch');
  dom.aimPrompt.classList.add('hidden');
  dom.aimPrompt.classList.remove('amber');

  if (state.lap === 1) {
    if (t) {
      const prod = PRODUCE_MAP[t.produceId];
      dom.crosshairWrap.classList.add('aim-watch');
      dom.aimPrompt.textContent = `#${t.stallNumber} (${t.sideLabel}) · ${prod.name} · ${t.price}₺`;
      dom.aimPrompt.classList.remove('hidden');
      dom.aimPrompt.classList.add('amber');
      dom.reachInfo.innerHTML = `${prod.emoji} #${t.stallNumber} (${t.sideLabel}) ${t.vendor.name} — ${prod.name}: <strong>${t.price}₺</strong> · ${'★'.repeat(t.quality)}${'☆'.repeat(5 - t.quality)} ${t.isList ? '· Listede!' : '· Liste dışı'}`;
    } else {
      dom.reachInfo.textContent = '1. Tur: Fare veya A/D ile sağ-sol tezgahlara bak, en iyi F/P oranını aklında tut!';
    }
    dom.btnBuy.disabled = true;
    dom.btnBuy.textContent = '1. Tur (İzle)';
    return;
  }

  if (t) {
    const prod = PRODUCE_MAP[t.produceId];
    const already = !!state.purchases[t.produceId];
    const pTxt = t.obscuredLap2 ? '? ₺' : `${t.price} ₺`;
    if (t.isList && !already) {
      dom.crosshairWrap.classList.add('aim-buy');
      dom.aimPrompt.textContent = `AL • ${prod.name} • ${pTxt}`;
      dom.aimPrompt.classList.remove('hidden');
      dom.reachInfo.innerHTML = `${prod.emoji} #${t.stallNumber} (${t.sideLabel}) ${t.vendor.name} · ${prod.name} (${pTxt}) — Alabilirsin!`;
      dom.btnBuy.disabled = false;
      dom.btnBuy.innerHTML = `AL · ${pTxt} <kbd class="desktop-only">Space</kbd>`;
    } else if (already) {
      dom.reachInfo.textContent = `${prod.emoji} #${t.stallNumber} (${t.sideLabel}) ${prod.name} — Zaten aldın ✓`;
      dom.btnBuy.disabled = true;
      dom.btnBuy.textContent = 'Alındı ✓';
    } else {
      dom.reachInfo.textContent = `${prod.emoji} #${t.stallNumber} (${t.sideLabel}) ${prod.name} — Listende yok`;
      dom.btnBuy.disabled = true;
      dom.btnBuy.textContent = 'Liste Dışı';
    }
  } else {
    dom.reachInfo.textContent = '2. Tur: Tezgaha yaklaşınca tıkla, E veya Space bas!';
    dom.btnBuy.disabled = true;
    dom.btnBuy.innerHTML = `SATIN AL <kbd class="desktop-only">Space</kbd>`;
  }
}

/* ============================================================
   5. GAMEPLAY FLOW (Start, Lap 1→2, Purchase, Receipt)
============================================================ */
function startLevel(idx) {
  state.selectedLevelIdx = clamp(idx, 0, LEVELS.length - 1);
  state.bazaar = generateBazaar(LEVELS[state.selectedLevelIdx]);
  state.lap = 1;
  state.camZ = START_Z;
  state.yaw = 0; state.targetYaw = 0;
  state.pitch = 0; state.targetPitch = 0;
  state.walkPhase = 0; state.basketBounce = 0;
  state.purchases = {}; state.totalSpent = 0;
  state.aimedStall = null;
  buildWorld(1);
  renderHUD();
  SoundFX.lapFanfare();
  showScreen('playing');
  updateReachUI();
}

function openLapTransition() {
  state.boostingBtn = false; state.keys.boost = false;
  dom.lapOverlaySub.textContent = `Şimdi pazarın başına dönüp listendeki ${state.bazaar.listProduce.length} ürünü en iyi F/P tezgahından kapma zamanı!`;
  dom.lapOverlayItems.innerHTML = '';
  state.bazaar.listProduce.forEach(p => {
    const el = document.createElement('span');
    el.className = 'item-chip';
    el.textContent = `${p.emoji} ${p.name}`;
    dom.lapOverlayItems.appendChild(el);
  });
  const lv = state.bazaar.level;
  if (lv.hideBadgesLap2 || lv.obscureRatioLap2 > 0) {
    const parts = [];
    if (lv.hideBadgesLap2) parts.push('kalite yıldızları gizli');
    if (lv.obscureRatioLap2 > 0) parts.push(`kalabalık fiyatların ~%${Math.round(lv.obscureRatioLap2 * 100)}'ını kapatıyor`);
    dom.lapOverlayWarning.textContent = `⚠️ ${lv.name} zorluğu: ${parts.join(' ve ')}!`;
    dom.lapOverlayWarning.classList.remove('hidden');
  } else {
    dom.lapOverlayWarning.classList.add('hidden');
  }
  SoundFX.lapFanfare();
  showScreen('lapOverlay');
}

function startLap2() {
  state.lap = 2;
  state.camZ = START_Z;
  state.yaw = 0; state.targetYaw = 0;
  state.pitch = 0; state.targetPitch = 0;
  buildWorld(2);
  renderHUD();
  SoundFX.lapFanfare();
  showScreen('playing');
  updateReachUI();
}

function spawn3DSparkles(worldPos) {
  const mat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
  for (let i = 0; i < 12; i++) {
    const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.036, 0), mat);
    m.position.copy(worldPos);
    const vel = new THREE.Vector3((Math.random() - 0.5) * 2.4, 1.4 + Math.random() * 1.8, (Math.random() - 0.5) * 2.4);
    scene.add(m);
    state.sparkles.push({ mesh: m, vel, age: 0, maxAge: 0.72 });
  }
}

function interactStall(stall) {
  if (state.screen !== 'playing' || !stall) return;
  const stObj = state.stallObjects.find(o => o.userData.stall === stall);
  if (state.lap === 1) {
    if (stObj) stObj.userData.flashTimer = 0.85;
    SoundFX.clickNote();
    pushToast(`#${stall.stallNumber} (${stall.sideLabel}) Aklımda! 🧠`, '#d97706');
    return;
  }

  const zr = stall.z - state.camZ;
  if (zr < REACH_MIN_Z - 0.5 || zr > REACH_MAX_Z + 0.6) {
    SoundFX.buyDenied();
    pushToast('Biraz uzak!', '#64748b');
    return;
  }
  if (!stall.isList) {
    SoundFX.buyDenied();
    pushToast('Listende yok!', '#dc2626');
    return;
  }
  if (state.purchases[stall.produceId]) {
    SoundFX.buyDenied();
    pushToast('Zaten aldın!', '#d97706');
    return;
  }

  // Buy success!
  stall.bought = true;
  state.purchases[stall.produceId] = stall;
  state.totalSpent += stall.price;
  state.basketBounce = 1.0;
  SoundFX.buySuccess();

  if (stObj) {
    stObj.userData.flashTimer = 0.9;
    stObj.userData.statusMesh.material = stObj.userData.boughtBadgeMat;
    stObj.userData.statusMesh.visible = true;
  }

  // Parabolic 3D flying produce animation straight into right-hand 3D basket!
  const startPos = new THREE.Vector3(stall.side * 2.35, 1.35, stall.z);
  const flyMesh = buildProduceItem3D(stall.produceId, stall.quality, assets);
  flyMesh.position.copy(startPos);
  scene.add(flyMesh);
  state.flyingItems.push({ mesh: flyMesh, startPos, stall, t: 0, dur: 0.46 });
  spawn3DSparkles(startPos);

  refreshNotepad();
  rebuildMinimapTicks();
  renderHUD();
  updateReachUI();
  pushToast(`Sepete eklendi! -${stall.price}₺`, '#059669');
}

function finishLevel() {
  state.boostingBtn = false; state.keys.boost = false;
  const list = state.bazaar.listProduce;
  let earned = 0, optimalTotal = 0, boughtCount = 0;
  const rows = [];

  for (const prod of list) {
    const optimal = state.bazaar.optimalByItem[prod.id];
    optimalTotal += optimal.price;
    const chosen = state.purchases[prod.id];
    let verdict = '', rowCls = '', chosenHtml = '';

    if (chosen) {
      boughtCount++;
      const ratio = chosen.fp / optimal.fp;
      if (chosen.rank === 1) {
        earned += 100;
        verdict = '<span class="verdict best">🏆 En İyi F/P</span>';
        rowCls = 'row-best';
      } else if (chosen.rank === 2) {
        earned += Math.round(clamp(ratio * 78, 45, 72));
        verdict = '<span class="verdict ok">👍 2. En İyi</span>';
      } else {
        earned += Math.round(clamp(ratio * 58, 18, 42));
        verdict = '<span class="verdict bad">😅 Pahalı / Kötü</span>';
      }
      chosenHtml = `<strong>#${chosen.stallNumber} ${chosen.vendor.name} (${chosen.sideLabel})</strong><div class="cell-sub">${chosen.price}₺ · ${'★'.repeat(chosen.quality)}${'☆'.repeat(5 - chosen.quality)} · F/P ${chosen.fp.toFixed(2)}</div>`;
    } else {
      verdict = '<span class="verdict miss">❌ Alınamadı</span>';
      chosenHtml = '<em style="color:var(--ink-soft)">Pas geçildi</em>';
    }

    rows.push(`
      <tr class="${rowCls}">
        <td><strong>${prod.emoji} ${prod.name}</strong></td>
        <td>${chosenHtml}</td>
        <td>
          <strong><span class="awning-dot" style="background:${optimal.awning.c1}"></span>#${optimal.stallNumber} ${optimal.vendor.name} (${optimal.sideLabel})</strong>
          <div class="cell-sub">${optimal.awning.name} tente · ${optimal.price}₺ · ${'★'.repeat(optimal.quality)} · F/P ${optimal.fp.toFixed(2)}</div>
        </td>
        <td class="right">${verdict}</td>
      </tr>
    `);
  }

  const finalScore = Math.round(earned / list.length);
  const stars = finalScore >= 85 ? 3 : finalScore >= 60 ? 2 : finalScore >= 30 ? 1 : 0;
  const rankTitle =
    finalScore >= 95 ? 'Efsane Pazar Kurdu 🏆' :
    finalScore >= 80 ? 'Usta Pazarlıkçı 😎' :
    finalScore >= 60 ? 'Bilinçli Tüketici 👍' :
    finalScore >= 35 ? 'Acemi Alışverişçi 🧺' :
    'Pazarcının Gözdesi 😅';

  saveProgress(state.bazaar.level.id, finalScore, stars);
  SoundFX.victoryFanfare(finalScore);

  dom.resBazaarName.textContent = `${state.bazaar.level.name} (${state.bazaar.level.diff})`;
  dom.resStars.textContent = stars > 0 ? ('⭐'.repeat(stars) + '☆'.repeat(3 - stars)) : '☆☆☆';
  dom.resScore.textContent = String(finalScore);
  dom.resRank.textContent = rankTitle;
  dom.resCount.textContent = `${boughtCount} / ${list.length}`;
  dom.resSpent.textContent = `${state.totalSpent} ₺`;
  dom.resOptimal.textContent = `${optimalTotal} ₺`;
  dom.resTableBody.innerHTML = rows.join('');

  const hasNext = state.selectedLevelIdx < LEVELS.length - 1;
  dom.btnNextLevel.classList.toggle('hidden', !hasNext);
  if (hasNext) dom.btnNextLevel.textContent = `Sonraki: ${LEVELS[state.selectedLevelIdx + 1].name} →`;

  showScreen('result');
}

/* ============================================================
   6. TARGETING, ANIMATION & MAIN LOOP
============================================================ */
function updateTargeting() {
  raycaster.setFromCamera(centerNDC, camera);
  const hits = raycaster.intersectObjects(state.hitMeshes, false);
  let target = null;
  for (const h of hits) {
    const st = h.object.userData.stall;
    const zr = st.z - state.camZ;
    if (zr >= REACH_MIN_Z && zr <= REACH_MAX_Z) {
      target = st;
      break;
    }
  }
  if (!target) {
    // Soft fallback to closest reachable unbought list item (or closest stall) so mobile Space/AL feels effortless!
    let bestScore = Infinity;
    for (const st of state.bazaar.stalls) {
      const zr = st.z - state.camZ;
      if (zr < REACH_MIN_Z || zr > REACH_MAX_Z) continue;
      const bonus = (state.lap === 2 && st.isList && !state.purchases[st.produceId]) ? 0.45 : 1;
      if (zr * bonus < bestScore) { bestScore = zr * bonus; target = st; }
    }
  }
  state.aimedStall = target;
}

let lastFrameTs = performance.now();
let lastReachKey = '';
const tmpBasketWorld = new THREE.Vector3();

function animate() {
  requestAnimationFrame(animate);
  const now = performance.now();
  const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTs) / 1000));
  lastFrameTs = now;
  state.timeSec += dt;

  // Keep sky centered on camera
  skyMesh.position.copy(camera.position);

  if (state.screen === 'playing' && state.bazaar) {
    const boosting = state.keys.boost || state.boostingBtn;
    dom.speedVignette.classList.toggle('active', boosting);

    state.camZ += state.bazaar.level.speed * (boosting ? BOOST_MULT : 1) * dt;
    state.walkPhase += dt * (boosting ? 11.5 : 6.5);
    state.basketBounce = Math.max(0, state.basketBounce - dt * 3.8);

    const turnSpd = 1.65;
    if (state.keys.left || state.lookLeftBtn) state.targetYaw = clamp(state.targetYaw + turnSpd * dt, -YAW_MAX, YAW_MAX);
    if (state.keys.right || state.lookRightBtn) state.targetYaw = clamp(state.targetYaw - turnSpd * dt, -YAW_MAX, YAW_MAX);
    state.yaw += (state.targetYaw - state.yaw) * Math.min(1, dt * 10);
    state.pitch += (state.targetPitch - state.pitch) * Math.min(1, dt * 10);

    const bobY = Math.sin(state.walkPhase) * 0.042;
    const bobX = Math.cos(state.walkPhase * 0.5) * 0.022;
    camera.position.set(bobX, EYE_Y + bobY, state.camZ);
    camera.rotation.set(state.pitch, Math.PI + state.yaw, 0);

    // First-person bob & basket bounce
    const portrait = window.innerWidth / window.innerHeight < 0.82;
    notepad.position.y = (portrait ? -0.32 : -0.29) + Math.sin(state.walkPhase) * 0.009;
    if (basket) {
      basket.position.y = (portrait ? -0.33 : -0.30) + Math.sin(state.walkPhase + 1.2) * 0.011 - state.basketBounce * 0.045;
    }

    // Player-following crisp directional shadow frustum
    sunLight.position.set(11, 18, state.camZ - 6);
    sunLight.target.position.set(0, 0, state.camZ + 8);
    sunLight.target.updateMatrixWorld();

    // Update stall animations & Lap 2 highlights
    updateTargeting();
    for (const stObj of state.stallObjects) {
      const ud = stObj.userData;
      const st = ud.stall;
      const zr = st.z - state.camZ;
      const inReach = zr >= REACH_MIN_Z && zr <= REACH_MAX_Z;
      const canBuy = state.lap === 2 && st.isList && !state.purchases[st.produceId] && inReach;
      const aimed = state.aimedStall === st;

      if (ud.flashTimer > 0) {
        ud.flashTimer = Math.max(0, ud.flashTimer - dt);
        ud.hlMat.color.setHex(state.lap === 1 ? 0xf59e0b : 0x10b981);
        ud.hlMat.opacity = 0.28 * (ud.flashTimer / 0.85);
      } else if (canBuy) {
        ud.hlMat.color.setHex(0x10b981);
        ud.hlMat.opacity = aimed ? 0.24 : 0.11 + Math.sin(state.timeSec * 6) * 0.04;
      } else {
        ud.hlMat.opacity = 0;
      }

      // Gentle scale sway & natural vendor breathing/sway
      ud.scale.rotation.z = Math.sin(state.timeSec * 1.9 + st.stallNumber) * 0.06;
      if (ud.vendorModel) {
        ud.vendorModel.rotation.y = ud.vendorBaseRotY + Math.sin(state.timeSec * 1.3 + st.stallNumber) * 0.08;
        ud.vendorModel.scale.y = 1 + Math.sin(state.timeSec * 2.1 + st.stallNumber) * 0.012;
      }

      if (ud.flies) {
        for (const f of ud.flies.children) {
          const a = state.timeSec * 3.8 + f.userData.phase;
          f.position.set(Math.cos(a) * 0.34, Math.sin(a * 1.7) * 0.12, Math.sin(a * 0.9) * 0.45);
          f.userData.w1.rotation.x = Math.sin(state.timeSec * 40 + f.userData.phase) * 0.8;
          f.userData.w2.rotation.x = -f.userData.w1.rotation.x;
        }
      }
      if (ud.sparkles) {
        for (const sp of ud.sparkles.children) {
          const a = state.timeSec * 2.5 + sp.userData.phase;
          sp.position.set(Math.sin(a) * 0.3, Math.abs(Math.sin(a * 1.4)) * 0.28, Math.cos(a) * 0.65);
          sp.rotation.y += dt * 3;
          sp.scale.setScalar(0.5 + 0.5 * Math.abs(Math.sin(a * 2)));
        }
      }
    }

    // Update real 3D human crowd shoppers walking ahead
    for (const sh of state.shoppers) {
      const ud = sh.userData;
      sh.position.z = Math.min(state.bazaar.endZ + 1.5, state.camZ + ud.zOff);
      sh.position.y = Math.abs(Math.sin(state.timeSec * 4.6 + ud.phase)) * 0.028;
      if (ud.model) {
        ud.model.rotation.z = Math.sin(state.timeSec * 2.3 + ud.phase) * 0.022;
      }
      for (const w of ud.wheels) w.rotation.x += dt * 6;
    }

    // Flying 3D purchase items curving straight into right-hand real wicker basket
    if (basket) {
      basket.getWorldPosition(tmpBasketWorld);
      for (let i = state.flyingItems.length - 1; i >= 0; i--) {
        const fi = state.flyingItems[i];
        fi.t += dt;
        const p = clamp(fi.t / fi.dur, 0, 1);
        const ep = 1 - Math.pow(1 - p, 2.2);
        fi.mesh.position.lerpVectors(fi.startPos, tmpBasketWorld, ep);
        fi.mesh.position.y += Math.sin(p * Math.PI) * 0.55;
        fi.mesh.rotation.y += dt * 8;
        if (p >= 1) {
          scene.remove(fi.mesh);
          addBoughtItemToBasket(fi.stall);
          state.flyingItems.splice(i, 1);
        }
      }
    }

    // 3D sparkles
    for (let i = state.sparkles.length - 1; i >= 0; i--) {
      const sp = state.sparkles[i];
      sp.age += dt;
      sp.mesh.position.addScaledVector(sp.vel, dt);
      sp.vel.y -= 5.2 * dt;
      sp.mesh.scale.setScalar(Math.max(0.01, 1 - sp.age / sp.maxAge));
      if (sp.age >= sp.maxAge) {
        scene.remove(sp.mesh);
        state.sparkles.splice(i, 1);
      }
    }

    const rk = `${state.lap}:${state.aimedStall ? state.aimedStall.stallNumber : '-'}:${state.aimedStall ? !!state.purchases[state.aimedStall.produceId] : '-'}`;
    if (rk !== lastReachKey) { lastReachKey = rk; updateReachUI(); }
    updateMinimap();

    if (state.camZ >= state.bazaar.endZ) {
      if (state.lap === 1) openLapTransition();
      else finishLevel();
    }
  } else {
    // Live gentle gliding showcase camera behind Start / Modal / Receipt screens!
    dom.speedVignette.classList.remove('active');
    if (state.screen === 'start' && state.bazaar) {
      const demoZ = START_Z + ((state.timeSec * 0.9) % Math.max(8, state.bazaar.endZ - 8));
      camera.position.set(Math.sin(state.timeSec * 0.35) * 0.35, EYE_Y + 0.12, demoZ);
      camera.rotation.set(-0.04, Math.PI + Math.sin(state.timeSec * 0.4) * 0.22, 0);
      sunLight.position.set(11, 18, demoZ - 6);
      sunLight.target.position.set(0, 0, demoZ + 8);
      sunLight.target.updateMatrixWorld();
      for (const sh of state.shoppers) {
        sh.position.z = Math.min(state.bazaar.endZ + 1, demoZ + sh.userData.zOff);
      }
    }
  }

  renderer.render(scene, camera);
}

/* ============================================================
   7. EVENTS & ASYNC BOOT
============================================================ */
dom.btnPlay.addEventListener('click', () => { if (state.ready) startLevel(state.selectedLevelIdx); });
dom.btnRestart.addEventListener('click', () => { if (state.ready) startLevel(state.selectedLevelIdx); });
dom.btnMenu.addEventListener('click', () => { renderStartScreen(); showScreen('start'); });
dom.btnStartLap2.addEventListener('click', startLap2);
dom.btnBuy.addEventListener('click', () => interactStall(state.aimedStall));
dom.btnNextLevel.addEventListener('click', () => startLevel(state.selectedLevelIdx + 1));
dom.btnRetryLevel.addEventListener('click', () => startLevel(state.selectedLevelIdx));
dom.btnResultMenu.addEventListener('click', () => { renderStartScreen(); showScreen('start'); });
dom.btnStartMute.addEventListener('click', () => { SoundFX.muted = !SoundFX.muted; updateMuteButtons(); });
dom.btnGameMute.addEventListener('click', () => { SoundFX.muted = !SoundFX.muted; updateMuteButtons(); });

dom.btnPointerLock.addEventListener('click', () => {
  try {
    if (document.pointerLockElement === canvas) document.exitPointerLock?.();
    else canvas.requestPointerLock?.();
  } catch {}
});
document.addEventListener('pointerlockchange', () => {
  state.pointerLocked = document.pointerLockElement === canvas;
  dom.btnPointerLock.style.background = state.pointerLocked ? '#d1fae5' : '';
});

const bindHold = (btn, prop) => {
  btn.addEventListener('pointerdown', (e) => { e.preventDefault(); state[prop] = true; });
  const off = () => { state[prop] = false; };
  btn.addEventListener('pointerup', off); btn.addEventListener('pointerleave', off); btn.addEventListener('pointercancel', off);
};
bindHold(dom.btnSpeedBoost, 'boostingBtn');
bindHold(dom.btnLookLeft, 'lookLeftBtn');
bindHold(dom.btnLookRight, 'lookRightBtn');

canvas.addEventListener('pointermove', (e) => {
  if (state.screen !== 'playing') return;
  if (state.pointerLocked) {
    state.targetYaw = clamp(state.targetYaw - e.movementX * 0.0028, -YAW_MAX, YAW_MAX);
    state.targetPitch = clamp(state.targetPitch - e.movementY * 0.0022, -PITCH_MAX, PITCH_MAX);
  } else if (e.pointerType === 'mouse' && !state.dragging) {
    const nx = clamp(e.clientX / window.innerWidth, 0, 1);
    const ny = clamp(e.clientY / window.innerHeight, 0, 1);
    state.targetYaw = (0.5 - nx) * (YAW_MAX * 2);
    state.targetPitch = (0.5 - ny) * (PITCH_MAX * 1.5);
  } else if (state.dragging) {
    const dx = e.clientX - state.lastDragX, dy = e.clientY - state.lastDragY;
    if (Math.hypot(dx, dy) > 4) state.dragMoved = true;
    state.targetYaw = clamp(state.targetYaw + dx * 0.0045, -YAW_MAX, YAW_MAX);
    state.targetPitch = clamp(state.targetPitch - dy * 0.0028, -PITCH_MAX, PITCH_MAX);
    state.lastDragX = e.clientX; state.lastDragY = e.clientY;
  }
});

canvas.addEventListener('pointerdown', (e) => {
  if (state.screen !== 'playing') return;
  state.dragging = true; state.dragMoved = false;
  state.lastDragX = e.clientX; state.lastDragY = e.clientY;
});

window.addEventListener('pointerup', (e) => {
  if (!state.dragging) return;
  const wasDrag = state.dragMoved;
  state.dragging = false;
  if (!wasDrag && state.screen === 'playing' && (e.target === canvas || state.pointerLocked)) {
    if (state.pointerLocked) {
      interactStall(state.aimedStall);
      return;
    }
    ptrNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
    ptrNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(ptrNDC, camera);
    const hits = raycaster.intersectObjects(state.hitMeshes, false);
    if (hits.length > 0) {
      interactStall(hits[0].object.userData.stall);
    } else {
      interactStall(state.aimedStall);
    }
  }
});

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'a' || e.key === 'ArrowLeft') state.keys.left = true;
  if (k === 'd' || e.key === 'ArrowRight') state.keys.right = true;
  if (k === 'w' || e.key === 'ArrowUp' || e.key === 'Shift') state.keys.boost = true;
  if (k === 'f' && state.screen === 'playing') dom.btnPointerLock.click();
  if (e.code === 'Space' || e.key === 'Enter') {
    if (state.screen === 'lapOverlay') { e.preventDefault(); startLap2(); }
    else if (state.screen === 'playing' && e.code === 'Space') { e.preventDefault(); interactStall(state.aimedStall); }
  }
  if (k === 'e' && state.screen === 'playing') interactStall(state.aimedStall);
});

window.addEventListener('keyup', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'a' || e.key === 'ArrowLeft') state.keys.left = false;
  if (k === 'd' || e.key === 'ArrowRight') state.keys.right = false;
  if (k === 'w' || e.key === 'ArrowUp' || e.key === 'Shift') state.keys.boost = false;
});

window.addEventListener('blur', () => {
  state.keys.left = state.keys.right = state.keys.boost = false;
  state.boostingBtn = state.lookLeftBtn = state.lookRightBtn = false;
});

window.addEventListener('resize', () => {
  renderer.setSize(window.innerWidth, window.innerHeight);
  camera.aspect = window.innerWidth / window.innerHeight;
  adjustViewmodelsForAspect();
});

// Expose lightweight debug hook for automated visual orientation checks
window.__semtDebug = {
  getState: () => ({ screen: state.screen, ready: state.ready, camZ: state.camZ, yaw: state.yaw, stalls: state.bazaar?.stalls?.length || 0 }),
  setPose: (z, yaw, pitch = 0) => {
    state.camZ = z;
    state.yaw = yaw;
    state.targetYaw = yaw;
    state.pitch = pitch;
    state.targetPitch = pitch;
    camera.position.set(0, EYE_Y, z);
    camera.rotation.set(pitch, Math.PI + yaw, 0);
  }
};

// Boot UI immediately, then stream real CC0 3D GLBs & PBR textures
updateMuteButtons();
renderStartScreen();
showScreen('start');
animate();

loadAllGameAssets(renderer, (pct, label) => {
  const p = Math.round(pct * 100);
  dom.assetLoadingFill.style.width = `${p}%`;
  dom.assetLoadingText.textContent = `3D Pazar Modelleri Yükleniyor... %${p} · ${label}`;
}).then((loaded) => {
  scene.environment = loaded.envMap;
  scene.environmentIntensity = 0.85;
  assets = createSharedAssets(loaded);

  basket = buildFirstPersonBasket(assets);
  basket.visible = false;
  camera.add(basket);
  adjustViewmodelsForAspect();

  state.ready = true;
  state.bazaar = generateBazaar(LEVELS[state.selectedLevelIdx]);
  buildWorld(1);

  dom.assetLoadingBox.classList.add('hidden');
  dom.btnPlay.disabled = false;
  dom.btnPlay.innerHTML = '<span>🚶</span> Pazara Gir (3D FPS)';
}).catch((err) => {
  console.error('Asset yükleme hatası:', err);
  dom.assetLoadingText.textContent = `Hata: Modeller yüklenemedi (${err.message})`;
  dom.btnPlay.textContent = 'Yükleme Hatası';
});
