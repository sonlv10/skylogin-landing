(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* Header scrolled state */
  var header = document.getElementById("site-header");
  if (header) {
    var updateHeader = function () {
      header.classList.toggle("scrolled", window.scrollY > 12);
    };
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
  }

  /* Mobile navigation */
  var toggle = document.getElementById("menu-toggle");
  var mobileNav = document.getElementById("mobile-nav");

  if (toggle && mobileNav) {
    var setMenu = function (open) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Đóng menu điều hướng" : "Mở menu điều hướng");
      if (open) {
        mobileNav.hidden = false;
      } else {
        mobileNav.hidden = true;
      }
    };

    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });

    mobileNav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        setMenu(false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        toggle.focus();
      }
    });

    document.addEventListener("click", function (event) {
      if (
        toggle.getAttribute("aria-expanded") === "true" &&
        !mobileNav.contains(event.target) &&
        !toggle.contains(event.target)
      ) {
        setMenu(false);
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 1024 && toggle.getAttribute("aria-expanded") === "true") {
        var focusInside = mobileNav.contains(document.activeElement);
        setMenu(false);
        if (focusInside) toggle.focus();
      }
    });
  }

  /* Active section highlight (scrollspy) */
  var spyLinks = document.querySelectorAll('.desktop-nav a[href^="#"], .mobile-nav a[href^="#"]:not(.btn)');
  var spyMap = {};

  spyLinks.forEach(function (link) {
    var id = link.getAttribute("href").slice(1);
    if (!document.getElementById(id)) return;
    if (!spyMap[id]) spyMap[id] = [];
    spyMap[id].push(link);
  });

  var spyIds = Object.keys(spyMap);

  if (spyIds.length) {
    var spySections = spyIds.map(function (id) {
      return document.getElementById(id);
    });
    var header = document.getElementById("site-header");

    var setActiveSection = function (activeId) {
      spyIds.forEach(function (id) {
        spyMap[id].forEach(function (link) {
          if (id === activeId) {
            link.setAttribute("aria-current", "location");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      });
    };

    var updateSpy = function () {
      var offset = (header ? header.offsetHeight : 68) + 32;
      var pos = window.scrollY + offset;
      var activeId = null;

      spySections.forEach(function (section) {
        if (section.getBoundingClientRect().top + window.scrollY <= pos) {
          activeId = section.id;
        }
      });

      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        activeId = spySections[spySections.length - 1].id;
      }

      setActiveSection(activeId);
    };

    updateSpy();
    window.addEventListener("scroll", updateSpy, { passive: true });
    window.addEventListener("resize", updateSpy);
  }

  /* Scroll reveal */
  var revealItems = document.querySelectorAll("[data-reveal]");

  if (revealItems.length) {
    if ("IntersectionObserver" in window && !reduceMotion.matches) {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.remove("reveal-pending");
              entry.target.classList.add("reveal-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
      );

      revealItems.forEach(function (item) {
        item.classList.add("reveal-pending");
        observer.observe(item);
      });
    }
  }

  /* Demo video: play in view, pause offscreen, respect reduced motion */
  var demoVideo = document.querySelector(".demo-video");
  if (demoVideo) {
    if (reduceMotion.matches) {
      demoVideo.removeAttribute("autoplay");
      demoVideo.pause();
    } else if ("IntersectionObserver" in window) {
      var demoObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              var playPromise = demoVideo.play();
              if (playPromise && playPromise.catch) {
                playPromise.catch(function () {});
              }
            } else {
              demoVideo.pause();
            }
          });
        },
        { threshold: 0.25 },
      );
      demoObserver.observe(demoVideo);
    }
  }

  /* FAQ: keep one answer open at a time */
  var faqItems = document.querySelectorAll(".faq-list details");
  faqItems.forEach(function (item) {
    item.addEventListener("toggle", function () {
      if (!item.open) return;
      faqItems.forEach(function (other) {
        if (other !== item) {
          other.open = false;
        }
      });
    });
  });

  /* FAQ deep-link: open the targeted answer */
  var openFaqFromHash = function () {
    var hash = window.location.hash;
    if (!hash || hash === "#") return;
    var target = document.getElementById(hash.slice(1));
    if (target && target.tagName === "DETAILS" && !target.open) {
      target.open = true;
    }
  };

  window.addEventListener("hashchange", openFaqFromHash);
  openFaqFromHash();

  /* Footer year */
  var year = document.getElementById("year");
  if (year) {
    year.textContent = String(new Date().getFullYear());
  }
})();
