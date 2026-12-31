import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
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
  const ridges = 108;
  const step = canvas.width / ridges;
  for (let i = 0; i < ridges; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#FFFFFF' : '#5A5A5A';
    ctx.fillRect(i * step, 0, step, canvas.height);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

/**
 * Live DOM-anchored 3D KuberanGold coin controller.
 * Uses real getBoundingClientRect() positions on every frame so the coin:
 *  - Stands 100% UPRIGHT ("K" horizontal, never tilted 90 deg)
 *  - Lands dead-center inside the middle card icon slot and scrolls with it
 *  - Sits exact 1 radius above the Safety gold line and rolls cleanly across slides
 *  - Settles dead-center between the fingers of the hand inside the Footer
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
    duration: 1.05,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  // Staggered card reveals for Redeem, Blog, ThreeCards & Partners
  document.querySelectorAll<HTMLElement>('[data-stagger-group]').forEach((group) => {
    const cards = group.querySelectorAll<HTMLElement>('.stagger-card');
    if (cards.length === 0) return;
    gsap.fromTo(
      cards,
      { y: 34, opacity: 0, scale: 0.97 },
      {
        y: 0,
        opacity: 1,
        scale: 1,
        duration: 0.72,
        stagger: 0.11,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: group,
          start: 'top 86%',
          toggleActions: 'play none none reverse',
        },
      }
    );
  });

  // Smooth section heading & element reveals
  document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
    const delay = parseFloat(el.dataset.revealDelay || '0');
    gsap.fromTo(
      el,
      { y: 26, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.72,
        delay,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          toggleActions: 'play none none reverse',
        },
      }
    );
  });

  // Subtle parallax drift on hero & app phones like reference luxury motion
  document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
    const shift = parseFloat(el.dataset.parallax || '-24');
    gsap.to(el, {
      y: shift,
      ease: 'none',
      scrollTrigger: {
        trigger: el.closest('section') || el,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.8,
      },
    });
  });

  // Dynamic scroll-driven motion for phone mockups (glide, subtle tilt & scale as you scroll through phone sections!)
  document.querySelectorAll<HTMLElement>('[data-phone-scroll]').forEach((el) => {
    const dir = el.dataset.phoneScroll || 'center';
    const xFrom = dir === 'left' ? -22 : dir === 'right' ? 22 : 0;
    const rotFrom = dir === 'left' ? -4 : dir === 'right' ? 4 : -2;
    const rotTo = dir === 'left' ? 1.5 : dir === 'right' ? -1.5 : 2;
    gsap.fromTo(
      el,
      { x: xFrom, y: 36, rotation: rotFrom, scale: 0.94 },
      {
        x: 0,
        y: -26,
        rotation: rotTo,
        scale: 1.03,
        ease: 'none',
        scrollTrigger: {
          trigger: el.closest('section') || el,
          start: 'top 92%',
          end: 'bottom 12%',
          scrub: 0.85,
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
          end: () => `+=${Math.max(window.innerWidth * 2.1, safetyTrack.scrollWidth - window.innerWidth)}`,
          pin: true,
          scrub: 0.9,
          invalidateOnRefresh: true,
        },
      });
      safetyST = tween.scrollTrigger ?? null;
    } else {
      gsap.set(safetyTrack, { clearProps: 'transform' });
    }
  };

  setupSafetyPin();

  // If WebGL is unavailable, keep crisp static coin images visible
  if (!canvas || !hasWebGL()) {
    if (canvas) canvas.style.display = 'none';
    window.addEventListener('resize', () => {
      setupSafetyPin();
      ScrollTrigger.refresh();
    });
    return;
  }

  // Renderer with bright studio environment lighting (prevents brown/black reflections)
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.94;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 10);

  // Rich sculpted warm lighting for deep burnished 24K dark gold
  scene.add(new THREE.HemisphereLight(0xfff1cc, 0x7d5514, 0.92));
  const key = new THREE.DirectionalLight(0xfff4d6, 1.35);
  key.position.set(4, 6, 9);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xc9962e, 0.68);
  fill.position.set(-5, -2, 6);
  scene.add(fill);

  // Build coin with SEPARATE upright CircleGeometry caps + open ridged CylinderGeometry rim
  // This guarantees "K" is ALWAYS 100% upright on both front & back faces!
  const radius = 1.0;
  const thickness = 0.13;
  const edgeBump = createEdgeBumpTexture();

  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xa8761f,
    metalness: 0.85,
    roughness: 0.28,
    bumpMap: edgeBump,
    bumpScale: 0.05,
    envMapIntensity: 1.0,
  });

  const faceMat = new THREE.MeshStandardMaterial({
    color: 0xd9b15f,
    metalness: 0.30,
    roughness: 0.32,
    emissive: 0x261704,
    emissiveIntensity: 0.06,
    transparent: true,
    alphaTest: 0.15,
    envMapIntensity: 0.65,
  });

  const coinGroup = new THREE.Group();

  // Open-ended ridged edge rim
  const rimGeo = new THREE.CylinderGeometry(radius * 0.992, radius * 0.992, thickness, 72, 1, true);
  rimGeo.rotateX(Math.PI / 2);
  const rimMesh = new THREE.Mesh(rimGeo, rimMat);
  coinGroup.add(rimMesh);

  // Front upright face (+Z)
  const faceGeo = new THREE.CircleGeometry(radius, 72);
  const frontMesh = new THREE.Mesh(faceGeo, faceMat);
  frontMesh.position.z = thickness / 2 + 0.002;
  coinGroup.add(frontMesh);

  // Back upright face (-Z)
  const backMesh = new THREE.Mesh(faceGeo, faceMat);
  backMesh.position.z = -thickness / 2 - 0.002;
  backMesh.rotation.y = Math.PI;
  coinGroup.add(backMesh);

  scene.add(coinGroup);

  const heroFallback = document.querySelector<HTMLElement>('[data-coin-hero-fallback]');
  const cardFallback = document.querySelector<HTMLElement>('[data-coin-card-fallback]');
  const footerFallback = document.querySelector<HTMLElement>('[data-coin-footer-fallback]');

  const heroEl = document.getElementById('coin-hero-anchor');
  const cardEl = document.getElementById('coin-card-anchor');
  const safetySectionEl = document.getElementById('safety-section');
  const safetyLineEl = document.getElementById('safety-gold-line');
  const safetyBiscuits = Array.from(document.querySelectorAll<HTMLElement>('.safety-gold-biscuit'));
  const footerEl = document.getElementById('coin-footer-anchor');

  // Travelling mobile mockup baton handoff (AppPhones -> FeatureDiff -> hand back to 3D coin!)
  const travellingPhone = document.getElementById('travelling-phone') as HTMLImageElement | null;
  const phoneStartEl = document.getElementById('phone-travel-start');
  const phoneEndEl = document.getElementById('phone-travel-end');
  const phoneEndFallback = document.querySelector<HTMLElement>('[data-phone-end-fallback]');

  const worldFromViewport = (pxX: number, pxY: number) => {
    const ndcX = (pxX / window.innerWidth) * 2 - 1;
    const ndcY = -(pxY / window.innerHeight) * 2 + 1;
    const vec = new THREE.Vector3(ndcX, ndcY, 0.5).unproject(camera);
    const dir = vec.sub(camera.position).normalize();
    const dist = -camera.position.z / dir.z;
    return camera.position.clone().add(dir.multiplyScalar(dist));
  };

  const scaleForPixels = (pxDiameter: number) => {
    const visibleHeight = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    const worldPerPx = visibleHeight / window.innerHeight;
    return (pxDiameter * worldPerPx) / (radius * 2);
  };

  const centerOf = (el: Element | null) => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, top: r.top, bottom: r.bottom };
  };

  let coinReady = false;
  let rafId = 0;
  const clock = new THREE.Clock();

  // Sequential hero intro: 6 gold biscuits stack in a 3-2-1 triangle pyramid, THEN the 3D coin appears!
  // Triggered right AFTER the IntroSplash dismisses so the user watches it play live on the hero too.
  const heroCoinIntro = { progress: 0 };
  const heroBiscuits = Array.from(document.querySelectorAll<HTMLElement>('.hero-biscuit'))
    .sort((a, b) => Number(a.dataset.biscuitOrder || 0) - Number(b.dataset.biscuitOrder || 0));

  let heroIntroPlayed = false;
  const playHeroBiscuitIntro = () => {
    if (heroIntroPlayed) return;
    heroIntroPlayed = true;
    if (heroBiscuits.length === 0) {
      heroCoinIntro.progress = 1;
      return;
    }
    const introTl = gsap.timeline({ delay: 0.08 });
    heroBiscuits.forEach((biscuit, idx) => {
      introTl.to(
        biscuit,
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.36,
          ease: 'bounce.out',
        },
        idx * 0.14
      );
    });
    introTl.to(
      heroCoinIntro,
      {
        progress: 1,
        duration: 0.68,
        ease: 'back.out(1.4)',
      },
      '+=0.06'
    );
  };

  if (heroBiscuits.length > 0) {
    gsap.set(heroBiscuits, { y: -38, opacity: 0, scale: 0.92 });
    const splashEl = document.getElementById('kg-intro-splash');
    if (splashEl) {
      window.addEventListener('kg:intro-done', playHeroBiscuitIntro, { once: true });
      // Safety fallback if intro already dismissed before this listener attached
      setTimeout(() => {
        if (!document.getElementById('kg-intro-splash')) playHeroBiscuitIntro();
      }, 300);
    } else {
      playHeroBiscuitIntro();
    }
    // If user scrolls down before intro finishes, immediately show biscuits & full coin so travel never stalls
    const forceShowOnScroll = () => {
      if (window.scrollY > 40 && heroCoinIntro.progress < 1) {
        gsap.set(heroBiscuits, { y: 0, opacity: 1, scale: 1 });
        heroCoinIntro.progress = 1;
        heroIntroPlayed = true;
        window.removeEventListener('scroll', forceShowOnScroll);
      }
    };
    window.addEventListener('scroll', forceShowOnScroll, { passive: true });
  } else {
    heroCoinIntro.progress = 1;
  }

  const updateCoinFromDOM = () => {
    if (!coinReady) return;

    const vh = window.innerHeight;
    const vw = window.innerWidth;
    const isMobile = vw < 768;
    const t = clock.getElapsedTime();

    const heroR = centerOf(heroEl);
    const cardR = centerOf(cardEl);
    const footerR = centerOf(footerEl);

    const heroSize = isMobile ? 168 : 196;
    const cardSize = isMobile ? 76 : 84;
    const rollSize = isMobile ? 74 : 92;
    const travelSize = isMobile ? 76 : 104;
    const footerSize = isMobile ? 116 : 126;

    const docMax = Math.max(1, document.documentElement.scrollHeight - vh);
    const scrollRemaining = Math.max(0, docMax - window.scrollY);

    let targetX = vw * 0.5;
    let targetY = vh * 0.5;
    let sizePx = heroSize;
    let rotY = 0;
    let rotX = 0;
    let rotZ = 0;

    // Determine exact active phase directly from real live viewport positions!
    const safetyActive = safetyST ? safetyST.isActive : false;
    const safetyProgress = safetyST ? safetyST.progress : 0;
    const safetyRect = safetySectionEl ? safetySectionEl.getBoundingClientRect() : null;
    const mobileSafetyActive =
      isMobile && safetyRect ? safetyRect.top < vh * 0.72 && safetyRect.bottom > vh * 0.28 : false;

    // Determine whether the travelling phone currently holds the baton (AppPhones -> FeatureDiff)
    const appSecEl = document.getElementById('app-section');
    const diffSecEl = document.getElementById('difference-section');
    const appSecRect = appSecEl ? appSecEl.getBoundingClientRect() : null;
    const diffSecRect = diffSecEl ? diffSecEl.getBoundingClientRect() : null;
    const phoneBatonActive =
      !!(travellingPhone && phoneStartEl && phoneEndEl && appSecRect && diffSecRect) &&
      appSecRect.top < vh * 0.65 &&
      diffSecRect.bottom > vh * 0.35;

    if (travellingPhone && phoneStartEl && phoneEndEl) {
      if (phoneBatonActive) {
        const sr = phoneStartEl.getBoundingClientRect();
        const er = phoneEndEl.getBoundingClientRect();
        const sx = sr.left + sr.width / 2;
        const sy = sr.top + sr.height / 2;
        const ex = er.left + er.width / 2;
        const ey = er.top + er.height / 2;

        // Smooth 0 -> 1 progress from AppPhones center down into FeatureDiff center
        const travelP = smoothstep((vh * 0.52 - sy) / Math.max(1, ey - sy));
        const px = lerp(sx, ex, travelP);
        const py = lerp(sy, ey, travelP);
        const pScale = lerp(0.86, 1.0, travelP);
        const pRot = lerp(-5, 0, travelP) + Math.sin(travelP * Math.PI) * 3;

        travellingPhone.style.opacity = '1';
        travellingPhone.style.transform = `translate3d(${px}px, ${py}px, 0) translate(-50%, -50%) scale(${pScale}) rotate(${pRot}deg)`;
        if (phoneEndFallback) phoneEndFallback.style.opacity = '0';
      } else {
        travellingPhone.style.opacity = '0';
        if (phoneEndFallback) phoneEndFallback.style.opacity = '1';
      }
    }

    if (footerR && (footerR.top < vh * 0.96 || scrollRemaining < vh * 0.22)) {
      // PHASE 5: Footer — spin smoothly into the open palm and lock dead-center above #SAVEINGOLD!
      const posProgress = clamp01((vh * 0.96 - footerR.y) / (vh * 0.28));
      const bottomProgress = clamp01(1 - scrollRemaining / Math.max(1, vh * 0.22));
      const p = smoothstep(Math.max(posProgress, bottomProgress));
      targetX = lerp(vw * 0.5, footerR.x, p);
      targetY = lerp(vh * 0.30, footerR.y, p);
      sizePx = lerp(travelSize, footerSize, p);
      rotY = lerp(Math.PI * 1.6, 0, p); // Settles upright facing forward!
      rotZ = 0;
    } else if (safetyActive && !isMobile) {
      // PHASE 3 (Desktop): Pinned Safety section — coin rides a GRAPH-STYLE UP/DOWN wave + climbs over gold biscuits!
      const lineRect = safetyLineEl ? safetyLineEl.getBoundingClientRect() : null;
      const baseLineY = lineRect ? lineRect.top + lineRect.height * 0.58 : vh * 0.84;
      const startX = vw * 0.1;
      const endX = vw * 0.9;
      const x = lerp(startX, endX, safetyProgress);
      const distMoved = x - startX;
      const coinRadiusPx = rollSize / 2;

      // Graph-type up-and-down wave with rising trend (peaks & dips)
      const graphWave =
        Math.sin(safetyProgress * Math.PI * 3.4 - 0.5) * 28 +
        Math.sin(safetyProgress * Math.PI * 6.8) * 11 +
        (safetyProgress - 0.5) * -32;

      // Compute smooth bump lift whenever the coin rolls over any gold biscuit bar
      let humpLift = 0;
      let slopeTilt = 0;
      for (const bar of safetyBiscuits) {
        const br = bar.getBoundingClientRect();
        const barCenterX = br.left + br.width / 2;
        const barHeight = Math.max(32, br.height - 4);
        const halfSpan = br.width * 0.58 + coinRadiusPx * 0.9;
        const dx = x - barCenterX;
        const absDx = Math.abs(dx);
        if (absDx < halfSpan) {
          const u = dx / halfSpan; // -1 .. +1
          const bell = 0.5 * (1 + Math.cos(Math.PI * u));
          const localLift = (barHeight + 12) * Math.pow(bell, 0.86);
          if (localLift > humpLift) {
            humpLift = localLift;
            slopeTilt = Math.sin(Math.PI * u) * 0.24;
          }
          bar.style.filter = `brightness(${1 + bell * 0.24}) drop-shadow(0 6px 16px rgba(255,201,64,${0.32 + bell * 0.48}))`;
        } else {
          bar.style.filter = '';
        }
      }

      targetX = x;
      targetY = Math.min(vh - coinRadiusPx - 10, baseLineY + graphWave - coinRadiusPx * 0.65 - humpLift);
      sizePx = rollSize + (humpLift > 12 ? 6 : 0);
      rotY = slopeTilt * 1.35 + Math.cos(safetyProgress * Math.PI * 4) * 0.2;
      rotX = slopeTilt * -0.4;
      rotZ = -(distMoved / coinRadiusPx);
    } else if (mobileSafetyActive && safetyRect) {
      // PHASE 3 (Mobile): Same graph-type up-and-down coin wave as user scrolls through Trust & Safety!
      const mp = clamp01((vh * 0.72 - safetyRect.top) / Math.max(1, safetyRect.height + vh * 0.2));
      const startX = vw * 0.14;
      const endX = vw * 0.86;
      const x = lerp(startX, endX, mp);
      const coinRadiusPx = rollSize / 2;
      const waveY =
        Math.sin(mp * Math.PI * 3.5 - 0.5) * (vh * 0.08) +
        Math.cos(mp * Math.PI * 7.0) * 14 +
        (mp - 0.5) * -(vh * 0.06);

      targetX = x;
      targetY = Math.max(vh * 0.22, Math.min(vh - coinRadiusPx - 18, vh * 0.64 + waveY));
      sizePx = rollSize * 0.88;
      rotY = Math.sin(mp * Math.PI * 4) * 0.65;
      rotZ = -(mp * vw * 0.9 / Math.max(1, coinRadiusPx));
    } else if (heroR && cardR && cardR.y > vh * 0.18) {
      // PHASE 1 & 2: Hero -> Middle Card!
      // When card is near center of viewport (0.38..0.68), coin sits DEAD CENTER upright in the card!
      const startY = heroR.y;
      const p = clamp01((vh * 0.96 - cardR.y) / (vh * 0.44));
      const e = smoothstep(p);

      targetX = lerp(heroR.x, cardR.x, e);
      targetY = lerp(startY, cardR.y, e);
      sizePx = lerp(heroSize, cardSize, e);

      // Clean single vertical flip mid-flight; lands 100% upright facing forward at p = 1
      rotY = Math.sin(e * Math.PI) * Math.PI;
      if (p < 0.05) {
        // Sequential hero reveal right after the 4 gold biscuits finish stacking
        const intro = clamp01(heroCoinIntro.progress);
        const introDrop = (1 - intro) * -72;
        sizePx *= Math.max(0.001, intro);
        targetY += introDrop + Math.sin(t * 2.1) * 5 * intro;
        rotY += (1 - intro) * Math.PI * 1.1;
      }
    } else {
      // PHASE 4: Travel smoothly between non-phone sections; tuck aside while the phone holds the baton!
      const scrollFrac = clamp01(window.scrollY / docMax);
      targetX = vw * 0.5 + Math.sin(scrollFrac * Math.PI * 4) * (vw * 0.045);
      targetY = vh * 0.46 + Math.sin(scrollFrac * Math.PI * 5) * (vh * 0.07);
      sizePx = phoneBatonActive ? 0.01 : travelSize;
      rotY = scrollFrac * Math.PI * 8;
      rotZ = Math.sin(scrollFrac * Math.PI * 4) * 0.16;
    }

    const wp = worldFromViewport(targetX, targetY);
    coinGroup.position.copy(wp);
    coinGroup.scale.setScalar(scaleForPixels(sizePx));
    coinGroup.rotation.set(rotX, rotY, rotZ);
    renderer.render(scene, camera);
  };

  const renderLoop = () => {
    updateCoinFromDOM();
    rafId = requestAnimationFrame(renderLoop);
  };

  // Load user's real KuberanGold coin texture
  const loader = new THREE.TextureLoader();
  loader.load(
    '/images/kuberangold-coin.webp',
    (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 4;
      faceMat.map = texture;
      faceMat.needsUpdate = true;

      // Hide static fallbacks cleanly once WebGL coin is live
      if (heroFallback) heroFallback.style.opacity = '0';
      if (cardFallback) cardFallback.style.opacity = '0';
      if (footerFallback) footerFallback.style.opacity = '0';

      coinReady = true;
      updateCoinFromDOM();
      renderLoop();
    },
    undefined,
    () => {
      canvas.style.display = 'none';
      if (heroFallback) heroFallback.style.opacity = '1';
      if (cardFallback) cardFallback.style.opacity = '1';
      if (footerFallback) footerFallback.style.opacity = '1';
    }
  );

  // Refresh ScrollTrigger after fonts & images finish loading
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      ScrollTrigger.refresh();
    });
  }
  window.addEventListener('load', () => {
    ScrollTrigger.refresh();
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    setupSafetyPin();
    ScrollTrigger.refresh();
    updateCoinFromDOM();
  });

  window.addEventListener('pagehide', () => {
    cancelAnimationFrame(rafId);
    lenis.destroy();
    pmrem.dispose();
    renderer.dispose();
  });
}
