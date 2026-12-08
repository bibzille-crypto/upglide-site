/* Upglide — comportements du site. Aucun script en ligne : la CSP l'interdit. */
(function () {
  "use strict";
  var doc = document.documentElement;

  /* Menu mobile */
  var nav = document.querySelector("[data-nav]");
  var toggle = document.querySelector("[data-menu-toggle]");
  if (nav && toggle) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("is-open", !open);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        toggle.setAttribute("aria-expanded", "false");
        nav.classList.remove("is-open");
        toggle.focus();
      }
    });
  }

  /* Apparitions au scroll (le contenu reste visible sans JS) */
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* Calendly : chargé seulement au clic (vitesse + vie privée) */
  var CAL_URL = "https://calendly.com/contact-upglide/30min";
  function loadCalendly(cb) {
    if (window.Calendly) { cb(); return; }
    var css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = "https://assets.calendly.com/assets/external/widget.css";
    document.head.appendChild(css);
    var s = document.createElement("script");
    s.src = "https://assets.calendly.com/assets/external/widget.js";
    s.async = true;
    s.onload = cb;
    s.onerror = function () { window.location.href = CAL_URL; };
    document.head.appendChild(s);
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-calendly]");
    if (!a) return;
    e.preventDefault();
    loadCalendly(function () { window.Calendly.initPopupWidget({ url: CAL_URL }); });
  });

  /* Formulaires Netlify : envoi sans rechargement, message de confirmation */
  document.querySelectorAll("form[data-netlify]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var status = form.querySelector(".form-status");
      var btn = form.querySelector("[type=submit]");
      if (btn) btn.disabled = true;
      fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(new FormData(form)).toString()
      }).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        form.reset();
        if (status) status.textContent = form.getAttribute("data-success") || "Merci, c'est bien reçu.";
        var next = form.getAttribute("data-redirect");
        if (next && next.charAt(0) === "/" && next.charAt(1) !== "/") window.location.assign(next);
      }).catch(function () {
        if (status) status.textContent = "L'envoi n'a pas fonctionné. Écrivez-nous ou réessayez dans un instant.";
      }).finally(function () { if (btn) btn.disabled = false; });
    });
  });

  /* Année du pied de page */
  var y = document.querySelector("[data-year]");
  if (y) y.textContent = String(new Date().getFullYear());

  doc.classList.add("js-ready");
})();
