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

    document.addEventListener("pointermove", (e) => {
      const now = performance.now();
      if (now - lastSpawn > 32) {
        spawnCrystal(e.clientX, e.clientY);
        lastSpawn = now;
      }
    }, { passive: true });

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

  // 4. 3D borító-dőlés + fóliacsillogás
  function init3DCovers() {
    document.addEventListener("pointermove", (e) => {
      const card = e.target.closest(".shelf-cover");
      if (!card) return;
      let glare = card.querySelector(".foil-glare");
      if (!glare) {
        glare = document.createElement("div");
        glare.className = "foil-glare";
        card.appendChild(glare);
      }
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rotY = (px - 0.5) * 18;
      const rotX = (0.5 - py) * 18;

      card.classList.add("is-tilting");
      card.style.setProperty("--gx", `${Math.round(px * 100)}%`);
      card.style.setProperty("--gy", `${Math.round(py * 100)}%`);
      card.style.transform = `perspective(700px) translateY(-10px) rotateX(${rotX.toFixed(1)}deg) rotateY(${rotY.toFixed(1)}deg) scale(1.04)`;
    }, { passive: true });

    document.addEventListener("pointerout", (e) => {
      const card = e.target.closest(".shelf-cover");
      if (!card) return;
      if (e.relatedTarget && card.contains(e.relatedTarget)) return;
      card.classList.remove("is-tilting");
      card.style.transform = "";
    });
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
