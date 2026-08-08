/* Bitway Token (BTW) information site — shared interactive behaviour. */
(function () {
  "use strict";

  /* ---------- Navbar scroll state ---------- */
  var navbar = document.querySelector("nav[data-section='navbar']");
  function updateNavbar() {
    if (!navbar) return;
    if (window.scrollY > 24) {
      navbar.classList.add("navbar-scrolled");
    } else {
      navbar.classList.remove("navbar-scrolled");
    }
  }
  window.addEventListener("scroll", updateNavbar, { passive: true });
  updateNavbar();

  /* ---------- Mobile menu toggle ---------- */
  var menuToggle = document.querySelector(".menu-toggle");
  var mobileMenu = document.querySelector(".mobile-menu");
  function closeMenu() {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute("aria-expanded", "false");
    mobileMenu.classList.remove("open");
  }
  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", function () {
      var expanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!expanded));
      mobileMenu.classList.toggle("open", !expanded);
    });
    mobileMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth >= 768) closeMenu();
    });
  }

  /* ---------- Smooth scrolling for in-page anchors ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener("click", function (e) {
      var id = anchor.getAttribute("href");
      if (!id || id === "#") return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var offset = 88; /* fixed navbar height + breathing room */
      var top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: top, behavior: "smooth" });
      closeMenu();
    });
  });

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll(".faq-item").forEach(function (item) {
    var trigger = item.querySelector(".faq-question");
    if (!trigger) return;
    trigger.addEventListener("click", function () {
      var isOpen = item.classList.contains("open");
      /* close siblings within the same list */
      var list = item.closest(".faq-list");
      if (list) {
        list.querySelectorAll(".faq-item.open").forEach(function (other) {
          other.classList.remove("open");
          var b = other.querySelector(".faq-question");
          if (b) b.setAttribute("aria-expanded", "false");
        });
      }
      item.classList.toggle("open", !isOpen);
      trigger.setAttribute("aria-expanded", String(!isOpen));
    });
  });

  /* ---------- News filter + pagination ---------- */
  var newsGrid = document.querySelector("[data-news-grid]");
  if (newsGrid) {
    var cards = Array.prototype.slice.call(newsGrid.querySelectorAll(".news-card"));
    var filterButtons = document.querySelectorAll(".filter-btn");
    var prevBtn = document.querySelector("[data-page-prev]");
    var nextBtn = document.querySelector("[data-page-next]");
    var pageInfo = document.querySelector("[data-page-info]");
    var emptyState = document.querySelector("[data-news-empty]");
    var pageSize = parseInt(newsGrid.getAttribute("data-page-size") || "6", 10);
    var currentFilter = "all";
    var currentPage = 1;

    function visibleCards() {
      return cards.filter(function (card) {
        return currentFilter === "all" || card.getAttribute("data-category") === currentFilter;
      });
    }

    function render() {
      var matched = visibleCards();
      var totalPages = Math.max(1, Math.ceil(matched.length / pageSize));
      if (currentPage > totalPages) currentPage = totalPages;
      var start = (currentPage - 1) * pageSize;
      var pageItems = matched.slice(start, start + pageSize);
      cards.forEach(function (card) {
        card.classList.toggle("hidden-card", pageItems.indexOf(card) === -1);
      });
      if (pageInfo) pageInfo.textContent = "Page " + currentPage + " of " + totalPages;
      if (prevBtn) prevBtn.disabled = currentPage <= 1;
      if (nextBtn) nextBtn.disabled = currentPage >= totalPages;
      if (emptyState) emptyState.classList.toggle("hidden", matched.length > 0);
    }

    filterButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        currentFilter = btn.getAttribute("data-filter") || "all";
        currentPage = 1;
        filterButtons.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle("active-filter", active);
          b.classList.toggle("primary-button", active);
          b.classList.toggle("text-primary-cta-text", active);
          b.classList.toggle("card", !active);
        });
        render();
      });
    });
    if (prevBtn) prevBtn.addEventListener("click", function () { currentPage -= 1; render(); });
    if (nextBtn) nextBtn.addEventListener("click", function () { currentPage += 1; render(); });
    render();
  }

  /* ---------- Contact form (opens the visitor's email client via mailto) ---------- */
  var contactForm = document.querySelector("[data-contact-form]");
  if (contactForm) {
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var status = contactForm.querySelector("[data-form-status]");
      if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        return;
      }
      var recipient = contactForm.getAttribute("data-recipient") || "";
      var name = (contactForm.querySelector("[name='name']") || {}).value || "";
      var email = (contactForm.querySelector("[name='email']") || {}).value || "";
      var message = (contactForm.querySelector("[name='message']") || {}).value || "";
      var subject = "Website enquiry from " + name;
      var body = message + "\n\n— " + name + " (" + email + ")";
      window.location.href =
        "mailto:" + encodeURIComponent(recipient) +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(body);
      if (status) {
        status.textContent =
          "Your email client should now open with your message pre-filled. If it does not, please email us directly at " +
          recipient + ".";
        status.classList.remove("hidden");
      }
    });
  }

  /* ---------- Footer year ---------- */
  var yearEl = document.querySelector("[data-year]");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
