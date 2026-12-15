(() => {
  /* Gallery marquee on index.html: duplicate track children for seamless loop */
  document.querySelectorAll(".gallery__track").forEach((track) => {
    Array.from(track.children).forEach((item) => {
      const clone = item.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      clone.setAttribute("tabindex", "-1");
      track.appendChild(clone);
    });
    track.querySelectorAll("img").forEach((img) => {
      img.decoding = "async";
      img.loading = "eager";
    });
  });

  /* Pastikan semua gambar di halaman menggunakan async decode agar scroll tidak tersendat */
  document.querySelectorAll("img").forEach((img) => {
    if (!img.hasAttribute("decoding")) img.decoding = "async";
  });

  /* Hero GSAP Masked Slide-Up per-character animation + synced timeline */
  const heroTitle = document.querySelector(".hero__title");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasScrollTrigger =
    typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  const hasScrollSmoother =
    hasScrollTrigger && typeof window.ScrollSmoother !== "undefined";

  let smoother = null;
  const navbar = document.querySelector(".navbar");
  const handleScroll = () => {
    if (!navbar) return;
    const scrollTop = smoother ? smoother.scrollTop() : window.scrollY;
    navbar.classList.toggle("is-scrolled", scrollTop > 10);
  };

  if (hasScrollTrigger) {
    if (hasScrollSmoother) {
      window.gsap.registerPlugin(window.ScrollTrigger, window.ScrollSmoother);
    } else {
      window.gsap.registerPlugin(window.ScrollTrigger);
    }
    window.ScrollTrigger.config({ ignoreMobileResize: true });
  }

  /* GSAP ScrollSmoother: buttery-smooth inertial scroll across all pages */
  if (
    hasScrollSmoother &&
    !prefersReducedMotion &&
    document.getElementById("smooth-wrapper") &&
    document.getElementById("smooth-content")
  ) {
    document.documentElement.classList.add("has-smooth-scroll");
    smoother = window.ScrollSmoother.create({
      wrapper: "#smooth-wrapper",
      content: "#smooth-content",
      smooth: 1.25,
      smoothTouch: 0.1,
      effects: true,
      onUpdate: handleScroll,
      onStop: handleScroll,
    });

    /* Smooth anchor navigation (#home, #layanan, #about, #contact, dll.) */
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (event) => {
        const href = anchor.getAttribute("href");
        if (!href || href === "#") return;
        const target = document.querySelector(href);
        if (!target) return;
        event.preventDefault();
        if (href === "#home") {
          smoother.scrollTo(0, true);
        } else {
          smoother.scrollTo(target, true, "top top");
        }
        if (window.history && window.history.pushState) {
          window.history.pushState(null, "", href);
        }
      });
    });

    window.addEventListener("load", () => {
      window.ScrollTrigger.refresh();
      if (window.location.hash) {
        const hashTarget = document.querySelector(window.location.hash);
        if (hashTarget) {
          smoother.scrollTo(hashTarget, true, "top top");
        }
      }
    });
  } else if (hasScrollTrigger) {
    window.addEventListener("load", () => {
      window.ScrollTrigger.refresh();
    });
  }

  if (heroTitle && typeof window.gsap !== "undefined" && !prefersReducedMotion) {
    const rawText = heroTitle.textContent ? heroTitle.textContent.replace(/\s+/g, " ").trim() : "";
    if (rawText) heroTitle.setAttribute("aria-label", rawText);

    const fragment = document.createDocumentFragment();
    Array.from(heroTitle.childNodes).forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const tokens = (node.textContent || "").split(/(\s+)/);
        tokens.forEach((token) => {
          if (!token) return;
          if (/^\s+$/.test(token)) {
            fragment.appendChild(document.createTextNode(" "));
          } else {
            const wordSpan = document.createElement("span");
            wordSpan.className = "hero-word";
            wordSpan.setAttribute("aria-hidden", "true");
            for (const ch of token) {
              const charSpan = document.createElement("span");
              charSpan.className = "hero-char";
              charSpan.textContent = ch;
              wordSpan.appendChild(charSpan);
            }
            fragment.appendChild(wordSpan);
          }
        });
      } else if (node.nodeName === "BR") {
        fragment.appendChild(document.createElement("br"));
      }
    });

    heroTitle.innerHTML = "";
    heroTitle.appendChild(fragment);

    const tl = window.gsap.timeline({ delay: 0.15 });
    tl.from(".hero__title .hero-char", {
      yPercent: 115,
      opacity: 0,
      duration: 0.8,
      stagger: 0.022,
      ease: "power4.out",
      clearProps: "transform,opacity",
    })
      .from(
        ".hero__actions",
        {
          y: 22,
          opacity: 0,
          duration: 0.7,
          ease: "power3.out",
          clearProps: "transform,opacity",
        },
        "-=0.55"
      )
      .from(
        ".hero__cards > *",
        {
          y: 28,
          opacity: 0,
          duration: 0.75,
          stagger: 0.12,
          ease: "power3.out",
          clearProps: "transform,opacity",
        },
        "-=0.5"
      );
  }

  /* Studio Capabilities: GSAP ScrollTrigger Stacked Deck -> Center Scale -> 4-Col Spread */
  const capGrid = document.querySelector(".capabilities__grid");
  const capCards = capGrid ? Array.from(capGrid.querySelectorAll(".capability-card")) : [];

  if (capGrid && capCards.length > 0 && hasScrollTrigger && !prefersReducedMotion) {
    const mm = window.gsap.matchMedia();

    mm.add("(min-width: 1121px)", () => {
      const rotations = [-5, -1.8, 1.8, 5];
      const stackOffsetsY = [0, 10, 20, 30];

      // Hitung jarak horizontal tiap kartu ke titik tengah grid secara dinamis
      const getCenterX = (index) => {
        const card = capCards[index];
        const gridCenter = capGrid.clientWidth / 2;
        const cardCenter = card.offsetLeft + card.offsetWidth / 2;
        return gridCenter - cardCenter;
      };

      // Set tumpukan awal: kartu 1 paling atas (zIndex tertinggi)
      capCards.forEach((card, i) => {
        window.gsap.set(card, { zIndex: capCards.length - i });
      });

      const tl = window.gsap.timeline({
        scrollTrigger: {
          trigger: capGrid,
          start: "top 92%",
          end: "top 26%",
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });

      // Tahap 1: Muncul & membesar di tengah sebagai tumpukan kartu
      tl.fromTo(
        capCards,
        {
          x: (i) => getCenterX(i),
          y: (i) => 70 + stackOffsetsY[i],
          scale: (i) => Math.max(0.38, 0.52 - i * 0.04),
          rotation: (i) => rotations[i] || 0,
          opacity: 0,
        },
        {
          x: (i) => getCenterX(i) * 0.88,
          y: (i) => stackOffsetsY[i] * 0.5,
          scale: (i) => (i === 0 ? 1 : 0.92 - i * 0.03),
          rotation: (i) => (rotations[i] || 0) * 0.65,
          opacity: 1,
          duration: 0.45,
          ease: "power2.out",
        }
      )
        // Tahap 2: Semua kartu mekar menyebar ke 4 kolom sesuai ukuran penuh
        .to(capCards, {
          x: 0,
          y: 0,
          scale: 1,
          rotation: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.04,
          ease: "power2.out",
        });
    });

    mm.add("(max-width: 1120px)", () => {
      window.gsap.from(capCards, {
        y: 42,
        scale: 0.9,
        opacity: 0,
        duration: 0.65,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
          trigger: capGrid,
          start: "top 86%",
          once: true,
        },
      });
    });
  }

  /* About the Studio (#about): Architectural Curtain Reveal + Depth Parallax */
  const aboutSection = document.getElementById("about");
  if (aboutSection && hasScrollTrigger && !prefersReducedMotion) {

    const aboutBgImg = aboutSection.querySelector(".about__bg img");
    const aboutPattern = aboutSection.querySelector(".about__side-pattern");
    const aboutMedia = aboutSection.querySelector(".about__media");
    const aboutMediaImg = aboutSection.querySelector(".about__media img");
    const aboutTitle = aboutSection.querySelector(".about__title");
    const aboutChecks = aboutSection.querySelectorAll(".about__checks li");
    const aboutDesc = aboutSection.querySelector(".about__desc");
    const aboutCta = aboutSection.querySelector(".about__text .btn");

    // Depth Parallax pada background, pola geometris kiri, & foto showcase kanan mengikuti scroll (GPU-only)
    if (aboutBgImg) {
      window.gsap.fromTo(
        aboutBgImg,
        { yPercent: -15, scale: 1.32, force3D: true },
        {
          yPercent: 15,
          scale: 1.32,
          force3D: true,
          ease: "none",
          scrollTrigger: {
            trigger: aboutSection,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );
    }

    if (aboutPattern) {
      window.gsap.fromTo(
        aboutPattern,
        { y: -64, force3D: true },
        {
          y: 64,
          force3D: true,
          ease: "none",
          scrollTrigger: {
            trigger: aboutSection,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );
    }

    if (aboutMedia) {
      window.gsap.fromTo(
        aboutMedia,
        { y: 32, force3D: true },
        {
          y: -32,
          force3D: true,
          ease: "none",
          scrollTrigger: {
            trigger: aboutSection,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.8,
          },
        }
      );
    }

    // Entrance Timeline (GPU-only transform + opacity, tanpa clipPath repaint)
    const aboutTl = window.gsap.timeline({
      scrollTrigger: {
        trigger: aboutSection,
        start: "top 78%",
        once: true,
      },
    });

    if (aboutMedia) {
      aboutTl.fromTo(
        aboutMedia,
        { scale: 0.94, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.95,
          ease: "power3.out",
          clearProps: "opacity",
        },
        0
      );
    }

    if (aboutMediaImg) {
      aboutTl.fromTo(
        aboutMediaImg,
        { scale: 1.14, force3D: true },
        {
          scale: 1,
          force3D: true,
          duration: 1.15,
          ease: "power3.out",
          clearProps: "transform",
        },
        0
      );
    }

    if (aboutTitle) {
      aboutTl.from(
        aboutTitle,
        {
          y: 34,
          opacity: 0,
          duration: 0.85,
          ease: "power3.out",
          clearProps: "transform,opacity",
        },
        0.15
      );
    }

    if (aboutChecks.length > 0) {
      aboutTl.from(
        aboutChecks,
        {
          x: -18,
          opacity: 0,
          duration: 0.55,
          stagger: 0.1,
          ease: "power2.out",
          clearProps: "transform,opacity",
        },
        0.45
      );
    }

    const aboutBottom = [aboutDesc, aboutCta].filter(Boolean);
    if (aboutBottom.length > 0) {
      aboutTl.from(
        aboutBottom,
        {
          y: 22,
          opacity: 0,
          duration: 0.65,
          stagger: 0.12,
          ease: "power3.out",
          clearProps: "transform,opacity",
        },
        0.7
      );
    }

    const aboutStory = aboutSection.querySelector(".about__story");
    if (aboutStory) {
      const aboutMetrics = aboutStory.querySelectorAll(".about__metric");
      const aboutPillars = aboutStory.querySelectorAll(".about__pillar-card");
      const storyTl = window.gsap.timeline({
        scrollTrigger: {
          trigger: aboutStory,
          start: "top 86%",
          once: true,
        },
      });

      if (aboutMetrics.length > 0) {
        storyTl.from(aboutMetrics, {
          y: 22,
          opacity: 0,
          duration: 0.55,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });
      }

      if (aboutPillars.length > 0) {
        storyTl.from(
          aboutPillars,
          {
            y: 28,
            opacity: 0,
            duration: 0.65,
            stagger: 0.12,
            ease: "power3.out",
            clearProps: "transform,opacity",
          },
          "-=0.25"
        );
      }
    }
  }

  /* Alur Kerja (#alur-kerja): Scrubbed Staircase Formation (Tangga Terbentuk Mengikuti Scroll) */
  const workflowSection = document.getElementById("alur-kerja");
  if (workflowSection && hasScrollTrigger && !prefersReducedMotion) {

    const wfDecor = workflowSection.querySelector(".workflow__decor");
    const wfCards = Array.from(workflowSection.querySelectorAll(".workflow-card"));
    const wfSubtitle = workflowSection.querySelector(".workflow__subtitle");
    const wfDivider = workflowSection.querySelector(".workflow__divider");

    if (wfDecor) {
      window.gsap.fromTo(
        wfDecor,
        { y: 44, force3D: true },
        {
          y: -44,
          force3D: true,
          ease: "none",
          scrollTrigger: {
            trigger: workflowSection,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );
    }

    const wfMm = window.gsap.matchMedia();

    wfMm.add("(min-width: 1121px)", () => {
      // Mulai sejajar rata (mengkompensasi margin-top 0, 33, 66, 99px), lalu turun membentuk tangga saat scroll
      const flatOffsetsY = [0, -33, -66, -99];

      const wfTl = window.gsap.timeline({
        scrollTrigger: {
          trigger: workflowSection,
          start: "top 86%",
          end: "top 20%",
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });

      if (wfCards.length > 0) {
        wfTl.fromTo(
          wfCards,
          {
            y: (i) => (flatOffsetsY[i] || 0) + 28,
            scale: 0.94,
            opacity: 0.25,
          },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 1,
            stagger: 0.08,
            ease: "none",
          },
          0
        );
      }

      if (wfSubtitle) {
        wfTl.fromTo(
          wfSubtitle,
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.45, ease: "none" },
          0.45
        );
      }

      if (wfDivider) {
        wfTl.fromTo(
          wfDivider,
          { scaleX: 0, transformOrigin: "left center" },
          { scaleX: 1, duration: 0.65, ease: "none" },
          0.35
        );
      }
    });

    wfMm.add("(max-width: 1120px)", () => {
      if (wfCards.length > 0) {
        window.gsap.from(wfCards, {
          y: 36,
          opacity: 0,
          duration: 0.6,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: {
            trigger: workflowSection,
            start: "top 84%",
            once: true,
          },
        });
      }
    });
  }

  /* Area Interior (#area-interior): Center-Out Bloom (once: true) + Subtle Magnetic Hover */
  const areasSection = document.getElementById("area-interior");
  if (areasSection && hasScrollTrigger && !prefersReducedMotion) {
    const areasHead = areasSection.querySelectorAll(".areas__title, .areas__subtitle");
    const areaItems = Array.from(areasSection.querySelectorAll(".area-item"));
    const areaCircles = areasSection.querySelectorAll(".area-item__circle");
    const areaLabels = areasSection.querySelectorAll(".area-item__label");
    const areasActions = areasSection.querySelectorAll(".areas__actions > *");

    const areasMm = window.gsap.matchMedia();

    areasMm.add("(min-width: 861px)", () => {
      const areasTl = window.gsap.timeline({
        scrollTrigger: {
          trigger: areasSection,
          start: "top 80%",
          once: true,
        },
      });

      if (areasHead.length > 0) {
        areasTl.from(areasHead, {
          y: 28,
          opacity: 0,
          duration: 0.7,
          stagger: 0.1,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });
      }

      if (areaCircles.length > 0) {
        areasTl.from(
          areaCircles,
          {
            scale: 0.65,
            y: 20,
            opacity: 0,
            duration: 0.65,
            stagger: { each: 0.08, from: "center" },
            ease: "back.out(1.6)",
            clearProps: "transform,opacity",
          },
          "-=0.35"
        );
      }

      if (areaLabels.length > 0) {
        areasTl.from(
          areaLabels,
          {
            y: 12,
            opacity: 0,
            duration: 0.45,
            stagger: { each: 0.08, from: "center" },
            ease: "power2.out",
            clearProps: "transform,opacity",
          },
          "-=0.45"
        );
      }

      if (areasActions.length > 0) {
        areasTl.from(
          areasActions,
          {
            y: 18,
            opacity: 0,
            duration: 0.55,
            stagger: 0.1,
            ease: "power3.out",
            clearProps: "transform,opacity",
          },
          "-=0.25"
        );
      }

      /* Subtle magnetic hover pada lingkaran ikon (desktop pointer) */
      const cleanups = [];
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        areaItems.forEach((item) => {
          const circle = item.querySelector(".area-item__circle");
          if (!circle) return;
          const xTo = window.gsap.quickTo(circle, "x", { duration: 0.35, ease: "power3.out" });
          const yTo = window.gsap.quickTo(circle, "y", { duration: 0.35, ease: "power3.out" });

          const onMove = (event) => {
            const rect = circle.getBoundingClientRect();
            const relX = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
            const relY = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
            xTo(Math.max(-1, Math.min(1, relX)) * 8);
            yTo(Math.max(-1, Math.min(1, relY)) * 8);
          };

          const onLeave = () => {
            xTo(0);
            yTo(0);
          };

          item.addEventListener("mousemove", onMove);
          item.addEventListener("mouseleave", onLeave);
          cleanups.push(() => {
            item.removeEventListener("mousemove", onMove);
            item.removeEventListener("mouseleave", onLeave);
          });
        });
      }

      return () => {
        cleanups.forEach((fn) => fn());
      };
    });

    areasMm.add("(max-width: 860px)", () => {
      const mobileTl = window.gsap.timeline({
        scrollTrigger: {
          trigger: areasSection,
          start: "top 85%",
          once: true,
        },
      });

      if (areasHead.length > 0) {
        mobileTl.from(areasHead, {
          y: 22,
          opacity: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });
      }

      if (areaItems.length > 0) {
        mobileTl.from(
          areaItems,
          {
            y: 24,
            scale: 0.9,
            opacity: 0,
            duration: 0.55,
            stagger: 0.08,
            ease: "power3.out",
            clearProps: "transform,opacity",
          },
          "-=0.25"
        );
      }

      if (areasActions.length > 0) {
        mobileTl.from(
          areasActions,
          {
            y: 16,
            opacity: 0,
            duration: 0.5,
            stagger: 0.08,
            ease: "power3.out",
            clearProps: "transform,opacity",
          },
          "-=0.2"
        );
      }
    });
  }

  /* Hero stat counter animation (+0 -> +500, smooth & tidak terlalu cepat) */
  const counterElements = document.querySelectorAll("[data-count-to]");
  if (counterElements.length > 0) {
    counterElements.forEach((el) => {
      const target = Number(el.getAttribute("data-count-to")) || 0;
      const prefix = el.getAttribute("data-count-prefix") || "";
      if (prefersReducedMotion) {
        el.textContent = `${prefix}${target}`;
        return;
      }
      const duration = 3200;
      const startTime = performance.now();
      const step = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(eased * target);
        el.textContent = `${prefix}${current}`;
        if (progress < 1) {
          requestAnimationFrame(step);
        }
      };
      requestAnimationFrame(step);
    });
  }

  /* Sticky navbar scroll state: transparan di top view, floating pill putih saat tidak top view */
  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  /* Mobile drawer toggle */
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("is-open");
      navToggle.classList.toggle("is-open", isOpen);
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("is-open");
        navToggle.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* Scroll reveal animation */
  const revealElements = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealElements.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
    );
    revealElements.forEach((el) => observer.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add("is-visible"));
  }

  /* Lightbox with Prev / Next navigation */
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");

  let lightboxItems = [];
  let lightboxIndex = 0;

  const renderLightboxSlide = () => {
    if (!lightboxImg || !lightboxCaption || lightboxItems.length === 0) return;
    const current = lightboxItems[lightboxIndex];
    lightboxImg.src = current.src;
    lightboxImg.alt = current.caption;
    lightboxCaption.textContent = `${current.caption} (${lightboxIndex + 1} / ${lightboxItems.length})`;
  };

  const openLightbox = (items, startIndex) => {
    if (!lightbox || items.length === 0) return;
    lightboxItems = items;
    lightboxIndex = startIndex;
    renderLightboxSlide();
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    if (smoother) smoother.paused(true);
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (smoother) smoother.paused(false);
  };

  const stepLightbox = (delta) => {
    if (lightboxItems.length === 0) return;
    lightboxIndex = (lightboxIndex + delta + lightboxItems.length) % lightboxItems.length;
    renderLightboxSlide();
  };

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener("click", () => stepLightbox(-1));
  if (lightboxNext) lightboxNext.addEventListener("click", () => stepLightbox(1));

  if (lightbox) {
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener("keydown", (event) => {
    if (!lightbox || lightbox.hidden) return;
    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft") stepLightbox(-1);
    if (event.key === "ArrowRight") stepLightbox(1);
  });

  /* Index page marquee lightbox triggers */
  const marqueeTriggers = Array.from(document.querySelectorAll(".gallery__mosaic [data-lightbox]"));
  if (marqueeTriggers.length > 0) {
    const uniqueItems = [];
    const seen = new Set();
    marqueeTriggers.forEach((btn) => {
      const src = btn.getAttribute("data-lightbox") || "";
      const caption = btn.getAttribute("data-caption") || "";
      if (!seen.has(src)) {
        seen.add(src);
        uniqueItems.push({ src, caption });
      }
      btn.addEventListener("click", () => {
        const idx = uniqueItems.findIndex((item) => item.src === src);
        openLightbox(uniqueItems, Math.max(0, idx));
      });
    });
  }

  /* Gallery Page (gallery.html): Category Tabs & Folder Image Mapping */
  const galleryGrid = document.getElementById("galleryGrid");
  const galleryTabs = document.querySelectorAll(".gallery-tab");

  const GALLERY_CATEGORIES = {
    kitchenset: {
      label: "Kitchen Set",
      files: [
        "assets/images/kitchenset/kitchenset (1).webp",
        "assets/images/kitchenset/kitchenset (2).webp",
        "assets/images/kitchenset/kitchenset (3).webp",
        "assets/images/kitchenset/kitchenset (4).webp",
        "assets/images/kitchenset/kitchenset (5).webp",
        "assets/images/kitchenset/kitchenset (6).webp",
      ],
    },
    ruangtamu: {
      label: "Ruang Tamu",
      files: [
        "assets/images/ruangtamu/ruangtamu (1).webp",
        "assets/images/ruangtamu/ruangtamu (2).webp",
        "assets/images/ruangtamu/ruangtamu (2)_1.webp",
        "assets/images/ruangtamu/ruangtamu (3).webp",
        "assets/images/ruangtamu/ruangtamu (4).webp",
        "assets/images/ruangtamu/ruangtamu (5).webp",
      ],
    },
    ruangkeluarga: {
      label: "Ruang Keluarga",
      files: [
        "assets/images/ruangkeluarga/ruangkeluarga (1).webp",
        "assets/images/ruangkeluarga/ruangkeluarga (1)_1.webp",
        "assets/images/ruangkeluarga/ruangkeluarga (2).webp",
        "assets/images/ruangkeluarga/ruangkeluarga (2)_1.webp",
        "assets/images/ruangkeluarga/ruangkeluarga (3).webp",
        "assets/images/ruangkeluarga/ruangkeluarga (4).webp",
        "assets/images/ruangkeluarga/ruangkeluarga (5).webp",
      ],
    },
    kamartidur: {
      label: "Kamar Tidur",
      files: [
        "assets/images/kamartidur/kamartidur (1).webp",
        "assets/images/kamartidur/kamartidur (2).webp",
        "assets/images/kamartidur/kamartidur (3).webp",
        "assets/images/kamartidur/kamartidur (4).webp",
        "assets/images/kamartidur/kamartidur (5).webp",
        "assets/images/kamartidur/kamartidur (6).webp",
        "assets/images/kamartidur/kamartidur (7).webp",
        "assets/images/kamartidur/kamartidur (8).webp",
        "assets/images/kamartidur/kamartidur (9).webp",
        "assets/images/kamartidur/kamartidur (10).webp",
      ],
    },
    custom: {
      label: "Custom Lainnya",
      files: [
        "assets/images/custom/custom (1).webp",
        "assets/images/custom/custom (2).webp",
        "assets/images/custom/custom (3).webp",
        "assets/images/custom/custom (4).webp",
        "assets/images/custom/custom (5).webp",
        "assets/images/custom/custom (6).webp",
        "assets/images/custom/custom (7).webp",
        "assets/images/custom/custom (8).webp",
      ],
    },
  };

  if (galleryGrid && galleryTabs.length > 0) {
    const renderCategory = (categoryKey) => {
      const category = GALLERY_CATEGORIES[categoryKey] || GALLERY_CATEGORIES.kitchenset;

      galleryTabs.forEach((tab) => {
        const isActive = tab.getAttribute("data-tab") === categoryKey;
        tab.classList.toggle("is-active", isActive);
        tab.setAttribute("aria-selected", String(isActive));
      });

      const items = category.files.map((src, i) => ({
        src,
        caption: `${category.label} #${i + 1} — Sembilan Puluh Interior`,
      }));

      galleryGrid.innerHTML = "";
      const fragment = document.createDocumentFragment();

      items.forEach((item, index) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "gallery-card";
        btn.style.animationDelay = `${Math.min(index * 55, 330)}ms`;
        btn.setAttribute("aria-label", `Lihat ${item.caption}`);

        const img = document.createElement("img");
        img.src = item.src;
        img.alt = item.caption;
        img.loading = index < 6 ? "eager" : "lazy";
        img.decoding = "async";

        const badge = document.createElement("span");
        badge.className = "gallery-card__badge";
        badge.textContent = `${category.label} #${index + 1}`;

        btn.appendChild(img);
        btn.appendChild(badge);
        btn.addEventListener("click", () => openLightbox(items, index));
        fragment.appendChild(btn);
      });

      galleryGrid.appendChild(fragment);
      if (hasScrollTrigger) {
        window.ScrollTrigger.refresh();
      }
    };

    galleryTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const key = tab.getAttribute("data-tab") || "kitchenset";
        renderCategory(key);
        const url = new URL(window.location.href);
        url.searchParams.set("tab", key);
        window.history.replaceState({}, "", url);
      });
    });

    const params = new URLSearchParams(window.location.search);
    const initialTab = params.get("tab");
    renderCategory(initialTab && GALLERY_CATEGORIES[initialTab] ? initialTab : "kitchenset");
  }

  /* Consultation Page (konsultasi.html): Office Tabs, Map Switcher & WhatsApp Form */
  const officeTabs = document.querySelectorAll(".office-tab");
  const officeMapFrame = document.getElementById("officeMapFrame");
  const officeLabel = document.getElementById("officeLabel");
  const officeAddress = document.getElementById("officeAddress");
  const officeMapLink = document.getElementById("officeMapLink");
  const officePhoneLink = document.getElementById("officePhoneLink");
  const officeTargetLabel = document.getElementById("officeTargetLabel");
  const officeBranchInput = document.getElementById("officeBranchInput");
  const officeNameInput = document.getElementById("officeNameInput");

  const OFFICES = {
    makassar: {
      name: "Kantor Makassar",
      label: "KETERANGAN LOKASI — KANTOR MAKASSAR",
      address: "Jl. Pengayoman Komp. Akik Hijau Blok C No. 7, Kota Makassar",
      mapEmbed:
        "https://maps.google.com/maps?q=Jl.%20Pengayoman%20Komp.%20Akik%20Hijau%20Blok%20C%20No.%207%20Makassar&t=&z=16&ie=UTF8&iwloc=&output=embed",
      mapUrl: "https://www.google.com/maps/search/?api=1&query=Jl.+Pengayoman+Komp.+Akik+Hijau+Blok+C+No.+7+Makassar",
      phoneDisplay: "Admin Makassar (+62 811-4660-1090)",
      waNumber: "6281146601090",
    },
    kendari: {
      name: "Kantor Kendari",
      label: "KETERANGAN LOKASI — KANTOR KENDARI",
      address: "Jl. Kompleks Ruko Citraland Blok F01 No. 006, Kota Kendari",
      mapEmbed:
        "https://maps.google.com/maps?q=Kompleks%20Ruko%20Citraland%20Blok%20F01%20No.%20006%20Kendari&t=&z=16&ie=UTF8&iwloc=&output=embed",
      mapUrl: "https://www.google.com/maps/search/?api=1&query=Kompleks+Ruko+Citraland+Blok+F01+No.+006+Kendari",
      phoneDisplay: "Admin Kendari (+62 811-4588-090)",
      waNumber: "628114588090",
    },
  };

  if (officeTabs.length > 0) {
    const selectOffice = (officeKey) => {
      const office = OFFICES[officeKey] || OFFICES.makassar;
      officeTabs.forEach((tab) => {
        const isActive = tab.getAttribute("data-office") === officeKey;
        tab.classList.toggle("is-active", isActive);
        tab.setAttribute("aria-selected", String(isActive));
      });
      if (officeMapFrame) officeMapFrame.src = office.mapEmbed;
      if (officeLabel) officeLabel.textContent = office.label;
      if (officeAddress) officeAddress.textContent = office.address;
      if (officeMapLink) officeMapLink.href = office.mapUrl;
      if (officePhoneLink) {
        officePhoneLink.textContent = office.phoneDisplay;
        officePhoneLink.href = `https://wa.me/${office.waNumber}`;
      }
      if (officeTargetLabel) officeTargetLabel.textContent = office.name;
      if (officeBranchInput) officeBranchInput.value = office.waNumber;
      if (officeNameInput) officeNameInput.value = office.name;
    };

    officeTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        selectOffice(tab.getAttribute("data-office") || "makassar");
      });
    });
  }

  const consultForm = document.getElementById("consultForm");
  const consultFeedback = document.getElementById("consultFeedback");

  if (consultForm && consultFeedback) {
    const showFeedback = (message, type) => {
      consultFeedback.textContent = message;
      consultFeedback.classList.remove("is-error", "is-success");
      consultFeedback.classList.add(type === "error" ? "is-error" : "is-success");
      consultFeedback.hidden = false;
    };

    consultForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const data = new FormData(consultForm);
      const nama = String(data.get("nama") || "").trim();
      const wilayah = String(data.get("wilayah") || "").trim();
      const whatsapp = String(data.get("whatsapp") || "").trim();
      const kebutuhan = String(data.get("kebutuhan") || "").trim();
      const ukuran = String(data.get("ukuran") || "");
      const gaya = String(data.get("gaya") || "");
      const properti = String(data.get("properti") || "");
      const budget = String(data.get("budget") || "");
      const media = String(data.get("media") || "");
      const cabang = String(data.get("cabang") || "6281146601090");
      const kantor = String(data.get("kantor") || "Kantor Makassar");

      if (!nama || !wilayah || !whatsapp || !kebutuhan) {
        showFeedback("Mohon lengkapi Nama, Kecamatan / Wilayah, No. WhatsApp, dan Kebutuhan Desain Interior.", "error");
        return;
      }

      if (!ukuran || !gaya || !properti || !budget || !media) {
        showFeedback("Mohon pilih satu opsi pada setiap pertanyaan pilihan (Ukuran, Gaya, Properti, Budget, dan Media Konsultasi).", "error");
        return;
      }

      const lines = [
        `Halo Sembilan Puluh Interior (${kantor}), saya ingin mengajukan konsultasi desain interior:`,
        "",
        `*Nama:* ${nama}`,
        `*Kecamatan / Wilayah:* ${wilayah}`,
        `*No. WhatsApp:* ${whatsapp}`,
        `*Kebutuhan Desain Interior:* ${kebutuhan}`,
        `*Ukuran Ruangan / Lahan:* ${ukuran}`,
        `*Gaya Desain Interior:* ${gaya}`,
        `*Jenis Properti / Lantai:* ${properti}`,
        `*Estimasi Budget:* ${budget}`,
        `*Media Konsultasi:* ${media}`,
      ];

      const waUrl = `https://wa.me/${cabang}?text=${encodeURIComponent(lines.join("\n"))}`;
      showFeedback(`Terima kasih! Mengarahkan Anda ke WhatsApp ${kantor}...`, "success");
      window.open(waUrl, "_blank", "noopener,noreferrer");
    });
  }
})();
