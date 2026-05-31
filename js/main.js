/* ===== Language Switching ===== */
(function() {
  var LANG_KEY = "site-lang";

  function getLang() {
    var stored = localStorage.getItem(LANG_KEY);
    if (stored === "zh" || stored === "en") return stored;
    var browserLang = navigator.language || navigator.userLanguage || "";
    return browserLang.startsWith("zh") ? "zh" : "en";
  }

  function setLang(lang) {
    localStorage.setItem(LANG_KEY, lang);
    applyLang(lang);
  }

  function applyLang(lang) {
    document.querySelectorAll("[data-lang]").forEach(function(el) {
      el.classList.toggle("active", el.getAttribute("data-lang") === lang);
    });
    var btn = document.querySelector(".lang-btn");
    if (btn) {
      btn.textContent = lang === "zh" ? "EN" : "\u4e2d\u6587";
      btn.setAttribute("title", lang === "zh" ? "Switch to English" : "\u5207\u6362\u5230\u4e2d\u6587");
    }
  }

  applyLang(getLang());

  document.addEventListener("click", function(e) {
    if (e.target.closest(".lang-btn")) {
      setLang(getLang() === "zh" ? "en" : "zh");
    }
  });
})();

/* ===== Theme Switching ===== */
(function() {
  var THEME_KEY = "site-theme";
  var root = document.documentElement;

  function getTheme() {
    var stored = localStorage.getItem(THEME_KEY);
    if (stored === "light" || stored === "dark") return stored;
    return "auto";
  }

  function applyTheme(theme) {
    if (theme === "auto") {
      root.removeAttribute("data-theme");
    } else {
      root.setAttribute("data-theme", theme);
    }
    updateThemeIcon();
  }

  function getEffectiveTheme() {
    var stored = localStorage.getItem(THEME_KEY);
    if (stored === "light") return "light";
    if (stored === "dark") return "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function updateThemeIcon() {
    var btn = document.querySelector(".theme-btn");
    if (!btn) return;
    var effective = getEffectiveTheme();
    btn.innerHTML = effective === "dark"
      ? "<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"5\"/><line x1=\"12\" y1=\"1\" x2=\"12\" y2=\"3\"/><line x1=\"12\" y1=\"21\" x2=\"12\" y2=\"23\"/><line x1=\"4.22\" y1=\"4.22\" x2=\"5.64\" y2=\"5.64\"/><line x1=\"18.36\" y1=\"18.36\" x2=\"19.78\" y2=\"19.78\"/><line x1=\"1\" y1=\"12\" x2=\"3\" y2=\"12\"/><line x1=\"21\" y1=\"12\" x2=\"23\" y2=\"12\"/><line x1=\"4.22\" y1=\"19.78\" x2=\"5.64\" y2=\"18.36\"/><line x1=\"18.36\" y1=\"5.64\" x2=\"19.78\" y2=\"4.22\"/></svg>"
      : "<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z\"/></svg>";
  }

  applyTheme(getTheme());

  var mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", function() {
    if (getTheme() === "auto") applyTheme("auto");
  });

  document.addEventListener("click", function(e) {
    if (e.target.closest(".theme-btn")) {
      var states = ["auto", "light", "dark"];
      var current = localStorage.getItem(THEME_KEY) || "auto";
      var idx = states.indexOf(current);
      var next = states[(idx + 1) % 3];
      localStorage.setItem(THEME_KEY, next);
      if (next === "auto") {
        root.removeAttribute("data-theme");
      } else {
        root.setAttribute("data-theme", next);
      }
      updateThemeIcon();
    }
  });
})();

/* ===== Mobile Menu ===== */
(function() {
  document.addEventListener("click", function(e) {
    if (e.target.closest(".menu-toggle")) {
      var links = document.querySelector(".nav-links");
      if (links) links.classList.toggle("open");
    }
    if (e.target.closest(".nav-links a")) {
      var links = document.querySelector(".nav-links");
      if (links) links.classList.remove("open");
    }
  });
})();

/* ===== Navigation Highlight ===== */
(function() {
  var sections = document.querySelectorAll("section[id]");
  var navLinks = document.querySelectorAll(".nav-links a");
  if (sections.length === 0 || navLinks.length === 0) return;

  var observer = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        navLinks.forEach(function(link) {
          link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id);
        });
      }
    });
  }, { rootMargin: "-50% 0px -50% 0px" });

  sections.forEach(function(s) { observer.observe(s); });
})();

