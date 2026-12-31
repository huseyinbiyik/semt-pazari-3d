export const START_Z = -1.6;
export const FIRST_STALL_Z = 6.2;
export const STALL_Z_STEP = 5.4;
export const STALL_HALF_LEN = 1.85;
export const COUNTER_X = 2.35;
export const BACK_X = 3.95;
export const AWNING_FRONT_X = 1.82;
export const BOOST_MULT = 2.15;
export const REACH_MIN_Z = 0.6;
export const REACH_MAX_Z = 8.2;
export const EYE_Y = 1.62;
export const YAW_MAX = 0.62;
export const PITCH_MAX = 0.16;

export const PRODUCE = [
  { id: 'domates',  name: 'Domates',     unit: 'kg', emoji: '🍅', accent: '#ef4444' },
  { id: 'cilek',    name: 'Çilek',       unit: 'kg', emoji: '🍓', accent: '#e11d48' },
  { id: 'biber',    name: 'Yeşil Biber', unit: 'kg', emoji: '🫑', accent: '#16a34a' },
  { id: 'muz',      name: 'Muz',         unit: 'kg', emoji: '🍌', accent: '#eab308' },
  { id: 'elma',     name: 'Elma',        unit: 'kg', emoji: '🍎', accent: '#dc2626' },
  { id: 'patlican', name: 'Patlıcan',    unit: 'kg', emoji: '🍆', accent: '#7c3aed' },
  { id: 'uzum',     name: 'Üzüm',        unit: 'kg', emoji: '🍇', accent: '#65a30d' },
  { id: 'portakal', name: 'Portakal',    unit: 'kg', emoji: '🍊', accent: '#f97316' }
];
export const PRODUCE_MAP = Object.fromEntries(PRODUCE.map(p => [p.id, p]));

export const QUALITY_LABELS = {
  5: 'Süper Taze',
  4: 'Taze',
  3: 'Orta',
  2: 'Solgun',
  1: 'Ezik / Çürük'
};

export const AWNINGS = [
  { id: 'red',    name: 'Kırmızı', c1: '#c82828', c2: '#fef3c7', badge: '#881313' },
  { id: 'blue',   name: 'Mavi',    c1: '#1d4ed8', c2: '#eff6ff', badge: '#1e3a8a' },
  { id: 'green',  name: 'Yeşil',   c1: '#15803d', c2: '#f0fdf4', badge: '#14532d' },
  { id: 'orange', name: 'Turuncu', c1: '#d9530f', c2: '#fff7ed', badge: '#9a3412' },
  { id: 'teal',   name: 'Turkuaz', c1: '#0f766e', c2: '#f0fdfa', badge: '#115e59' },
  { id: 'bordo',  name: 'Bordo',   c1: '#9f1239', c2: '#fef08a', badge: '#881337' }
];

