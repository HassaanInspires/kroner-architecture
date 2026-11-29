/* ==========================================================================
   KRONER & SØN — LENIS SMOOTH SCROLL + GSAP SCROLLTRIGGER ENGINE
   Single-clock ticker sync (lagSmoothing = 0)
   ========================================================================== */

(function () {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Mobile Navigation Drawer
  const menuBtn = document.querySelector("[data-mobile-toggle]");
  const drawer = document.getElementById("mobileDrawer");
  if (menuBtn && drawer) {
    menuBtn.addEventListener("click", () => {
      const open = drawer.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      menuBtn.textContent = open ? "Close" : "Menu";
    });
  }

  // 2. Sticky Header Overlay Transition
  const header = document.querySelector(".site-header");
  if (header && header.classList.contains("is-overlay")) {
    const onScroll = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 60);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // 3. Lenis + GSAP ScrollTrigger Single-Clock Integration
  let lenis = null;
  if (!reducedMotion && typeof Lenis !== "undefined" && typeof gsap !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);

    lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: false
    });

    lenis.on("scroll", ScrollTrigger.update);

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);

    // Hero Image Parallax Scrub
    const heroImg = document.querySelector(".cinema-hero-media img");
    if (heroImg) {
      gsap.to(heroImg, {
        scale: 1.16,
        yPercent: 8,
        ease: "none",
        scrollTrigger: {
          trigger: ".cinema-hero",
          start: "top top",
          end: "bottom top",
          scrub: 1
        }
      });
    }

    // Parallax Studio Image
    document.querySelectorAll(".parallax-frame img").forEach((img) => {
      gsap.fromTo(
        img,
        { yPercent: -6 },
        {
          yPercent: 6,
          ease: "none",
          scrollTrigger: {
            trigger: img.parentElement,
            start: "top bottom",
            end: "bottom top",
            scrub: 1
          }
        }
      );
    });

    // Pinned Horizontal Architectural Reel (Desktop > 900px)
    const mm = gsap.matchMedia();
    mm.add("(min-width: 901px)", () => {
      const reelWrapper = document.querySelector(".reel-wrapper");
      const reelTrack = document.querySelector(".reel-track");
      if (!reelWrapper || !reelTrack) return;

      const getScrollAmount = () => -(reelTrack.scrollWidth - window.innerWidth + 64);

      gsap.to(reelTrack, {
        x: getScrollAmount,
        ease: "none",
        scrollTrigger: {
          trigger: reelWrapper,
          start: "top top",
          end: () => `+=${Math.abs(getScrollAmount())}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true
        }
      });
    });

    // Subtle Editorial Fade-Up Reveals
    gsap.utils.toArray(".gsap-reveal").forEach((el) => {
      gsap.from(el, {
        y: 26,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 86%",
          once: true
        }
      });
    });

    window.addEventListener("load", () => ScrollTrigger.refresh());
  }

  // 4. Smooth Page Curtain Transitions
  const curtain = document.querySelector(".arch-curtain");
  if (curtain && typeof gsap !== "undefined" && !reducedMotion) {
    document.querySelectorAll("a[href]").forEach((link) => {
      const href = link.getAttribute("href");
      if (
        !href ||
        href.startsWith("#") ||
        href.startsWith("mailto:") ||
        href.startsWith("http") ||
        link.hasAttribute("target")
      ) {
        return;
      }
      link.addEventListener("click", (e) => {
        e.preventDefault();
        gsap.to(curtain, {
          scaleY: 1,
          duration: 0.42,
          ease: "power3.inOut",
          onComplete: () => {
            window.location.href = href;
          }
        });
      });
    });
  }
})();
