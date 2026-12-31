import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// Per-model Y rotation (radians) so every loaded human/cat faces cleanly toward local +Z.
// Calibrated visually via Chrome screenshots.
export const HUMAN_FACING_Y = {
  shopkeeper: 0,
  farmer_m: 0,
  farmer_f: 0,
  woman_hijab: 0,
  old_man: 0,
  old_woman: 0,
  mid_woman: 0,
  mid_man: 0,
  cat: 0
};

const HUMAN_HEIGHTS = {
  shopkeeper: 1.78,
  farmer_m: 1.76,
  farmer_f: 1.68,
  woman_hijab: 1.66,
  old_man: 1.74,
  old_woman: 1.64,
  mid_woman: 1.68,
  mid_man: 1.76
};

const PRODUCE_SIZES = {
  domates: 0.21,
  cilek: 0.16,
  biber: 0.24,
  muz: 0.30,
  elma: 0.20,
  patlican: 0.29,
  uzum: 0.27,
  portakal: 0.20
};

function setupMeshDefaults(root, maxAniso, sharedTexturesSet) {
  root.traverse((obj) => {
    if (!obj.isMesh) return;
    obj.castShadow = true;
    obj.receiveShadow = true;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const m of mats) {
      if (!m) continue;
      if ('envMapIntensity' in m) m.envMapIntensity = 0.78;
      for (const prop of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap']) {
        const tex = m[prop];
        if (tex) {
          tex.anisotropy = maxAniso;
          sharedTexturesSet.add(tex);
        }
      }
      if (m.map && m.map.colorSpace !== THREE.SRGBColorSpace) {
        m.map.colorSpace = THREE.SRGBColorSpace;
        m.map.needsUpdate = true;
      }
    }
  });
}

function normalizeModel(rawScene, targetSize, { mode = 'height', centerY = false, rotateY = 0 } = {}) {
  const pivot = new THREE.Group();
  const holder = new THREE.Group();
  holder.add(rawScene);
  if (rotateY) rawScene.rotation.y = rotateY;
  holder.updateMatrixWorld(true);

  const box = new THREE.Box3().setFromObject(holder);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  let scale = 1;
  if (mode === 'height') {
    scale = targetSize / Math.max(0.001, size.y);
  } else if (mode === 'max') {
    scale = targetSize / Math.max(0.001, size.x, size.y, size.z);
  } else if (mode === 'width') {
    scale = targetSize / Math.max(0.001, size.x);
  }

  holder.scale.setScalar(scale);
  holder.updateMatrixWorld(true);

  const box2 = new THREE.Box3().setFromObject(holder);
  const center2 = new THREE.Vector3();
  box2.getCenter(center2);

  holder.position.x -= center2.x;
  holder.position.z -= center2.z;
  holder.position.y -= centerY ? center2.y : box2.min.y;

  pivot.add(holder);
  pivot.updateMatrixWorld(true);

  const finalBox = new THREE.Box3().setFromObject(pivot);
  const finalSize = new THREE.Vector3();
  finalBox.getSize(finalSize);
  pivot.userData.size = finalSize;
  pivot.userData.box = finalBox;
  return pivot;
}