export const VENDORS = [
  { name: 'Hasan Abi',    modelKey: 'shopkeeper',  skin: '#e8be9e', blush: '#de8d7e', hair: '#2f241f', shirt: '#3b82f6', vest: '#1e3a8a', apron: '#1f2937', hat: 'cap',   capCol: '#334155', mustache: 'pala',   glasses: false, iris: '#4a3220' },
  { name: 'Fatma Teyze',  modelKey: 'old_woman',   skin: '#f0ccb0', blush: '#e6958f', hair: '#4a3228', shirt: '#ec4899', vest: null,      apron: '#fef3c7', hat: 'scarf', scarfColor: '#e11d48', dotCol: '#fde68a', mustache: null, glasses: false, iris: '#52341f' },
  { name: 'Mehmet Emmi',  modelKey: 'old_man',     skin: '#d9ad8b', blush: '#ce806e', hair: '#9ca3af', shirt: '#10b981', vest: '#3f6212', apron: '#374151', hat: 'beret', capCol: '#475569', mustache: 'silver', glasses: true,  iris: '#3b5249' },
  { name: 'Ayşe Abla',    modelKey: 'woman_hijab', skin: '#f3d1b8', blush: '#ea9b95', hair: '#3b2419', shirt: '#8b5cf6', vest: null,      apron: '#fff7ed', hat: 'scarf', scarfColor: '#0284c7', dotCol: '#fef9c3', mustache: null, glasses: false, iris: '#4e3322' },
  { name: 'Ali Usta',     modelKey: 'farmer_m',    skin: '#e2b594', blush: '#d48673', hair: '#1f1a17', shirt: '#f59e0b', vest: '#78350f', apron: '#451a03', hat: 'none',  mustache: 'pala',   glasses: false, iris: '#3e271a' },
  { name: 'Zeynep Hanım', modelKey: 'mid_woman',   skin: '#f5d7c1', blush: '#ea9e97', hair: '#2a1d17', shirt: '#0d9488', vest: null,      apron: '#f8fafc', hat: 'scarf', scarfColor: '#d97706', dotCol: '#fffbeb', mustache: null, glasses: false, iris: '#3b4f3a' },
  { name: 'Kemal Dayı',   modelKey: 'old_man',     skin: '#d7a885', blush: '#cc7b69', hair: '#d1d5db', shirt: '#dc2626', vest: '#44403c', apron: '#1e293b', hat: 'cap',   capCol: '#475569', mustache: 'silver', glasses: false, iris: '#4a3525' },
  { name: 'Hatice Teyze', modelKey: 'woman_hijab', skin: '#eac2a3', blush: '#e08e84', hair: '#6b7280', shirt: '#0891b2', vest: '#155e75', apron: '#fef9c3', hat: 'scarf', scarfColor: '#16a34a', dotCol: '#fecdd3', mustache: null, glasses: false, iris: '#4f3524' },
  { name: 'Osman Usta',   modelKey: 'mid_man',     skin: '#e1b291', blush: '#d68371', hair: '#271e19', shirt: '#6366f1', vest: null,      apron: '#334155', hat: 'none',  mustache: 'trim',   glasses: false, iris: '#3d281c' },
  { name: 'Elif Abla',    modelKey: 'farmer_f',    skin: '#f6d8c3', blush: '#eea09a', hair: '#3d2518', shirt: '#ea580c', vest: null,      apron: '#f1f5f9', hat: 'none',  mustache: null,     glasses: false, iris: '#4a3820' },
  { name: 'İbrahim Abi',  modelKey: 'shopkeeper',  skin: '#d5a37e', blush: '#cb7a68', hair: '#1c1917', shirt: '#16a34a', vest: '#14532d', apron: '#1c1917', hat: 'cap',   capCol: '#1f2937', mustache: 'trim',   glasses: false, iris: '#3e271a' },
  { name: 'Sevim Teyze',  modelKey: 'old_woman',   skin: '#efcbb0', blush: '#e5948c', hair: '#9ca3af', shirt: '#c026d3', vest: '#701a75', apron: '#fdf2f8', hat: 'scarf', scarfColor: '#7e22ce', dotCol: '#fde047', mustache: null, glasses: true,  iris: '#4a3220' },
  { name: 'Mustafa Emmi', modelKey: 'old_man',     skin: '#dfa982', blush: '#d17f6d', hair: '#e5e7eb', shirt: '#0284c7', vest: '#0c4a6e', apron: '#292524', hat: 'beret', capCol: '#374151', mustache: 'silver', glasses: true,  iris: '#475569' },
  { name: 'Gül Abla',     modelKey: 'woman_hijab', skin: '#f2ccb2', blush: '#e89690', hair: '#2d1c15', shirt: '#e11d48', vest: null,      apron: '#fefce8', hat: 'scarf', scarfColor: '#f43f5e', dotCol: '#ffffff', mustache: null, glasses: false, iris: '#4e3322' },
  { name: 'Rıza Dayı',    modelKey: 'farmer_m',    skin: '#d9ac8a', blush: '#cf7f6d', hair: '#6b7280', shirt: '#65a30d', vest: '#365314', apron: '#3f3f46', hat: 'none',  mustache: 'pala',   glasses: false, iris: '#3c2b1f' },
  { name: 'Nermin Hanım', modelKey: 'mid_woman',   skin: '#f3d4bc', blush: '#e99c94', hair: '#4b3629', shirt: '#0e7490', vest: null,      apron: '#f8fafc', hat: 'scarf', scarfColor: '#eab308', dotCol: '#be123c', mustache: null, glasses: false, iris: '#52341f' }
];

export const QUIPS = [
  'Gel vatandaş gel!', 'Tarladan taze!', 'Seçmece bunlar!',
  'Sulu sulu!', 'Akşama kalmaz!', 'Yerli malı!',
  'Abla bak geçme!', 'Dalından yeni!', 'Bal gibi bal!'
];

