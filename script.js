"use strict";

const hero = document.querySelector(".hero");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (hero) {
  const heroBackgroundStyles = document.createElement("style");
  heroBackgroundStyles.textContent = `
    .hero {
      position: relative;
      isolation: isolate;
      overflow: hidden;
    }
    .hero::before {
      position: absolute;
      z-index: 1;
      inset: 0;
      background: linear-gradient(90deg, rgba(249, 246, 239, .76), rgba(249, 246, 239, .60));
      content: "";
      pointer-events: none;
    }
    .hero-video-background {
      position: absolute;
      z-index: 0;
      inset: 0;
      overflow: hidden;
      background: #70404a url("pmkri-makassar.webp") center / cover no-repeat;
      pointer-events: none;
      filter: saturate(1.08) contrast(1.06);
    }
    .hero-video-background iframe {
      position: absolute;
      top: 50%;
      left: 50%;
      width: max(100%, 177.78vh);
      height: max(100%, 56.25vw);
      border: 0;
      /* Hindari zoom tambahan agar video latar tidak terlalu memenuhi layar. */
      transform: translate(-50%, -50%) scale(1);
      filter: contrast(1.08) saturate(1.06) brightness(1.04);
      pointer-events: none;
    }
    .hero-layout,
    .hero > .identity-bar {
      position: relative;
      z-index: 2;
    }
    .hero .hero-layout { grid-template-columns: minmax(0, 1fr); }
    .hero .hero-figure { display: none; }
    .hero .hero-copy {
      width: min(100%, 1100px);
      margin-inline: auto;
      text-align: center;
    }
    .hero-title-lockup {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: clamp(18px, 3vw, 42px);
      margin: 0 auto;
    }
    .hero-branch-logo {
      display: block;
      width: clamp(82px, 12vw, 156px);
      height: clamp(82px, 12vw, 156px);
      flex: 0 0 auto;
      object-fit: contain;
    }
    .hero .hero-eyebrow { justify-content: center; margin-inline: auto; }
    .hero h1.hero-title {
      color: #ffdf00;
      font-size: clamp(2.6rem, 6.4vw, 6.2rem);
      line-height: .98;
      letter-spacing: .005em;
      text-align: left;
      text-shadow: 0 3px 24px rgba(0, 0, 0, .36);
    }
    .hero h1.hero-title em {
      display: block;
      margin-top: .08em;
      color: #2e9b4b;
      font-style: normal;
    }
    .hero .hero-description { max-width: 39rem; margin: 18px auto 0; }
    .hero .hero-actions { justify-content: center; }
    /* Bar identitas lebih ringkas dan seimbang pada bagian bawah Beranda. */
    .hero .identity-layout {
      grid-template-columns: minmax(220px, .72fr) minmax(0, 1.28fr);
      align-items: stretch;
    }
    .hero .identity-date,
    .hero .identity-values {
      padding-block: 17px;
    }
    .hero .identity-date { align-self: center; }
    .hero .identity-values { padding-left: clamp(18px, 3vw, 42px); }
    @media (max-width: 840px) {
      .hero::before { background: rgba(249, 246, 239, .84); }
      .hero .identity-layout { grid-template-columns: .76fr 1.24fr; }
      .hero .identity-values { padding-left: 20px; }
    }
    @media (max-width: 560px) {
      .hero-title-lockup { gap: 12px; }
      .hero-branch-logo { width: clamp(64px, 20vw, 84px); height: clamp(64px, 20vw, 84px); }
      .hero h1.hero-title { font-size: clamp(2rem, 8.5vw, 3rem); }
      .hero .identity-layout { grid-template-columns: 1fr; }
      .hero .identity-date,
      .hero .identity-values { padding-block: 14px; }
      .hero .identity-values { padding-left: 0; }
    }
    @media (prefers-reduced-motion: reduce) {
      .hero::before { background: rgba(249, 246, 239, .9); }
    }
  `;
  document.head.append(heroBackgroundStyles);

  const heroCopy = hero.querySelector(".hero-copy");
  const heroHeading = hero.querySelector(".hero-copy h1");
  if (heroCopy && heroHeading) {
    heroHeading.classList.add("hero-title");
    if (!hero.querySelector(".hero-title-lockup")) {
      const lockup = document.createElement("div");
      lockup.className = "hero-title-lockup";
      const branchLogo = document.createElement("img");
      branchLogo.className = "hero-branch-logo";
      branchLogo.src = "logo.jpg.png";
      branchLogo.alt = "Logo PMKRI Cabang Makassar";
      branchLogo.width = 150;
      branchLogo.height = 150;
      // Insert the wrapper before moving the heading into it; inserting relative
      // to the heading after moving it caused a DOM exception and stopped script.js.
      heroCopy.insertBefore(lockup, heroHeading);
      lockup.append(branchLogo, heroHeading);
    }
  }

  if (!prefersReducedMotion.matches) {
    const videoBackground = document.createElement("div");
    videoBackground.className = "hero-video-background";
    videoBackground.setAttribute("aria-hidden", "true");

    const videoFrame = document.createElement("iframe");
    videoFrame.src = "https://www.youtube-nocookie.com/embed/gI_9En-h5qs?autoplay=1&mute=1&controls=0&loop=1&playlist=gI_9En-h5qs&playsinline=1&rel=0&modestbranding=1&vq=hd1080";
    videoFrame.title = "Video latar PMKRI Makassar";
    videoFrame.tabIndex = -1;
    videoFrame.setAttribute("allow", "autoplay; encrypted-media; picture-in-picture");
    videoFrame.setAttribute("loading", "eager");
    videoFrame.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
    videoBackground.append(videoFrame);
    hero.prepend(videoBackground);
  }
}

