import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createBiryaniWorld } from './biryaniScene.js';

gsap.registerPlugin(ScrollTrigger);

export class BiryaniExperience {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.callbacks = callbacks;
    this.clock = new THREE.Clock();
    this.pointer = new THREE.Vector2(0, 0);

    this.inspectMode = false;
    this.manualSealOpen = false;
    this.manualExplode = false;
    this.activeSpice = 'saffron';

    // Shared animation state interpolated smoothly each frame
    this.state = {
      scrollLidLift: 0,
      scrollSealBreak: 0,
      scrollExplode: 0,
      scrollSteam: 0.28,
      manualLidLift: 0,
      manualSealBreak: 0,
      manualExplode: 0,
      steamBurst: 0,
      handiX: 1.38,
      handiY: -0.15,
      handiRotY: 0.25,
      camX: 0.2,
      camY: 1.35,
      camZ: 5.55,
      targetX: 0.25,
      targetY: 0.05,
      targetZ: 0,
    };

    this.#initRendererAndScene();
    this.#initLights();
    this.world = createBiryaniWorld(this.scene);
    this.#initControls();
    this.#initScrollChoreography();
    this.#bindEvents();

    this.animate = this.animate.bind(this);
    this.rafId = requestAnimationFrame(this.animate);
  }

  #initRendererAndScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#090604');
    this.scene.fog = new THREE.FogExp2('#090604', 0.068);

    const w = window.innerWidth;
    const h = window.innerHeight;

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 60);
    this.camera.position.set(this.state.camX, this.state.camY, this.state.camZ);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  #initLights() {
    const ambient = new THREE.HemisphereLight('#ffdcb3', '#161018', 0.65);
    this.scene.add(ambient);

    // Warm Royal Key Light
    const keyLight = new THREE.SpotLight('#ffcf87', 38, 22, Math.PI / 4, 0.45, 1.4);
    keyLight.position.set(3.8, 5.2, 4.4);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    this.scene.add(keyLight);

    // Hammered Copper Rim Light
    const rimLight = new THREE.DirectionalLight('#ea7833', 2.4);
    rimLight.position.set(-4.5, 2.8, -3.5);
    this.scene.add(rimLight);

    // Cool Night Counter-Fill
    const fillLight = new THREE.DirectionalLight('#475a8a', 0.85);
    fillLight.position.set(-3.2, 1.2, 3.5);
    this.scene.add(fillLight);

    // Glowing Charcoal Under-Glow
    this.emberLight = new THREE.PointLight('#ff5a14', 5.5, 6.5, 1.8);
    this.emberLight.position.set(1.05, -0.85, 0);
    this.scene.add(this.emberLight);
  }

  #initControls() {
    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.enablePan = false;
    this.controls.minDistance = 2.6;
    this.controls.maxDistance = 8.2;
    this.controls.maxPolarAngle = Math.PI * 0.62;
    this.controls.minPolarAngle = 0.25;
    this.controls.enabled = false;
  }

  #initScrollChoreography() {
    // Adjust horizontal offset on narrower screens so handi stays centered
    const isMobile = window.innerWidth < 900;
    const rightOffset = isMobile ? 0.0 : 1.38;
    const leftOffset = isMobile ? 0.0 : -1.15;

    this.state.handiX = rightOffset;

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: '#smooth-content',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1.15,
        onUpdate: (self) => {
          if (this.callbacks.onChapterChange) {
            const idx = Math.min(5, Math.floor(self.progress * 6));
            this.callbacks.onChapterChange(idx);
          }
        },
      },
    });

    // Chapter 1 -> Chapter 2 (Anatomy: Move handi right, pop lid, explode layers)
    tl.to(this.state, {
      handiX: rightOffset,
      handiY: -0.35,
      handiRotY: Math.PI * 0.55,
      camX: isMobile ? 0 : 0.2,
      camY: 1.65,
      camZ: 5.5,
      targetY: 0.45,
      scrollSealBreak: 1,
      scrollLidLift: 1,
      scrollExplode: 1,
      scrollSteam: 0.9,
      duration: 1.2,
      ease: 'power2.inOut',
    })
      // Chapter 2 -> Chapter 3 (Dum Fire: Move handi left, drop low to glowing coals)
      .to(this.state, {
        handiX: leftOffset,
        handiY: 0.05,
        handiRotY: Math.PI * 1.15,
        camX: isMobile ? 0 : -0.15,
        camY: -0.32,
        camZ: 4.35,
        targetY: -0.38,
        scrollExplode: 0.12,
        scrollLidLift: 0.28,
        scrollSealBreak: 0.4,
        scrollSteam: 0.65,
        duration: 1.2,
        ease: 'power2.inOut',
      })
      // Chapter 3 -> Chapter 4 (Spices: Center, open wide, spotlight botanicals)
      .to(this.state, {
        handiX: 0,
        handiY: -0.52,
        handiRotY: Math.PI * 1.7,
        camX: 0,
        camY: 1.9,
        camZ: 4.9,
        targetX: 0,
        targetY: 0.35,
        scrollExplode: 0.85,
        scrollLidLift: 1,
        scrollSealBreak: 1,
        scrollSteam: 0.75,
        duration: 1.2,
        ease: 'power2.inOut',
      })
      // Chapter 4 -> Chapter 5 (Menu: Hero overhead 3/4 view of glistening rice crown)
      .to(this.state, {
        handiX: 0,
        handiY: -0.45,
        handiRotY: Math.PI * 2.25,
        camX: 0,
        camY: 2.35,
        camZ: 4.2,
        targetY: 0.22,
        scrollExplode: 0.08,
        scrollLidLift: 0.95,
        scrollSealBreak: 1,
        scrollSteam: 0.95,
        duration: 1.2,
        ease: 'power2.inOut',
      })
      // Chapter 5 -> Chapter 6 (Reserve: Majestic farewell framing)
      .to(this.state, {
        handiX: isMobile ? 0 : 1.15,
        handiY: -0.25,
        handiRotY: Math.PI * 2.8,
        camX: 0.15,
        camY: 1.25,
        camZ: 5.3,
        targetX: 0.2,
        targetY: 0.05,
        scrollExplode: 0,
        scrollLidLift: 0.45,
        scrollSealBreak: 1,
        scrollSteam: 0.8,
        duration: 1.0,
        ease: 'power2.inOut',
      });
  }

  #bindEvents() {
    this.onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    };

    this.onPointerMove = (e) => {
      this.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    window.addEventListener('resize', this.onResize);
    window.addEventListener('pointermove', this.onPointerMove, { passive: true });
  }

  toggleSeal() {
    this.manualSealOpen = !this.manualSealOpen;
    if (this.manualSealOpen) {
      gsap.to(this.state, { manualSealBreak: 1, manualLidLift: 1, duration: 1.15, ease: 'back.out(1.2)' });
      this.triggerSteamBurst();
    } else {
      this.manualExplode = false;
      gsap.to(this.state, {
        manualSealBreak: 0,
        manualLidLift: 0,
        manualExplode: 0,
        duration: 0.95,
        ease: 'power3.inOut',
      });
    }
    return this.manualSealOpen;
  }

  toggleExplode() {
    this.manualExplode = !this.manualExplode;
    if (this.manualExplode) {
      this.manualSealOpen = true;
      gsap.to(this.state, {
        manualSealBreak: 1,
        manualLidLift: 1,
        manualExplode: 1,
        duration: 1.1,
        ease: 'power3.out',
      });
      this.triggerSteamBurst();
    } else {
      gsap.to(this.state, { manualExplode: 0, duration: 0.9, ease: 'power3.inOut' });
    }
    return this.manualExplode;
  }

  toggleInspectMode(forceValue) {
    this.inspectMode = typeof forceValue === 'boolean' ? forceValue : !this.inspectMode;
    this.controls.enabled = this.inspectMode;
    this.canvas.classList.toggle('inspect-active', this.inspectMode);

    if (this.inspectMode) {
      // Smoothly bring handi center-stage for inspection
      gsap.to(this.state, {
        handiX: 0,
        handiY: -0.15,
        duration: 0.7,
        ease: 'power2.out',
      });
      this.controls.target.set(0, 0.25, 0);
      this.controls.update();
    }
    return this.inspectMode;
  }

  triggerSteamBurst() {
    gsap.fromTo(
      this.state,
      { steamBurst: 1.45 },
      { steamBurst: 0, duration: 2.6, ease: 'power2.out' }
    );
  }

  setFlavorPreset(presetKey) {
    this.world.applyFlavorPreset(presetKey);
    this.triggerSteamBurst();
  }

  highlightSpice(spiceType) {
    this.activeSpice = spiceType;
    if (!this.manualExplode) {
      gsap.to(this.state, {
        manualSealBreak: 1,
        manualLidLift: 1,
        manualExplode: 0.78,
        duration: 0.9,
        ease: 'power2.out',
      });
      this.manualSealOpen = true;
    }
  }

  animate() {
    this.rafId = requestAnimationFrame(this.animate);
    const t = this.clock.getElapsedTime();

    const lidFactor = Math.max(this.state.scrollLidLift, this.state.manualLidLift);
    const sealFactor = Math.max(this.state.scrollSealBreak, this.state.manualSealBreak);
    const explodeFactor = Math.max(this.state.scrollExplode, this.state.manualExplode);

    // Position & gently hover handi
    this.world.rootGroup.position.x = THREE.MathUtils.lerp(
      this.world.rootGroup.position.x,
      this.inspectMode ? 0 : this.state.handiX,
      0.08
    );
    this.world.rootGroup.position.y =
      this.state.handiY + Math.sin(t * 1.15) * 0.025;

    if (!this.inspectMode) {
      const targetRot = this.state.handiRotY + this.pointer.x * 0.24 + t * 0.08;
      this.world.rootGroup.rotation.y = THREE.MathUtils.lerp(
        this.world.rootGroup.rotation.y,
        targetRot,
        0.07
      );
      this.world.rootGroup.rotation.x = THREE.MathUtils.lerp(
        this.world.rootGroup.rotation.x,
        this.pointer.y * 0.08,
        0.06
      );
    }

    // Update ember under-glow position & flicker
    this.emberLight.position.set(
      this.world.rootGroup.position.x,
      this.world.rootGroup.position.y - 0.85,
      0
    );
    this.emberLight.intensity = 5.2 + Math.sin(t * 7.5) * 0.65 + Math.cos(t * 13.0) * 0.35;

    // Lid lift + slight dramatic tilt
    this.world.lidGroup.position.y = 0.74 + lidFactor * 2.45;
    this.world.lidGroup.rotation.z = lidFactor * 0.16;
    this.world.lidGroup.rotation.x = lidFactor * -0.1;

    // Dough purdah seal breaks & dissolves
    this.world.doughSeal.material.opacity = Math.max(0, 1 - sealFactor * 1.35);
    this.world.doughSeal.scale.setScalar(1 + sealFactor * 0.09);
    this.world.doughSeal.visible = this.world.doughSeal.material.opacity > 0.02;

    // Exploded internal layers
    this.world.baseLayer.position.y = this.world.baseLayer.userData.baseY + explodeFactor * 0.28;
    this.world.spicesLayer.position.y = this.world.spicesLayer.userData.baseY + explodeFactor * 0.92;
    this.world.riceLayer.position.y = this.world.riceLayer.userData.baseY + explodeFactor * 1.52;
    this.world.garnishLayer.position.y = this.world.garnishLayer.userData.baseY + explodeFactor * 2.08;

    // Gentle floating rotation on whole spices + active spice pulse
    this.world.spiceEntries.forEach((spice) => {
      const { basePos, baseScale, phase, spiceType } = spice.userData;
      const isMatch = spiceType === this.activeSpice;
      const targetScale = baseScale * (isMatch ? 1.48 + Math.sin(t * 4.0) * 0.1 : 1.0);
      spice.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
      spice.position.y = basePos.y + Math.sin(t * 1.6 + phase) * 0.05 * explodeFactor;
      spice.rotation.y += 0.004 + (isMatch ? 0.012 : 0);
    });

    // Update custom GLSL shaders
    this.world.emberBedMat.uniforms.uTime.value = t;
    this.world.dustMat.uniforms.uTime.value = t;
    this.world.steamMat.uniforms.uTime.value = t;
    this.world.steamMat.uniforms.uBurst.value = this.state.steamBurst;
    this.world.steamMat.uniforms.uIntensity.value =
      0.18 + lidFactor * this.state.scrollSteam + this.state.steamBurst * 0.5;

    // Camera choreography (when not in OrbitControls inspect mode)
    if (!this.inspectMode) {
      this.camera.position.x = THREE.MathUtils.lerp(
        this.camera.position.x,
        this.state.camX + this.pointer.x * 0.22,
        0.06
      );
      this.camera.position.y = THREE.MathUtils.lerp(
        this.camera.position.y,
        this.state.camY + this.pointer.y * 0.14,
        0.06
      );
      this.camera.position.z = THREE.MathUtils.lerp(this.camera.position.z, this.state.camZ, 0.06);
      this.camera.lookAt(this.state.targetX, this.state.targetY, this.state.targetZ);
    } else {
      this.controls.update();
    }

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('pointermove', this.onPointerMove);
    this.controls.dispose();
    this.renderer.dispose();
  }
}