function extractProduceEntry(id, rawScene, targetSize, maxAniso, sharedTexturesSet) {
  setupMeshDefaults(rawScene, maxAniso, sharedTexturesSet);
  const norm = normalizeModel(rawScene, targetSize, { mode: 'max', centerY: true });

  // Inspect single mesh for InstancedMesh fast path
  const meshes = [];
  norm.traverse((o) => { if (o.isMesh) meshes.push(o); });

  let primaryGeo = null;
  let primaryMat = null;
  const localTransform = new THREE.Matrix4();

  if (meshes.length === 1) {
    const m = meshes[0];
    norm.updateMatrixWorld(true);
    primaryGeo = m.geometry;
    primaryMat = Array.isArray(m.material) ? m.material[0] : m.material;
    localTransform.copy(m.matrixWorld);
  } else if (meshes.length > 0) {
    primaryMat = Array.isArray(meshes[0].material) ? meshes[0].material[0] : meshes[0].material;
  }

  // Build 5 visually unmistakable quality PBR variants
  const materialsByQuality = {};
  const baseRough = primaryMat && typeof primaryMat.roughness === 'number' ? primaryMat.roughness : 0.5;
  const tintConfigs = {
    5: { tint: new THREE.Color(1.18, 1.14, 1.14), rough: Math.min(baseRough, 0.22), metal: 0.04, env: 1.15 },
    4: { tint: new THREE.Color(1.02, 1.01, 1.00), rough: Math.min(baseRough, 0.40), metal: 0.02, env: 0.85 },
    3: { tint: new THREE.Color(0.76, 0.72, 0.58), rough: 0.74, metal: 0.00, env: 0.40 },
    2: { tint: new THREE.Color(0.46, 0.39, 0.24), rough: 0.92, metal: 0.00, env: 0.18 },
    1: { tint: new THREE.Color(0.28, 0.22, 0.13), rough: 0.98, metal: 0.00, env: 0.08 }
  };

  for (let q = 1; q <= 5; q++) {
    const cfg = tintConfigs[q];
    if (primaryMat) {
      const mat = primaryMat.clone();
      mat.color = cfg.tint.clone();
      mat.roughness = cfg.rough;
      mat.metalness = cfg.metal;
      if ('envMapIntensity' in mat) mat.envMapIntensity = cfg.env;
      materialsByQuality[q] = mat;
    } else {
      materialsByQuality[q] = new THREE.MeshStandardMaterial({ color: cfg.tint, roughness: cfg.rough });
    }
  }

  return {
    id,
    template: norm,
    isSingleMesh: meshes.length === 1 && !!primaryGeo,
    geometry: primaryGeo,
    localTransform,
    materialsByQuality,
    size: norm.userData.size
  };
}

function loadTexturePBR(texLoader, url, { srgb = false, repeatX = 1, repeatY = 1, maxAniso = 4, sharedTexturesSet }) {
  return new Promise((resolve, reject) => {
    texLoader.load(
      url,
      (tex) => {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(repeatX, repeatY);
        tex.anisotropy = maxAniso;
        tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        tex.needsUpdate = true;
        sharedTexturesSet.add(tex);
        resolve(tex);
      },
      undefined,
      (err) => reject(new Error(`Texture load failed: ${url} (${err?.message || err})`))
    );
  });
}

function loadGLTF(gltfLoader, url) {
  return new Promise((resolve, reject) => {
    gltfLoader.load(
      url,
      (gltf) => resolve(gltf),
      undefined,
      (err) => reject(new Error(`GLTF load failed: ${url} (${err?.message || err})`))
    );
  });
}

function loadHDR(rgbeLoader, renderer, url, sharedTexturesSet) {
  return new Promise((resolve) => {
    rgbeLoader.load(
      url,
      (hdrTex) => {
        hdrTex.mapping = THREE.EquirectangularReflectionMapping;
        const pmrem = new THREE.PMREMGenerator(renderer);
        pmrem.compileEquirectangularShader();
        const envRT = pmrem.fromEquirectangular(hdrTex);
        hdrTex.dispose();
        pmrem.dispose();
        sharedTexturesSet.add(envRT.texture);
        resolve(envRT.texture);
      },
      undefined,
      () => {
        // Fallback cleanly to RoomEnvironment if HDR fails
        const pmrem = new THREE.PMREMGenerator(renderer);
        const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
        pmrem.dispose();
        sharedTexturesSet.add(envRT.texture);
        resolve(envRT.texture);
      }
    );
  });
}

