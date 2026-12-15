import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

document.addEventListener("DOMContentLoaded", () => {
  const selectedCategories = new Set(["tout"]);
  let selectedFormat = "all";
  let searchText = "";
  let currentPage = 1;

  const burgerMenu = document.getElementById("burger-menu");
  const burgerOpen = document.querySelector(".btn-burger-open");
  const burgerClose = document.querySelector(".btn-burger-close");

  function closeBurger() {
    if (!burgerMenu) return;
    burgerMenu.classList.remove("open");
    document.body.style.overflow = "";
  }

  if (burgerOpen && burgerMenu) {
    burgerOpen.addEventListener("click", () => {
      burgerMenu.classList.add("open");
      document.body.style.overflow = "hidden";
    });
  }

  if (burgerClose) {
    burgerClose.addEventListener("click", closeBurger);
  }

  if (burgerMenu) {
    burgerMenu.addEventListener("click", (event) => {
      if (event.target === burgerMenu) closeBurger();
    });
    burgerMenu.querySelectorAll(".burger-link").forEach((link) => {
      link.addEventListener("click", closeBurger);
    });
  }

  const discoverCards = document.querySelectorAll(".discover-card");
  const emptyMessage = document.querySelector(".discover-empty");

  function filterCards() {
    let visibleCount = 0;

    discoverCards.forEach((card) => {
      const cat = card.dataset.category || "";
      const fmt = card.dataset.format || "";
      const text = `${card.textContent} ${cat} ${fmt}`.toLowerCase();

      const matchCat =
        selectedCategories.has("tout") || selectedCategories.has(cat);
      const matchFmt = selectedFormat === "all" || selectedFormat === fmt;
      const matchSearch = !searchText || text.includes(searchText);

      const show = matchCat && matchFmt && matchSearch;
      card.classList.toggle("hidden", !show);
      if (show) visibleCount += 1;
    });

    if (emptyMessage) {
      emptyMessage.classList.toggle("visible", visibleCount === 0);
    }
  }

  const searchForms = document.querySelectorAll(".search-box");
  const searchInputs = document.querySelectorAll(".search-input");
  const allCards = Array.from(document.querySelectorAll(".card-article"));

  function syncSearch(value) {
    searchText = value.trim().toLowerCase();

    searchForms.forEach((form) => {
      const input = form.querySelector(".search-input");
      if (input && input.value !== value) input.value = value;
      form.classList.toggle("has-text", value.length > 0);
    });

    const found = allCards
      .filter((card) => {
        const text =
          `${card.textContent} ${card.dataset.category || ""} ${card.dataset.format || ""}`.toLowerCase();
        return !searchText || text.includes(searchText);
      })
      .map((card) => card.querySelector("h3")?.textContent.trim());

    console.log("Recherche:", value.trim(), "-> trouvés:", found);
    filterCards();
  }

  searchForms.forEach((form) => {
    const input = form.querySelector(".search-input");
    const clearBtn = form.querySelector(".search-clear");

    if (input) {
      input.addEventListener("input", () => syncSearch(input.value));
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        syncSearch("");
        if (input) input.focus();
      });
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (input) syncSearch(input.value);
      closeBurger();

      const discover = document.getElementById("a-decouvrir");
      if (discover && searchText) {
        discover.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  const categoryButtons = document.querySelectorAll(".filter-category-pill");

  function updateCategoryButtons() {
    categoryButtons.forEach((btn) => {
      btn.classList.toggle(
        "active",
        selectedCategories.has(btn.dataset.category),
      );
    });
  }

  categoryButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.dataset.category;

      if (cat === "tout") {
        selectedCategories.clear();
        selectedCategories.add("tout");
      } else {
        selectedCategories.delete("tout");
        if (selectedCategories.has(cat)) {
          selectedCategories.delete(cat);
        } else {
          selectedCategories.add(cat);
        }
        if (selectedCategories.size === 0) {
          selectedCategories.add("tout");
        }
      }

      updateCategoryButtons();
      filterCards();
    });
  });

  const formatBars = document.querySelectorAll(".filter-format-bar");

  function updateFormatBars(animate) {
    formatBars.forEach((bar) => {
      const indicator = bar.querySelector(".format-indicator");
      const buttons = Array.from(bar.querySelectorAll(".format-btn"));
      const activeBtn =
        buttons.find((btn) => btn.dataset.format === selectedFormat) ||
        buttons[0];

      buttons.forEach((btn) =>
        btn.classList.toggle("active", btn === activeBtn),
      );
      if (!indicator || !activeBtn || bar.offsetWidth === 0) return;

      const targetX = activeBtn.offsetLeft;

      if (animate && typeof gsap !== "undefined") {
        gsap.to(indicator, { x: targetX, duration: 0.3, ease: "power2.out" });
      } else if (typeof gsap !== "undefined") {
        gsap.set(indicator, { x: targetX });
      } else {
        indicator.style.transform = `translateX(${targetX}px)`;
      }
    });
  }

  formatBars.forEach((bar) => {
    bar.querySelectorAll(".format-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedFormat = btn.dataset.format;
        updateFormatBars(true);
        filterCards();
      });
    });
  });

  updateFormatBars(false);
  window.addEventListener("resize", () => updateFormatBars(false));

  const filterOverlay = document.getElementById("filter-overlay");
  const filterOpen = document.querySelector(".btn-filter");
  const filterClose = document.querySelector(".btn-filter-close");
  const filterApply = document.querySelector(".btn-filter-apply");
  const filterReset = document.querySelector(".btn-filter-reset");

  function closeFilters() {
    if (!filterOverlay) return;
    filterOverlay.classList.remove("open");
    document.body.style.overflow = "";
  }

  if (filterOpen && filterOverlay) {
    filterOpen.addEventListener("click", () => {
      filterOverlay.classList.add("open");
      document.body.style.overflow = "hidden";
      updateFormatBars(false);
    });
  }

  if (filterClose) filterClose.addEventListener("click", closeFilters);
  if (filterApply) {
    filterApply.addEventListener("click", () => {
      filterCards();
      closeFilters();
    });
  }

  if (filterReset) {
    filterReset.addEventListener("click", () => {
      selectedCategories.clear();
      selectedCategories.add("tout");
      selectedFormat = "all";
      updateCategoryButtons();
      updateFormatBars(true);
      filterCards();
    });
  }

  if (filterOverlay) {
    filterOverlay.addEventListener("click", (event) => {
      if (event.target === filterOverlay) closeFilters();
    });
  }

  const counter = document.querySelector(".pagination-counter");
  const prevBtn = document.querySelector(".btn-prev");
  const nextBtn = document.querySelector(".btn-next");

  function updateCounter() {
    if (counter) {
      counter.textContent = `${String(currentPage).padStart(2, "0")} / 06`;
    }
  }

  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      currentPage = currentPage > 1 ? currentPage - 1 : 6;
      updateCounter();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      currentPage = currentPage < 6 ? currentPage + 1 : 1;
      updateCounter();
    });
  }

  const bookmarkBtn = document.querySelector(".btn-bookmark");
  if (bookmarkBtn) {
    bookmarkBtn.addEventListener("click", () => {
      bookmarkBtn.classList.toggle("saved");
    });
  }

  initAnimations();
});

