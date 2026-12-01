import { t, toggleLanguage, getCurrentLanguage, translatePage } from "../i18n/i18n.js";

export function renderNavbar() {
  return `
    <header class="app-sticky app-shadow">
      <nav class="navbar" role="navigation" aria-label="main navigation">
        <div class="container">
          <div class="navbar-brand">
            <a class="navbar-item has-text-weight-bold is-uppercase app-logo" href="#/overview">
              <figure class="image"><span class="hiimori-logo">Х</span></figure>
              <p><span class="is-hidden-mobile">${t("ХИЙМОРЬ")}</span> ${t("Орон нутгийн ачаа тээш")}</p>
            </a>
            <a class="navbar-burger" role="button" aria-expanded="false" data-target="topNavbar">
              <span aria-hidden="true"></span>
              <span aria-hidden="true"></span>
              <span aria-hidden="true"></span>
              <span aria-hidden="true"></span>
            </a>
          </div>

          <div class="navbar-menu has-text-weight-semibold has-text-centered" id="topNavbar">
            <div class="navbar-start app-top-navbar-right">
              <a class="navbar-item" href="#/overview">
                <span class="icon has-text-warning">
                  <i class="fas fa-circle-question"></i>
                </span>
                <span>${t("Тойм")}</span>
              </a>
              <a class="navbar-item" href="#/search">
                <span class="icon has-text-primary">
                  <i class="fas fa-search"></i>
                </span>
                <span>${t("Ачаа хайх")}</span>
              </a>
              <a class="navbar-item" href="#/calculation">
                <span class="icon has-text-link">
                  <i class="fas fa-calculator"></i>
                </span>
                <span>${t("Тооцоолуур")}</span>
              </a>
              <a class="navbar-item" href="#/news">
                <span class="icon has-text-info">
                  <i class="fas fa-book"></i>
                </span>
                <span>${t("Тээврийн мэдээ")}</span>
              </a>

              <a class="navbar-item" href="#/contact">
                <span class="icon has-text-danger">
                  <i class="fas fa-address-card"></i>
                </span>
                <span>${t("Холбоо барих")}</span>
              </a>
            </div>

            <div class="navbar-end"><a class="navbar-item" href="#/admin"><span class="icon has-text-primary"><i class="fas fa-box"></i></span><span>Бүртгэл</span></a><button id="logout" class="button is-light is-small" type="button" hidden>Гарах</button>
              <a class="navbar-item" href="#" id="langToggle">${getCurrentLanguage() === "mn" ? "EN" : "MN"}</a>
            </div>
          </div>
        </div>
      </nav>
    </header>
  `;
}

export function initNavbar() {
  const burger = document.querySelector(".navbar-burger");
  const languageToggle = document.getElementById("langToggle");

  if (!burger) return;

  const targetId = burger.dataset.target;
  const menu = document.getElementById(targetId);
  const navLinks = menu?.querySelectorAll(".navbar-item[href^='#/']");

  function openMenu() {
    burger.classList.add("is-active");
    menu?.classList.add("is-active");
    burger.setAttribute("aria-expanded", "true");
  }

  function closeMenu() {
    burger.classList.remove("is-active");
    menu?.classList.remove("is-active");
    burger.setAttribute("aria-expanded", "false");
  }

  function toggleMenu() {
    const isOpen = burger.classList.contains("is-active");
    if (isOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  }

  burger.addEventListener("click", toggleMenu);

  navLinks?.forEach((link) => {
    link.addEventListener("click", () => {
      if (window.innerWidth <= 1023) {
        closeMenu();
      }
    });
  });

  if (languageToggle) {
    languageToggle.addEventListener("click", (event) => {
      event.preventDefault();
      closeMenu();
      toggleLanguage();
      translatePage();
    });
  }

  window.addEventListener("resize", () => {
    if (window.innerWidth > 1023) {
      closeMenu();
    }
  });
}

export function mountNavbar(root) {
  if (!root) return;
  root.innerHTML = renderNavbar();
  initNavbar();
}
