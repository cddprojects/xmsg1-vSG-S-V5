(function () {
  var btn = document.querySelector(".menu-btn");
  var list = document.getElementById("nav-list");
  if (btn && list) {
    btn.addEventListener("click", function () {
      var open = list.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
  }

  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () { header.classList.toggle("scrolled", window.scrollY > 8); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  var stack = document.querySelector(".type-stack");
  if (stack) {
    stack.addEventListener("toggle", function (e) {
      var row = e.target;
      if (!row.open) return;
      stack.querySelectorAll("details.type-row").forEach(function (other) {
        if (other !== row) other.open = false;
      });
    }, true);
  }

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce && "IntersectionObserver" in window) {
    var reveals = document.querySelectorAll(".reveal");
    if (reveals.length) {
      var rio = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          rio.unobserve(entry.target);
        });
      }, { threshold: 0.16, rootMargin: "0px 0px -40px 0px" });
      reveals.forEach(function (el) { rio.observe(el); });
    }
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
  }

  var counters = document.querySelectorAll("[data-count]");
  if (counters.length && "IntersectionObserver" in window && !reduce) {
    var format = function (el, v) {
      var target = el.dataset.count;
      var decimals = target.indexOf(".") > -1 ? target.split(".")[1].length : 0;
      var n = decimals ? v.toFixed(decimals) : Math.round(v).toLocaleString("en-SG");
      el.textContent = (el.dataset.prefix || "") + n + (el.dataset.suffix || "");
    };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        io.unobserve(entry.target);
        var el = entry.target, end = parseFloat(el.dataset.count), start = performance.now();
        var tick = function (now) {
          var t = Math.min(1, (now - start) / 1100);
          format(el, end * (1 - Math.pow(1 - t, 3)));
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { io.observe(el); });
  }

  var form = document.getElementById("contact-form");
  if (!form) return;
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var ok = true;
    form.querySelectorAll("[required]").forEach(function (field) {
      var err = field.parentElement.querySelector(".err");
      var empty = !field.value.trim();
      var badEmail = field.type === "email" && !/^\S+@\S+\.\S+$/.test(field.value.trim());
      var bad = empty || badEmail;
      err.textContent = bad ? (badEmail && !empty ? "Enter an email address." : "This field is required.") : "";
      field.setAttribute("aria-invalid", bad ? "true" : "false");
      if (bad) ok = false;
    });
    if (!ok) return;
    var value = function (id) {
      var el = document.getElementById(id);
      return el ? el.value.trim() : "";
    };
    var subject = "Fieldnote SG: " + (value("topic") || "message");
    var body = "Name: " + value("name") + "\nEmail: " + value("email") + "\n\n" + value("msg");
    window.location.href = "mailto:hello@fieldnotesg.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    setTimeout(function () { window.location.href = form.getAttribute("data-thanks") || "thank-you/"; }, 700);
  });
})();
