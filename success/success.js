const yearEl = document.getElementById("year");
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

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

const params = new URLSearchParams(window.location.search);
const licenseKey = (params.get("license_key") || "").trim();
const status = (params.get("status") || "").trim().toLowerCase();

const successView = document.getElementById("keySuccessView");
const missingView = document.getElementById("keyMissingView");
const keyCodeEl = document.getElementById("licenseKeyCode");
const paymentStatusBadge = document.getElementById("paymentStatusBadge");
const fallbackStatusBadge = document.getElementById("fallbackStatusBadge");
const fallbackMessage = document.getElementById("fallbackMessage");

if (licenseKey && successView && missingView && keyCodeEl) {
  keyCodeEl.textContent = licenseKey;
  if (paymentStatusBadge && status) {
    paymentStatusBadge.textContent =
      status === "succeeded" ? "Payment Succeeded" : `Payment Status: ${status}`;
  }
  successView.hidden = false;
  missingView.hidden = true;
} else if (missingView) {
  if (fallbackStatusBadge && status) {
    fallbackStatusBadge.textContent =
      status === "succeeded" ? "Payment Succeeded" : `Payment Status: ${status}`;
    if (status === "succeeded") {
      fallbackStatusBadge.classList.remove("sa-badge-accent");
      fallbackStatusBadge.classList.add("sa-badge-success");
    } else {
      fallbackStatusBadge.classList.remove("sa-badge-accent");
      fallbackStatusBadge.classList.add("sa-badge-warning");
    }
  }
  if (fallbackMessage && status && status !== "succeeded") {
    fallbackMessage.textContent =
      "Your payment did not return an active license key. If you were charged, please check your confirmation email or billing portal, or contact support below.";
  }
  missingView.hidden = false;
  if (successView) successView.hidden = true;
}

const timers = new WeakMap();
let lastMessage = "";

function report(button, ok) {
  const tip = button.nextElementSibling;
  if (!tip) return;
  clearTimeout(timers.get(button));
  button.removeAttribute("data-copied");
  button.removeAttribute("data-failed");

  let message = ok ? "Copied!" : "Copy failed";
  if (message === lastMessage) message += "\u00A0";
  lastMessage = message;

  tip.textContent = "";
  void button.offsetWidth;
  button.setAttribute(ok ? "data-copied" : "data-failed", "");
  requestAnimationFrame(() => {
    tip.textContent = message;
  });

  timers.set(
    button,
    setTimeout(() => {
      button.removeAttribute("data-copied");
      button.removeAttribute("data-failed");
      tip.textContent = "";
    }, 2000)
  );
}

function legacyCopy(text) {
  const previousFocus = document.activeElement;
  const field = Object.assign(document.createElement("textarea"), { value: text });
  field.setAttribute("readonly", "");
  field.style.cssText = "position:fixed;inset-block-start:0;opacity:0";
  document.body.append(field);
  field.select();
  try {
    return document.execCommand("copy");
  } finally {
    field.remove();
    previousFocus?.focus({ preventScroll: true });
  }
}

async function copy(button, target) {
  const text = target.matches("input, textarea")
    ? target.value
    : target.innerText.trim();
  if (!text) return;

  try {
    await navigator.clipboard.writeText(text);
    report(button, true);
  } catch {
    report(button, legacyCopy(text));
  }
}

if ("CommandEvent" in window) {
  document.addEventListener(
    "command",
    (event) => {
      if (event.command === "--copy" && event.source && event.target) {
        copy(event.source, event.target);
      }
    },
    true
  );
} else {
  document.addEventListener("click", (event) => {
    if (event.defaultPrevented) return;
    const button = event.target.closest('button[command="--copy"]');
    if (!button) return;
    const target = document.getElementById(button.getAttribute("commandfor") || "");
    if (target) copy(button, target);
  });
}