// Keep each navigation destination in its own scrollable viewport. Scrolling
// stays within the current page; only a navigation click changes the page.
const pageNavigationStyles = document.createElement("style");
pageNavigationStyles.textContent = `
  html.has-js,
  html.has-js body {
    height: 100%;
    overflow: hidden;
  }
  html.has-js body {
    height: 100vh;
    height: 100dvh;
  }
  html.has-js .site-header { flex: 0 0 auto; }
  html.has-js main#konten {
    flex: 1 1 auto;
    min-height: 0;
    overflow: hidden;
  }
  html.has-js main#konten > section:not([hidden]) {
    display: block;
    height: 100%;
    min-height: 0;
    overflow-x: hidden;
    overflow-y: auto;
    overscroll-behavior-y: contain;
    scrollbar-gutter: stable;
  }
`;
document.head.append(pageNavigationStyles);

const header = document.querySelector(".site-header");
const menuButton = document.querySelector(".nav-toggle");
const mobile = window.matchMedia("(max-width: 840px)");
const navLinks = [...document.querySelectorAll(".nav-links a")];
const sections = new Map(
  navLinks.map((link) => [link.hash, document.querySelector(link.hash)]),
);
const tabList = document.querySelector("[data-about-tabs]");
const tabs = tabList ? [...tabList.querySelectorAll("button")] : [];
const panels = tabs.map((tab) => document.getElementById(tab.dataset.panel));
const pageFooter = document.querySelector(".site-footer");
const headerCta = document.querySelector(".button-header[href='#kontak']");

function setMenuOpen(open) {
  if (menuButton) menuButton.setAttribute("aria-expanded", String(open));
}

if (menuButton) {
  menuButton.addEventListener("click", () => {
    setMenuOpen(menuButton.getAttribute("aria-expanded") !== "true");
  });
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && mobile.matches && menuButton && menuButton.getAttribute("aria-expanded") === "true") {
    setMenuOpen(false);
    menuButton.focus();
  }
});

function selectTab(selected) {
  tabs.forEach((tab, index) => {
    const active = selected === index;
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
    panels[index].hidden = !active;
  });
}

function changeTab(index) {
  selectTab(index);
  const hash = "#" + panels[index].id;
  if (location.hash !== hash) history.replaceState(null, "", hash);
}

function updateResponsiveControls() {
  setMenuOpen(false);
  if (tabList) tabList.setAttribute("aria-orientation", mobile.matches ? "horizontal" : "vertical");
}

if (tabList) {
  tabList.setAttribute("role", "tablist");
  updateResponsiveControls();
  mobile.addEventListener("change", updateResponsiveControls);
}

if (tabs.length) {
  tabs.forEach((tab, index) => {
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", panels[index].id);
    panels[index].setAttribute("role", "tabpanel");
    panels[index].setAttribute("aria-labelledby", tab.id);
    panels[index].tabIndex = 0;
    tab.addEventListener("click", () => changeTab(index));
  });

  tabList.addEventListener("keydown", (event) => {
    const current = tabs.indexOf(event.target);
    if (current < 0) return;

    const previous = mobile.matches ? "ArrowLeft" : "ArrowUp";
    const next = mobile.matches ? "ArrowRight" : "ArrowDown";
    let selected;
    switch (event.key) {
      case previous: selected = (current - 1 + tabs.length) % tabs.length; break;
      case next: selected = (current + 1) % tabs.length; break;
      case "Home": selected = 0; break;
      case "End": selected = tabs.length - 1; break;
      default: return;
    }

    event.preventDefault();
    changeTab(selected);
    tabs[selected].focus();
  });
}

