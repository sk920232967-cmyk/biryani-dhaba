import * as THREE from 'three';
import {
  createHammeredCopperTextures,
  createDoughTexture,
  createSoftGlowTexture,
} from './textures.js';
import {
  createSteamMaterial,
  createEmberBedMaterial,
  createSpiceDustMaterial,
} from './shaders.js';

// Deterministic PRNG for repeatable, balanced procedural placement
function createSeededRandom(seed = 1337) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export const FLAVOR_PRESETS = {
  royal: {
    name: 'Kacche Gosht Ki Dum Biryani',
    ivory: new THREE.Color('#f6eedb'),
    gold: new THREE.Color('#e8a32c'),
    crimson: new THREE.Color('#cf5617'),
    mint: new THREE.Color('#2f7a3e'),
    steamTint: new THREE.Color('#e8a246'),
    emberHeat: 1.0,
  },
  emerald: {
    name: 'Zafrani Subz & Paneer Handi',
    ivory: new THREE.Color('#f7f2e3'),
    gold: new THREE.Color('#e2b83b'),
    crimson: new THREE.Color('#5a9445'),
    mint: new THREE.Color('#3ca353'),
    steamTint: new THREE.Color('#c8d982'),
    emberHeat: 0.82,
  },
  smoked: {
    name: 'Murgh Dhungar Charcoal Biryani',
    ivory: new THREE.Color('#f1e2c9'),
    gold: new THREE.Color('#d97a24'),
    crimson: new THREE.Color('#a32f14'),
    mint: new THREE.Color('#275f32'),
    steamTint: new THREE.Color('#e07b39'),
    emberHeat: 1.32,
  },
};

