/* 共用腳本：導覽列、分頁籤、互動考古題、倒數、檢核清單 */
(function () {
  /* 三次段考各一套頁面：第一次段考用原檔名（math.html），第二次加 -2（math-2.html），第三次（期末考）加 -3（math-3.html）。
     首頁：index-1.html 第一次、index-2.html 第二次、index.html 是目前這一次（第三次）。 */
  var JP = ["japan.html", "日本交流"];
  var EXAMS = {
    1: { label: "第一次段考", home: "index-1.html", suffix: "", nav: [
      ["index-1.html", "首頁"], ["exam.html", "考試日期與規範"], ["books.html", "教科書與範圍"], "|",
      ["math.html", "數學"], ["chinese.html", "國文"], ["geography.html", "地理"], ["physics.html", "物理"],
      ["english.html", "英文"], ["history.html", "歷史"], ["biology.html", "生物"], "|", JP] },
    2: { label: "第二次段考", home: "index-2.html", suffix: "-2", nav: [
      ["index-2.html", "首頁"], ["exam-2.html", "考試日期與規範"], ["books-2.html", "教科書與範圍"], "|",
      ["math-2.html", "數學"], ["chinese-2.html", "國文"], ["writing-2.html", "作文"], ["english-2.html", "英文"],
      ["physics-2.html", "物理"], ["biology-2.html", "生物"], ["history-2.html", "歷史"], ["geography-2.html", "地理"],
      ["pe-2.html", "體育"], "|", JP] },
    3: { label: "期末考", home: "index.html", suffix: "-3", nav: [
      ["index.html", "首頁"], ["exam-3.html", "考試日期與規範"], ["books-3.html", "教科書與範圍"], "|",
      ["math-3.html", "數學"], ["chinese-3.html", "國文"], ["english-3.html", "英文"], ["physics-3.html", "物理"],
      ["biology-3.html", "生物"], ["history-3.html", "歷史"], ["geography-3.html", "地理"], ["health-3.html", "健護"], "|", JP] }
  };
  var CURRENT = 3;                          // 首頁與中立頁面（日本交流）屬於哪一次
  var NEUTRAL = { "japan.html": 1 };

  function store(key, val) {
    try {
      if (val === undefined) return JSON.parse(localStorage.getItem(key) || "null");
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) { return null; }
  }

  /* 首頁連結：本機開檔用 index.html，網站上用 ./ */
  var HOME = location.protocol === "file:" ? "index.html" : "./";
  var href = function (f) { return f === "index.html" ? HOME : f; };

  var here = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  if (here.indexOf(".html") < 0) here = "index.html";
  var neutral = !!NEUTRAL[here];
  var exam = CURRENT, m;
  if (here === "index-1.html") exam = 1;
  else if (here === "index-2.html") exam = 2;
  else if (here === "index.html" || neutral) exam = CURRENT;
  else if ((m = here.match(/-([23])\.html$/))) exam = +m[1];
  else exam = 1;
  var base = here.replace(/-[23]\.html$/, ".html");          // math-3.html → math.html
  var isHome = /^index(-\d)?\.html$/.test(here);
  var hash = location.hash && /^#(chapters|notes|formula|past|mock|apply|tips)$/.test(location.hash) ? location.hash : "";
  function inNav(n, f) { return EXAMS[n].nav.some(function (x) { return x !== "|" && x[0] === f; }); }
  function counterpart(n) {                                   // 同一頁在第 n 次段考的檔名
    if (neutral || isHome) return EXAMS[n].home;
    var f = base.replace(/\.html$/, EXAMS[n].suffix + ".html");
    return inNav(n, f) ? f : EXAMS[n].home;
  }

  /* ---------- nav ---------- */
  var bar = document.getElementById("topbar");
  if (bar) {
    var html = '<div class="topbar-inner"><a class="brand" href="' + href(EXAMS[exam].home) + '">陽明高一段考衝刺 <span class="seat">107</span></a>' +
      '<div class="exam-switch" role="group" aria-label="切換段考">';
    [1, 2, 3].forEach(function (n) {
      var cur = !neutral && n === exam, f = cur ? here : counterpart(n);
      var same = !neutral && !isHome && f !== EXAMS[n].home;  // 有同一科才帶分頁
      html += '<a href="' + href(f) + (same && !cur ? hash : "") + '"' + (cur ? ' aria-current="true"' : "") +
        (!neutral && !isHome && !same ? ' title="這次段考沒有考這一科，會回到該次首頁"' : "") + ">" + EXAMS[n].label + "</a>";
    });
    html += '</div><nav class="nav" aria-label="主選單">';
    EXAMS[exam].nav.forEach(function (n) {
      if (n === "|") { html += '<span class="sep" aria-hidden="true"></span>'; return; }
      html += '<a href="' + href(n[0]) + '"' + (here === n[0] ? ' aria-current="page"' : "") + ">" + n[1] + "</a>";
    });
    bar.innerHTML = html + "</nav></div>";
    var setH = function () { document.documentElement.style.setProperty("--topbar-h", bar.offsetHeight + "px"); };
    setH(); window.addEventListener("resize", setH);
  }

  document.querySelectorAll('a[href="index.html"]').forEach(function (a) { a.setAttribute("href", HOME); });
  document.documentElement.dataset.exam = String(exam);

  /* ---------- tabs ---------- */
  var tabBar = document.querySelector(".tabs");
  if (tabBar) {
    var btns = Array.prototype.slice.call(tabBar.querySelectorAll("button[data-tab]"));
    var panels = btns.map(function (b) { return document.getElementById(b.dataset.tab); });
    tabBar.setAttribute("role", "tablist");
    function show(id, push) {
      var found = false;
      btns.forEach(function (b, i) {
        var on = b.dataset.tab === id;
        if (on) found = true;
        b.setAttribute("role", "tab");
        b.setAttribute("aria-selected", on ? "true" : "false");
        if (panels[i]) { panels[i].hidden = !on; panels[i].setAttribute("role", "tabpanel"); }
      });
      if (!found) {
        // 錨點在某個分頁裡（例如 #ch-1-1）：打開那個分頁再捲過去
        var target = id && document.getElementById(id);
        var panel = target && target.closest && target.closest(".panel");
        if (panel && panel.id) {
          show(panel.id, false);
          setTimeout(function () { target.scrollIntoView({ block: "start" }); }, 0);
          return;
        }
        return show(btns[0].dataset.tab, false);
      }
      if (push) {
        try { history.replaceState(null, "", "#" + id); } catch (e) { location.hash = id; }
        var top = tabBar.getBoundingClientRect().top + window.scrollY - (bar ? bar.offsetHeight : 0) - 4;
        if (window.scrollY > top) window.scrollTo(0, top);
      }
    }
    btns.forEach(function (b) { b.addEventListener("click", function () { show(b.dataset.tab, true); }); });
    show((location.hash || "").slice(1) || btns[0].dataset.tab, false);
    window.addEventListener("hashchange", function () { show(location.hash.slice(1), false); });
  }

  /* ---------- quiz ---------- */
  document.querySelectorAll(".q[data-answer]").forEach(function (q) {
    var ans = q.dataset.answer.toUpperCase();
    var multi = q.hasAttribute("data-multi");
    var buttons = Array.prototype.slice.call(q.querySelectorAll(".opts button"));
    var details = q.querySelector("details");
    buttons.forEach(function (b, i) {
      var letter = b.dataset.opt || String.fromCharCode(65 + i);
      b.dataset.opt = letter;
      b.type = "button";
      if (ans.indexOf(letter) >= 0) b.classList.add("is-ans");
      b.innerHTML = '<span class="bubble" aria-hidden="true">' + letter + "</span><span>" + b.innerHTML + "</span>";
    });
    function reveal() {
      var picked = buttons.filter(function (b) { return b.classList.contains("picked"); })
        .map(function (b) { return b.dataset.opt; }).sort().join("");
      q.dataset.result = picked === ans.split("").sort().join("") ? "right" : "wrong";
      var exam = q.closest(".exam");
      if (exam && exam._score) exam._score();
      buttons.forEach(function (b) {
        var isAns = ans.indexOf(b.dataset.opt) >= 0;
        if (isAns) b.classList.add("correct");
        else if (b.classList.contains("picked") || b.classList.contains("picked-multi")) b.classList.add("wrong");
        b.classList.remove("picked-multi");
        b.disabled = true;
      });
      if (details) details.open = true;
    }
    if (!multi) {
      buttons.forEach(function (b) {
        b.addEventListener("click", function () { b.classList.add("picked"); reveal(); });
      });
    } else {
      buttons.forEach(function (b) {
        b.addEventListener("click", function () { b.classList.toggle("picked-multi"); b.classList.toggle("picked"); });
      });
      var chk = document.createElement("button");
      chk.type = "button"; chk.className = "multi-check"; chk.textContent = "多選題：選好後按這裡對答案";
      q.querySelector(".opts").after(chk);
      chk.addEventListener("click", function () { reveal(); chk.remove(); });
    }
  });

  /* ---------- 每個分頁：一鍵顯示所有答案 ---------- */
  document.querySelectorAll(".panel").forEach(function (panel) {
    var dets = Array.prototype.slice.call(panel.querySelectorAll("details"));
    if (!dets.length) return;
    var hasOpts = !!panel.querySelector(".q[data-answer] .opts");
    var bar = document.createElement("label");
    bar.className = "show-all";
    bar.innerHTML = '<input type="checkbox"> <span>顯示所有答案' + (hasOpts ? "（標出正確選項並打開解析）" : "與解析") + "</span>";
    var box = bar.querySelector("input");
    var h2 = panel.querySelector(":scope > h2");
    if (h2) h2.after(bar); else panel.prepend(bar);
    box.addEventListener("change", function () {
      panel.classList.toggle("answers-on", box.checked);
      dets.forEach(function (d) {
        var q = d.closest(".q");
        if (box.checked) d.open = true;
        else if (!(q && q.dataset.result)) d.open = false; // 自己作答過的題目保持打開
      });
    });
  });

  /* ---------- mock exam: live score + timer ---------- */
  document.querySelectorAll(".exam").forEach(function (exam) {
    var qs = Array.prototype.slice.call(exam.querySelectorAll(".q[data-answer]"));
    var pts = function (q) { return parseFloat(q.dataset.points || "1"); };
    var total = qs.reduce(function (s, q) { return s + pts(q); }, 0);
    var box = exam.querySelector(".exam-score");
    exam._score = function () {
      var done = 0, got = 0;
      qs.forEach(function (q) {
        if (!q.dataset.result) return;
        done++;
        if (q.dataset.result === "right") got += pts(q);
      });
      if (box) box.innerHTML = "選擇題已作答 <b>" + done + "</b> / " + qs.length + " 題　得分 <b>" + (Math.round(got * 10) / 10) + "</b> / " + total +
        (done === qs.length && qs.length ? "　<span class=\"done\">全部完成！非選題請對照解析自行給分</span>" : "");
    };
    exam._score();
  });

  document.querySelectorAll(".exam-timer[data-min]").forEach(function (el) {
    var total = parseInt(el.dataset.min, 10) * 60, left = total, id = null;
    el.innerHTML = '<span class="clock" aria-live="off"></span>' +
      '<button type="button" data-act="go">開始計時</button><button type="button" data-act="reset">重設</button>';
    var clock = el.querySelector(".clock"), go = el.querySelector('[data-act="go"]');
    function draw() {
      var m = Math.floor(left / 60), s = left % 60;
      clock.textContent = (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
      el.classList.toggle("low", left <= 300 && left > 0);
      el.classList.toggle("over", left <= 0);
      if (left <= 0) clock.textContent = "時間到，停筆！";
    }
    function stop() { clearInterval(id); id = null; go.textContent = left < total ? "繼續" : "開始計時"; }
    go.addEventListener("click", function () {
      if (id) return stop();
      if (left <= 0) return;
      go.textContent = "暫停";
      id = setInterval(function () { left--; draw(); if (left <= 0) stop(); }, 1000);
    });
    el.querySelector('[data-act="reset"]').addEventListener("click", function () { stop(); left = total; draw(); go.textContent = "開始計時"; });
    draw();
  });

  /* ---------- 自己填的欄位（例如房號），只存在這台裝置 ---------- */
  document.querySelectorAll("input[data-save], textarea[data-save]").forEach(function (el) {
    var key = "janet-field-" + el.dataset.save;
    var v = store(key);
    if (typeof v === "string") el.value = v;
    el.addEventListener("input", function () { store(key, el.value); });
  });

  /* ---------- 行動電源 Wh 計算 ---------- */
  document.querySelectorAll(".wh-calc").forEach(function (box) {
    var mah = box.querySelector("[name=mah]"), volt = box.querySelector("[name=volt]"), out = box.querySelector(".wh-out");
    function calc() {
      var a = parseFloat(mah.value), v = parseFloat(volt.value);
      if (!(a > 0) || !(v > 0)) { out.textContent = "輸入行動電源上標示的 mAh 與電壓"; out.className = "wh-out"; return; }
      var wh = a * v / 1000, r = Math.round(wh * 10) / 10;
      if (wh <= 100) { out.textContent = r + " Wh：100 Wh 以下，可放手提行李（每人備用電池最多 2 個）"; out.className = "wh-out ok"; }
      else if (wh <= 160) { out.textContent = r + " Wh：超過 100 Wh，要航空公司同意才能帶"; out.className = "wh-out warn"; }
      else { out.textContent = r + " Wh：超過 160 Wh，不能帶上飛機"; out.className = "wh-out bad"; }
    }
    mah.addEventListener("input", calc); volt.addEventListener("input", calc); calc();
  });

  /* ---------- 自我介紹產生器：選項存在 option 的 data-zh/ja/r/en，模板寫在輸出元素的 data-template ---------- */
  document.querySelectorAll(".intro-builder").forEach(function (root) {
    var fields = Array.prototype.slice.call(root.querySelectorAll("input[name], select[name]"));
    var outs = Array.prototype.slice.call(root.querySelectorAll("[data-template]"));
    fields.forEach(function (f) {
      var key = "janet-intro-" + f.name, v = store(key);
      if (typeof v === "string") f.value = v;
      f.addEventListener("input", function () { store(key, f.value); render(); });
      f.addEventListener("change", function () { store(key, f.value); render(); });
    });
    function val(token) {
      var parts = token.split("."), f = root.querySelector('[name="' + parts[0] + '"]');
      if (!f) return "";
      if (f.tagName === "SELECT") { var o = f.options[f.selectedIndex]; return o ? (o.dataset[parts[1] || "zh"] || "") : ""; }
      var v = f.value.trim();
      if (!v && f.dataset.fallback) { var fb = root.querySelector('[name="' + f.dataset.fallback + '"]'); v = fb ? fb.value.trim() : ""; }
      return v;
    }
    function fill(t) {
      // [[ ... ]] 片段裡只要有空的欄位，整段省略（例如沒參加社團）
      t = t.replace(/\[\[([\s\S]*?)\]\]/g, function (_, seg) {
        var empty = false;
        seg.replace(/\{([\w.]+)\}/g, function (__, k) { if (!val(k)) empty = true; return ""; });
        return empty ? "" : seg;
      });
      return t.replace(/\{([\w.]+)\}/g, function (_, k) { return val(k) || "＿＿"; }).replace(/\s{2,}/g, " ").trim();
    }
    function render() { outs.forEach(function (o) { o.textContent = fill(o.dataset.template); }); }
    root.querySelectorAll("[data-copy]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var el = root.querySelector(btn.dataset.copy), text = el ? el.textContent : "";
        var done = function () { var t = btn.textContent; btn.textContent = "已複製"; setTimeout(function () { btn.textContent = t; }, 1500); };
        try {
          navigator.clipboard.writeText(text).then(done, function () { selectText(el); });
        } catch (e) { selectText(el); }
      });
    });
    function selectText(el) { try { var r = document.createRange(); r.selectNodeContents(el); var s = getSelection(); s.removeAllRanges(); s.addRange(r); } catch (e) {} }
    render();
  });

  /* ---------- 回到頂端（右下角） ---------- */
  (function () {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "to-top";
    btn.setAttribute("aria-label", "回到頂端");
    btn.innerHTML = '<span aria-hidden="true">↑</span><small>頂端</small>';
    btn.hidden = true;
    document.body.appendChild(btn);
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      var first = document.querySelector(".brand");
      if (first) first.focus({ preventScroll: true });
    });
    var ticking = false;
    function update() { btn.hidden = window.scrollY < 400; ticking = false; }
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  })();

  /* ---------- countdown ---------- */
  document.querySelectorAll("[data-countdown]").forEach(function (el) {
    var target = new Date(el.dataset.countdown).getTime();
    function tick() {
      var ms = target - Date.now();
      var out = el.querySelector(".num"), unit = el.querySelector(".unit");
      if (ms <= -2 * 864e5) { out.textContent = "已考完"; unit.textContent = el.dataset.doneLabel || "這次段考已經結束"; return; }
      if (ms <= 0) { out.textContent = "考試週"; unit.textContent = "加油，穩穩寫！"; return; }
      var d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5);
      out.innerHTML = d + "<small>天</small>" + h + "<small>小時</small>";
      unit.textContent = el.dataset.label || "距離第一節開考";
    }
    tick(); setInterval(tick, 60000);
  });

  /* ---------- checklists ---------- */
  document.querySelectorAll(".checklist[data-key]").forEach(function (ul) {
    var key = "janet-check-" + ul.dataset.key;
    var saved = store(key) || {};
    ul.querySelectorAll("input[type=checkbox]").forEach(function (cb, i) {
      cb.id = cb.id || (ul.dataset.key + "-c" + i);
      if (saved[i]) cb.checked = true;
      cb.addEventListener("change", function () { saved[i] = cb.checked; store(key, saved); });
    });
  });
})();
