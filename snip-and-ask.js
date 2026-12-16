// ============================================================================
// Snip & Ask Product Page & Synced Preview Iframe Bridge
// ============================================================================
const DODO_CHECKOUT_URL = "https://checkout.dodopayments.com/buy/pdt_0Ntr4BhcvF7wcxPuiA7gc?quantity=1&redirect_url=https://sauravchourasia.me%2Fsnip-and-ask%2Fsuccess%2F&showDiscounts=false";
const SUPPORT_EMAIL = "saurav04042004@gmail.com";
const DISCORD_URL = "https://discord.gg/hUdshmSxET";

const yearEl = document.getElementById("year");
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

// Replay self-snipping Hero animation
const heroSnipSection = document.getElementById("heroSnipSection");
const replayHeroSnipBtn = document.getElementById("replayHeroSnip");
if (heroSnipSection && replayHeroSnipBtn) {
  replayHeroSnipBtn.addEventListener("click", () => {
    heroSnipSection.classList.remove("is-animated");
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        heroSnipSection.classList.add("is-animated");
      });
    });
  });
}

// Mobile nav toggle
const menuBtn = document.getElementById("saMenuBtn");
const nav = document.getElementById("saNav");

if (menuBtn && nav) {
  menuBtn.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    menuBtn.setAttribute("aria-expanded", String(isOpen));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      menuBtn.setAttribute("aria-expanded", "false");
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      nav.classList.remove("is-open");
      menuBtn.setAttribute("aria-expanded", "false");
      menuBtn.focus();
    }
  });
}

// Respect prefers-reduced-motion on autoplaying hero video
const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

function syncReducedMotion(prefersReducedMotion) {
  for (const video of document.querySelectorAll("video[autoplay]")) {
    if (prefersReducedMotion) {
      video.removeAttribute("autoplay");
      video.pause();
    }
  }
}

syncReducedMotion(reducedMotionQuery.matches);
reducedMotionQuery.addEventListener("change", (event) => {
  syncReducedMotion(event.matches);
});

// Checkout CTA handler
const buyBtn = document.getElementById("buyCreditKeyBtn");
const fallbackBox = document.getElementById("checkoutFallback");

if (buyBtn && fallbackBox) {
  const checkoutUrl = DODO_CHECKOUT_URL.trim();

  if (checkoutUrl) {
    buyBtn.removeAttribute("aria-expanded");
    buyBtn.removeAttribute("aria-controls");
  }

  buyBtn.addEventListener("click", () => {
    if (checkoutUrl) {
      window.location.assign(checkoutUrl);
      return;
    }

    const isShown = !fallbackBox.hidden;
    if (isShown) {
      fallbackBox.hidden = true;
      buyBtn.setAttribute("aria-expanded", "false");
      return;
    }

    const lead = document.createElement("strong");
    lead.textContent = "Snip & Ask Key checkout is not live yet. ";

    const bodyText = document.createTextNode(
      "Use Free Guest Mode or BYOK in the extension, or reach out via "
    );

    const emailLink = document.createElement("a");
    emailLink.href = `mailto:${SUPPORT_EMAIL}?subject=Snip%20%26%20Ask%20Key`;
    emailLink.className = "sa-inline-link";
    emailLink.textContent = SUPPORT_EMAIL;

    const midText = document.createTextNode(" or ");

    const discordLink = document.createElement("a");
    discordLink.href = DISCORD_URL;
    discordLink.target = "_blank";
    discordLink.rel = "noopener noreferrer";
    discordLink.className = "sa-inline-link";
    discordLink.textContent = "Discord";

    const endText = document.createTextNode(" for early access.");

    fallbackBox.replaceChildren(lead, bodyText, emailLink, midText, discordLink, endText);
    fallbackBox.hidden = false;
    buyBtn.setAttribute("aria-expanded", "true");
  });
}

// Providers Strip rendered dynamically from extension-sync-data.js
const extData = window.SNIP_ASK_EXTENSION_DATA;
if (extData) {
  initProvidersStrip(extData);
}