export function createBiryaniWorld(scene) {
  const rand = createSeededRandom(2026);
  const { map: copperMap, bumpMap: copperBump } = createHammeredCopperTextures();
  const doughTex = createDoughTexture();
  const glowTex = createSoftGlowTexture();

  // Shared artisan materials
  const copperMat = new THREE.MeshStandardMaterial({
    map: copperMap,
    bumpMap: copperBump,
    bumpScale: 0.028,
    color: new THREE.Color('#d47842'),
    metalness: 0.84,
    roughness: 0.28,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#e5b454'),
    metalness: 0.9,
    roughness: 0.22,
  });

  const kalaiInnerMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#4a3c36'),
    metalness: 0.55,
    roughness: 0.45,
    side: THREE.DoubleSide,
  });

  const ironMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#1d1918'),
    metalness: 0.72,
    roughness: 0.58,
  });

  const rootGroup = new THREE.Group();
  rootGroup.position.set(0, -0.15, 0);
  scene.add(rootGroup);

  // =========================================================================
  // 1. CHARCOAL BRAZIER (ANGITHI) & GLOWING EMBERS
  // =========================================================================
  const brazierGroup = new THREE.Group();
  rootGroup.add(brazierGroup);

  // Iron bowl & legs
  const brazierBowlGeo = new THREE.CylinderGeometry(1.18, 0.84, 0.36, 40, 1, true);
  const brazierBowl = new THREE.Mesh(brazierBowlGeo, ironMat);
  brazierBowl.position.y = -1.04;
  brazierGroup.add(brazierBowl);

  const brazierRim = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.035, 12, 48), ironMat);
  brazierRim.rotation.x = Math.PI / 2;
  brazierRim.position.y = -0.86;
  brazierGroup.add(brazierRim);

  const brazierBaseRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.03, 10, 40), ironMat);
  brazierBaseRing.rotation.x = Math.PI / 2;
  brazierBaseRing.position.y = -1.36;
  brazierGroup.add(brazierBaseRing);

  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.025, 0.54, 10), ironMat);
    leg.position.set(Math.cos(angle) * 0.94, -1.12, Math.sin(angle) * 0.94);
    leg.rotation.z = Math.cos(angle) * 0.14;
    leg.rotation.x = -Math.sin(angle) * 0.14;
    brazierGroup.add(leg);
  }

  // Shader-driven glowing ember disc
  const emberBedMat = createEmberBedMaterial();
  const emberBed = new THREE.Mesh(new THREE.CircleGeometry(1.06, 48), emberBedMat);
  emberBed.rotation.x = -Math.PI / 2;
  emberBed.position.y = -0.92;
  brazierGroup.add(emberBed);

  // 3D Charcoal briquettes nestled in the ember bed
  const coalGeo = new THREE.DodecahedronGeometry(0.11, 1);
  const coalDarkMat = new THREE.MeshStandardMaterial({
    color: '#1b1412',
    emissive: '#d63909',
    emissiveIntensity: 0.75,
    roughness: 0.92,
  });
  for (let i = 0; i < 24; i++) {
    const a = rand() * Math.PI * 2;
    const r = Math.sqrt(rand()) * 0.86;
    const coal = new THREE.Mesh(coalGeo, coalDarkMat);
    coal.position.set(Math.cos(a) * r, -0.88 + rand() * 0.05, Math.sin(a) * r);
    coal.scale.set(0.7 + rand() * 0.7, 0.5 + rand() * 0.4, 0.7 + rand() * 0.7);
    coal.rotation.set(rand() * 3, rand() * 3, rand() * 3);
    brazierGroup.add(coal);
  }

  // =========================================================================
  // 2. HAMMERED COPPER HANDI VESSEL
  // =========================================================================
  const vesselGroup = new THREE.Group();
  rootGroup.add(vesselGroup);

  // Classic bulbous degchi/handi profile
  const profile = [
    new THREE.Vector2(0.0, -0.78),
    new THREE.Vector2(0.68, -0.76),
    new THREE.Vector2(1.16, -0.56),
    new THREE.Vector2(1.44, -0.24),
    new THREE.Vector2(1.46, 0.08),
    new THREE.Vector2(1.26, 0.38),
    new THREE.Vector2(1.04, 0.58),
    new THREE.Vector2(1.06, 0.68),
    new THREE.Vector2(1.20, 0.74),
    new THREE.Vector2(1.18, 0.76),
    new THREE.Vector2(1.02, 0.69),
    new THREE.Vector2(0.99, 0.56),
  ];
  const handiGeo = new THREE.LatheGeometry(profile, 64);
  const handiMesh = new THREE.Mesh(handiGeo, copperMat);
  handiMesh.castShadow = true;
  handiMesh.receiveShadow = true;
  vesselGroup.add(handiMesh);

  // Inner dark metallic lining so looking down into the open pot feels deep
  const innerProfile = [
    new THREE.Vector2(0.0, -0.70),
    new THREE.Vector2(0.82, -0.62),
    new THREE.Vector2(1.32, -0.20),
    new THREE.Vector2(1.32, 0.12),
    new THREE.Vector2(1.01, 0.57),
  ];
  const innerPot = new THREE.Mesh(new THREE.LatheGeometry(innerProfile, 48), kalaiInnerMat);
  vesselGroup.add(innerPot);

  // Decorative brass waist band
  const waistBand = new THREE.Mesh(new THREE.TorusGeometry(1.455, 0.022, 12, 64), brassMat);
  waistBand.rotation.x = Math.PI / 2;
  waistBand.position.y = -0.05;
  vesselGroup.add(waistBand);

  // Side brass handles
  [-1, 1].forEach((side) => {
    const handleGroup = new THREE.Group();
    handleGroup.position.set(side * 1.44, 0.06, 0);
    handleGroup.rotation.z = side * -0.18;

    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.16), brassMat);
    handleGroup.add(bracket);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.025, 12, 24), brassMat);
    ring.position.set(side * 0.08, -0.08, 0);
    ring.rotation.y = Math.PI / 2;
    handleGroup.add(ring);

    vesselGroup.add(handleGroup);
  });

  // =========================================================================
  // 3. WHEAT DOUGH PURDAH SEAL & DOMED COPPER LID
  // =========================================================================
  const doughGeo = new THREE.TorusGeometry(1.165, 0.068, 16, 64);
  // Add organic hand-pinched irregularity to the dough ring
  const doughPos = doughGeo.attributes.position;
  for (let i = 0; i < doughPos.count; i++) {
    const x = doughPos.getX(i);
    const y = doughPos.getY(i);
    const z = doughPos.getZ(i);
    const wobble = 1 + 0.028 * Math.sin(Math.atan2(y, x) * 12.0) + (rand() - 0.5) * 0.015;
    doughPos.setXYZ(i, x * wobble, y * wobble, z * (0.92 + rand() * 0.16));
  }
  doughGeo.computeVertexNormals();

  const doughMat = new THREE.MeshStandardMaterial({
    map: doughTex,
    color: new THREE.Color('#e0ba7e'),
    roughness: 0.85,
    metalness: 0.02,
    transparent: true,
    opacity: 1,
  });
  const doughSeal = new THREE.Mesh(doughGeo, doughMat);
  doughSeal.rotation.x = Math.PI / 2;
  doughSeal.position.y = 0.725;
  vesselGroup.add(doughSeal);

  // Copper Lid Group
  const lidGroup = new THREE.Group();
  lidGroup.position.y = 0.74;
  rootGroup.add(lidGroup);

  const lidProfile = [
    new THREE.Vector2(1.18, 0.0),
    new THREE.Vector2(1.16, 0.04),
    new THREE.Vector2(0.95, 0.18),
    new THREE.Vector2(0.55, 0.34),
    new THREE.Vector2(0.18, 0.41),
    new THREE.Vector2(0.0, 0.42),
  ];
  const lidMesh = new THREE.Mesh(new THREE.LatheGeometry(lidProfile, 64), copperMat);
  lidMesh.castShadow = true;
  lidGroup.add(lidMesh);

  // Brass rim & finial lotus knob
  const lidRim = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.022, 12, 64), brassMat);
  lidRim.rotation.x = Math.PI / 2;
  lidRim.position.y = 0.02;
  lidGroup.add(lidRim);

  const finialBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.08, 24), brassMat);
  finialBase.position.y = 0.43;
  lidGroup.add(finialBase);

  const finialKnob = new THREE.Mesh(new THREE.SphereGeometry(0.12, 24, 18), brassMat);
  finialKnob.scale.set(1, 1.25, 1);
  finialKnob.position.y = 0.56;
  lidGroup.add(finialKnob);

  const finialTip = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.12, 16), brassMat);
  finialTip.position.y = 0.72;
  lidGroup.add(finialTip);

  // Authentic dum coals resting atop the lid rim
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const topCoal = new THREE.Mesh(coalGeo, coalDarkMat);
    topCoal.position.set(Math.cos(a) * 0.62, 0.31, Math.sin(a) * 0.62);
    topCoal.scale.set(0.65, 0.45, 0.65);
    lidGroup.add(topCoal);
  }

  // =========================================================================
  // 4. EXPLODABLE BIRYANI LAYERS
  // =========================================================================
  const layersGroup = new THREE.Group();
  rootGroup.add(layersGroup);

  // --- LAYER A: KACCHI YAKHNI & MARINATED BASE ---
  const baseLayer = new THREE.Group();
  baseLayer.userData.baseY = -0.18;
  baseLayer.position.y = baseLayer.userData.baseY;
  layersGroup.add(baseLayer);

  const yakhniGeo = new THREE.CylinderGeometry(1.15, 0.92, 0.34, 48);
  const yakhniMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#6a250d'),
    roughness: 0.48,
    metalness: 0.08,
  });
  const yakhniMound = new THREE.Mesh(yakhniGeo, yakhniMat);
  baseLayer.add(yakhniMound);

  // Tender slow-braised pieces coated in saffron-yogurt masala
  const meatGeo = new THREE.DodecahedronGeometry(0.17, 1);
  const meatMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#8c3314'),
    roughness: 0.42,
    metalness: 0.05,
  });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + rand() * 0.3;
    const r = 0.25 + rand() * 0.72;
    const chunk = new THREE.Mesh(meatGeo, meatMat);
    chunk.position.set(Math.cos(a) * r, 0.15 + rand() * 0.08, Math.sin(a) * r);
    chunk.scale.set(0.8 + rand() * 0.65, 0.55 + rand() * 0.45, 0.8 + rand() * 0.65);
    chunk.rotation.set(rand() * 3, rand() * 3, rand() * 3);
    baseLayer.add(chunk);
  }

  // --- LAYER B: WHOLE POTLI SPICES ---
  const spicesLayer = new THREE.Group();
  spicesLayer.userData.baseY = 0.14;
  spicesLayer.position.y = spicesLayer.userData.baseY;
  layersGroup.add(spicesLayer);

  const spiceEntries = [];

  // Helper builders for recognizable 3D spices
  const cardamomMat = new THREE.MeshStandardMaterial({ color: '#6b8e3e', roughness: 0.62 });
  const starAniseMat = new THREE.MeshStandardMaterial({ color: '#4c2212', roughness: 0.65 });
  const cloveMat = new THREE.MeshStandardMaterial({ color: '#35170b', roughness: 0.55 });
  const cinnamonMat = new THREE.MeshStandardMaterial({ color: '#8b4a26', roughness: 0.76 });
  const bayMat = new THREE.MeshStandardMaterial({ color: '#586939', roughness: 0.68, side: THREE.DoubleSide });

  function buildStarAnise() {
    const g = new THREE.Group();
    for (let p = 0; p < 8; p++) {
      const pod = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.11, 6), starAniseMat);
      const ang = (p / 8) * Math.PI * 2;
      pod.rotation.z = -Math.PI / 2;
      pod.rotation.y = ang;
      pod.position.set(Math.cos(ang) * 0.055, 0, Math.sin(ang) * 0.055);
      g.add(pod);
    }
    const center = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), starAniseMat);
    g.add(center);
    return g;
  }

  function buildCardamom() {
    const pod = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), cardamomMat);
    pod.scale.set(1.55, 0.85, 0.92);
    return pod;
  }

  function buildClove() {
    const g = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.005, 0.085, 6), cloveMat);
    const bud = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), cloveMat);
    bud.position.y = 0.045;
    g.add(stem, bud);
    return g;
  }

  function buildCinnamon() {
    const quill = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.024, 0.24, 12, 1, true), cinnamonMat);
    quill.rotation.z = Math.PI / 2.2;
    return quill;
  }

  function buildBayLeaf() {
    const leafGeo = new THREE.CircleGeometry(0.09, 10);
    const leaf = new THREE.Mesh(leafGeo, bayMat);
    leaf.scale.set(1.6, 0.72, 1);
    leaf.rotation.x = -Math.PI / 2.4;
    return leaf;
  }

  const spiceSpecs = [
    { type: 'staranise', count: 5, builder: buildStarAnise },
    { type: 'cardamom', count: 10, builder: buildCardamom },
    { type: 'clove', count: 12, builder: buildClove },
    { type: 'cinnamon', count: 4, builder: buildCinnamon },
    { type: 'saffron', count: 6, builder: buildBayLeaf },
  ];

  spiceSpecs.forEach((spec) => {
    for (let i = 0; i < spec.count; i++) {
      const obj = spec.builder();
      const angle = rand() * Math.PI * 2;
      const radius = 0.28 + rand() * 0.74;
      obj.position.set(Math.cos(angle) * radius, (rand() - 0.5) * 0.08, Math.sin(angle) * radius);
      obj.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
      obj.userData = {
        spiceType: spec.type,
        baseScale: 1.0 + rand() * 0.25,
        basePos: obj.position.clone(),
        phase: rand() * Math.PI * 2,
      };
      obj.scale.setScalar(obj.userData.baseScale);
      spicesLayer.add(obj);
      spiceEntries.push(obj);
    }
  });

  // --- LAYER C: AGED BASMATI RICE (1,700 INSTANCED GRAINS) ---
  const riceLayer = new THREE.Group();
  riceLayer.userData.baseY = 0.24;
  riceLayer.position.y = riceLayer.userData.baseY;
  layersGroup.add(riceLayer);

  // Subtle steamed rice bed core underneath instanced grains so there are zero gaps
  const riceCoreGeo = new THREE.SphereGeometry(1.06, 36, 20, 0, Math.PI * 2, 0, Math.PI * 0.52);
  riceCoreGeo.scale(1.0, 0.44, 1.0);
  const riceCoreMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ead9b8'),
    roughness: 0.72,
    metalness: 0.02,
  });
  const riceCore = new THREE.Mesh(riceCoreGeo, riceCoreMat);
  riceCore.position.y = 0.02;
  riceLayer.add(riceCore);

  // Elongated tapered basmati grain geometry
  const grainGeo = new THREE.CapsuleGeometry(0.015, 0.085, 4, 8);
  const grainMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.36,
    metalness: 0.04,
  });

  const GRAIN_COUNT = 1700;
  const riceInstanced = new THREE.InstancedMesh(grainGeo, grainMat, GRAIN_COUNT);
  riceInstanced.instanceMatrix.setUsage(THREE.StaticDrawUsage);
  riceInstanced.castShadow = true;
  riceInstanced.receiveShadow = true;

  const grainColorTypes = new Uint8Array(GRAIN_COUNT); // 0: ivory, 1: saffron gold, 2: crimson saffron
  const dummy = new THREE.Object3D();
  const cTmp = new THREE.Color();
  const preset = FLAVOR_PRESETS.royal;

  for (let i = 0; i < GRAIN_COUNT; i++) {
    // Distribute grains over the dome surface + fluffy top pile
    const r = Math.pow(rand(), 0.55) * 1.05;
    const theta = rand() * Math.PI * 2;
    const domeH = Math.sqrt(Math.max(0, 1.08 * 1.08 - r * r)) * 0.43;
    const y = domeH + (rand() - 0.35) * 0.09;

    dummy.position.set(Math.cos(theta) * r, y, Math.sin(theta) * r);
    dummy.rotation.set(
      (rand() - 0.5) * 2.2,
      rand() * Math.PI * 2,
      (rand() - 0.5) * 2.2
    );
    const lenScale = 0.85 + rand() * 0.5;
    dummy.scale.set(0.9 + rand() * 0.25, lenScale, 0.9 + rand() * 0.25);
    dummy.updateMatrix();
    riceInstanced.setMatrixAt(i, dummy.matrix);

    // Classic Hyderabadi marbled coloring (patches of saffron & white)
    const swirl = Math.sin(theta * 2.0 + r * 3.2) * 0.5 + 0.5;
    const pick = rand();
    let type = 0;
    if (pick < 0.14 + swirl * 0.12) {
      type = 2; // Deep saffron crimson
    } else if (pick < 0.44 + swirl * 0.18) {
      type = 1; // Golden saffron
    }
    grainColorTypes[i] = type;

    if (type === 0) cTmp.copy(preset.ivory);
    else if (type === 1) cTmp.copy(preset.gold);
    else cTmp.copy(preset.crimson);
    cTmp.offsetHSL((rand() - 0.5) * 0.02, 0, (rand() - 0.5) * 0.05);
    riceInstanced.setColorAt(i, cTmp);
  }
  riceInstanced.instanceMatrix.needsUpdate = true;
  if (riceInstanced.instanceColor) riceInstanced.instanceColor.needsUpdate = true;
  riceLayer.add(riceInstanced);

  // --- LAYER D: ZAFRAN, BIRISTA, MINT & CASHEW CROWN ---
  const garnishLayer = new THREE.Group();
  garnishLayer.userData.baseY = 0.66;
  garnishLayer.position.y = garnishLayer.userData.baseY;
  layersGroup.add(garnishLayer);

  // Crispy caramelized Birista onion curls
  const biristaMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#6b3214'),
    roughness: 0.6,
    metalness: 0.06,
  });
  for (let i = 0; i < 34; i++) {
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(0.055 + rand() * 0.04, 0.011, 6, 14, Math.PI * (0.9 + rand() * 0.7)),
      biristaMat
    );
    const a = rand() * Math.PI * 2;
    const r = rand() * 0.76;
    const h = Math.max(0, 0.1 - r * r * 0.14);
    arc.position.set(Math.cos(a) * r, h + rand() * 0.05, Math.sin(a) * r);
    arc.rotation.set(rand() * 2.5, rand() * 3.1, rand() * 2.5);
    garnishLayer.add(arc);
  }

  // Fresh Pudina (Mint) leaves
  const mintMat = new THREE.MeshStandardMaterial({
    color: preset.mint.clone(),
    roughness: 0.45,
    side: THREE.DoubleSide,
  });
  const mintLeafGeo = new THREE.CircleGeometry(0.085, 8);
  mintLeafGeo.scale(1.45, 0.78, 1);

  for (let i = 0; i < 18; i++) {
    const leaf = new THREE.Mesh(mintLeafGeo, mintMat);
    const a = rand() * Math.PI * 2;
    const r = 0.12 + rand() * 0.68;
    leaf.position.set(Math.cos(a) * r, 0.12 - r * r * 0.12 + rand() * 0.04, Math.sin(a) * r);
    leaf.rotation.set(-Math.PI / 2 + (rand() - 0.5) * 0.6, rand() * Math.PI * 2, (rand() - 0.5) * 0.5);
    garnishLayer.add(leaf);
  }

  // Roasted golden Cashews (Kaju)
  const cashewMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#e2b874'),
    roughness: 0.42,
  });
  for (let i = 0; i < 12; i++) {
    const kaju = new THREE.Mesh(
      new THREE.TorusGeometry(0.045, 0.018, 8, 12, Math.PI * 1.15),
      cashewMat
    );
    const a = rand() * Math.PI * 2;
    const r = 0.15 + rand() * 0.62;
    kaju.position.set(Math.cos(a) * r, 0.11 - r * r * 0.11, Math.sin(a) * r);
    kaju.rotation.set(Math.PI / 2 + (rand() - 0.5) * 0.5, rand() * 3, rand() * 3);
    garnishLayer.add(kaju);
  }

  // Saffron crimson threads crowning the apex
  const saffronMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#d92b14'),
    emissive: new THREE.Color('#8a1c08'),
    emissiveIntensity: 0.45,
    roughness: 0.35,
  });
  for (let i = 0; i < 16; i++) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3((rand() - 0.5) * 0.35, 0.11, (rand() - 0.5) * 0.35),
      new THREE.Vector3((rand() - 0.5) * 0.22, 0.17 + rand() * 0.05, (rand() - 0.5) * 0.22),
      new THREE.Vector3((rand() - 0.5) * 0.38, 0.10, (rand() - 0.5) * 0.38),
    ]);
    const strand = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.0055, 5, false), saffronMat);
    garnishLayer.add(strand);
  }

  // =========================================================================
  // 5. STEAM WISPS & AMBIENT SAFFRON DUST PARTICLES
  // =========================================================================
  const STEAM_COUNT = 140;
  const steamGeo = new THREE.BufferGeometry();
  const steamPositions = new Float32Array(STEAM_COUNT * 3);
  const steamSeeds = new Float32Array(STEAM_COUNT);
  const steamSpeeds = new Float32Array(STEAM_COUNT);
  const steamSizes = new Float32Array(STEAM_COUNT);

  for (let i = 0; i < STEAM_COUNT; i++) {
    const a = rand() * Math.PI * 2;
    const r = Math.sqrt(rand()) * 0.72;
    steamPositions[i * 3] = Math.cos(a) * r;
    steamPositions[i * 3 + 1] = 0.68 + rand() * 0.12;
    steamPositions[i * 3 + 2] = Math.sin(a) * r;
    steamSeeds[i] = rand();
    steamSpeeds[i] = 0.18 + rand() * 0.16;
    steamSizes[i] = 1.6 + rand() * 2.2;
  }

  steamGeo.setAttribute('position', new THREE.BufferAttribute(steamPositions, 3));
  steamGeo.setAttribute('aSeed', new THREE.BufferAttribute(steamSeeds, 1));
  steamGeo.setAttribute('aSpeed', new THREE.BufferAttribute(steamSpeeds, 1));
  steamGeo.setAttribute('aSize', new THREE.BufferAttribute(steamSizes, 1));

  const steamMat = createSteamMaterial();
  const steamPoints = new THREE.Points(steamGeo, steamMat);
  rootGroup.add(steamPoints);

  // Floating Saffron & Gold Motes
  const DUST_COUNT = 180;
  const dustGeo = new THREE.BufferGeometry();
  const dustPos = new Float32Array(DUST_COUNT * 3);
  const dustScale = new Float32Array(DUST_COUNT);
  const dustPhase = new Float32Array(DUST_COUNT);

  for (let i = 0; i < DUST_COUNT; i++) {
    dustPos[i * 3] = (rand() - 0.5) * 9.0;
    dustPos[i * 3 + 1] = (rand() - 0.4) * 5.2;
    dustPos[i * 3 + 2] = (rand() - 0.5) * 7.5;
    dustScale[i] = 0.35 + rand() * 0.9;
    dustPhase[i] = rand();
  }

  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  dustGeo.setAttribute('aScale', new THREE.BufferAttribute(dustScale, 1));
  dustGeo.setAttribute('aPhase', new THREE.BufferAttribute(dustPhase, 1));

  const dustMat = createSpiceDustMaterial(glowTex);
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  scene.add(dustPoints);

  // =========================================================================
  // 6. HELPER METHODS FOR PRESET TINTING & SPICE HIGHLIGHTING
  // =========================================================================
  function applyFlavorPreset(presetKey) {
    const p = FLAVOR_PRESETS[presetKey] || FLAVOR_PRESETS.royal;
    const colorTmp = new THREE.Color();
    const rGen = createSeededRandom(777);

    for (let i = 0; i < GRAIN_COUNT; i++) {
      const t = grainColorTypes[i];
      if (t === 0) colorTmp.copy(p.ivory);
      else if (t === 1) colorTmp.copy(p.gold);
      else colorTmp.copy(p.crimson);
      colorTmp.offsetHSL((rGen() - 0.5) * 0.02, 0, (rGen() - 0.5) * 0.05);
      riceInstanced.setColorAt(i, colorTmp);
    }
    if (riceInstanced.instanceColor) riceInstanced.instanceColor.needsUpdate = true;

    mintMat.color.copy(p.mint);
    steamMat.uniforms.uTint.value.copy(p.steamTint);
    emberBedMat.uniforms.uHeat.value = p.emberHeat;
  }

  return {
    rootGroup,
    brazierGroup,
    vesselGroup,
    lidGroup,
    doughSeal,
    layersGroup,
    baseLayer,
    spicesLayer,
    riceLayer,
    garnishLayer,
    spiceEntries,
    steamMat,
    emberBedMat,
    dustMat,
    applyFlavorPreset,
  };
}
