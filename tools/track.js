(function () {
  // عدّ استخدام نسخة التصفّح بدون أسماء (GoatCounter)
  var GC = "https://halalkw.goatcounter.com/count";
  function send(path, title, ev, keep) {
    try {
      var u = GC + "?p=" + encodeURIComponent(path) + "&t=" + encodeURIComponent(title || path) + (ev ? "&e=true" : "") + "&s=" + screen.width + "&rnd=" + Math.random().toString(36).slice(2);
      if (keep && window.fetch) fetch(u, { mode: "no-cors", keepalive: true }).catch(function () {});
      else new Image().src = u;
    } catch (e) {}
  }
  var ls = window.localStorage, sa = window.navigator.standalone === true || (window.matchMedia && matchMedia("(display-mode: standalone)").matches);
  var did = null;
  try {
    did = ls.getItem("halal-did");
    if (!did) { did = Math.random().toString(36).slice(2, 8); ls.setItem("halal-did", did); }
    if (!ls.getItem("halal-dev")) { ls.setItem("halal-dev", String(Date.now())); send("/جهاز-جديد", "جهاز جديد"); }
  } catch (e) {}
  var ua = navigator.userAgent, kind = /iPhone/.test(ua) ? "آيفون" : /iPad/.test(ua) ? "آيباد" : /Android/.test(ua) ? "أندرويد" : /Mac/.test(ua) ? "ماك" : /Windows/.test(ua) ? "ويندوز" : "جهاز";
  var DAYS = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  var now = new Date();
  send(sa ? "/فتح-التطبيق" : "/تصفح", sa ? "فتح التطبيق" : "تصفح");
  if (did) send("/جهاز/" + did, kind + " · " + (sa ? "أيقونة" : "متصفح"), true);
  send("/يوم/" + DAYS[now.getDay()], DAYS[now.getDay()], true);
  send("/ساعة/" + now.getHours(), "الساعة " + now.getHours(), true);
  // المدة
  var t0 = Date.now(), sentDur = false;
  function dur() {
    if (sentDur) return; sentDur = true;
    var m = (Date.now() - t0) / 60000, b = m < 1 ? "أقل من دقيقة" : m < 5 ? "1 إلى 5 دقايق" : m < 15 ? "5 إلى 15 دقيقة" : "أكثر من 15 دقيقة";
    send("/مدة/" + b, b, true, true);
  }
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") dur(); else if (sentDur) { sentDur = false; t0 = Date.now(); } });
  window.addEventListener("pagehide", dur);
  // البحث
  var seen = {}, qt = null;
  document.addEventListener("input", function (e) {
    if (!e.target || e.target.id !== "q") return;
    clearTimeout(qt);
    qt = setTimeout(function () {
      var v = String(e.target.value || "").trim().toLowerCase().replace(/\s+/g, " ").slice(0, 40);
      if (v.length < 2 || seen[v]) return; seen[v] = 1;
      send("/بحث/" + v, v, true);
    }, 1800);
  }, true);
  // المطاعم والفلاتر وشنو آكل
  var opened = {};
  document.addEventListener("click", function (e) {
    var t = e.target;
    var chip = t.closest && t.closest("#chips .chip");
    if (chip) { var lb = (chip.firstChild && chip.firstChild.nodeType === 3 ? chip.firstChild.textContent : chip.textContent).trim(); send("/فلتر/" + lb, lb, true); return; }
    if (t.closest && t.closest("#pkSpin")) {
      var on = [].slice.call(document.querySelectorAll(".pkc.on")).map(function (b) { return b.dataset.k || "أي شي"; });
      send("/شنو-آكل/" + (on.join(" + ") || "أي شي"), "شنو آكل", true); return;
    }
    var c = t.closest && t.closest(".card");
    if (c && c.dataset.id) {
      var id = c.dataset.id;
      setTimeout(function () {
        if (!c.classList.contains("open") || opened[id]) return; opened[id] = 1;
        var r = null; try { r = restaurants().find(function (x) { return x.id === id; }); } catch (er) {}
        var nm = r ? r.name : id;
        send("/مطعم/" + nm, nm, true);
      }, 120);
    }
  }, true);
})();
