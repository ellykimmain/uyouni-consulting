/* 유와이(uy.) 컨설팅 — 문의 폼 · 화면 동작 */
(function () {
  "use strict";

  var EMAIL = "ellykimmain@gmail.com";
  var form = document.getElementById("inquiry-form");
  var donePanel = document.getElementById("form-done");
  var failPanel = document.getElementById("form-fail");
  var submitBtn = document.getElementById("submit-btn");

  /* ---------- header ---------- */
  var header = document.querySelector(".site-header");
  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-stuck", window.scrollY > 12);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- reveal on scroll ---------- */
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce && "IntersectionObserver" in window) {
    var targets = document.querySelectorAll(
      ".hero-copy, .hero-visual, .statement .wrap, .section .wrap"
    );
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.06 }
    );
    targets.forEach(function (t) {
      t.classList.add("reveal");
      io.observe(t);
    });
  }

  /* ---------- consent detail ---------- */
  var toggle = document.querySelector(".consent-toggle");
  var detail = document.getElementById("consent-detail");
  if (toggle && detail) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      toggle.textContent = open ? "내용 보기" : "접기";
      detail.hidden = open;
    });
  }

  /* ---------- sticky mobile CTA hides over the form and the two-path choice ---------- */
  var mobileCta = document.querySelector(".mobile-cta");
  var contact = document.getElementById("contact");
  if (mobileCta && contact && "IntersectionObserver" in window) {
    var zones = [contact, document.getElementById("diagnosis")].filter(Boolean);
    var onScreen = [];
    var cio = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          var i = onScreen.indexOf(e.target);
          if (e.isIntersecting && i === -1) onScreen.push(e.target);
          else if (!e.isIntersecting && i !== -1) onScreen.splice(i, 1);
        });
        mobileCta.classList.toggle("is-hidden", onScreen.length > 0);
      },
      { threshold: 0.12 }
    );
    zones.forEach(function (zone) { cio.observe(zone); });
  }

  /* ---------- form ---------- */
  if (!form) return;

  var nameEl = document.getElementById("name");
  var roleEl = document.getElementById("role");
  var regionEl = document.getElementById("region");
  var phoneEl = document.getElementById("phone");
  var emailEl = document.getElementById("email");
  var msgEl = document.getElementById("message");
  var agreeEl = document.getElementById("agree");
  var mailFallback = document.getElementById("mailto-fallback");
  var failMailto = document.getElementById("fail-mailto");

  function fieldOf(el) {
    return el ? el.closest(".field") || el.closest(".radset") : null;
  }

  function setError(el, message) {
    var box = fieldOf(el);
    var err = box ? box.querySelector(".err") : null;
    if (box) box.classList.toggle("has-error", !!message);
    if (err) err.textContent = message || "";
    if (el && el.setAttribute) {
      if (message) el.setAttribute("aria-invalid", "true");
      else el.removeAttribute("aria-invalid");
    }
  }

  function statusValue() {
    var checked = form.querySelector('input[name="현재상태"]:checked');
    return checked ? checked.value : "";
  }

  function validate() {
    var firstBad = null;
    function bad(el, msg) {
      setError(el, msg);
      if (!firstBad) firstBad = el;
    }

    setError(nameEl, "");
    setError(regionEl, "");
    setError(phoneEl, "");
    setError(emailEl, "");
    setError(msgEl, "");
    setError(agreeEl, "");
    var radset = form.querySelector(".radset");
    if (radset) radset.classList.remove("has-error");
    var radErr = radset ? radset.querySelector(".err") : null;
    if (radErr) radErr.textContent = "";

    if (!nameEl.value.trim()) bad(nameEl, "성함을 적어 주세요.");

    if (!statusValue()) {
      if (radset) radset.classList.add("has-error");
      if (radErr) radErr.textContent = "현재 상태를 선택해 주세요.";
      if (!firstBad) firstBad = form.querySelector('input[name="현재상태"]');
    }

    if (!regionEl.value.trim()) bad(regionEl, "지역을 적어 주세요. (예: 서울 강남)");

    var digits = phoneEl.value.replace(/[^0-9]/g, "");
    if (!digits) bad(phoneEl, "연락처를 적어 주세요.");
    else if (digits.length < 9 || digits.length > 11)
      bad(phoneEl, "연락처 형식을 확인해 주세요. (예: 010-0000-0000)");

    var email = emailEl.value.trim();
    if (!email) bad(emailEl, "회신 받을 이메일을 적어 주세요.");
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))
      bad(emailEl, "이메일 주소 형식을 확인해 주세요.");

    if (msgEl.value.trim().length < 5)
      bad(msgEl, "문의 내용을 다섯 자 이상 적어 주세요.");

    if (!agreeEl.checked) bad(agreeEl, "개인정보 수집·이용에 동의해 주세요.");

    if (firstBad) {
      var focusEl = firstBad.type === "checkbox" || firstBad.type === "radio" ? agreeEl : firstBad;
      try {
        focusEl.focus({ preventScroll: true });
        firstBad.scrollIntoView({ behavior: "smooth", block: "center" });
      } catch (e) {}
    }
    return !firstBad;
  }

  ["input", "change"].forEach(function (evt) {
    form.addEventListener(evt, function (e) {
      var t = e.target;
      if (!t || !t.name) return;
      if (t.name === "현재상태") {
        var radset = form.querySelector(".radset");
        if (radset) radset.classList.remove("has-error");
        var err = radset ? radset.querySelector(".err") : null;
        if (err) err.textContent = "";
      } else if (t.name === "동의") {
        setError(agreeEl, "");
      } else {
        setError(t, "");
      }
    });
  });

  function subjectLine() {
    var name = nameEl.value.trim();
    var role = roleEl.value;
    var status = statusValue();
    var region = regionEl.value.trim();
    var who = name + (role ? " " + role : "");
    return "[병원 컨설팅 문의] " + who + " · " + status + (region ? " · " + region : "");
  }

  function bodyText() {
    var lines = [
      "성함: " + nameEl.value.trim(),
      "직책: " + (roleEl.value || "-"),
      "현재 상태: " + statusValue(),
      "지역: " + regionEl.value.trim(),
      "연락처: " + phoneEl.value.trim(),
      "회신 이메일: " + emailEl.value.trim(),
      "",
      "[문의 내용]",
      msgEl.value.trim(),
    ];
    return lines.join("\r\n");
  }

  function mailtoHref() {
    return (
      "mailto:" + EMAIL +
      "?subject=" + encodeURIComponent(subjectLine()) +
      "&body=" + encodeURIComponent(bodyText())
    );
  }

  function buildMailto() {
    var href = mailtoHref();
    if (mailFallback) mailFallback.href = href;
    if (failMailto) failMailto.href = href;
  }

  function showPanel(which) {
    form.hidden = which !== "form";
    donePanel.hidden = which !== "done";
    failPanel.hidden = which !== "fail";
    if (which === "done") {
      donePanel.focus();
      window.scrollTo({
        top: donePanel.getBoundingClientRect().top + window.scrollY - 110,
        behavior: "smooth",
      });
    }
    if (which === "fail") {
      failPanel.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  function setLoading(on) {
    submitBtn.disabled = on;
    submitBtn.classList.toggle("is-loading", on);
    submitBtn.querySelector(".btn-label").textContent = on ? "보내는 중…" : "문의 보내기";
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validate()) return;
    buildMailto();

    var payload = {
      성함: nameEl.value.trim(),
      직책: roleEl.value || "-",
      현재상태: statusValue(),
      지역: regionEl.value.trim(),
      연락처: phoneEl.value.trim(),
      이메일: emailEl.value.trim(),
      문의내용: msgEl.value.trim(),
      _subject: subjectLine(),
      _replyto: emailEl.value.trim(),
      _template: "table",
      _captcha: "false",
      _honey: (form.querySelector(".hp") || {}).value || "",
    };

    setLoading(true);

    var endpoint = form.getAttribute("data-endpoint");

    fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
    })
      .then(function (res) {
        return res.json().catch(function () {
          return { success: String(res.ok) };
        });
      })
      .then(function (data) {
        var ok = data && (data.success === true || data.success === "true");
        if (ok) {
          form.reset();
          showPanel("done");
        } else {
          showPanel("fail");
        }
      })
      .catch(function () {
        showPanel("fail");
      })
      .then(function () {
        setLoading(false);
      });
  });

  var againBtn = document.getElementById("again-btn");
  if (againBtn) {
    againBtn.addEventListener("click", function () {
      showPanel("form");
      nameEl.focus();
    });
  }

  var copyBtn = document.getElementById("copy-email");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var text = copyBtn.getAttribute("data-email") || EMAIL;
      var done = function () {
        var old = copyBtn.textContent;
        copyBtn.textContent = "복사됨";
        setTimeout(function () {
          copyBtn.textContent = old;
        }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function () {});
      } else {
        var ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); done(); } catch (e) {}
        document.body.removeChild(ta);
      }
    });
  }

  buildMailto();
})();
