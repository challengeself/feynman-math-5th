// ===== 费曼学习法 - 五年级数学 App =====

const App = {
  currentTopic: null,
  currentStep: 0,
  quizState: { current: 0, score: 0, answered: [] },

  // ===== 初始化 =====
  init() {
    this.bindEvents();
    this.showHome();
  },

  // ===== 事件绑定 =====
  bindEvents() {
    document.getElementById("backBtn").addEventListener("click", () => this.showHome());
  },

  // ===== 显示首页 =====
  showHome() {
    this.currentTopic = null;
    this.currentStep = 0;
    document.getElementById("backBtn").style.display = "none";
    document.getElementById("appTitle").textContent = "费曼学习法 · 五年级数学";
    document.getElementById("mainContent").innerHTML = this.renderHome();
    this.updateProgressBar();
    // 绑定章节点击
    document.querySelectorAll(".chapter-card").forEach(card => {
      card.addEventListener("click", () => {
        const topicId = card.dataset.topic;
        this.startTopic(topicId);
      });
    });
  },

  // ===== 渲染首页 =====
  renderHome() {
    const progress = Progress.getOverallProgress();
    let cardsHtml = TOPICS.map(t => {
      const ch = Progress.getChapter(t.id);
      const badgeClass = ch.completed ? "done" : "";
      const badgeText = ch.completed ? "✅ 已掌握" : "";
      return `
        <div class="chapter-card" data-topic="${t.id}">
          <span class="badge ${badgeClass}">${badgeText}</span>
          <span class="emoji">${t.emoji}</span>
          <h3>${t.title}</h3>
          <p>${t.desc}</p>
        </div>
      `;
    }).join("");

    return `
      <div class="hero">
        <span class="mascot-big">🧒</span>
        <h2>欢迎来到费曼数学课堂！</h2>
        <p>用"教别人"的方式来学习，你会记得更牢、理解得更深！</p>
      </div>
      <div class="progress-overview">
        <span style="font-size:24px">📊</span>
        <div class="progress-bar-wrapper">
          <div class="progress-bar-fill" id="progressFill"></div>
        </div>
        <span class="progress-text" id="progressText">${progress.done}/${progress.total}</span>
      </div>
      <div class="chapters-grid">${cardsHtml}</div>
    `;
  },

  // ===== 更新进度条 =====
  updateProgressBar() {
    const progress = Progress.getOverallProgress();
    const fill = document.getElementById("progressFill");
    const text = document.getElementById("progressText");
    if (fill) {
      setTimeout(() => { fill.style.width = progress.percent + "%"; }, 100);
    }
    if (text) text.textContent = `${progress.done}/${progress.total}`;
  },

  // ===== 开始某个章节 =====
  startTopic(topicId) {
    const topic = TOPICS.find(t => t.id === topicId);
    if (!topic) return;
    this.currentTopic = topic;
    this.currentStep = 0;
    document.getElementById("backBtn").style.display = "inline-block";
    document.getElementById("appTitle").textContent = topic.emoji + " " + topic.title;
    this.renderStep();
  },

  // ===== 渲染当前步骤 =====
  renderStep() {
    const topic = this.currentTopic;
    const step = this.currentStep;
    const totalSteps = 4; // 0=概念 1=费曼 2=练习 3=总结

    let dotsHtml = "";
    const stepLabels = ["📖", "🗣️", "✏️", "📝"];
    for (let i = 0; i < totalSteps; i++) {
      let cls = "";
      if (i < step) cls = "done";
      else if (i === step) cls = "active";
      dotsHtml += `<div class="step-dot ${cls}" data-step="${i}">${stepLabels[i]}</div>`;
    }

    let contentHtml = "";
    switch (step) {
      case 0: contentHtml = this.renderStepConcept(); break;
      case 1: contentHtml = this.renderStepFeynman(); break;
      case 2: contentHtml = this.renderStepQuiz(); break;
      case 3: contentHtml = this.renderStepSummary(); break;
    }

    document.getElementById("mainContent").innerHTML = `
      <div class="chapter-header">
        <span class="emoji">${topic.emoji}</span>
        <h2>${topic.title}</h2>
        <p>第 ${this.getChapterNum(topic.id)} 单元 · 费曼学习法四步走</p>
      </div>
      <div class="steps-nav">${dotsHtml}</div>
      <div class="step-content" id="stepContent">${contentHtml}</div>
    `;

    // 绑定步骤点击
    document.querySelectorAll(".step-dot").forEach(dot => {
      dot.addEventListener("click", () => {
        const s = parseInt(dot.dataset.step);
        if (s <= this.currentStep || s === this.currentStep + 1) {
          this.currentStep = s;
          this.renderStep();
        }
      });
    });

    // 绑定当前步骤交互
    if (step === 1) this.bindFeynmanInput();
    if (step === 2) this.bindQuiz();
  },

  getChapterNum(topicId) {
    const idx = TOPICS.findIndex(t => t.id === topicId);
    return idx >= 0 ? idx + 1 : "?";
  },

  // ===== 步骤 0：概念引入 =====
  renderStepConcept() {
    const t = this.currentTopic;
    return `
      <h3>📖 概念引入</h3>
      <div class="analogy">
        <span class="emoji">💡</span>
        <strong>生活中的数学：</strong><br><br>
        ${t.analogy.split("\n").map(l => l.trim()).filter(Boolean).join("<br>")}
      </div>
      <p style="color:var(--text-light);margin-bottom:16px;font-size:14px">
        💡 <em>费曼学习法的第一步：先把概念用自己的话理解清楚！</em>
      </p>
      <div class="btn-group" style="justify-content:flex-end">
        <button class="btn btn-primary" onclick="App.nextStep()">我理解了，下一步 👉</button>
      </div>
    `;
  },

  // ===== 步骤 1：费曼讲解 =====
  renderStepFeynman() {
    const t = this.currentTopic;
    return `
      <h3>🗣️ 费曼讲解</h3>
      <p style="margin-bottom:16px">
        现在请你当"小老师"，用你自己的话，把这个知识点讲给一个完全不懂的小朋友听。
        <strong>不要用数学公式！</strong>用生活中的例子来解释。
      </p>
      <div class="feynman-input-area">
        <label>🧑‍🏫 我的费曼讲解：</label>
        <textarea id="feynmanText" placeholder="比如：小数乘法就像去超市买东西……&#10;&#10;试着用自己的话写一写吧！"></textarea>
      </div>
      <div id="feynmanFeedback" class="feedback"></div>
      <div class="btn-group">
        <button class="btn btn-outline" onclick="App.prevStep()">👈 上一步</button>
        <button class="btn btn-primary" onclick="App.checkFeynman()">检查我的讲解 ✨</button>
      </div>
    `;
  },

  bindFeynmanInput() {
    // 没有额外绑定需要
  },

  checkFeynman() {
    const text = document.getElementById("feynmanText").value.trim();
    const fb = document.getElementById("feynmanFeedback");
    if (text.length < 20) {
      fb.className = "feedback show wrong";
      fb.innerHTML = "😊 写得有点少哦，试着再多说一些！想想怎么用生活中的例子来解释这个知识点。";
      return;
    }
    // 简单的鼓励反馈
    const goodPhrases = ["比喻", "比如", "就像", "想象", "假如", "如果"];
    const hasGood = goodPhrases.some(p => text.includes(p));
    fb.className = "feedback show correct";
    if (hasGood) {
      fb.innerHTML = "🎉 太棒了！你用了很棒的比喻来解释！费曼学习法的核心就是——能用简单的话讲清楚，说明你真的理解了！";
    } else {
      fb.innerHTML = "👍 写得不错！如果能加上一些生活中的比喻（比如"就像……"），会更加生动哦！";
    }
    // 自动进入下一步
    setTimeout(() => {
      this.nextStep();
    }, 1500);
  },

  // ===== 步骤 2：互动练习 =====
  renderStepQuiz() {
    this.quizState = { current: 0, score: 0, answered: [] };
    return this.renderQuizQuestion();
  },

  renderQuizQuestion() {
    const t = this.currentTopic;
    const q = t.quiz[this.quizState.current];
    const total = t.quiz.length;
    const idx = this.quizState.current;

    let optionsHtml = "";
    if (q.type === "choice") {
      optionsHtml = `<div class="options" id="quizOptions">
        ${q.options.map((opt, i) => `
          <button class="option-btn" data-idx="${i}">${String.fromCharCode(65 + i)}. ${opt}</button>
        `).join("")}
      </div>`;
    } else {
      optionsHtml = `
        <div style="margin-top:12px">
          <input type="text" class="fill-input" id="fillInput" placeholder="输入答案">
          <button class="btn btn-secondary" onclick="App.checkFill()" style="margin-left:8px">提交</button>
        </div>
      `;
    }

    return `
      <h3>✏️ 互动练习 (${idx + 1}/${total})</h3>
      <div class="quiz-area">
        <div class="question">
          <span class="q-num">${idx + 1}</span>
          <span class="q-text">${q.question}</span>
        </div>
        ${optionsHtml}
        <div class="feedback" id="quizFeedback"></div>
      </div>
      <div class="btn-group" style="justify-content:flex-end">
        <button class="btn btn-primary hidden" id="nextQuizBtn" onclick="App.nextQuiz()">下一题 👉</button>
      </div>
    `;
  },

  bindQuiz() {
    const t = this.currentTopic;
    const q = t.quiz[this.quizState.current];
    if (q.type === "choice") {
      document.querySelectorAll(".option-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          const selected = parseInt(btn.dataset.idx);
          this.checkChoice(selected);
        });
      });
    } else {
      // 填空题回车提交
      const input = document.getElementById("fillInput");
      if (input) {
        input.addEventListener("keydown", e => {
          if (e.key === "Enter") this.checkFill();
        });
        input.focus();
      }
    }
  },

  checkChoice(selected) {
    const t = this.currentTopic;
    const q = t.quiz[this.quizState.current];
    const btns = document.querySelectorAll(".option-btn");
    const fb = document.getElementById("quizFeedback");
    const nextBtn = document.getElementById("nextQuizBtn");

    btns.forEach(b => b.disabled = true);
    this.quizState.answered.push(selected);

    if (selected === q.answer) {
      this.quizState.score++;
      btns[selected].classList.add("correct");
      fb.className = "feedback show correct";
      fb.innerHTML = "✅ 正确！" + (q.explain ? " " + q.explain : "");
    } else {
      btns[selected].classList.add("wrong");
      btns[q.answer].classList.add("correct");
      fb.className = "feedback show wrong";
      fb.innerHTML = "❌ 不对哦。" + (q.explain ? " " + q.explain : "");
    }

    nextBtn.classList.remove("hidden");
  },

  checkFill() {
    const t = this.currentTopic;
    const q = t.quiz[this.quizState.current];
    const input = document.getElementById("fillInput");
    const fb = document.getElementById("quizFeedback");
    const nextBtn = document.getElementById("nextQuizBtn");

    if (!input) return;
    const val = input.value.trim();
    if (!val) return;

    input.disabled = true;
    this.quizState.answered.push(val);

    // 允许一些变体
    const normalize = s => s.replace(/\s/g, "").replace(/，/g, ",").replace(/。/g, ".");
    if (normalize(val) === normalize(q.answer)) {
      this.quizState.score++;
      fb.className = "feedback show correct";
      fb.innerHTML = "✅ 正确！" + (q.explain ? " " + q.explain : "");
    } else {
      fb.className = "feedback show wrong";
      fb.innerHTML = `❌ 不对哦，正确答案是 <strong>${q.answer}</strong>。` + (q.explain ? " " + q.explain : "");
    }

    nextBtn.classList.remove("hidden");
  },

  nextQuiz() {
    const t = this.currentTopic;
    this.quizState.current++;
    if (this.quizState.current >= t.quiz.length) {
      this.showQuizResult();
    } else {
      document.getElementById("stepContent").innerHTML = this.renderQuizQuestion();
      this.bindQuiz();
    }
  },

  showQuizResult() {
    const t = this.currentTopic;
    const total = t.quiz.length;
    const score = this.quizState.score;
    const percent = Math.round((score / total) * 100);

    Progress.recordQuiz(t.id, total, score);

    let emoji, msg;
    if (percent >= 80) {
      emoji = "🎉";
      msg = "太厉害了！你已经掌握了这个知识点！";
      Progress.markComplete(t.id);
    } else if (percent >= 60) {
      emoji = "👍";
      msg = "不错哦！再复习一下就更好了。";
    } else {
      emoji = "💪";
      msg = "别灰心！回去看看概念，再来一次吧！";
    }

    document.getElementById("stepContent").innerHTML = `
      <div style="text-align:center;padding:20px 0">
        <span style="font-size:64px;display:block;margin-bottom:16px">${emoji}</span>
        <h3 style="font-size:24px;margin-bottom:8px">练习完成！</h3>
        <p style="font-size:48px;font-weight:700;color:var(--primary);margin:16px 0">${score}/${total}</p>
        <p style="color:var(--text-light);font-size:16px">${msg}</p>
      </div>
      <div class="btn-group" style="justify-content:center;flex-wrap:wrap">
        <button class="btn btn-outline" onclick="App.currentStep=2;App.renderStep()">重新做题 🔄</button>
        <button class="btn btn-primary" onclick="App.nextStep()">查看总结 👉</button>
      </div>
    `;

    if (percent >= 80) {
      this.showEncouragement();
    }
  },

  // ===== 步骤 3：总结笔记 =====
  renderStepSummary() {
    const t = this.currentTopic;
    const accuracy = Progress.getQuizAccuracy(t.id);
    let accText = accuracy !== null ? `本次正确率：${accuracy}%` : "";

    return `
      <div class="summary-card">
        <span class="emoji">📝</span>
        <h3>本章知识总结</h3>
        ${accText ? `<p style="color:var(--secondary);margin-bottom:12px">${accText}</p>` : ""}
        <div class="key-points">
          <strong>🔑 核心要点：</strong>
          <ul>
            ${t.keyPoints.map(p => `<li>${p}</li>`).join("")}
          </ul>
        </div>
        <p style="color:var(--text-light);font-size:14px;margin-top:16px">
          💡 费曼学习法的精髓：能用简单的话讲清楚 = 真正理解了！
        </p>
      </div>
      <div class="btn-group" style="justify-content:center;margin-top:24px">
        <button class="btn btn-outline" onclick="App.showHome()">🏠 返回首页</button>
        <button class="btn btn-secondary" onclick="App.startTopic('${t.id}')">🔄 重新学习</button>
      </div>
    `;
  },

  // ===== 导航 =====
  nextStep() {
    if (this.currentStep < 3) {
      this.currentStep++;
      this.renderStep();
    }
  },

  prevStep() {
    if (this.currentStep > 0) {
      this.currentStep--;
      this.renderStep();
    }
  },

  // ===== 鼓励弹窗 =====
  showEncouragement() {
    const messages = [
      { emoji: "🌟", title: "太棒了！", text: "你就像费曼教授一样厉害！" },
      { emoji: "🏆", title: "学霸认证！", text: "这个知识点你已经掌握了！" },
      { emoji: "🚀", title: "飞速进步！", text: "继续加油，下一个知识点等着你！" },
      { emoji: "🧠", title: "聪明的小脑袋！", text: "理解得真透彻！" },
    ];
    const msg = messages[Math.floor(Math.random() * messages.length)];

    const div = document.createElement("div");
    div.innerHTML = `
      <div class="overlay show" onclick="this.parentElement.remove()"></div>
      <div class="encouragement show">
        <span class="emoji">${msg.emoji}</span>
        <h3>${msg.title}</h3>
        <p>${msg.text}</p>
        <button class="btn btn-primary" onclick="this.closest('.encouragement').parentElement.remove()" style="margin-top:16px">继续学习 💪</button>
      </div>
    `;
    document.body.appendChild(div);
  }
};

// 启动
document.addEventListener("DOMContentLoaded", () => App.init());