export async function loadAllGameAssets(renderer, onProgress = () => {}) {
  const maxAniso = Math.max(1, Math.min(renderer.capabilities.getMaxAnisotropy() || 4, 8));
  const gltfLoader = new GLTFLoader();
  const texLoader = new THREE.TextureLoader();
  const rgbeLoader = new HDRLoader();
  const sharedTexturesSet = new Set();

  const humanKeys = Object.keys(HUMAN_HEIGHTS);
  const produceKeys = Object.keys(PRODUCE_SIZES);

  // Total tasks: 8 humans + 1 cat + 8 produce + 2 props + 9 textures + 1 HDRI = 29
  const totalTasks = humanKeys.length + 1 + produceKeys.length + 2 + 9 + 1;
  let doneTasks = 0;
  const tick = (label) => {
    doneTasks++;
    onProgress(Math.min(1, doneTasks / totalTasks), label);
  };

  const humans = {};
  const produce = {};

  const humanPromises = humanKeys.map(async (k) => {
    const gltf = await loadGLTF(gltfLoader, `./assets/models/humans/${k}.glb`);
    setupMeshDefaults(gltf.scene, maxAniso, sharedTexturesSet);
    humans[k] = normalizeModel(gltf.scene, HUMAN_HEIGHTS[k], {
      mode: 'height',
      rotateY: HUMAN_FACING_Y[k] || 0
    });
    tick(`İnsan modeli (${k})`);
  });

  const catPromise = loadGLTF(gltfLoader, './assets/models/humans/cat.glb').then((gltf) => {
    setupMeshDefaults(gltf.scene, maxAniso, sharedTexturesSet);
    const cat = normalizeModel(gltf.scene, 0.36, {
      mode: 'height',
      rotateY: HUMAN_FACING_Y.cat || 0
    });
    tick('Ankara Kedisi');
    return cat;
  });

  const producePromises = produceKeys.map(async (id) => {
    const gltf = await loadGLTF(gltfLoader, `./assets/models/produce/${id}.glb`);
    produce[id] = extractProduceEntry(id, gltf.scene, PRODUCE_SIZES[id], maxAniso, sharedTexturesSet);
    tick(`Ürün modeli (${id})`);
  });

  const cratePromise = loadGLTF(gltfLoader, './assets/models/props/wooden_crate_01/wooden_crate_01_1k.gltf').then((gltf) => {
    setupMeshDefaults(gltf.scene, maxAniso, sharedTexturesSet);
    // Normalize base crate to unit width=1.0 preserving exact photo-scan proportions
    const crate = normalizeModel(gltf.scene, 0.80, { mode: 'width' });
    tick('Ahşap kasa');
    return crate;
  });

  const basketPromise = loadGLTF(gltfLoader, './assets/models/props/wicker_basket_01/wicker_basket_01_1k.gltf').then((gltf) => {
    setupMeshDefaults(gltf.scene, maxAniso, sharedTexturesSet);
    const basket = normalizeModel(gltf.scene, 0.38, { mode: 'width', centerY: true });
    tick('Hasır sepet');
    return basket;
  });

  const texSpecs = [
    ['cobbleDiff', './assets/textures/cobble_diff.jpg', true, 4, 42],
    ['cobbleNor', './assets/textures/cobble_nor.jpg', false, 4, 42],
    ['cobbleRough', './assets/textures/cobble_rough.jpg', false, 4, 42],
    ['plasterDiff', './assets/textures/plaster_diff.jpg', true, 2, 2],
    ['plasterNor', './assets/textures/plaster_nor.jpg', false, 2, 2],
    ['plasterRough', './assets/textures/plaster_rough.jpg', false, 2, 2],
    ['woodDiff', './assets/textures/wood_diff.jpg', true, 2, 1],
    ['woodNor', './assets/textures/wood_nor.jpg', false, 2, 1],
    ['woodRough', './assets/textures/wood_rough.jpg', false, 2, 1]
  ];
  const textures = {};
  const texPromises = texSpecs.map(async ([key, url, srgb, rx, ry]) => {
    textures[key] = await loadTexturePBR(texLoader, url, { srgb, repeatX: rx, repeatY: ry, maxAniso, sharedTexturesSet });
    tick(`Doku (${key})`);
  });

  const envPromise = loadHDR(rgbeLoader, renderer, './assets/textures/env_sunny.hdr', sharedTexturesSet).then((env) => {
    tick('Güneşli gökyüzü ışığı');
    return env;
  });

  const [, cat, crate, basket, , envMap] = await Promise.all([
    Promise.all(humanPromises),
    catPromise,
    cratePromise,
    basketPromise,
    Promise.all(producePromises),
    envPromise,
    Promise.all(texPromises)
  ]);

  return {
    humans,
    cat,
    produce,
    crate,
    basket,
    textures,
    envMap,
    sharedTexturesSet
  };
}
