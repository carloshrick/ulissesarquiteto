/* =========================================================
   ULISSES JESUS — ARQUITETO & CONSTRUTOR
   Main JS: smooth scroll, parallax, reveals, interactions
   ========================================================= */
(function () {
  "use strict";

  gsap.registerPlugin(ScrollTrigger);

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- Preloader ---------------- */
  window.addEventListener("load", function () {
    var pre = document.querySelector(".preloader");
    if (!pre) return;
    setTimeout(function () {
      pre.classList.add("is-hidden");
      document.body.classList.add("is-loaded");
      ScrollTrigger.refresh();
      playHeroIntro();
    }, 900);
  });

  /* ---------------- Lenis smooth scroll ---------------- */
  var lenis = null;
  if (!reduceMotion && window.Lenis) {
    lenis = new Lenis({
      duration: 1.15,
      easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.1
    });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);

    window.__lenis = lenis;
  }

  /* Anchor links -> lenis scroll */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href");
      if (!id || id === "#") return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      closeMobileNav();
      if (lenis) {
        lenis.scrollTo(target, { offset: -70, duration: 1.3 });
      } else {
        target.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  /* ---------------- Custom cursor ---------------- */
  var dot = document.querySelector(".cursor-dot");
  var ring = document.querySelector(".cursor-ring");
  if (dot && ring && window.matchMedia("(hover:hover)").matches) {
    var mx = 0, my = 0, rx = 0, ry = 0;
    window.addEventListener("mousemove", function (e) {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = "translate(" + mx + "px," + my + "px) translate(-50%,-50%)";
    });
    gsap.ticker.add(function () {
      rx += (mx - rx) * 0.15;
      ry += (my - ry) * 0.15;
      ring.style.transform = "translate(" + rx + "px," + ry + "px) translate(-50%,-50%)";
    });
    document.querySelectorAll("a, button, .gallery-item, .feed-item").forEach(function (el) {
      el.addEventListener("mouseenter", function () { ring.classList.add("is-active"); });
      el.addEventListener("mouseleave", function () { ring.classList.remove("is-active"); });
    });
  }

  /* ---------------- Header behaviour ---------------- */
  var header = document.querySelector(".site-header");
  var lastY = window.scrollY;
  ScrollTrigger.create({
    start: 0,
    end: "max",
    onUpdate: function (self) {
      var y = window.scrollY;
      header.classList.toggle("is-scrolled", y > 40);
      if (y > lastY && y > 200 && self.direction === 1) {
        header.classList.add("is-hidden");
      } else {
        header.classList.remove("is-hidden");
      }
      lastY = y;
    }
  });

  /* ---------------- Mobile nav ---------------- */
  var burger = document.querySelector(".burger");
  var mobileNav = document.querySelector(".mobile-nav");
  var mobileClose = document.querySelector(".mobile-nav-close");
  function openMobileNav() { mobileNav.classList.add("is-open"); document.body.style.overflow = "hidden"; }
  function closeMobileNav() { mobileNav.classList.remove("is-open"); document.body.style.overflow = ""; }
  if (burger) burger.addEventListener("click", openMobileNav);
  if (mobileClose) mobileClose.addEventListener("click", closeMobileNav);

  /* ---------------- Hero intro ---------------- */
  function playHeroIntro() {
    var tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.from(".hero-kicker", { y: 20, opacity: 0, duration: .9 })
      .from(".hero h1 .line", { y: 60, opacity: 0, duration: 1.1, stagger: .08 }, "-=.6")
      .from(".hero-sub", { y: 20, opacity: 0, duration: .9 }, "-=.6")
      .from(".hero-cta > *", { y: 16, opacity: 0, duration: .8, stagger: .1 }, "-=.5")
      .from(".hero-social a, .hero-social .dash", { opacity: 0, duration: .8 }, "-=.6")
      .from(".hero-scroll", { opacity: 0, duration: .8 }, "-=.6");
  }

  /* ---------------- Parallax: hero + cta media ---------------- */
  if (!reduceMotion) {
    gsap.to(".hero-media", {
      yPercent: 18,
      ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
    });
    gsap.to(".cta-media", {
      yPercent: 14,
      ease: "none",
      scrollTrigger: { trigger: ".cta", start: "top bottom", end: "bottom top", scrub: true }
    });
    gsap.utils.toArray(".about-media img").forEach(function (img) {
      gsap.fromTo(img, { yPercent: -8 }, {
        yPercent: 8, ease: "none",
        scrollTrigger: { trigger: img, start: "top bottom", end: "bottom top", scrub: true }
      });
    });
  }

  /* ---------------- Generic reveal on scroll ---------------- */
  gsap.utils.toArray("[data-reveal]").forEach(function (el) {
    var type = el.getAttribute("data-reveal");
    var from = { opacity: 0, y: 40 };
    if (type === "left") from = { opacity: 0, x: -50 };
    if (type === "right") from = { opacity: 0, x: 50 };
    if (type === "scale") from = { opacity: 0, scale: .92 };
    gsap.fromTo(el, from, {
      opacity: 1, y: 0, x: 0, scale: 1,
      duration: 1.1, ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 88%" }
    });
  });

  /* Stagger groups */
  gsap.utils.toArray("[data-reveal-group]").forEach(function (group) {
    var items = group.children;
    gsap.fromTo(items, { opacity: 0, y: 34 }, {
      opacity: 1, y: 0, duration: .9, ease: "power3.out", stagger: .12,
      scrollTrigger: { trigger: group, start: "top 85%" }
    });
  });

  /* Section head lines split-reveal already handled by [data-reveal] */

  /* ---------------- Gallery image scale-in ---------------- */
  gsap.utils.toArray(".gallery-item img").forEach(function (img) {
    gsap.fromTo(img, { scale: 1.35 }, {
      scale: 1.18, ease: "none",
      scrollTrigger: { trigger: img, start: "top bottom", end: "bottom top", scrub: true }
    });
  });

  /* ---------------- Counters ---------------- */
  gsap.utils.toArray("[data-count]").forEach(function (el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var decimals = (el.getAttribute("data-count").split(".")[1] || "").length;
    var obj = { val: 0 };
    ScrollTrigger.create({
      trigger: el,
      start: "top 90%",
      once: true,
      onEnter: function () {
        gsap.to(obj, {
          val: target, duration: 2, ease: "power2.out",
          onUpdate: function () { el.textContent = obj.val.toFixed(decimals); }
        });
      }
    });
  });

  /* ---------------- Marquee speed tie to scroll (subtle) ---------------- */
  // Pure CSS animation already running; nothing else required.

  /* ---------------- Lightbox ---------------- */
  var lightbox = document.querySelector(".lightbox");
  var lbImg = lightbox ? lightbox.querySelector("img") : null;
  var lbTitle = lightbox ? lightbox.querySelector("h4") : null;
  var lbCat = lightbox ? lightbox.querySelector(".lb-cat") : null;
  var lbLink = lightbox ? lightbox.querySelector(".lb-link") : null;

  document.querySelectorAll("[data-lightbox]").forEach(function (item) {
    item.addEventListener("click", function (e) {
      e.preventDefault();
      var img = item.getAttribute("data-img");
      var title = item.getAttribute("data-title");
      var cat = item.getAttribute("data-cat");
      var link = item.getAttribute("data-link");
      if (lbImg) lbImg.src = img;
      if (lbTitle) lbTitle.textContent = title || "";
      if (lbCat) lbCat.textContent = cat || "";
      if (lbLink) lbLink.href = link || "#";
      lightbox.classList.add("is-open");
      if (lenis) lenis.stop(); else document.body.style.overflow = "hidden";
    });
  });
  document.querySelectorAll("[data-lightbox-close]").forEach(function (btn) {
    btn.addEventListener("click", closeLightbox);
  });
  if (lightbox) {
    lightbox.addEventListener("click", function (e) { if (e.target === lightbox) closeLightbox(); });
  }
  window.addEventListener("keydown", function (e) { if (e.key === "Escape") closeLightbox(); });
  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("is-open");
    if (lenis) lenis.start(); else document.body.style.overflow = "";
  }

  /* ---------------- Footer year ---------------- */
  var y = document.querySelector("#year");
  if (y) y.textContent = new Date().getFullYear();

})();
