import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

function createEdgeBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const ridges = 104;
  const step = canvas.width / ridges;
  for (let i = 0; i < ridges; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#FFFFFF' : '#353535';
    ctx.fillRect(i * step, 0, step, canvas.height);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

/**
 * Computes the screen-space center of an element relative to the viewport.
 */
function getElementViewportCenter(el: Element | null, fallbackX: number, fallbackY: number) {
  if (!el) return { x: fallbackX, y: fallbackY, width: 120 };
  const rect = el.getBoundingClientRect();
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
    width: rect.width,
  };
}

/**
 * Initializes Lenis smooth scroll, desktop pinned Safety horizontal scrolling,
 * staggered reveal animations, and the single scroll-driven 3D KuberanGold coin.
 */
export function initTravellingCoin() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.getElementById('travelling-coin-canvas') as HTMLCanvasElement | null;

  if (prefersReduced) {
    if (canvas) canvas.style.display = 'none';
    return;
  }

  // Smooth scrolling via Lenis
  const lenis = new Lenis({
    duration: 1.08,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  // Staggered card reveals for Redeem (1g, 2g, 5g) and Blog sections
  document.querySelectorAll<HTMLElement>('[data-stagger-group]').forEach((group) => {
    const cards = group.querySelectorAll<HTMLElement>('.stagger-card');
    if (cards.length === 0) return;
    gsap.fromTo(
      cards,
      { y: 36, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.72,
        stagger: 0.14,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: group,
          start: 'top 84%',
          toggleActions: 'play none none reverse',
        },
      }
    );
  });

  // Pinned horizontal scroll for the Safety section on desktop (>= 768px)
  const safetySection = document.getElementById('safety-section');
  const safetyTrack = document.getElementById('safety-track');
  let safetyST: ScrollTrigger | null = null;

  const setupSafetyPin = () => {
    if (safetyST) {
      safetyST.kill();
      safetyST = null;
    }
    if (!safetySection || !safetyTrack) return;

    if (window.innerWidth >= 768) {
      const getScrollAmount = () => -(safetyTrack.scrollWidth - window.innerWidth);
      const tween = gsap.to(safetyTrack, {
        x: getScrollAmount,
        ease: 'none',
        scrollTrigger: {
          trigger: safetySection,
          start: 'top top',
          end: () => `+=${Math.max(window.innerWidth * 2.2, safetyTrack.scrollWidth - window.innerWidth)}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });
      safetyST = tween.scrollTrigger ?? null;
    } else {
      gsap.set(safetyTrack, { clearProps: 'transform' });
    }
  };

  setupSafetyPin();

  // If WebGL is unavailable, keep static coin images visible
  if (!canvas || !hasWebGL()) {
    if (canvas) canvas.style.display = 'none';
    window.addEventListener('resize', () => {
      setupSafetyPin();
      ScrollTrigger.refresh();
    });
    return;
  }

  // Three.js renderer on transparent fixed canvas
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 10);

  // Warm studio lighting matching cream + gold theme
  scene.add(new THREE.AmbientLight(0xfff5dc, 1.05));
  const key = new THREE.DirectionalLight(0xfff0c4, 2.2);
  key.position.set(5, 6, 8);
  scene.add(key);

  const rim = new THREE.DirectionalLight(0xd4a843, 1.25);
  rim.position.set(-6, -2, 5);
  scene.add(rim);

  const loader = new THREE.TextureLoader();
  const edgeBump = createEdgeBumpTexture();

  const edgeMat = new THREE.MeshStandardMaterial({
    color: 0xc99632,
    metalness: 0.92,
    roughness: 0.28,
    bumpMap: edgeBump,
    bumpScale: 0.08,
  });

  const faceMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    metalness: 0.45,
    roughness: 0.26,
    transparent: true,
    alphaTest: 0.15,
  });

  const coinGroup = new THREE.Group();
  const radius = 1.0;
  const thickness = 0.13;
  const geo = new THREE.CylinderGeometry(radius, radius, thickness, 72, 1);
  // Orient cylinder cap faces directly toward +Z and -Z
  geo.rotateX(Math.PI / 2);

  const coinMesh = new THREE.Mesh(geo, [edgeMat, faceMat, faceMat]);
  coinGroup.add(coinMesh);
  scene.add(coinGroup);

  const heroFallback = document.querySelector<HTMLElement>('[data-coin-hero-fallback]');
  const cardFallback = document.querySelector<HTMLElement>('[data-coin-card-fallback]');
  const footerFallback = document.querySelector<HTMLElement>('[data-coin-footer-fallback]');

  const worldFromViewport = (pxX: number, pxY: number) => {
    const ndcX = (pxX / window.innerWidth) * 2 - 1;
    const ndcY = -(pxY / window.innerHeight) * 2 + 1;
    const vec = new THREE.Vector3(ndcX, ndcY, 0.5).unproject(camera);
    const dir = vec.sub(camera.position).normalize();
    const dist = -camera.position.z / dir.z;
    return camera.position.clone().add(dir.multiplyScalar(dist));
  };

  // Convert desired pixel diameter at z=0 into Three.js scale
  const scaleForPixels = (pxDiameter: number) => {
    const visibleHeight = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    const worldPerPx = visibleHeight / window.innerHeight;
    return (pxDiameter * worldPerPx) / (radius * 2);
  };

  // Normalized scroll state scrubbed across the full document
  const state = {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
    sizePx: 180,
    rotY: 0,
    rotX: 0,
    rotZ: 0,
  };

  const applyState = () => {
    const wp = worldFromViewport(state.x, state.y);
    coinGroup.position.copy(wp);
    coinGroup.scale.setScalar(scaleForPixels(state.sizePx));
    coinGroup.rotation.set(state.rotX, state.rotY, state.rotZ);
  };

  let coinTimeline: gsap.core.Timeline | null = null;

  const buildCoinTimeline = () => {
    if (coinTimeline) {
      coinTimeline.kill();
      coinTimeline = null;
    }

    const isMobile = window.innerWidth < 768;
    const heroEl = document.getElementById('coin-hero-anchor');
    const cardEl = document.getElementById('coin-card-anchor');
    const safetyLine = document.getElementById('safety-gold-line');
    const appEl = document.getElementById('app-phones-anchor');
    const redeemEl = document.getElementById('redeem-section');
    const partnersEl = document.getElementById('partners-section');
    const blogEl = document.getElementById('blog-section');
    const finalEl = document.getElementById('final-card-box');
    const footerEl = document.getElementById('coin-footer-anchor');

    const heroC = getElementViewportCenter(heroEl, window.innerWidth * 0.5, window.innerHeight * 0.42);
    const cardC = getElementViewportCenter(cardEl, window.innerWidth * 0.5, window.innerHeight * 0.5);
    const footerC = getElementViewportCenter(footerEl, window.innerWidth * 0.5, window.innerHeight * 0.58);
    const safetyLineY = safetyLine
      ? safetyLine.getBoundingClientRect().top
      : window.innerHeight * 0.84;

    const heroSize = isMobile ? Math.min(168, heroC.width * 0.92) : Math.min(196, heroC.width * 0.94);
    const cardSize = isMobile ? 56 : 62;
    const rollSize = isMobile ? 76 : 96;
    const travelSize = isMobile ? 84 : 112;
    const footerSize = isMobile ? 116 : 124;

    // Starting position at Hero
    state.x = heroC.x;
    state.y = heroC.y;
    state.sizePx = heroSize;
    state.rotY = 0;
    state.rotX = 0;
    state.rotZ = 0;
    applyState();

    // Hide static fallback images once WebGL coin is live
    if (heroFallback) heroFallback.style.opacity = '0';
    if (cardFallback) cardFallback.style.opacity = '0';
    if (footerFallback) footerFallback.style.opacity = '0';

    const tl = gsap.timeline({
      defaults: { ease: 'sine.inOut' },
      scrollTrigger: {
        trigger: document.body,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.9,
        invalidateOnRefresh: true,
        onUpdate: applyState,
      },
    });

    // 1. Hero -> Cards (flip vertically, thin edge halfway, shrink into middle card icon)
    tl.to(state, {
      x: isMobile ? window.innerWidth * 0.5 : cardC.x,
      y: isMobile ? window.innerHeight * 0.5 : window.innerHeight * 0.5,
      sizePx: cardSize,
      rotY: Math.PI * 2,
      rotX: 0.18,
      duration: 1.4,
    });

    // 2. Cards -> Safety (flip again, drop toward the thin gold line)
    tl.to(state, {
      x: isMobile ? window.innerWidth * 0.5 : window.innerWidth * 0.18,
      y: isMobile ? window.innerHeight * 0.54 : Math.min(window.innerHeight * 0.82, Math.max(window.innerHeight * 0.68, safetyLineY - rollSize * 0.5)),
      sizePx: rollSize,
      rotY: Math.PI * 4,
      rotX: 0,
      duration: 1.1,
    });

    // 3. Safety slides: roll along the gold line (desktop) or drop centre (mobile)
    tl.to(state, {
      x: isMobile ? window.innerWidth * 0.5 : window.innerWidth * 0.82,
      y: isMobile ? window.innerHeight * 0.56 : Math.min(window.innerHeight * 0.82, Math.max(window.innerHeight * 0.68, safetyLineY - rollSize * 0.5)),
      rotZ: isMobile ? -Math.PI : -Math.PI * 4,
      duration: 2.8,
      ease: 'none',
    });

    // 4. Safety -> App (drop down behind the two phones)
    tl.to(state, {
      x: window.innerWidth * 0.5,
      y: appEl ? window.innerHeight * 0.5 : window.innerHeight * 0.52,
      sizePx: travelSize,
      rotY: Math.PI * 5,
      rotZ: -Math.PI * 4,
      duration: 1.2,
    });

    // 5. Redeem, Partners, Blog (travels down centre in the gaps)
    if (redeemEl || partnersEl || blogEl) {
      tl.to(state, {
        x: window.innerWidth * 0.5,
        y: window.innerHeight * 0.44,
        rotY: Math.PI * 6,
        rotX: 0.12,
        duration: 1.5,
      });
      tl.to(state, {
        x: window.innerWidth * 0.5,
        y: window.innerHeight * 0.58,
        rotY: Math.PI * 7,
        rotX: -0.08,
        duration: 1.4,
      });
    }

    // 6. Final card (tucks behind card, then emerges below it)
    if (finalEl) {
      tl.to(state, {
        x: window.innerWidth * 0.5,
        y: window.innerHeight * 0.72,
        sizePx: travelSize * 0.92,
        rotY: Math.PI * 8,
        rotX: 0,
        duration: 1.2,
      });
    }

    // 7. Footer (spins edge-on, then settles between the fingers of the hand)
    tl.to(state, {
      x: footerC.x,
      y: isMobile ? window.innerHeight * 0.54 : window.innerHeight * 0.56,
      sizePx: footerSize,
      rotY: Math.PI * 10,
      rotZ: 0,
      rotX: 0,
      duration: 1.2,
      ease: 'power2.out',
    });

    coinTimeline = tl;
  };

  // Load user's real KuberanGold coin texture
  loader.load(
    '/images/kuberangold-coin.webp',
    (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 4;
      faceMat.map = texture;
      faceMat.needsUpdate = true;

      buildCoinTimeline();
      renderer.render(scene, camera);
    },
    undefined,
    () => {
      // Fallback to static images if texture fails to load
      canvas.style.display = 'none';
      if (heroFallback) heroFallback.style.opacity = '1';
      if (cardFallback) cardFallback.style.opacity = '1';
      if (footerFallback) footerFallback.style.opacity = '1';
    }
  );

  // Subtle idle float when resting in the hero
  const clock = new THREE.Clock();
  let rafId = 0;
  const renderLoop = () => {
    const t = clock.getElapsedTime();
    if (window.scrollY < 40) {
      coinMesh.position.y = Math.sin(t * 2.1) * 0.08;
    } else {
      coinMesh.position.y = 0;
    }
    renderer.render(scene, camera);
    rafId = requestAnimationFrame(renderLoop);
  };
  renderLoop();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    setupSafetyPin();
    buildCoinTimeline();
    ScrollTrigger.refresh();
  });

  window.addEventListener('pagehide', () => {
    cancelAnimationFrame(rafId);
    lenis.destroy();
    renderer.dispose();
  });
}
