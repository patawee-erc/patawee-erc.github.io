// motion.js — แอนิเมชันเสริมของ Photo Booth
(() => {
    const style = document.createElement("style");
    style.textContent = `
        /* ================= MOTION ================= */
        :root { --ease-out: cubic-bezier(.22,1,.36,1); --ease-spring: cubic-bezier(.34,1.56,.64,1); }

        button, .btn-secondary-lg, .btn-settings-top {
            transition: transform .25s var(--ease-spring), background-color .25s, color .25s,
                border-color .25s, box-shadow .25s, opacity .25s, filter .2s;
        }
        button:active:not(:disabled), .btn-secondary-lg:active { transition-duration: .08s; }
        .btn-settings-top svg { transition: transform .6s var(--ease-out); }
        .btn-settings-top:active svg { transform: rotate(90deg); }
        @media (hover: hover) {
            button:hover:not(:disabled), .btn-secondary-lg:hover { filter: brightness(1.1); }
            .btn-settings-top:hover svg { transform: rotate(90deg); }
        }
        input, select, textarea { transition: border-color .2s, box-shadow .2s; }
        input[type="text"]:focus, textarea:focus, select:focus { outline: none; border-color: #fff; box-shadow: 0 0 0 3px rgba(255,255,255,.18); }
        button { position: relative; overflow: hidden; }
        .ripple { position: absolute; border-radius: 50%; background: currentColor; opacity: .25; pointer-events: none; }

        /* เข้าหน้าจอครั้งแรก */
        header { animation: dropIn .6s var(--ease-out) backwards; }
        .stage-wrap { animation: zoomIn .7s var(--ease-out) .08s backwards; }
        .touch-dock > .dock-group, .action-stack { animation: riseIn .6s var(--ease-out) backwards; }
        .touch-dock > .dock-group:nth-of-type(2) { animation-delay: .15s; }
        .touch-dock > .dock-group:nth-of-type(3) { animation-delay: .23s; }
        .action-stack { animation-delay: .31s; }

        /* กระดาษ กล้อง และผลถ่าย */
        .photo-slot { transition: top .2s var(--ease-out), left .2s var(--ease-out), width .2s var(--ease-out), height .2s var(--ease-out); }
        .photo-slot video { transition: filter .45s ease; }
        .stage-wrap.is-preview .captured-paper { animation: paperDrop .7s var(--ease-out); }

        /* ปุ่มปริ้นเรียกความสนใจเมื่อพร้อม */
        .btn-print:not(:disabled) { animation: readyPulse 1.8s ease-out .5s 3; }

        /* หน้าต่างตั้งค่า เปิด-ปิดแบบนุ่มนวล */
        .modal-backdrop { display: flex; visibility: hidden; opacity: 0; transition: opacity .3s ease, visibility 0s .3s; }
        .modal-backdrop.open { visibility: visible; opacity: 1; transition: opacity .3s ease; }
        .modal-box { transform: translateY(32px) scale(.96); transition: transform .3s var(--ease-out); }
        .modal-backdrop.open .modal-box { transform: none; transition-duration: .45s; }
        .modal-body { scroll-behavior: smooth; }

        @keyframes dropIn { from { opacity: 0; transform: translateY(-100%); } }
        @keyframes zoomIn { from { opacity: 0; transform: scale(.96); } }
        @keyframes riseIn { from { opacity: 0; transform: translateY(20px); } }
        @keyframes paperDrop { from { opacity: 0; transform: translateY(-4%) rotate(-2.5deg) scale(1.06); } }
        @keyframes readyPulse { from { box-shadow: 0 0 0 0 rgba(34,197,94,.7); } to { box-shadow: 0 0 0 16px rgba(34,197,94,0); } }

        @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; transition: none !important; } }
`;
    document.head.appendChild(style);

    const countdownOverlay = document.getElementById("countdownOverlay");
    const templateImgEl = document.getElementById("templateImg");
    const paperStage = document.getElementById("paperStage");

    // ================= MOTION =================
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    function animateEl(el, frames, options) {
      if (!reduceMotion.matches && el.animate) return el.animate(frames, options);
      return null;
    }

    // ตัวเลขนับถอยหลังเด้งทุกวินาที
    new MutationObserver(() => {
      if (!countdownOverlay.classList.contains("active")) return;
      const n = document.createElement("span");
      n.textContent = countdownOverlay.textContent.trim();
      // แทนด้วย span โดยไม่ให้ observer วนซ้ำ
      if (countdownOverlay.firstElementChild) return;
      countdownOverlay.replaceChildren(n);
      animateEl(n, [
        { transform: "scale(1.8)", opacity: 0 },
        { transform: "scale(1)", opacity: 1, offset: 0.35 },
        { transform: "scale(.85)", opacity: 0.4 }
      ], { duration: 1000, easing: "cubic-bezier(.22,1,.36,1)", fill: "forwards" });
    }).observe(countdownOverlay, { childList: true, attributes: true, attributeFilter: ["class"] });

    // กระดาษเฟดเข้าเมื่อเปลี่ยน Template
    templateImgEl.addEventListener("load", () => {
      animateEl(paperStage, [
        { opacity: 0, transform: "translateY(14px) scale(.98)" },
        { opacity: 1, transform: "none" }
      ], { duration: 450, easing: "cubic-bezier(.22,1,.36,1)" });
    });

    // Ripple ตรงจุดที่แตะ
    document.addEventListener("pointerdown", (e) => {
      const btn = e.target.closest("button");
      if (!btn || btn.disabled || reduceMotion.matches) return;
      const r = btn.getBoundingClientRect();
      const size = Math.max(r.width, r.height) * 2;
      const dot = document.createElement("span");
      dot.className = "ripple";
      dot.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
      btn.appendChild(dot);
      const a = animateEl(dot, [{ transform: "scale(0)", opacity: 0.3 }, { transform: "scale(1)", opacity: 0 }], { duration: 550, easing: "ease-out" });
      if (a) a.onfinish = () => dot.remove(); else dot.remove();
    });
})();
