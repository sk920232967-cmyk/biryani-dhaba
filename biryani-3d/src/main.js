import './styles/main.css';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BiryaniExperience } from './three/experience.js';
import { HearthAudio } from './audio/ambientAudio.js';

gsap.registerPlugin(ScrollTrigger);

const preloader = document.getElementById('preloader');
const preloaderFill = document.getElementById('preloader-fill');
const canvas = document.getElementById('biryani-canvas');
const toastEl = document.getElementById('toast');

let toastTimer = null;
function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl.classList.remove('show'), 3600);
}

// Smooth scroll setup
const lenis = new Lenis({
  duration: 1.25,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: true,
});

lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0);

// Smooth anchor navigation
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (e) => {
    const id = anchor.getAttribute('href');
    const target = id && document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    if (experience.inspectMode) {
      setInspectUI(experience.toggleInspectMode(false));
    }
    lenis.scrollTo(target, { offset: 0 });
  });
});

// Chapter progress rail sync
const railDots = Array.from(document.querySelectorAll('.rail-dot'));
function updateRail(activeIndex) {
  railDots.forEach((dot, idx) => {
    dot.classList.toggle('active', idx === activeIndex);
  });
}

// Initialize 3D WebGL Experience & Audio
preloaderFill.style.width = '68%';
const audio = new HearthAudio();
const experience = new BiryaniExperience(canvas, {
  onChapterChange: updateRail,
});

// Dismiss preloader smoothly
requestAnimationFrame(() => {
  preloaderFill.style.width = '100%';
  window.setTimeout(() => {
    preloader.classList.add('hidden');
  }, 420);
});

// Floating HUD controls
const btnSeal = document.getElementById('btn-seal');
const btnSealText = document.getElementById('btn-seal-text');
const btnExplode = document.getElementById('btn-explode');
const btnExplodeText = document.getElementById('btn-explode-text');
const btnInspect = document.getElementById('btn-inspect');
const btnInspectText = document.getElementById('btn-inspect-text');
const heroInspectBtn = document.getElementById('hero-inspect-btn');

function setSealUI(isOpen) {
  btnSeal.classList.toggle('active', isOpen);
  btnSealText.textContent = isOpen ? 'Re-Seal Handi' : 'Break Dum Seal';
}

function setExplodeUI(isExploded) {
  btnExplode.classList.toggle('active', isExploded);
  btnExplodeText.textContent = isExploded ? 'Collapse Layers' : 'Explode Layers';
}

function setInspectUI(isInspecting) {
  btnInspect.classList.toggle('active', isInspecting);
  btnInspectText.textContent = isInspecting ? 'Exit 360° Mode' : '360° Inspect';
  if (isInspecting) {
    lenis.stop();
    showToast('360° Inspect active: Drag to orbit, scroll to zoom around the Handi.');
  } else {
    lenis.start();
  }
}

btnSeal.addEventListener('click', () => {
  const isOpen = experience.toggleSeal();
  setSealUI(isOpen);
  if (isOpen) {
    audio.playSealChime();
    showToast('Purdah wheat seal broken — aromatic saffron steam released!');
  } else {
    setExplodeUI(false);
  }
});

btnExplode.addEventListener('click', () => {
  const isExploded = experience.toggleExplode();
  setExplodeUI(isExploded);
  if (isExploded) {
    setSealUI(true);
    audio.playSealChime();
    showToast('Viewing all 4 layers: Yakhni Base, Whole Spices, Aged Basmati & Zafran Crown.');
  }
});

btnInspect.addEventListener('click', () => {
  setInspectUI(experience.toggleInspectMode());
});

heroInspectBtn.addEventListener('click', () => {
  setInspectUI(experience.toggleInspectMode(true));
});

// Audio toggle
const audioBtn = document.getElementById('audio-toggle');
const audioLabel = document.getElementById('audio-label');
audioBtn.addEventListener('click', () => {
  const active = audio.toggle();
  audioBtn.classList.toggle('active', active);
  audioBtn.setAttribute('aria-pressed', String(active));
  audioLabel.textContent = active ? 'Hearth Audio: On' : 'Hearth Audio: Off';
});

// Chapter IV: Spice Cards interaction
const spiceCards = Array.from(document.querySelectorAll('.spice-card'));
spiceCards.forEach((card) => {
  card.addEventListener('click', () => {
    spiceCards.forEach((c) => c.classList.remove('active'));
    card.classList.add('active');
    const spiceType = card.dataset.spice;
    experience.highlightSpice(spiceType);
    setSealUI(true);
    setExplodeUI(true);
    showToast(`Highlighting ${card.querySelector('h3').textContent} inside the spice layer.`);
  });
});

// Chapter V: Royal Menu 3D preset preview & selection
const menuCards = Array.from(document.querySelectorAll('.menu-card'));
const selectedHandiName = document.getElementById('selected-handi-name');

document.querySelectorAll('.preview-preset').forEach((btn) => {
  btn.addEventListener('click', () => {
    const preset = btn.dataset.preset;
    menuCards.forEach((c) => c.classList.toggle('active', c.dataset.preset === preset));
    experience.setFlavorPreset(preset);
    if (!experience.manualSealOpen) {
      setSealUI(experience.toggleSeal());
    }
    showToast(`Previewing ${btn.closest('.menu-card').querySelector('h3').textContent} in 3D.`);
  });
});

document.querySelectorAll('.add-order').forEach((btn) => {
  btn.addEventListener('click', () => {
    const dish = btn.dataset.dish;
    const card = btn.closest('.menu-card');
    const preset = card.dataset.preset;
    menuCards.forEach((c) => c.classList.toggle('active', c === card));
    experience.setFlavorPreset(preset);
    selectedHandiName.textContent = dish;
    showToast(`Selected "${dish}" for your Dastarkhwan reservation.`);
    document.querySelector('#reserve').scrollIntoView({ behavior: 'smooth' });
  });
});

// Chapter VI: Reservation Form
const reserveForm = document.getElementById('reserve-form');
reserveForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const data = new FormData(reserveForm);
  const guest = data.get('name');
  const guests = data.get('guests');
  const time = data.get('time');
  const dish = selectedHandiName.textContent;

  experience.triggerSteamBurst();
  audio.playSealChime();
  showToast(`Royal Handi reserved for ${guest} (${guests} guests • ${time}) — ${dish}.`);
  reserveForm.reset();
});
