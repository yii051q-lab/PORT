const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

function setYear() {
  const el = document.querySelector("[data-year]");
  if (el) el.textContent = String(new Date().getFullYear());
}

function setupMobileNav() {
  const toggle = document.querySelector("[data-nav-toggle]");
  const nav = document.querySelector("[data-nav]");
  const header = document.querySelector("[data-header]");
  if (!toggle || !nav || !header) return;

  const close = () => {
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "메뉴 열기");
  };

  const open = () => {
    nav.classList.add("is-open");
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "메뉴 닫기");
  };

  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.contains("is-open");
    if (isOpen) close();
    else open();
  });

  // Close on link click (single-page nav)
  nav.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a) return;
    close();
  });

  // Close on outside click
  document.addEventListener("click", (e) => {
    if (!nav.classList.contains("is-open")) return;
    const target = e.target;
    if (target instanceof Node && (nav.contains(target) || toggle.contains(target))) return;
    close();
  });

  // Close on Escape
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    close();
  });

  // If resizing to desktop, ensure nav is not stuck hidden/shown
  const mq = window.matchMedia("(max-width: 720px)");
  const sync = () => {
    if (!mq.matches) {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "메뉴 열기");
    }
  };
  sync();
  mq.addEventListener("change", sync);
}

function setupToast() {
  const toast = document.querySelector("[data-toast]");
  if (!toast) return { show: () => {} };

  let t = null;
  const show = (message) => {
    toast.textContent = message;
    toast.hidden = false;
    toast.style.opacity = "1";
    if (t) window.clearTimeout(t);
    t = window.setTimeout(() => {
      toast.style.opacity = "0";
      window.setTimeout(() => (toast.hidden = true), 180);
    }, 2600);
  };

  return { show };
}

function validateEmail(value) {
  // Simple, practical email check (not RFC-perfect)
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function setupContactForm() {
  const form = document.querySelector("[data-contact-form]");
  if (!form) return;

  const { show } = setupToast();

  const setError = (name, message) => {
    const el = document.querySelector(`[data-error-for="${name}"]`);
    if (el) el.textContent = message || "";
  };

  const getValue = (name) => {
    const el = form.elements.namedItem(name);
    if (el && "value" in el) return String(el.value).trim();
    return "";
  };

  const validate = () => {
    const name = getValue("name");
    const email = getValue("email");
    const message = getValue("message");

    let ok = true;
    if (name.length < 2) {
      setError("name", "이름은 2자 이상 입력해 주세요.");
      ok = false;
    } else setError("name", "");

    if (!validateEmail(email)) {
      setError("email", "올바른 이메일을 입력해 주세요.");
      ok = false;
    } else setError("email", "");

    if (message.length < 10) {
      setError("message", "메시지는 10자 이상 입력해 주세요.");
      ok = false;
    } else setError("message", "");

    return ok;
  };

  // Live validation on blur
  ["name", "email", "message"].forEach((n) => {
    const el = form.elements.namedItem(n);
    if (el) el.addEventListener("blur", validate);
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validate()) {
      show("입력값을 확인해 주세요.");
      return;
    }

    const name = getValue("name");
    form.reset();
    ["name", "email", "message"].forEach((n) => setError(n, ""));
    show(`${name}님, 메시지가 준비되었습니다. (데모: 실제 전송은 연결되어 있지 않아요)`);
  });
}

function animateCounters() {
  const counters = $$("[data-counter]");
  if (!counters.length) return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced) {
    counters.forEach((el) => (el.textContent = el.getAttribute("data-to") || "0"));
    return;
  }

  const run = (el) => {
    const to = Number(el.getAttribute("data-to") || "0");
    const start = 0;
    const duration = 720;
    const startAt = performance.now();

    const tick = (now) => {
      const t = Math.min(1, (now - startAt) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(start + (to - start) * eased));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        run(entry.target);
        io.unobserve(entry.target);
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach((el) => io.observe(el));
}

setYear();
setupMobileNav();
setupContactForm();
animateCounters();

