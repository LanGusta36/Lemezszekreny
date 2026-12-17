(() => {
  // 1. Sarki zúzmara + fejléc jégcsapok beszúrása
  function mountWinterChrome() {
    if (!document.querySelector(".corner-frost")) {
      ["tl", "tr", "bl", "br"].forEach((pos) => {
        const el = document.createElement("div");
        el.className = `corner-frost ${pos}`;
        el.setAttribute("aria-hidden", "true");
        document.body.appendChild(el);
      });
    }
    const header = document.querySelector("header");
    if (header && !header.querySelector(".icicle-header-bar")) {
      const bar = document.createElement("div");
      bar.className = "icicle-header-bar";
      bar.setAttribute("aria-hidden", "true");
      header.appendChild(bar);
    }
  }

  // 2. Jégkristály-csillogás az egér körül (csak télen aktív)
  function initCrystalSparkles() {
    let canvas = document.getElementById("crystalCanvas");
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.id = "crystalCanvas";
      document.body.appendChild(canvas);
    }
    const ctx = canvas.getContext("2d");
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const crystals = [];
    let lastSpawn = 0;

    function spawnCrystal(x, y) {
      if (document.body.dataset.season !== "winter") return;
      crystals.push({
        x: x + (Math.random() - 0.5) * 26,
        y: y + (Math.random() - 0.5) * 26,
        vx: (Math.random() - 0.5) * 0.65,
        vy: Math.random() * 0.45 + 0.15,
        size: Math.random() * 4.5 + 2.5,
        rot: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 0.08,
        life: 1,
      });
      if (crystals.length > 42) crystals.shift();
    }

    document.addEventListener(
      "pointermove",
      (e) => {
        const now = performance.now();
        if (now - lastSpawn > 32) {
          spawnCrystal(e.clientX, e.clientY);
          lastSpawn = now;
        }
      },
      { passive: true }
    );

    function drawCrystal(c) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.globalAlpha = c.life * 0.9;
      ctx.strokeStyle = "#e0f2fe";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        ctx.moveTo(-c.size, 0);
        ctx.lineTo(c.size, 0);
        ctx.rotate(Math.PI / 3);
      }
      ctx.stroke();
      ctx.restore();
    }

    function loop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = crystals.length - 1; i >= 0; i--) {
        const c = crystals[i];
        c.x += c.vx;
        c.y += c.vy;
        c.rot += c.vRot;
        c.life -= 0.025;
        if (c.life <= 0) {
          crystals.splice(i, 1);
        } else {
          drawCrystal(c);
        }
      }
      requestAnimationFrame(loop);
    }
    loop();
  }

  // 3. Gerinc-szétnyílás (Accordion hover)
  function initAccordionSpines() {
    let activeSpine = null;
    const clearClasses = (container) => {
      if (!container) return;
      container.querySelectorAll(".spine-item").forEach((el) => {
        el.classList.remove("acc-active", "acc-left-1", "acc-left-2", "acc-right-1", "acc-right-2");
      });
    };

    document.addEventListener("mouseover", (e) => {
      const spine = e.target.closest(".spine-item");
      if (!spine || spine === activeSpine) return;
      const row = spine.parentElement;
      clearClasses(row);
      activeSpine = spine;
      spine.classList.add("acc-active");

      const prev1 = spine.previousElementSibling;
      const prev2 = prev1 ? prev1.previousElementSibling : null;
      const next1 = spine.nextElementSibling;
      const next2 = next1 ? next1.nextElementSibling : null;

      if (prev1 && prev1.classList.contains("spine-item")) prev1.classList.add("acc-left-1");
      if (prev2 && prev2.classList.contains("spine-item")) prev2.classList.add("acc-left-2");
      if (next1 && next1.classList.contains("spine-item")) next1.classList.add("acc-right-1");
      if (next2 && next2.classList.contains("spine-item")) next2.classList.add("acc-right-2");
    });

    document.addEventListener("mouseout", (e) => {
      const spine = e.target.closest(".spine-item");
      if (!spine) return;
      if (!e.relatedTarget || !e.relatedTarget.closest || !e.relatedTarget.closest(".spine-item")) {
        clearClasses(spine.parentElement);
        activeSpine = null;
      }
    });
  }

  // 4. 3D borító-dőlés + holografikus fóliacsillogás + GSAP
  function ensureFoilLayers(card, isSpecial) {
    if (!card.querySelector(".foil-glare")) {
      const glare = document.createElement("div");
      glare.className = "foil-glare";
      card.appendChild(glare);
    }
    if (isSpecial) {
      card.classList.add("has-foil");
      if (!card.querySelector(".foil-holo")) {
        const holo = document.createElement("div");
        holo.className = "foil-holo";
        card.appendChild(holo);
      }
    }
  }

  function applyTilt(card, px, py, maxAngle, liftPx) {
    const rotY = (px - 0.5) * (maxAngle * 2);
    const rotX = (0.5 - py) * (maxAngle * 2);

    card.classList.add("is-tilting");
    card.style.setProperty("--gx", `${Math.round(px * 100)}%`);
    card.style.setProperty("--gy", `${Math.round(py * 100)}%`);
    card.style.setProperty("--hx", `${((px - 0.5) * 32).toFixed(1)}%`);
    card.style.setProperty("--hy", `${((py - 0.5) * 24).toFixed(1)}%`);

    if (window.gsap) {
      gsap.to(card, {
        duration: 0.25,
        ease: "power2.out",
        transformPerspective: 800,
        rotateX: rotX,
        rotateY: rotY,
        y: liftPx,
        scale: 1.04,
        overwrite: "auto",
      });
    } else {
      card.style.transform = `perspective(800px) translateY(${liftPx}px) rotateX(${rotX.toFixed(1)}deg) rotateY(${rotY.toFixed(1)}deg) scale(1.04)`;
    }
  }

  function resetTilt(card) {
    card.classList.remove("is-tilting");
    if (window.gsap) {
      gsap.to(card, {
        duration: 0.55,
        ease: "power3.out",
        rotateX: 0,
        rotateY: 0,
        y: 0,
        scale: 1,
        overwrite: "auto",
      });
    } else {
      card.style.transform = "";
    }
  }

  function init3DCovers() {
    // Polcon lévő borítók + részletek ablak nagy borítója
    document.addEventListener(
      "pointermove",
      (e) => {
        const card = e.target.closest(".shelf-cover, .detail-cover-3d");
        if (!card) return;

        const isSpecial = card.classList.contains("has-foil") || card.textContent.includes("✨");
        ensureFoilLayers(card, isSpecial);

        const rect = card.getBoundingClientRect();
        const px = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
        const py = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
        const isDetail = card.classList.contains("detail-cover-3d");

        applyTilt(card, px, py, isDetail ? 12 : 10, isDetail ? -4 : -10);
      },
      { passive: true }
    );

    document.addEventListener("pointerout", (e) => {
      const card = e.target.closest(".shelf-cover, .detail-cover-3d");
      if (!card) return;
      if (e.relatedTarget && card.contains(e.relatedTarget)) return;
      resetTilt(card);
    });

    // Automatikusan felkészíti a részletek ablak borítóját, amikor megnyílik
    const detailContent = document.getElementById("detailModalContent");
    if (detailContent) {
      const mo = new MutationObserver(() => {
        const img = detailContent.querySelector("img.w-28, img.sm\\:w-32");
        if (!img || img.parentElement.classList.contains("detail-cover-3d")) return;

        const wrap = document.createElement("div");
        wrap.className = "detail-cover-3d rounded-2xl shrink-0 shadow-2xl border-2 border-amber-800/60";
        img.classList.remove("rounded-2xl", "border-2", "border-amber-800/60", "shadow-2xl");
        img.parentNode.insertBefore(wrap, img);
        wrap.appendChild(img);

        const txt = detailContent.textContent.toLowerCase();
        const isSpecial = /limited|colored|coloured|deluxe|picture disc|splatter|marbled|numbered|180g/.test(txt);
        ensureFoilLayers(wrap, isSpecial);

        if (window.gsap) {
          gsap.from(wrap, {
            duration: 0.55,
            ease: "back.out(1.4)",
            scale: 0.88,
            rotateY: -18,
            opacity: 0.6,
          });
        }
      });
      mo.observe(detailContent, { childList: true });
    }
  }

  // 5. Mozgó hangkar a "Mi pörögjön?" ablakba
  function initMovingTonearm() {
    const spinBox = document.getElementById("spinResultBox");
    if (!spinBox) return;

    const injectTonearm = () => {
      const stage = spinBox.querySelector(".record-grooves")?.parentElement;
      if (!stage || stage.querySelector(".tonearm-wrap")) return;

      const wrap = document.createElement("div");
      wrap.className = "tonearm-wrap";
      wrap.innerHTML = `
        <svg viewBox="0 0 78 126" width="78" height="126" aria-hidden="true">
          <g class="tonearm-pivot">
            <circle cx="58" cy="20" r="11" fill="#292524" stroke="#a8a29e" stroke-width="2"/>
            <circle cx="58" cy="20" r="4" fill="#fbbf24"/>
            <path d="M58 20 L52 74 L30 96" fill="none" stroke="#e7e5e4" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
            <rect x="23" y="92" width="12" height="17" rx="2" transform="rotate(42 29 100)" fill="#f59e0b" stroke="#1c1917" stroke-width="1.5"/>
          </g>
        </svg>
      `;
      stage.appendChild(wrap);
      requestAnimationFrame(() => {
        setTimeout(() => wrap.classList.add("is-playing"), 120);
      });
    };

    const observer = new MutationObserver(injectTonearm);
    observer.observe(spinBox, { childList: true });
    injectTonearm();
  }

  function boot() {
    mountWinterChrome();
    initCrystalSparkles();
    initAccordionSpines();
    init3DCovers();
    initMovingTonearm();
  }

  if (document.readyState === "loading") {
    window.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
