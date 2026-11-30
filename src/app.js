(function () {
  "use strict";

  var meta = document.querySelector('meta[name="color-scheme"]');
  var themeBtn = document.getElementById("theme-toggle");
  var darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

  function getSystemScheme() {
    return darkQuery.matches ? "dark" : "light";
  }

  function getStoredScheme() {
    try {
      var val = localStorage.getItem("color-scheme");
      return val === "light" || val === "dark" ? val : null;
    } catch (e) {
      return null;
    }
  }

  function applyScheme(value) {
    if (!meta) return;
    meta.content = value || "light dark";
    if (themeBtn) {
      var active = value || getSystemScheme();
      themeBtn.setAttribute(
        "aria-label",
        active === "dark" ? "Aydınlık temaya geç" : "Karanlık temaya geç"
      );
    }
  }

  applyScheme(getStoredScheme());

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var current = getStoredScheme() || getSystemScheme();
      var target = current === "dark" ? "light" : "dark";
      var system = getSystemScheme();
      try {
        if (target === system) {
          localStorage.removeItem("color-scheme");
          applyScheme(null);
        } else {
          localStorage.setItem("color-scheme", target);
          applyScheme(target);
        }
      } catch (e) {
        applyScheme(target);
      }
    });
  }

  window.addEventListener("storage", function (ev) {
    if (ev.key === "color-scheme") {
      applyScheme(ev.newValue === "light" || ev.newValue === "dark" ? ev.newValue : null);
    }
  });

  /* Mobile menu drawer */
  var menuBtn = document.getElementById("menu-toggle");
  var drawer = document.getElementById("mobile-drawer");
  if (menuBtn && drawer) {
    function setDrawer(open) {
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.setAttribute("aria-label", open ? "Menüyü kapat" : "Menüyü aç");
      drawer.setAttribute("data-open", String(open));
      drawer.inert = !open;
    }

    menuBtn.addEventListener("click", function () {
      setDrawer(menuBtn.getAttribute("aria-expanded") !== "true");
    });

    drawer.addEventListener("click", function (ev) {
      if (ev.target.tagName === "A") setDrawer(false);
    });

    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && drawer.getAttribute("data-open") === "true") {
        setDrawer(false);
        menuBtn.focus();
      }
    });
  }

  /* Section scroll reveals */
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var reveals = document.querySelectorAll(".reveal");
  if (!reduced && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting) {
            entries[i].target.classList.add("is-visible");
            io.unobserve(entries[i].target);
          }
        }
      },
      { threshold: 0.12 }
    );
    for (var r = 0; r < reveals.length; r++) io.observe(reveals[r]);
  } else {
    for (var j = 0; j < reveals.length; j++) reveals[j].classList.add("is-visible");
  }

  /* Word by word tagline reveal (B11) */
  var tagline = document.getElementById("tagline-reveal");
  if (tagline) {
    var words = tagline.textContent.trim().split(/\s+/);
    tagline.textContent = "";
    var spans = [];
    for (var w = 0; w < words.length; w++) {
      var sp = document.createElement("span");
      sp.className = reduced ? "tagline-word is-lit" : "tagline-word";
      sp.textContent = words[w];
      tagline.appendChild(sp);
      spans.push(sp);
    }

    if (!reduced) {
      var ticking = false;
      function updateTagline() {
        ticking = false;
        var rect = tagline.getBoundingClientRect();
        var vh = window.innerHeight || 800;
        var progress = (vh * 0.82 - rect.top) / (rect.height + vh * 0.35);
        if (progress < 0) progress = 0;
        if (progress > 1) progress = 1;
        var litCount = Math.round(progress * spans.length);
        for (var k = 0; k < spans.length; k++) {
          spans[k].classList.toggle("is-lit", k < litCount);
        }
      }
      function onScroll() {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateTagline);
        }
      }
      window.addEventListener("scroll", onScroll, { passive: true });
      requestAnimationFrame(updateTagline);
    }
  }

  /* Client side form validation */
  var form = document.getElementById("guide-form");
  var email = document.getElementById("email-input");
  var status = document.getElementById("form-status");
  if (form && email && status) {
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var val = email.value.trim();
      var valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
      if (!valid) {
        status.textContent = "Geçerli bir eposta adresi girin (örnek: ad@alanadi.com).";
        status.className = "caption-4 form-status is-error";
        email.setAttribute("aria-invalid", "true");
        email.focus();
        return;
      }
      email.removeAttribute("aria-invalid");
      status.textContent = "Bağlantı " + val + " adresi için hazırlandı.";
      status.className = "caption-4 form-status is-ok";
      form.reset();
    });
  }
})();
