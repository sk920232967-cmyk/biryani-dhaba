import * as THREE from 'three';

/**
 * Generates a procedural hammered copper bump & color texture pair
 * so the degchi/handi catches specular highlights like artisan metalwork.
 */
export function createHammeredCopperTextures() {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  // Base warm copper tone & neutral bump height
  cCtx.fillStyle = '#b96535';
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Subtle horizontal brushed lathe streaks
  for (let y = 0; y < size; y += 2) {
    const shade = 115 + Math.sin(y * 0.25) * 14 + (Math.random() - 0.5) * 10;
    cCtx.fillStyle = `rgba(${shade + 55}, ${shade * 0.65}, ${shade * 0.32}, 0.14)`;
    cCtx.fillRect(0, y, size, 1);
  }

  // Hammered dimples
  let seed = 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 650; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 7 + rand() * 14;

    const grad = bCtx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, 'rgba(35,35,35,0.42)');
    grad.addColorStop(0.65, 'rgba(130,130,130,0.22)');
    grad.addColorStop(1, 'rgba(215,215,215,0)');
    bCtx.fillStyle = grad;
    bCtx.beginPath();
    bCtx.arc(x, y, r, 0, Math.PI * 2);
    bCtx.fill();

    const cGrad = cCtx.createRadialGradient(x, y, 0, x, y, r);
    cGrad.addColorStop(0, 'rgba(110, 46, 18, 0.22)');
    cGrad.addColorStop(0.7, 'rgba(220, 140, 82, 0.14)');
    cGrad.addColorStop(1, 'rgba(185, 101, 53, 0)');
    cCtx.fillStyle = cGrad;
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 2);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 2);

  return { map, bumpMap };
}

/**
 * Generates a baked wheat-dough (purdah) texture with toasted golden blisters.
 */
export function createDoughTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#d7b278';
  ctx.fillRect(0, 0, size, size);

  let seed = 99;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 240; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 4 + rand() * 18;
    const isDark = rand() > 0.55;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, isDark ? 'rgba(112, 62, 24, 0.45)' : 'rgba(245, 222, 178, 0.35)');
    g.addColorStop(1, 'rgba(215, 178, 120, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a soft organic radial sprite for floating saffron bokeh & steam wisps.
 */
export function createSoftGlowTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255, 255, 255, 1)');
  g.addColorStop(0.25, 'rgba(255, 235, 195, 0.75)');
  g.addColorStop(0.6, 'rgba(240, 170, 80, 0.2)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