function renderPage(focusHeading = false) {
  const panelIndex = panels.findIndex((panel) => "#" + panel.id === location.hash);
  const requested = panelIndex >= 0 ? "#tentang" : location.hash;
  const active = sections.has(requested) ? requested : "#beranda";
  const activeSection = sections.get(active);

  sections.forEach((section, hash) => { section.hidden = hash !== active; });
  navLinks.forEach((link) => {
    if (link.hash === active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  if (active === "#tentang") selectTab(Math.max(0, panelIndex));
  if (pageFooter) activeSection.append(pageFooter);
  activeSection.scrollTop = 0;
  setMenuOpen(false);

  if (focusHeading) {
    const heading = activeSection.querySelector("h1, h2");
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
}

document.addEventListener("click", (event) => {
  if (header && !header.contains(event.target)) setMenuOpen(false);
  if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

  const link = event.target.closest('a[href^="#"]');
  if (!link) return;
  const destination = link.hash;
  if (destination === "#konten") {
    event.preventDefault();
    document.getElementById("konten").focus();
    return;
  }
  if (!sections.has(destination) && !panels.some((panel) => "#" + panel.id === destination)) return;

  event.preventDefault();
  if (location.hash !== destination) history.pushState(null, "", destination);
  renderPage(true);
});

if (headerCta) {
  headerCta.addEventListener("click", (event) => {
    const dest = document.getElementById("kontak");
    if (!dest) return;

    event.preventDefault();
    if (location.hash !== "#kontak") history.pushState(null, "", "#kontak");
    renderPage(true);
    requestAnimationFrame(() => {
      dest.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

document.documentElement.classList.add("has-js");
if (menuButton) menuButton.hidden = false;
if (tabList) tabList.hidden = false;
renderPage();
window.addEventListener("hashchange", () => renderPage(true));

const boardSearch = document.getElementById("cari-pengurus");
const boardGrid = document.getElementById("daftar-pengurus");
const boardCards = [...document.querySelectorAll("#daftar-pengurus > .board-card")].map((card) => ({
  card,
  text: [...card.querySelectorAll("h3, p")].map((element) => element.textContent).join(" ").toLocaleLowerCase("id"),
}));
const emptyBoard = document.querySelector("[data-board-empty]");
const boardStatus = document.querySelector("[data-board-status]");

if (boardGrid && boardSearch && emptyBoard && boardStatus) {
  document.querySelector("[data-board-filter]").hidden = false;
  const filterBoard = () => {
    const search = boardSearch.value.trim().toLocaleLowerCase("id");
    const words = search.split(/\s+/).filter(Boolean);
    let matches = 0;
    boardCards.forEach(({ card, text }) => {
      const visible = words.every((word) => text.includes(word));
      card.hidden = !visible;
      if (visible) matches += 1;
    });
    boardGrid.classList.toggle("is-filtered", words.length > 0);
    boardGrid.hidden = matches === 0;
    emptyBoard.hidden = matches > 0;
    boardStatus.textContent = search ? matches + " pengurus ditemukan." : "";
  };
  boardSearch.addEventListener("input", filterBoard);
  boardSearch.addEventListener("search", filterBoard);
  filterBoard();
}

const copyAddress = document.querySelector("[data-copy-address]");
const address = document.getElementById("alamatPMKRI");
const copyStatus = document.querySelector("[data-copy-status]");
if (copyAddress && address && copyStatus) {
  copyAddress.hidden = false;

  copyAddress.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(address.textContent.trim());
      copyStatus.textContent = "Alamat berhasil disalin.";
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(address);
      selection.removeAllRanges();
      selection.addRange(range);
      copyStatus.textContent = "Alamat dipilih. Gunakan perintah Salin di perangkat Anda.";
    }
  });
}

const messageForm = document.getElementById("form-pesan");
const messageStatus = document.querySelector("[data-message-status]");
const followupLink = document.querySelector("[data-whatsapp-followup]");
const whatsappLink = document.getElementById("whatsapp-pmkri");
if (messageForm && whatsappLink) {
  messageForm.hidden = false;

  messageForm.addEventListener("input", (event) => {
    event.target.setCustomValidity("");
    if (followupLink) {
      followupLink.hidden = true;
      followupLink.removeAttribute("href");
    }
    if (messageStatus) messageStatus.textContent = "";
  });

  messageForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const fields = new FormData(messageForm);
    const name = fields.get("nama").trim();
    const email = fields.get("email").trim();
    const message = fields.get("pesan").trim();

    if (!name || !message) {
      const field = messageForm.elements.namedItem(name ? "pesan" : "nama");
      field.setCustomValidity(name ? "Tulis pesan yang ingin dikirim." : "Isi nama Anda.");
      field.reportValidity();
      return;
    }

    const url = new URL(whatsappLink.href);
    url.searchParams.set("text", [
      "Halo PMKRI Makassar,",
      "",
      "Nama: " + name,
      "Email: " + email,
      "",
      "Pesan:",
      message,
    ].join("\n"));

    if (followupLink) {
      followupLink.href = url.href;
      followupLink.hidden = false;
    }
    if (messageStatus) messageStatus.textContent = "Pesan siap. Lanjutkan pengiriman di WhatsApp.";
    window.open(url.href, "_blank", "noopener,noreferrer");
  });
}