export const LEVELS = [
  {
    id: 'sali', name: 'Salı Pazarı', diff: 'Kolay', diffKey: 'kolay',
    listCount: 3, stallsPerItem: [3, 3, 3], distractors: 2, speed: 1.45,
    hideBadgesLap2: false, obscureRatioLap2: 0, showListTagLap1: true,
    desc: '3 ürün, sakin yürüyüş. 2. turda etiketler açık.'
  },
  {
    id: 'carsamba', name: 'Çarşamba Pazarı', diff: 'Orta', diffKey: 'orta',
    listCount: 4, stallsPerItem: [3, 3, 3, 3], distractors: 3, speed: 1.62,
    hideBadgesLap2: true, obscureRatioLap2: 0, showListTagLap1: true,
    desc: '4 ürün. 2. turda kalite yıldızları gizlenir!'
  },
  {
    id: 'cumartesi', name: 'Cumartesi Pazarı', diff: 'Zor', diffKey: 'zor',
    listCount: 5, stallsPerItem: [3, 3, 3, 3, 3], distractors: 3, speed: 1.80,
    hideBadgesLap2: true, obscureRatioLap2: 0.4, showListTagLap1: false,
    desc: '5 ürün. 2. turda kalabalık ~%40 fiyatı kapatır.'
  },
  {
    id: 'arife', name: 'Arife Günü Pazarı', diff: 'Usta', diffKey: 'usta',
    listCount: 6, stallsPerItem: [3, 4, 3, 4, 3, 3], distractors: 3, speed: 1.98,
    hideBadgesLap2: true, obscureRatioLap2: 0.6, showListTagLap1: false,
    desc: '6 ürün, bayram telaşı! ~%60 fiyat görünmez.'
  }
];

const WINNER_ARCHETYPES = [
  { quality: 5, price: 30 },
  { quality: 4, price: 25 },
  { quality: 5, price: 35 },
  { quality: 4, price: 20 }
];

const TRAP_POOL = [
  { quality: 5, price: 55, kind: 'kazik' },
  { quality: 5, price: 65, kind: 'kazik' },
  { quality: 5, price: 70, kind: 'kazik' },
  { quality: 5, price: 60, kind: 'kazik' },
  { quality: 1, price: 15, kind: 'curuk' },
  { quality: 1, price: 20, kind: 'curuk' },
  { quality: 2, price: 25, kind: 'curuk' },
  { quality: 2, price: 30, kind: 'curuk' },
  { quality: 1, price: 12, kind: 'curuk' },
  { quality: 3, price: 35, kind: 'orta' },
  { quality: 3, price: 40, kind: 'orta' },
  { quality: 3, price: 45, kind: 'orta' },
  { quality: 4, price: 45, kind: 'orta' },
  { quality: 4, price: 50, kind: 'orta' },
  { quality: 2, price: 20, kind: 'curuk' },
  { quality: 3, price: 30, kind: 'orta' }
];

export const STORAGE_KEY = 'semt_pazari_3d_three_v1';