function initAnimations() {
  if (typeof gsap === "undefined") return;
  if (typeof ScrollTrigger !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
  }

  if (document.body.classList.contains("page-home")) {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 78.125rem)", () => {
      const filters = document.querySelectorAll(
        ".filter-pills-desktop .filter-category-pill, .format-bar-desktop .filter-format-bar",
      );
      if (filters.length) {
        gsap.from(filters, {
          opacity: 0,
          x: -20,
          duration: 0.35,
          stagger: 0.03,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: "#a-decouvrir",
            start: "top 88%",
            once: true,
          },
        });
      }
    });
  }

  if (document.body.classList.contains("page-article")) {
    const tl = gsap.timeline({ defaults: { ease: "power2.out" } });

    tl.from(".article-author-anim", {
      opacity: 0,
      y: 12,
      duration: 0.32,
      stagger: 0.06,
      clearProps: "transform,opacity",
    })
      .from(
        ".article-intro-anim",
        {
          opacity: 0,
          y: 14,
          duration: 0.32,
          stagger: 0.05,
          clearProps: "transform,opacity",
        },
        "-=0.1",
      )
      .from(
        ".article-read-also-anim",
        {
          opacity: 0,
          y: 14,
          duration: 0.35,
          clearProps: "transform,opacity",
        },
        "-=0.1",
      );

    document.querySelectorAll(".article-text-anim").forEach((block) => {
      gsap.from(block, {
        opacity: 0,
        y: 14,
        duration: 0.35,
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: block, start: "top 90%", once: true },
      });
    });

    document.querySelectorAll(".article-image-anim").forEach((figure) => {
      gsap.from(figure, {
        opacity: 0,
        y: 18,
        duration: 0.45,
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: figure, start: "top+=100 90%", once: true },
      });
    });
  }

  document.querySelectorAll(".thematic-section").forEach((section) => {
    const tl = gsap.timeline({
      defaults: { ease: "power2.out" },
      scrollTrigger: { trigger: section, start: "top 85%", once: true },
    });

    tl.from(section.querySelector(".thematic-bg"), {
      opacity: 0,
      scale: 1.03,
      duration: 0.35,
      clearProps: "transform,opacity",
    })
      .from(
        section.querySelectorAll(".thematic-intro > *"),
        {
          opacity: 0,
          y: 14,
          duration: 0.3,
          stagger: 0.05,
          clearProps: "transform,opacity",
        },
        "-=0.2",
      )
      .from(
        section.querySelectorAll(".card-article, .thematic-authors"),
        {
          opacity: 0,
          y: 16,
          duration: 0.35,
          stagger: 0.08,
          clearProps: "transform,opacity",
        },
        "-=0.1",
      );
  });
}