function initProvidersStrip(data) {
  const listEl = document.getElementById("providersStripList");
  if (!listEl) return;

  listEl.replaceChildren();
  const invertSet = new Set(["openai", "ollama", "zai"]);

  for (const provider of data.providers) {
    const li = document.createElement("li");
    li.className = "sa-provider-pill";
    if (provider.isManaged) li.classList.add("sa-provider-pill--managed");
    if (provider.id === "groq") li.classList.add("sa-provider-pill--groq");
    if (invertSet.has(provider.id)) li.classList.add("sa-provider-pill--invert");

    if (provider.logoPath) {
      const img = document.createElement("img");
      img.src = encodeURI(provider.logoPath);
      img.alt = "";
      img.width = provider.id === "groq" ? 24 : 16;
      img.height = provider.id === "groq" ? 14 : 16;
      img.loading = "lazy";
      li.appendChild(img);
    }

    const label = document.createElement("span");
    label.textContent = provider.label;
    li.appendChild(label);
    listEl.appendChild(li);
  }
}

// Synced Extension Preview Iframes (Popup <-> Settings)
const popupFrame = document.getElementById("previewPopupFrame");
const settingsFrame = document.getElementById("previewSettingsFrame");

window.addEventListener("message", (event) => {
  const data = event.data;
  if (!data || typeof data !== "object") return;

  window.SnipAskDemoAdapter?.handlePreviewMessage(data);

  if (data.type === "SA_PREVIEW_STORAGE_SYNC") {
    const targetFrame = data.senderView === "settings" ? popupFrame : settingsFrame;
    if (targetFrame?.contentWindow) {
      targetFrame.contentWindow.postMessage(data, "*");
    }
    return;
  }

  if (data.type === "SA_PREVIEW_START_SNIP") {
    return;
  }

  if (data.type === "SA_PREVIEW_RESIZE" && data.view === "popup" && typeof data.height === "number" && data.height > 0) {
    const matchedHeight = `${Math.max(460, Math.ceil(data.height) + 2)}px`;
    if (popupFrame) popupFrame.style.height = matchedHeight;
    if (settingsFrame) settingsFrame.style.height = matchedHeight;
    return;
  }

  if (data.type === "SA_PREVIEW_NAVIGATE" && typeof data.hash === "string") {
    const section = document.querySelector(data.hash);
    if (section) {
      section.scrollIntoView({ behavior: reducedMotionQuery.matches ? "auto" : "smooth" });
    }
  }
});

// Auto Mode Segmented Toggle (BYOK Auto | Guest Auto)
(function initAutoModeTabs() {
  const tablist = document.querySelector('.sa-segmented-toggle[role="tablist"]');
  if (!tablist) return;

  const tabs = Array.from(tablist.querySelectorAll('[role="tab"][data-auto-mode]'));
  const descriptions = Array.from(document.querySelectorAll('[data-auto-desc]'));
  const panels = Array.from(document.querySelectorAll('[data-auto-panel]'));
  if (tabs.length === 0) return;

  function activateMode(mode) {
    for (const tab of tabs) {
      const isSelected = tab.dataset.autoMode === mode;
      tab.setAttribute("aria-selected", String(isSelected));
      tab.tabIndex = isSelected ? 0 : -1;
    }

    for (const desc of descriptions) {
      desc.hidden = desc.dataset.autoDesc !== mode;
    }

    for (const panel of panels) {
      const isMatch = panel.dataset.autoPanel === mode;
      panel.hidden = !isMatch;
      if (isMatch) {
        panel.setAttribute("tabindex", "0");
      } else {
        panel.removeAttribute("tabindex");
      }
    }
  }

  for (const tab of tabs) {
    tab.addEventListener("click", () => {
      activateMode(tab.dataset.autoMode);
    });

    tab.addEventListener("keydown", (event) => {
      const idx = tabs.indexOf(tab);
      if (idx === -1) return;

      let nextIdx = -1;
      if (event.key === "ArrowRight") {
        nextIdx = (idx + 1) % tabs.length;
      } else if (event.key === "ArrowLeft") {
        nextIdx = (idx - 1 + tabs.length) % tabs.length;
      } else if (event.key === "Home") {
        nextIdx = 0;
      } else if (event.key === "End") {
        nextIdx = tabs.length - 1;
      }

      if (nextIdx !== -1) {
        event.preventDefault();
        const nextTab = tabs[nextIdx];
        activateMode(nextTab.dataset.autoMode);
        nextTab.focus();
      }
    });
  }
})();