export function calcFP(q, p) { return (q * 20) / p; }
export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function pickRandom(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
export function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

export function loadProgress() {
  try { const raw = localStorage.getItem(STORAGE_KEY); return raw ? JSON.parse(raw) : {}; }
  catch { return {}; }
}
export function saveProgress(levelId, score, stars) {
  try {
    const data = loadProgress();
    const prev = data[levelId];
    if (!prev || score > prev.score || (score === prev.score && stars > prev.stars)) {
      data[levelId] = { score, stars };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
  } catch {}
}

export function generateBazaar(level) {
  const shufProd = shuffle(PRODUCE);
  const listProduce = shufProd.slice(0, level.listCount);
  const distProduce = shufProd.slice(level.listCount);

  const itemGroups = listProduce.map((prod, idx) => {
    const count = level.stallsPerItem[idx] || 3;
    const winner = { ...pickRandom(WINNER_ARCHETYPES) };
    const winFP = calcFP(winner.quality, winner.price);
    const maxTrapFP = winFP * 0.74;
    const usedKeys = new Set([`${winner.quality}:${winner.price}`]);
    const traps = [];

    const kazik = shuffle(TRAP_POOL.filter(t => t.kind === 'kazik' && calcFP(t.quality, t.price) <= maxTrapFP));
    if (kazik.length && traps.length < count - 1) {
      usedKeys.add(`${kazik[0].quality}:${kazik[0].price}`);
      traps.push(kazik[0]);
    }
    const curuk = shuffle(TRAP_POOL.filter(t => t.kind === 'curuk' && calcFP(t.quality, t.price) <= maxTrapFP && !usedKeys.has(`${t.quality}:${t.price}`)));
    if (curuk.length && traps.length < count - 1) {
      usedKeys.add(`${curuk[0].quality}:${curuk[0].price}`);
      traps.push(curuk[0]);
    }
    for (const t of shuffle(TRAP_POOL.filter(t => calcFP(t.quality, t.price) <= maxTrapFP))) {
      if (traps.length >= count - 1) break;
      const k = `${t.quality}:${t.price}`;
      if (!usedKeys.has(k) && !traps.some(x => x.price === t.price)) {
        usedKeys.add(k);
        traps.push(t);
      }
    }
    let extra = 52;
    while (traps.length < count - 1) {
      const cand = { quality: 2, price: extra };
      if (calcFP(cand.quality, cand.price) <= maxTrapFP && !traps.some(x => x.price === cand.price) && cand.price !== winner.price) {
        traps.push(cand);
      }
      extra += 5;
    }

    const stalls = [
      { produceId: prod.id, quality: winner.quality, price: winner.price, fp: winFP, isList: true },
      ...traps.map(t => ({ produceId: prod.id, quality: t.quality, price: t.price, fp: calcFP(t.quality, t.price), isList: true }))
    ];
    const sorted = stalls.slice().sort((a, b) => b.fp - a.fp);
    sorted.forEach((s, r) => { s.rank = r + 1; });
    return { produce: prod, stalls: shuffle(stalls), winner: sorted[0] };
  });

  const distractors = [];
  for (let d = 0; d < level.distractors; d++) {
    const prod = distProduce[d % distProduce.length];
    const q = pickRandom([2, 3, 4, 5]);
    const p = pickRandom([20, 25, 30, 35, 45, 55]);
    distractors.push({ produceId: prod.id, quality: q, price: p, fp: calcFP(q, p), isList: false, rank: 0 });
  }

  const totalStalls = itemGroups.reduce((sum, g) => sum + g.stalls.length, 0) + distractors.length;
  let arranged = null;
  for (let att = 0; att < 80; att++) {
    const slots = new Array(totalStalls).fill(null);
    let ok = true;
    for (const group of shuffle(itemGroups)) {
      const k = group.stalls.length;
      const zone = totalStalls / k;
      for (let z = 0; z < k; z++) {
        const zs = Math.floor(z * zone);
        const ze = Math.min(totalStalls - 1, Math.floor((z + 1) * zone) - 1);
        let cands = [];
        for (let i = zs; i <= ze; i++) if (!slots[i]) cands.push(i);
        if (!cands.length) for (let i = 0; i < totalStalls; i++) if (!slots[i]) cands.push(i);
        const valid = cands.filter(i =>
          (!slots[i - 1] || slots[i - 1].produceId !== group.produce.id) &&
          (!slots[i + 1] || slots[i + 1].produceId !== group.produce.id)
        );
        const pool = valid.length ? valid : cands;
        if (!pool.length) { ok = false; break; }
        slots[pickRandom(pool)] = group.stalls[z];
      }
      if (!ok) break;
    }
    if (!ok) continue;
    const dShuf = shuffle(distractors);
    let di = 0;
    for (let i = 0; i < totalStalls; i++) if (!slots[i]) slots[i] = dShuf[di++];
    let adjOk = true;
    for (let i = 1; i < slots.length; i++) if (slots[i].produceId === slots[i - 1].produceId) { adjOk = false; break; }
    if (adjOk) { arranged = slots; break; }
  }
  if (!arranged) {
    const all = shuffle(itemGroups.flatMap(g => g.stalls).concat(distractors));
    for (let pass = 0; pass < 20; pass++) {
      let swapped = false;
      for (let i = 1; i < all.length; i++) {
        if (all[i].produceId === all[i - 1].produceId) {
          for (let j = 0; j < all.length; j++) {
            if (all[j].produceId !== all[i].produceId &&
                (j === 0 || all[j - 1].produceId !== all[i].produceId) &&
                (j === all.length - 1 || all[j + 1].produceId !== all[i].produceId)) {
              [all[i], all[j]] = [all[j], all[i]];
              swapped = true;
              break;
            }
          }
        }
      }
      if (!swapped) break;
    }
    arranged = all;
  }

  const vendorPool = shuffle(VENDORS);
  let prevAwning = null;
  const finalStalls = arranged.map((s, idx) => {
    const awning = pickRandom(AWNINGS.filter(a => a.id !== prevAwning));
    prevAwning = awning.id;
    const side = idx % 2 === 0 ? 1 : -1;
    return {
      ...s,
      stallNumber: idx + 1,
      side,
      sideLabel: side === 1 ? 'Sol' : 'Sağ',
      z: FIRST_STALL_Z + idx * STALL_Z_STEP,
      awning,
      vendor: vendorPool[idx % vendorPool.length],
      quip: pickRandom(QUIPS),
      obscuredLap2: false,
      bought: false
    };
  });

  if (level.obscureRatioLap2 > 0) {
    const li = shuffle(finalStalls.map((s, i) => s.isList ? i : -1).filter(i => i >= 0));
    for (let k = 0; k < Math.round(li.length * level.obscureRatioLap2); k++) finalStalls[li[k]].obscuredLap2 = true;
    const di = shuffle(finalStalls.map((s, i) => !s.isList ? i : -1).filter(i => i >= 0));
    for (let k = 0; k < Math.round(di.length * level.obscureRatioLap2); k++) finalStalls[di[k]].obscuredLap2 = true;
  }

  const endZ = finalStalls[finalStalls.length - 1].z + 3.6;
  const optimalByItem = {};
  for (const s of finalStalls) if (s.isList && s.rank === 1) optimalByItem[s.produceId] = s;
  return { level, listProduce, stalls: finalStalls, optimalByItem, endZ };
}