/* ===== Scroll Progress + Nav Shrink + Hero Parallax ===== */
(function() {
  var nav = document.querySelector(".nav");
  var heroBg = document.querySelector(".hero-bg-fb img");
  var progressBar = document.querySelector(".scroll-progress");

  if (!nav && !heroBg && !progressBar) return;

  var lastScroll = 0;

  function onScroll() {
    var scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    var docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    var scrolled = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    /* Progress bar */
    if (progressBar) {
      progressBar.style.width = Math.min(scrolled, 100) + "%";
    }

    /* Nav shrink after 60px scroll */
    if (nav) {
      if (scrollTop > 60) {
        nav.classList.add("shrink");
      } else {
        nav.classList.remove("shrink");
      }
    }

    /* Hero parallax - subtle */
    if (heroBg && scrollTop < window.innerHeight) {
      var offset = scrollTop * 0.25;
      heroBg.style.transform = "translateY(" + offset + "px) scale(1.05)";
    }

    lastScroll = scrollTop;
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll(); /* initial call */
})();

/* ===== Scroll Animations (multi-direction) ===== */
(function() {
  var faders = document.querySelectorAll(".fade-up, .fade-left, .fade-right");
  if (faders.length === 0) return;

  var observer = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -50px 0px" });

  faders.forEach(function(el) { observer.observe(el); });
})();

/* ===== Gallery Lightbox ===== */
(function() {
  var galleryImages = document.querySelectorAll(".gallery-item img");
  if (galleryImages.length === 0) return;

  var lightbox = document.createElement("div");
  lightbox.className = "lightbox";
  lightbox.innerHTML =
    "<button class=\"lightbox-close\" title=\"Close\">&times;</button>" +
    "<button class=\"lightbox-prev\" title=\"Previous\">&lsaquo;</button>" +
    "<button class=\"lightbox-next\" title=\"Next\">&rsaquo;</button>" +
    "<img src=\"\" alt=\"\" />";
  document.body.appendChild(lightbox);

  var lightboxImg = lightbox.querySelector("img");
  var currentIndex = 0;
  var images = Array.from(galleryImages);

  function open(index) {
    currentIndex = index;
    lightboxImg.src = images[currentIndex].src;
    lightboxImg.alt = images[currentIndex].alt;
    lightbox.classList.add("active");
    document.body.style.overflow = "hidden";
  }

  function close() {
    lightbox.classList.remove("active");
    document.body.style.overflow = "";
  }

  function prev() {
    currentIndex = (currentIndex - 1 + images.length) % images.length;
    lightboxImg.src = images[currentIndex].src;
    lightboxImg.alt = images[currentIndex].alt;
  }

  function next() {
    currentIndex = (currentIndex + 1) % images.length;
    lightboxImg.src = images[currentIndex].src;
    lightboxImg.alt = images[currentIndex].alt;
  }

  images.forEach(function(img, i) {
    var galleryItem = img.closest(".gallery-item");
    if (galleryItem) {
      galleryItem.addEventListener("click", function(e) {
        e.stopPropagation();
        open(i);
      });
    }
  });

  document.addEventListener("keydown", function(e) {
    if (!lightbox.classList.contains("active")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") prev();
    if (e.key === "ArrowRight") next();
  });

  lightbox.addEventListener("click", function(e) {
    if (e.target === lightbox) close();
  });
  lightbox.querySelector(".lightbox-close").addEventListener("click", close);
  lightbox.querySelector(".lightbox-prev").addEventListener("click", function(e) { e.stopPropagation(); prev(); });
  lightbox.querySelector(".lightbox-next").addEventListener("click", function(e) { e.stopPropagation(); next(); });
})();

/* ===== Image Lazy Loading with Blur-Up ===== */
(function() {
  /* Select all images that are not the hero bg (eager) */
  var lazyImages = document.querySelectorAll("img[loading='lazy'], img:not([loading='eager'])");
  if (lazyImages.length === 0) return;

  lazyImages.forEach(function(img) {
    /* Skip hero bg and avatar */
    if (img.closest(".hero-bg-fb") || img.closest(".hero-avatar")) return;
    img.classList.add("lazy-img");
  });

  /* Use IntersectionObserver for progressive loading */
  if ("IntersectionObserver" in window) {
    var imgObserver = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          var img = entry.target;
          /* If the image already has a src and is cached, just mark loaded */
          if (img.complete && img.naturalWidth > 0) {
            img.classList.add("loaded");
          } else {
            img.addEventListener("load", function() {
              img.classList.add("loaded");
            }, { once: true });
            /* Fallback: mark loaded after 2s even if load event fails */
            setTimeout(function() {
              if (!img.classList.contains("loaded")) {
                img.classList.add("loaded");
              }
            }, 2500);
          }
          imgObserver.unobserve(img);
        }
      });
    }, { rootMargin: "200px 0px" });

    lazyImages.forEach(function(img) {
      if (!img.closest(".hero-bg-fb") && !img.closest(".hero-avatar")) {
        imgObserver.observe(img);
      }
    });
  } else {
    /* Fallback for browsers without IntersectionObserver */
    lazyImages.forEach(function(img) {
      img.classList.add("loaded");
    });
  }
})();
