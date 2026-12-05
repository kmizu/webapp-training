// Mermaid 図をクリックで拡大表示するライトボックス
// MkDocs Material の closed Shadow DOM・非同期描画・instant navigation に完全対応
(function () {
  const MODAL_ID = "mermaid-zoom-modal";
  const STYLE_ID = "mermaid-zoom-inline-style";
  let currentScale = 1;
  let activeEl = null;
  let placeholder = null;

  // extra.css のキャッシュズレでモーダルが崩れないよう、必要最小限のスタイルを自己完結で注入
  function ensureStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      .mermaid-zoom-modal {
        display: none;
        position: fixed;
        inset: 0;
        z-index: 9999;
        align-items: center;
        justify-content: center;
      }
      .mermaid-zoom-modal.is-open { display: flex; }
      .mermaid-zoom-modal__backdrop {
        position: absolute;
        inset: 0;
        background: rgba(10, 14, 20, 0.72);
        backdrop-filter: blur(3px);
      }
      .mermaid-zoom-modal__dialog {
        position: relative;
        z-index: 1;
        width: min(94vw, 1280px);
        max-height: 90vh;
        display: flex;
        flex-direction: column;
        background: var(--md-default-bg-color, #fff);
        color: var(--md-default-fg-color, #111);
        border-radius: 14px;
        border: 1px solid rgba(128, 128, 128, 0.25);
        box-shadow: 0 18px 48px rgba(0, 0, 0, 0.35);
        overflow: hidden;
      }
      .mermaid-zoom-modal__toolbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
        padding: 0.65rem 1rem;
        border-bottom: 1px solid rgba(128, 128, 128, 0.18);
        background: rgba(128, 128, 128, 0.06);
      }
      .mermaid-zoom-modal__hint { font-size: 0.75rem; opacity: 0.78; }
      .mermaid-zoom-modal__controls { display: flex; align-items: center; gap: 0.35rem; }
      .mermaid-zoom-modal__btn {
        border: 1px solid rgba(128, 128, 128, 0.3);
        background: var(--md-default-bg-color, #fff);
        color: var(--md-default-fg-color, #111);
        border-radius: 8px;
        padding: 0.25rem 0.65rem;
        font-size: 0.78rem;
        font-weight: 600;
        cursor: pointer;
      }
      .mermaid-zoom-modal__btn:hover {
        border-color: var(--md-primary-fg-color, #009688);
        color: var(--md-primary-fg-color, #009688);
      }
      .mermaid-zoom-modal__btn--close { margin-left: 0.3rem; }
      .mermaid-zoom-modal__stage {
        overflow: auto;
        padding: 1.75rem;
        display: flex;
        min-height: 360px;
      }
      .mermaid-zoom-modal__canvas {
        width: min(86vw, 1120px);
        margin: auto;
        display: flex;
        justify-content: center;
        transform-origin: top left;
        transition: transform 0.12s ease;
      }
      .mermaid-zoom-modal__canvas .mermaid--zoomed {
        width: 100%;
        margin: 0;
        padding: 1rem;
        border: none;
        background: transparent;
        box-shadow: none;
        cursor: default;
      }
      .mermaid-zoom-modal__canvas .mermaid--zoomed::after { display: none; }
      .mermaid-zoom-placeholder { margin: 1.5rem 0; }
    `;
    document.head.appendChild(style);
  }

  function ensureModal() {
    ensureStyles();
    let modal = document.getElementById(MODAL_ID);
    if (modal) return modal;

    modal = document.createElement("div");
    modal.id = MODAL_ID;
    modal.className = "mermaid-zoom-modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-label", "図の拡大表示");
    modal.innerHTML = `
      <div class="mermaid-zoom-modal__backdrop"></div>
      <div class="mermaid-zoom-modal__dialog">
        <div class="mermaid-zoom-modal__toolbar">
          <span class="mermaid-zoom-modal__hint">スクロールまたはボタンで拡大・縮小 / Esc で閉じる</span>
          <div class="mermaid-zoom-modal__controls">
            <button type="button" class="mermaid-zoom-modal__btn" data-action="zoom-out" aria-label="縮小">−</button>
            <button type="button" class="mermaid-zoom-modal__btn" data-action="reset" aria-label="リセット">100%</button>
            <button type="button" class="mermaid-zoom-modal__btn" data-action="zoom-in" aria-label="拡大">＋</button>
            <button type="button" class="mermaid-zoom-modal__btn mermaid-zoom-modal__btn--close" data-action="close" aria-label="閉じる">✕</button>
          </div>
        </div>
        <div class="mermaid-zoom-modal__stage">
          <div class="mermaid-zoom-modal__canvas"></div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    modal.querySelector(".mermaid-zoom-modal__backdrop").addEventListener("click", closeModal);
    modal.querySelector(".mermaid-zoom-modal__controls").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const action = btn.getAttribute("data-action");
      if (action === "close") closeModal();
      if (action === "zoom-in") setScale(currentScale + 0.25);
      if (action === "zoom-out") setScale(currentScale - 0.25);
      if (action === "reset") setScale(1);
    });

    const stage = modal.querySelector(".mermaid-zoom-modal__stage");
    stage.addEventListener(
      "wheel",
      (e) => {
        if (!modal.classList.contains("is-open")) return;
        e.preventDefault();
        const delta = e.deltaY < 0 ? 0.15 : -0.15;
        setScale(currentScale + delta);
      },
      { passive: false }
    );

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("is-open")) {
        closeModal();
      }
    });

    return modal;
  }

  function setScale(nextScale) {
    currentScale = Math.min(3, Math.max(0.5, Math.round(nextScale * 100) / 100));
    const modal = document.getElementById(MODAL_ID);
    if (!modal) return;
    const canvas = modal.querySelector(".mermaid-zoom-modal__canvas");
    if (canvas) {
      canvas.style.transform = `scale(${currentScale})`;
    }
    const resetBtn = modal.querySelector('[data-action="reset"]');
    if (resetBtn) {
      resetBtn.textContent = `${Math.round(currentScale * 100)}%`;
    }
  }

  function openModal(mermaidEl) {
    if (activeEl) closeModal();

    const modal = ensureModal();
    const canvas = modal.querySelector(".mermaid-zoom-modal__canvas");

    // 元の位置にプレースホルダを残してスクロール位置のガタつきを防ぐ
    placeholder = document.createElement("div");
    placeholder.className = "mermaid-zoom-placeholder";
    placeholder.style.height = `${mermaidEl.offsetHeight}px`;
    mermaidEl.parentNode.insertBefore(placeholder, mermaidEl);

    activeEl = mermaidEl;
    activeEl.classList.add("mermaid--zoomed");
    canvas.innerHTML = "";
    canvas.appendChild(activeEl);

    setScale(1);
    modal.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    const modal = document.getElementById(MODAL_ID);
    if (activeEl && placeholder && placeholder.parentNode) {
      activeEl.classList.remove("mermaid--zoomed");
      placeholder.parentNode.insertBefore(activeEl, placeholder);
      placeholder.remove();
    }
    activeEl = null;
    placeholder = null;
    if (modal) {
      modal.classList.remove("is-open");
    }
    document.body.style.overflow = "";
  }

  // イベント委譲: 非同期レンダリング後・instant navigation 後でも確実に反応する
  document.addEventListener("click", (e) => {
    const mermaidEl = e.target.closest(".md-typeset .mermaid");
    if (!mermaidEl) return;
    if (mermaidEl.classList.contains("mermaid--zoomed")) return;
    openModal(mermaidEl);
  });

  // instant navigation でページ遷移したらモーダルを閉じる
  if (typeof document$ !== "undefined") {
    document$.subscribe(() => {
      if (activeEl) closeModal();
    });
  }
})();
