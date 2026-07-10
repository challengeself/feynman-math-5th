// ===== 费曼学习法 · 五年级数学 — 增强交互脚本 =====
const App = {
  currentTopic: null,
  currentStep: 0,
  quizState: { current: 0, score: 0, answered: [] },
  TOTAL_STEPS: 6,

  init() {
    this.initTheme();
    this.initParticles();
    document.getElementById("backBtn").addEventListener("click", () => this.showHome());
    // 滚动监听
    window.addEventListener("scroll", () => {
      document.querySelector(".navbar").classList.toggle("scrolled", window.scrollY > 10);
    }, { passive: true });
    this.showHome();
  },

  /* ======== 主题切换 ======== */
  initTheme() {
    const pref = window.matchMedia("(prefers-color-scheme: dark)");
    const saved = localStorage.getItem("feynman-theme");
    if (saved) this.setTheme(saved);
    else if (pref.matches) this.setTheme("dark");
    pref.addEventListener("change", e => {
      if (!localStorage.getItem("feynman-theme")) this.setTheme(e.matches ? "dark" : "light");
    });
  },
  setTheme(t) {
    if (t === "dark") { document.documentElement.setAttribute("data-theme", "dark"); document.getElementById("themeBtn").textContent = "☀️"; }
    else { document.documentElement.removeAttribute("data-theme"); document.getElementById("themeBtn").textContent = "🌙"; }
    localStorage.setItem("feynman-theme", t);
  },
  toggleTheme() {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    this.setTheme(isDark ? "light" : "dark");
  },

  /* ======== 粒子效果 ======== */
  initParticles() {
    const c = document.querySelector(".particles-container");
    if (!c) return;
    const syms = ["∫","∑","π","√","∞","Δ","θ","α","β","±","×","÷","+","−","=","1","2","3","4","5","6","7","8","9","0"];
    for (let i = 0; i < 20; i++) {
      const p = document.createElement("span");
      p.classList.add("particle");
      p.textContent = syms[Math.floor(Math.random() * syms.length)];
      p.style.left = Math.random() * 100 + "%";
      p.style.fontSize = (1 + Math.random() * 1.2) + "rem";
      p.style.animationDuration = (10 + Math.random() * 15) + "s";
      p.style.animationDelay = (Math.random() * 12) + "s";
      p.style.color = ["#FF6B6B", "#4ECDC4", "#FFE66D", "#6c5ce7"][Math.floor(Math.random() * 4)];
      c.appendChild(p);
    }
  },

  /* ======== 涟漪效果 ======== */
  ripple(e, el) {
    const r = document.createElement("span");
    r.classList.add("ripple");
    const rect = el.getBoundingClientRect();
    const sz = Math.max(rect.width, rect.height);
    r.style.width = r.style.height = sz + "px";
    r.style.left = (e.clientX - rect.left - sz / 2) + "px";
    r.style.top = (e.clientY - rect.top - sz / 2) + "px";
    el.appendChild(r);
    r.addEventListener("animationend", () => r.remove());
  },

  /* ======== 首页 ======== */
  showHome() {
    this.currentTopic = null;
    this.currentStep = 0;
    document.getElementById("backBtn").style.display = "none";
    document.getElementById("appTitle").textContent = "费曼学习法 · 五年级数学";
    const progress = Progress.getOverallProgress();
    let cards = TOPICS.map(t => {
      const ch = Progress.getChapter(t.id);
      return '<div class="chapter-card" data-topic="' + t.id + '">' +
        (ch.completed ? '<span class="badge done">✅ 已掌握</span>' : '') +
        '<span class="emoji">' + t.emoji + '</span><h3>' + t.title + '</h3><p>' + t.desc + '</p></div>';
    }).join("");
    document.getElementById("mainContent").innerHTML =
      '<div class="hero"><img src="hero.svg" alt="数学插图" class="hero-svg">' +
      '<span class="mascot-big">🐒</span>' +
      '<h2 id="heroTitle">欢迎来到费曼数学课堂！</h2>' +
      '<p id="heroDesc">用「教别人」的方式来学习，你会记得更牢、理解得更深！</p></div>' +
      '<div class="progress-overview"><span style="font-size:24px">📊</span>' +
      '<div class="progress-bar-wrapper"><div class="progress-bar-fill" id="progressFill"></div></div>' +
      '<span class="progress-text" id="progressText">' + progress.done + '/' + progress.total + '</span></div>' +
      '<div class="chapters-grid">' + cards + '</div>';
    // 进度条动画
    setTimeout(() => { const f = document.getElementById("progressFill"); if (f) f.style.width = progress.percent + "%"; }, 200);
    // 打字机效果
    this.typewriter("heroTitle", "欢迎来到费曼数学课堂！");
    // 卡片点击（3D翻转+涟漪）
    document.querySelectorAll(".chapter-card").forEach(c => {
      c.addEventListener("click", function (e) {
        App.ripple(e, this);
        this.classList.add("flipping");
        this.addEventListener("animationend", function handler() {
          this.removeEventListener("animationend", handler);
          this.classList.remove("flipping");
          App.startTopic(c.dataset.topic);
        });
      });
    });
  },

  /* ======== 打字机效果 ======== */
  typewriter(elId, text) {
    const el = document.getElementById(elId);
    if (!el) return;
    el.textContent = "";
    const cursor = document.createElement("span");
    cursor.classList.add("typewriter-cursor");
    let i = 0;
    const type = () => {
      if (i < text.length) {
        el.textContent = text.substring(0, i + 1);
        el.appendChild(cursor);
        i++;
        setTimeout(type, 70 + Math.random() * 50);
      } else {
        setTimeout(() => { cursor.style.animation = "blink 1s step-end 3"; setTimeout(() => cursor.remove(), 3000); }, 1200);
      }
    };
    setTimeout(type, 600);
  },

  /* ======== 开始章节 ======== */
  startTopic(id) {
    const t = TOPICS.find(x => x.id === id);
    if (!t) return;
    this.currentTopic = t;
    this.currentStep = 0;
    document.getElementById("backBtn").style.display = "inline-block";
    document.getElementById("appTitle").textContent = t.emoji + " " + t.title;
    this.renderStep();
  },

  /* ======== 渲染步骤 ======== */
  renderStep() {
    const t = this.currentTopic, s = this.currentStep;
    const labels = ["📖", "🧠", "⚠️", "🧑‍🏫", "✏️", "📝"];
    let dots = "";
    for (let i = 0; i < this.TOTAL_STEPS; i++) {
      let cls = i < s ? "done" : i === s ? "active" : "";
      dots += '<div class="step-dot ' + cls + '" data-step="' + i + '">' + labels[i] + '</div>';
    }
    let html = "";
    switch (s) {
      case 0: html = this.renderAnalogy(); break;
      case 1: html = this.renderLesson(); break;
      case 2: html = this.renderMistakes(); break;
      case 3: html = this.renderFeynman(); break;
      case 4: html = this.renderQuiz(); break;
      case 5: html = this.renderSummary(); break;
    }
    const nums = ["一", "二", "三", "四", "五", "六"];
    document.getElementById("mainContent").innerHTML =
      '<div class="chapter-header"><span class="emoji">' + t.emoji + '</span>' +
      '<h2>' + t.title + '</h2><p>第 ' + this.getChapterNum(t.id) + ' 单元 · 费曼学习法六步走</p></div>' +
      '<div class="steps-nav">' + dots + '</div>' +
      '<div class="step-content" id="stepContent">' + html + '</div>';
    // 涟漪
    document.querySelectorAll(".step-dot").forEach(d => {
      d.addEventListener("click", (e) => {
        this.ripple(e, d);
        const sn = parseInt(d.dataset.step);
        if (sn <= this.currentStep || sn === this.currentStep + 1) { this.currentStep = sn; this.renderStep(); }
      });
    });
    if (s === 3) this.bindFeynman();
    if (s === 4) this.bindQuiz();
  },

  getChapterNum(id) { const i = TOPICS.findIndex(t => t.id === id); return i >= 0 ? i + 1 : "?"; },

  /* ======== Step 0: 概念引入 ======== */
  renderAnalogy() {
    const t = this.currentTopic;
    const lines = t.analogy.split("\n").map(l => l.trim()).filter(Boolean).join("<br>");
    return '<h3>📖 概念引入</h3>' +
      '<div class="analogy"><span class="emoji">💡</span><strong>生活中的数学：</strong><br><br>' + lines + '</div>' +
      '<p style="color:var(--text-light);margin-bottom:16px;font-size:14px">💡 <em>费曼学习法的第一步：先把概念用自己的话理解清楚！</em></p>' +
      '<div class="btn-group" style="justify-content:flex-end"><button class="btn btn-primary" onclick="App.nextStep()">我理解了，下一步 👉</button></div>';
  },

  /* ======== Step 1: 知识详解 ======== */
  renderLesson() {
    const t = this.currentTopic;
    let content = t.detailedLesson
      .replace(/^## (.+)$/gm, '<h4 style="color:var(--primary);margin:20px 0 10px">$1</h4>')
      .replace(/^### (.+)$/gm, '<h5 style="margin:16px 0 8px">$1</h5>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/^- (.+)$/gm, '<li style="margin-left:20px;margin-bottom:4px">$1</li>')
      .replace(/^(\d+)\. (.+)$/gm, '<li style="margin-left:20px;margin-bottom:4px"><strong>$1.</strong> $2</li>')
      .replace(/^---$/gm, '<hr style="margin:16px 0;border:none;border-top:1px solid #eee">')
      .replace(/\n/g, '<br>');
    return '<h3>🧠 知识详解</h3>' +
      '<div style="line-height:1.8;font-size:15px">' + content + '</div>' +
      '<div class="btn-group"><button class="btn btn-outline" onclick="App.prevStep()">👈 上一步</button>' +
      '<button class="btn btn-primary" onclick="App.nextStep()">下一步 👉</button></div>';
  },

  /* ======== Step 2: 易错提醒 ======== */
  renderMistakes() {
    const t = this.currentTopic;
    const items = (t.commonMistakes || []).map(m =>
      '<div style="background:var(--analogy-bg);border-left:4px solid var(--analogy-border);padding:12px 16px;border-radius:0 8px 8px 0;margin-bottom:10px;font-size:14px;transition:background .4s">⚠️ ' + m + '</div>'
    ).join("");
    return '<h3>⚠️ 易错提醒</h3>' +
      '<p style="margin-bottom:16px;color:var(--text-light)">这些地方待动学习时要特别注意！</p>' + items +
      '<div class="btn-group"><button class="btn btn-outline" onclick="App.prevStep()">👈 上一步</button>' +
      '<button class="btn btn-primary" onclick="App.nextStep()">下一步 👉</button></div>';
  },

  /* ======== Step 3: 费曼讲解 ======== */
  renderFeynman() {
    const t = this.currentTopic;
    return '<h3>🧑‍🏫 费曼讲解</h3>' +
      '<p style="margin-bottom:12px">' + (t.feynmanPrompt || '用你自己的话把这个知识点讲给别人听。') + '</p>' +
      '<div class="feynman-input-area"><label>🧑‍🏫 我的费曼讲解：</label>' +
      '<textarea id="feynmanText" placeholder="试着用自己话写一写吧！"></textarea></div>' +
      '<div id="feynmanFeedback" class="feedback"></div>' +
      '<div class="btn-group"><button class="btn btn-outline" onclick="App.prevStep()">👈 上一步</button>' +
      '<button class="btn btn-primary" onclick="App.checkFeynman()">检查我的讲解 ✨</button></div>';
  },

  bindFeynman() { },

  checkFeynman() {
    const text = document.getElementById("feynmanText").value.trim();
    const fb = document.getElementById("feynmanFeedback");
    if (text.length < 20) {
      fb.className = "feedback show wrong";
      fb.innerHTML = "😃 写得有点少哦，试着再多说一些！想想怎么用生活中的例子来解释这个知识点。";
      return;
    }
    var good = ["比喻", "比如", "就像", "想象", "假如", "如果"];
    var hasGood = good.some(p => text.includes(p));
    fb.className = "feedback show correct";
    fb.innerHTML = hasGood ?
      "🎉 太棒了！你用了很棒的比喻来解释！费曼学习法的核心就是——能用简单的话讲清楚，说明你真的理解了！" :
      "👍 写得不错！如果能加上一些生活中的比喻（比如「就像……」），会更加生动哦！";
    setTimeout(() => this.nextStep(), 1500);
  },

  /* ======== Step 4: 互动练习 ======== */
  renderQuiz() {
    this.quizState = { current: 0, score: 0, answered: [] };
    return this.renderQuizQ();
  },

  renderQuizQ() {
    const t = this.currentTopic, q = t.quiz[this.quizState.current], idx = this.quizState.current, total = t.quiz.length;
    let opts = "";
    if (q.type === "choice") {
      opts = '<div class="options" id="quizOptions">' + q.options.map((o, i) =>
        '<button class="option-btn" data-idx="' + i + '">' + String.fromCharCode(65 + i) + ". " + o + '</button>'
      ).join("") + '</div>';
    } else {
      opts = '<div style="margin-top:12px"><input type="text" class="fill-input" id="fillInput" placeholder="输入答案">' +
        '<button class="btn btn-secondary" onclick="App.checkFill()" style="margin-left:8px">提交</button></div>';
    }
    return '<h3>✏️ 互动练习 (' + (idx + 1) + '/' + total + ')</h3>' +
      '<div class="quiz-area"><div class="question"><span class="q-num">' + (idx + 1) + '</span><span class="q-text">' + q.question + '</span></div>' +
      opts + '<div class="feedback" id="quizFeedback"></div></div>' +
      '<div class="btn-group" style="justify-content:flex-end"><button class="btn btn-primary hidden" id="nextQuizBtn" onclick="App.nextQuiz()">下一题 👉</button></div>';
  },

  bindQuiz() {
    const q = this.currentTopic.quiz[this.quizState.current];
    if (q.type === "choice") {
      document.querySelectorAll(".option-btn").forEach(b => {
        b.addEventListener("click", (e) => {
          this.ripple(e, b);
          this.checkChoice(parseInt(b.dataset.idx));
        });
      });
    } else {
      const inp = document.getElementById("fillInput");
      if (inp) { inp.addEventListener("keydown", e => { if (e.key === "Enter") this.checkFill(); }); inp.focus(); }
    }
  },

  checkChoice(sel) {
    const t = this.currentTopic, q = t.quiz[this.quizState.current];
    const btns = document.querySelectorAll(".option-btn"), fb = document.getElementById("quizFeedback"), nb = document.getElementById("nextQuizBtn");
    btns.forEach(b => b.disabled = true);
    this.quizState.answered.push(sel);
    if (sel === q.answer) {
      this.quizState.score++;
      btns[sel].classList.add("correct");
      fb.className = "feedback show correct";
      fb.innerHTML = "✅ 正确！" + (q.explain ? " " + q.explain : "");
    } else {
      btns[sel].classList.add("wrong");
      btns[q.answer].classList.add("correct");
      fb.className = "feedback show wrong";
      fb.innerHTML = "❌ 不对哦。" + (q.explain ? " " + q.explain : "");
    }
    nb.classList.remove("hidden");
  },

  checkFill() {
    const t = this.currentTopic, q = t.quiz[this.quizState.current];
    const inp = document.getElementById("fillInput"), fb = document.getElementById("quizFeedback"), nb = document.getElementById("nextQuizBtn");
    if (!inp) return; const val = inp.value.trim(); if (!val) return;
    inp.disabled = true;
    this.quizState.answered.push(val);
    var norm = s => s.replace(/\s/g, "");
    if (norm(val) === norm(q.answer)) {
      this.quizState.score++;
      fb.className = "feedback show correct";
      fb.innerHTML = "✅ 正确！" + (q.explain ? " " + q.explain : "");
    } else {
      fb.className = "feedback show wrong";
      fb.innerHTML = "❌ 不对哦，正确答案是 <strong>" + q.answer + "</strong>。" + (q.explain ? " " + q.explain : "");
    }
    nb.classList.remove("hidden");
  },

  nextQuiz() {
    this.quizState.current++;
    if (this.quizState.current >= this.currentTopic.quiz.length) this.showQuizResult();
    else { document.getElementById("stepContent").innerHTML = this.renderQuizQ(); this.bindQuiz(); }
  },

  showQuizResult() {
    const t = this.currentTopic, total = t.quiz.length, score = this.quizState.score, pct = Math.round(score / total * 100);
    Progress.recordQuiz(t.id, total, score);
    let emoji, msg;
    if (pct >= 80) { emoji = "🎉"; msg = "太厉害了！你已经掌握了这个知识点！"; Progress.markComplete(t.id); }
    else if (pct >= 60) { emoji = "👍"; msg = "不错哦！再复习一下就更好了。"; }
    else { emoji = "💪"; msg = "别灰心！回去看看概念，再来一次吧！"; }
    document.getElementById("stepContent").innerHTML =
      '<div style="text-align:center;padding:20px 0"><span style="font-size:64px;display:block;margin-bottom:16px">' + emoji + '</span>' +
      '<h3 style="font-size:24px;margin-bottom:8px">练习完成！</h3>' +
      '<p style="font-size:48px;font-weight:700;color:var(--primary);margin:16px 0">' + score + '/' + total + '</p>' +
      '<p style="color:var(--text-light);font-size:16px">' + msg + '</p></div>' +
      '<div class="btn-group" style="justify-content:center;flex-wrap:wrap">' +
      '<button class="btn btn-outline" onclick="App.currentStep=4;App.renderStep()">重新做题 🔄</button>' +
      '<button class="btn btn-primary" onclick="App.nextStep()">查看总结 👉</button></div>';
    if (pct >= 80) this.showEncouragement();
  },

  /* ======== Step 5: 总结 ======== */
  renderSummary() {
    const t = this.currentTopic;
    const acc = Progress.getQuizAccuracy(t.id);
    let accText = acc !== null ? "本次正确率：" + acc + "%" : "";
    return '<div class="summary-card"><span class="emoji">📝</span><h3>本章知识总结</h3>' +
      (accText ? '<p style="color:var(--secondary);margin-bottom:12px">' + accText + '</p>' : '') +
      '<div class="key-points"><strong>🔑 核心要点：</strong><ul>' +
      t.keyPoints.map(p => '<li>' + p + '</li>').join("") + '</ul></div>' +
      '<p style="color:var(--text-light);font-size:14px;margin-top:16px">💡 费曼学习法的精髓：能用简单的话讲清楚 = 真正理解了！</p></div>' +
      '<div class="btn-group" style="justify-content:center;margin-top:24px">' +
      '<button class="btn btn-outline" onclick="App.showHome()">🏠 返回首页</button>' +
      '<button class="btn btn-secondary" onclick="App.startTopic(\'' + t.id + '\')">🔄 重新学习</button></div>';
  },

  nextStep() { if (this.currentStep < this.TOTAL_STEPS - 1) { this.currentStep++; this.renderStep(); } },
  prevStep() { if (this.currentStep > 0) { this.currentStep--; this.renderStep(); } },

  showEncouragement() {
    var msgs = [
      { emoji: "🌟", title: "太棒了！", text: "你就像费曼教授一样厉害！" },
      { emoji: "🏆", title: "学霸认证！", text: "这个知识点你已经掌握了！" },
      { emoji: "🚀", title: "飞速进步！", text: "继续加油，下一个知识点等着你！" }
    ];
    var m = msgs[Math.floor(Math.random() * msgs.length)];
    var d = document.createElement("div");
    d.className = "encouragement";
    d.innerHTML = '<div class="overlay" id="encOverlay"></div><span class="emoji">' + m.emoji + '</span><h3>' + m.title + '</h3><p>' + m.text + '</p>';
    document.body.appendChild(d);
    var ov = document.getElementById("encOverlay");
    setTimeout(() => { d.classList.add("show"); ov.classList.add("show"); }, 50);
    const close = () => { d.classList.remove("show"); ov.classList.remove("show"); setTimeout(() => d.remove(), 400); };
    ov.addEventListener("click", close);
    setTimeout(close, 3000);
  }
};

document.addEventListener("DOMContentLoaded", () => App.init());
