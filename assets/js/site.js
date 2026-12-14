(function () {
  "use strict";

  /* ---------- clocks: where the readers are ---------- */
  var clocks = document.querySelectorAll("[data-tz]");
  function tickClocks() {
    var now = new Date();
    clocks.forEach(function (el) {
      try {
        el.textContent = new Intl.DateTimeFormat("en-GB", {
          hour: "2-digit", minute: "2-digit", hour12: false, timeZone: el.getAttribute("data-tz")
        }).format(now);
      } catch (e) { el.textContent = "--:--"; }
    });
  }
  if (clocks.length) { tickClocks(); setInterval(tickClocks, 20000); }

  /* ---------- dateline ---------- */
  var dl = document.getElementById("dateline");
  if (dl) {
    try {
      dl.textContent = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Karachi" }).format(new Date());
    } catch (e) {}
  }

  /* ---------- ticker: duplicate the run so the loop is seamless ---------- */
  var track = document.querySelector(".ticker .track");
  if (track) track.innerHTML += track.innerHTML;

  /* ---------- index: picture follows the cursor ---------- */
  var peek = document.querySelector(".peek");
  var peekImg = peek ? peek.querySelector("img") : null;
  var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (peek && fine) {
    var x = 0, y = 0, raf = null;
    function place() {
      raf = null;
      var w = peek.offsetWidth, h = peek.offsetHeight;
      var left = x + 28, top = y - h / 2;
      if (left + w > window.innerWidth - 16) left = x - w - 28;
      top = Math.max(16, Math.min(top, window.innerHeight - h - 16));
      peek.style.transform = "translate(" + left + "px," + top + "px) rotate(-1.5deg)";
    }
    document.querySelectorAll(".ix-row[data-img]").forEach(function (row) {
      row.addEventListener("mouseenter", function () {
        peekImg.src = row.getAttribute("data-img");
        peekImg.alt = "";
        peek.classList.add("on");
      });
      row.addEventListener("mouseleave", function () { peek.classList.remove("on"); });
      row.addEventListener("mousemove", function (e) {
        x = e.clientX; y = e.clientY;
        if (!raf) raf = requestAnimationFrame(place);
      });
    });
  }

  /* ---------- article dialogs ---------- */
  document.querySelectorAll("[data-open]").forEach(function (el) {
    el.addEventListener("click", function () {
      var d = document.getElementById(el.getAttribute("data-open"));
      if (!d) return;
      if (peek) peek.classList.remove("on");
      if (typeof d.showModal === "function") d.showModal(); else d.setAttribute("open", "");
    });
  });
  document.querySelectorAll("dialog.project").forEach(function (d) {
    d.addEventListener("click", function (e) { if (e.target === d) d.close(); });
    var c = d.querySelector("[data-close]");
    if (c) c.addEventListener("click", function () { d.close(); });
  });

  /* ---------- coupon ---------- */
  var form = document.getElementById("contact-form");
  if (form) {
    var btn = form.querySelector("button[type='submit']");
    var status = form.querySelector(".form-status");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      status.className = "form-status";
      status.textContent = "Posting it...";
      btn.disabled = true;
      fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
        .then(function (r) { if (!r.ok) throw new Error("failed"); })
        .then(function () {
          status.className = "form-status ok";
          status.textContent = "Received. I'll write back, usually within a day.";
          form.reset();
        })
        .catch(function () {
          status.className = "form-status err";
          status.textContent = "It didn't go through. Try again, or use WhatsApp or email above.";
        })
        .then(function () { btn.disabled = false; });
    });
  }

  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
