/* CueVanta website: small enhancements. Every page works without this script. */
(function () {
  "use strict";

  function ready(fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn);
    } else {
      fn();
    }
  }

  function each(selector, fn) {
    Array.prototype.forEach.call(document.querySelectorAll(selector), fn);
  }

  /* Phone menu: close it after a link is chosen, on Escape, on a click outside,
     or when keyboard focus moves past it, so the open list never covers the focused element. */
  function initMenu() {
    var menu = document.querySelector(".nav-menu");
    if (!menu) return;
    var summary = menu.querySelector("summary");

    menu.addEventListener("click", function (event) {
      if (event.target.closest("a")) menu.open = false;
    });

    menu.addEventListener("focusout", function (event) {
      if (menu.open && event.relatedTarget && !menu.contains(event.relatedTarget)) menu.open = false;
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && menu.open) {
        menu.open = false;
        if (summary) summary.focus();
      }
    });

    document.addEventListener("click", function (event) {
      if (menu.open && !menu.contains(event.target)) menu.open = false;
    });
  }

  /* FAQ accordion. The answers are visible in the HTML; the script folds them. */
  function initFaq() {
    var buttons = document.querySelectorAll(".faq-q");
    if (!buttons.length) return;

    function set(button, open) {
      var panel = document.getElementById(button.getAttribute("aria-controls"));
      if (!panel) return;
      button.setAttribute("aria-expanded", open ? "true" : "false");
      panel.hidden = !open;
    }

    Array.prototype.forEach.call(buttons, function (button) {
      set(button, false);
      button.addEventListener("click", function () {
        set(button, button.getAttribute("aria-expanded") !== "true");
      });
    });

    function openFromHash() {
      var id = window.location.hash.slice(1);
      if (!id) return;
      var target = document.getElementById(id);
      var item = target && target.closest(".faq-item");
      var button = item && item.querySelector(".faq-q");
      if (button) set(button, true);
    }

    openFromHash();
    window.addEventListener("hashchange", openFromHash);
  }

  /* Fade and rise on scroll, only for content that starts below the fold. */
  function initReveal() {
    if (!("IntersectionObserver" in window)) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        observer.unobserve(el);
        el.classList.add("is-visible");
        // Hand the element back to its own styles once it has arrived.
        window.setTimeout(function () {
          el.classList.remove("reveal", "is-visible");
          el.style.transitionDelay = "";
        }, 1200);
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });

    var fold = window.innerHeight;
    each("[data-reveal]", function (el) {
      if (el.getBoundingClientRect().top < fold) return;
      var index = 0;
      var sibling = el.previousElementSibling;
      while (sibling) {
        if (sibling.hasAttribute("data-reveal")) index++;
        sibling = sibling.previousElementSibling;
      }
      el.style.transitionDelay = Math.min(index, 5) * 70 + "ms";
      el.classList.add("reveal");
      observer.observe(el);
    });
  }

  /* After a Download for Mac click, say what to do next. The download itself is a plain link. */
  function initDownloadNotes() {
    var template = document.getElementById("download-next");
    if (!template || !("content" in template)) return;

    each("a[data-download]", function (link) {
      link.addEventListener("click", function () {
        var status = document.getElementById(link.getAttribute("data-download"));
        // Whitespace left in the HTML doesn't count as a note already shown.
        if (!status || status.textContent.trim()) return;
        status.textContent = "";
        status.appendChild(template.content.cloneNode(true));
        status.classList.add("is-shown");
      });
    });
  }

  /* Copy buttons, such as the one for the SHA-256. A role="status" element named in
     data-copy-status tells screen readers what happened; data-copied is what it says on success. */
  function initCopy() {
    if (!navigator.clipboard || !window.isSecureContext) return;

    each("[data-copy]", function (button) {
      var source = document.getElementById(button.getAttribute("data-copy"));
      if (!source) return;
      var status = document.getElementById(button.getAttribute("data-copy-status"));
      var copied = button.getAttribute("data-copied") || "Copied";
      var label = button.textContent;
      var timer = 0;

      function say(message) {
        if (status) status.textContent = message;
      }

      button.hidden = false;
      button.addEventListener("click", function () {
        say("");
        navigator.clipboard.writeText(source.textContent.trim()).then(function () {
          button.textContent = "Copied";
          say(copied);
          window.clearTimeout(timer);
          timer = window.setTimeout(function () { button.textContent = label; }, 1600);
        }, function () {
          // Select the text instead, so one keystroke still copies it.
          var selection = window.getSelection();
          if (selection) selection.selectAllChildren(source);
          say("Press Command-C to copy");
        });
      });
    });
  }

  ready(function () {
    initMenu();
    initFaq();
    initReveal();
    initDownloadNotes();
    initCopy();
  });
})();
