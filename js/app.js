// ===== 费曼学习法 - 五年级数学 App =====
const App = {
  currentTopic: null,
  currentStep: 0,
  quizState: { current: 0, score: 0, answered: [] },
  TOTAL_STEPS: 6,

  init() {
    document.getElementById("backBtn").addEventListener("click", () => this.showHome());
    this.showHome();
  },

  // ===== 首页 =====
  showHome() {
    this.currentTopic = null;
    this.currentStep = 0;
    document.getElementById("backBtn").style.display = "none";
    document.getElementById("appTitle").textContent = "\u8d39\u66fc\u5b66\u4e60\u6cd5 \u00b7 \u4e94\u5e74\u7ea7\u6570\u5b66";
    const progress = Progress.getOverallProgress();
    let cards = TOPICS.map(t => {
      const ch = Progress.getChapter(t.id);
      return '<div class="chapter-card" data-topic="'+t.id+'">' +
        (ch.completed ? '<span class="badge done">\u2705 \u5df2\u638c\u63e1</span>' : '') +
        '<span class="emoji">'+t.emoji+'</span><h3>'+t.title+'</h3><p>'+t.desc+'</p></div>';
    }).join("");
    document.getElementById("mainContent").innerHTML =
      '<div class="hero"><span class="mascot-big">\ud83e\uddd2</span>' +
      '<h2>\u6b22\u8fce\u6765\u5230\u8d39\u66fc\u6570\u5b66\u8bfe\u5802\uff01</h2>' +
      '<p>\u7528\u300c\u6559\u522b\u4eba\u300d\u7684\u65b9\u5f0f\u6765\u5b66\u4e60\uff0c\u4f60\u4f1a\u8bb0\u5f97\u66f4\u7262\u3001\u7406\u89e3\u5f97\u66f4\u6df1\uff01</p></div>' +
      '<div class="progress-overview"><span style="font-size:24px">\ud83d\udcca</span>' +
      '<div class="progress-bar-wrapper"><div class="progress-bar-fill" id="progressFill"></div></div>' +
      '<span class="progress-text" id="progressText">'+progress.done+'/'+progress.total+'</span></div>' +
      '<div class="chapters-grid">'+cards+'</div>';
    setTimeout(()=>{const f=document.getElementById("progressFill");if(f)f.style.width=progress.percent+"%";},100);
    document.querySelectorAll(".chapter-card").forEach(c=>{
      c.addEventListener("click",()=>this.startTopic(c.dataset.topic));
    });
  },

  // ===== 开始章节 =====
  startTopic(id) {
    const t = TOPICS.find(x=>x.id===id);
    if(!t) return;
    this.currentTopic = t;
    this.currentStep = 0;
    document.getElementById("backBtn").style.display = "inline-block";
    document.getElementById("appTitle").textContent = t.emoji+" "+t.title;
    this.renderStep();
  },

  // ===== 渲染步骤 =====
  renderStep() {
    const t = this.currentTopic, s = this.currentStep;
    const labels = ["\ud83d\udcd6","\ud83d\udca0","\u26a0\ufe0f","\ud83e\uddd1\u200d\ud83c\udfeb","\u270f\ufe0f","\ud83d\udcdd"];
    let dots = "";
    for(let i=0;i<this.TOTAL_STEPS;i++){
      let cls = i<s?"done":i===s?"active":"";
      dots += '<div class="step-dot '+cls+'" data-step="'+i+'">'+labels[i]+'</div>';
    }
    let html = "";
    switch(s){
      case 0: html=this.renderAnalogy(); break;
      case 1: html=this.renderLesson(); break;
      case 2: html=this.renderMistakes(); break;
      case 3: html=this.renderFeynman(); break;
      case 4: html=this.renderQuiz(); break;
      case 5: html=this.renderSummary(); break;
    }
    const nums = ["\u4e00","\u4e8c","\u4e09","\u56db","\u4e94","\u516d"];
    document.getElementById("mainContent").innerHTML =
      '<div class="chapter-header"><span class="emoji">'+t.emoji+'</span>' +
      '<h2>'+t.title+'</h2><p>\u7b2c '+this.getChapterNum(t.id)+' \u5355\u5143 \u00b7 \u8d39\u66fc\u5b66\u4e60\u6cd5\u516d\u6b65\u8d70</p></div>' +
      '<div class="steps-nav">'+dots+'</div>' +
      '<div class="step-content" id="stepContent">'+html+'</div>';
    document.querySelectorAll(".step-dot").forEach(d=>{
      d.addEventListener("click",()=>{
        const sn=parseInt(d.dataset.step);
        if(sn<=this.currentStep||sn===this.currentStep+1){this.currentStep=sn;this.renderStep();}
      });
    });
    if(s===3) this.bindFeynman();
    if(s===4) this.bindQuiz();
  },

  getChapterNum(id){const i=TOPICS.findIndex(t=>t.id===id);return i>=0?i+1:"?";},

  // ===== Step 0: 概念引入 =====
  renderAnalogy(){
    const t=this.currentTopic;
    const lines=t.analogy.split("\n").map(l=>l.trim()).filter(Boolean).join("<br>");
    return '<h3>\ud83d\udcd6 \u6982\u5ff5\u5f15\u5165</h3>' +
      '<div class="analogy"><span class="emoji">\ud83d\udca1</span><strong>\u751f\u6d3b\u4e2d\u7684\u6570\u5b66\uff1a</strong><br><br>'+lines+'</div>' +
      '<p style="color:var(--text-light);margin-bottom:16px;font-size:14px">\ud83d\udca1 <em>\u8d39\u66fc\u5b66\u4e60\u6cd5\u7684\u7b2c\u4e00\u6b65\uff1a\u5148\u628a\u6982\u5ff5\u7528\u81ea\u5df1\u7684\u8bdd\u7406\u89e3\u6e05\u695a\uff01</em></p>' +
      '<div class="btn-group" style="justify-content:flex-end"><button class="btn btn-primary" onclick="App.nextStep()">\u6211\u7406\u89e3\u4e86\uff0c\u4e0b\u4e00\u6b65 \ud83d\udc49</button></div>';
  },

  // ===== Step 1: 知识详解 =====
  renderLesson(){
    const t=this.currentTopic;
    // Convert markdown-like headings to HTML
    let content = t.detailedLesson
      .replace(/^## (.+)$/gm, '<h4 style="color:var(--primary);margin:20px 0 10px">$1</h4>')
      .replace(/^### (.+)$/gm, '<h5 style="margin:16px 0 8px">$1</h5>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/^- (.+)$/gm, '<li style="margin-left:20px;margin-bottom:4px">$1</li>')
      .replace(/^(\d+)\. (.+)$/gm, '<li style="margin-left:20px;margin-bottom:4px"><strong>$1.</strong> $2</li>')
      .replace(/^---$/gm, '<hr style="margin:16px 0;border:none;border-top:1px solid #eee">')
      .replace(/\n/g, '<br>');
    return '<h3>\ud83d\udca0 \u77e5\u8bc6\u8be6\u89e3</h3>' +
      '<div style="line-height:1.8;font-size:15px">'+content+'</div>' +
      '<div class="btn-group"><button class="btn btn-outline" onclick="App.prevStep()">\ud83d\udc48 \u4e0a\u4e00\u6b65</button>' +
      '<button class="btn btn-primary" onclick="App.nextStep()">\u4e0b\u4e00\u6b65 \ud83d\udc49</button></div>';
  },

  // ===== Step 2: 易错提醒 =====
  renderMistakes(){
    const t=this.currentTopic;
    const items = (t.commonMistakes||[]).map(m =>
      '<div style="background:#fff3cd;border-left:4px solid #ffc107;padding:12px 16px;border-radius:0 8px 8px 0;margin-bottom:10px;font-size:14px">\u26a0\ufe0f '+m+'</div>'
    ).join("");
    return '<h3>\u26a0\ufe0f \u6613\u9519\u63d0\u9192</h3>' +
      '<p style="margin-bottom:16px;color:var(--text-light)">\u8fd9\u4e9b\u5730\u65b9\u5f85\u52a8\u5b66\u4e60\u65f6\u8981\u7279\u522b\u6ce8\u610f\uff01</p>' +
      items +
      '<div class="btn-group"><button class="btn btn-outline" onclick="App.prevStep()">\ud83d\udc48 \u4e0a\u4e00\u6b65</button>' +
      '<button class="btn btn-primary" onclick="App.nextStep()">\u4e0b\u4e00\u6b65 \ud83d\udc49</button></div>';
  },

  // ===== Step 3: 费曼讲解 =====
  renderFeynman(){
    const t=this.currentTopic;
    return '<h3>\ud83e\uddd1\u200d\ud83c\udfeb \u8d39\u66fc\u8bb2\u89e3</h3>' +
      '<p style="margin-bottom:12px">'+(t.feynmanPrompt||'\u7528\u4f60\u81ea\u5df1\u7684\u8bdd\u628a\u8fd9\u4e2a\u77e5\u8bc6\u70b9\u8bb2\u7ed9\u522b\u4eba\u542c\u3002')+'</p>' +
      '<div class="feynman-input-area"><label>\ud83e\uddd1\u200d\ud83c\udfeb \u6211\u7684\u8d39\u66fc\u8bb2\u89e3\uff1a</label>' +
      '<textarea id="feynmanText" placeholder="\u8bd5\u7740\u7528\u81ea\u5df1\u7684\u8bdd\u5199\u4e00\u5199\u5427\uff01"></textarea></div>' +
      '<div id="feynmanFeedback" class="feedback"></div>' +
      '<div class="btn-group"><button class="btn btn-outline" onclick="App.prevStep()">\ud83d\udc48 \u4e0a\u4e00\u6b65</button>' +
      '<button class="btn btn-primary" onclick="App.checkFeynman()">\u68c0\u67e5\u6211\u7684\u8bb2\u89e3 \u2728</button></div>';
  },

  bindFeynman(){},

  checkFeynman(){
    const text=document.getElementById("feynmanText").value.trim();
    const fb=document.getElementById("feynmanFeedback");
    if(text.length<20){
      fb.className="feedback show wrong";
      fb.innerHTML="\ud83d\ude0a \u5199\u5f97\u6709\u70b9\u5c11\u54e6\uff0c\u8bd5\u7740\u518d\u591a\u8bf4\u4e00\u4e9b\uff01\u60f3\u60f3\u600e\u4e48\u7528\u751f\u6d3b\u4e2d\u7684\u4f8b\u5b50\u6765\u89e3\u91ca\u8fd9\u4e2a\u77e5\u8bc6\u70b9\u3002";
      return;
    }
    var good=["\u6bd4\u55bb","\u6bd4\u5982","\u5c31\u50cf","\u60f3\u8c61","\u5047\u5982","\u5982\u679c"];
    var hasGood=good.some(p=>text.includes(p));
    fb.className="feedback show correct";
    fb.innerHTML=hasGood?
      "\ud83c\udf89 \u592a\u68d2\u4e86\uff01\u4f60\u7528\u4e86\u5f88\u68d2\u7684\u6bd4\u55bb\u6765\u89e3\u91ca\uff01\u8d39\u66fc\u5b66\u4e60\u6cd5\u7684\u6838\u5fc3\u5c31\u662f\u2014\u2014\u80fd\u7528\u7b80\u5355\u7684\u8bdd\u8bb2\u6e05\u695a\uff0c\u8bf4\u660e\u4f60\u771f\u7684\u7406\u89e3\u4e86\uff01":
      "\ud83d\udc4d \u5199\u5f97\u4e0d\u9519\uff01\u5982\u679c\u80fd\u52a0\u4e0a\u4e00\u4e9b\u751f\u6d3b\u4e2d\u7684\u6bd4\u55bb\uff08\u6bd4\u5982\u300c\u5c31\u50cf\u2026\u2026\u300d\uff09\uff0c\u4f1a\u66f4\u52a0\u751f\u52a8\u54e6\uff01";
    setTimeout(()=>this.nextStep(),1500);
  },

  // ===== Step 4: 互动练习 =====
  renderQuiz(){
    this.quizState={current:0,score:0,answered:[]};
    return this.renderQuizQ();
  },

  renderQuizQ(){
    const t=this.currentTopic, q=t.quiz[this.quizState.current], idx=this.quizState.current, total=t.quiz.length;
    let opts="";
    if(q.type==="choice"){
      opts='<div class="options" id="quizOptions">'+q.options.map((o,i)=>
        '<button class="option-btn" data-idx="'+i+'">'+String.fromCharCode(65+i)+". "+o+'</button>'
      ).join("")+'</div>';
    } else {
      opts='<div style="margin-top:12px"><input type="text" class="fill-input" id="fillInput" placeholder="\u8f93\u5165\u7b54\u6848">' +
        '<button class="btn btn-secondary" onclick="App.checkFill()" style="margin-left:8px">\u63d0\u4ea4</button></div>';
    }
    return '<h3>\u270f\ufe0f \u4e92\u52a8\u7ec3\u4e60 ('+(idx+1)+'/'+total+')</h3>' +
      '<div class="quiz-area"><div class="question"><span class="q-num">'+(idx+1)+'</span><span class="q-text">'+q.question+'</span></div>' +
      opts+'<div class="feedback" id="quizFeedback"></div></div>' +
      '<div class="btn-group" style="justify-content:flex-end"><button class="btn btn-primary hidden" id="nextQuizBtn" onclick="App.nextQuiz()">\u4e0b\u4e00\u9898 \ud83d\udc49</button></div>';
  },

  bindQuiz(){
    const q=this.currentTopic.quiz[this.quizState.current];
    if(q.type==="choice"){
      document.querySelectorAll(".option-btn").forEach(b=>{
        b.addEventListener("click",()=>this.checkChoice(parseInt(b.dataset.idx)));
      });
    } else {
      const inp=document.getElementById("fillInput");
      if(inp){inp.addEventListener("keydown",e=>{if(e.key==="Enter")this.checkFill();});inp.focus();}
    }
  },

  checkChoice(sel){
    const t=this.currentTopic,q=t.quiz[this.quizState.current];
    const btns=document.querySelectorAll(".option-btn"),fb=document.getElementById("quizFeedback"),nb=document.getElementById("nextQuizBtn");
    btns.forEach(b=>b.disabled=true);
    this.quizState.answered.push(sel);
    if(sel===q.answer){
      this.quizState.score++;
      btns[sel].classList.add("correct");
      fb.className="feedback show correct";
      fb.innerHTML="\u2705 \u6b63\u786e\uff01"+(q.explain?" "+q.explain:"");
    } else {
      btns[sel].classList.add("wrong");
      btns[q.answer].classList.add("correct");
      fb.className="feedback show wrong";
      fb.innerHTML="\u274c \u4e0d\u5bf9\u54e6\u3002"+(q.explain?" "+q.explain:"");
    }
    nb.classList.remove("hidden");
  },

  checkFill(){
    const t=this.currentTopic,q=t.quiz[this.quizState.current];
    const inp=document.getElementById("fillInput"),fb=document.getElementById("quizFeedback"),nb=document.getElementById("nextQuizBtn");
    if(!inp)return;const val=inp.value.trim();if(!val)return;
    inp.disabled=true;
    this.quizState.answered.push(val);
    var norm=s=>s.replace(/\s/g,"");
    if(norm(val)===norm(q.answer)){
      this.quizState.score++;
      fb.className="feedback show correct";
      fb.innerHTML="\u2705 \u6b63\u786e\uff01"+(q.explain?" "+q.explain:"");
    } else {
      fb.className="feedback show wrong";
      fb.innerHTML="\u274c \u4e0d\u5bf9\u54e6\uff0c\u6b63\u786e\u7b54\u6848\u662f <strong>"+q.answer+"</strong>\u3002"+(q.explain?" "+q.explain:"");
    }
    nb.classList.remove("hidden");
  },

  nextQuiz(){
    this.quizState.current++;
    if(this.quizState.current>=this.currentTopic.quiz.length) this.showQuizResult();
    else{document.getElementById("stepContent").innerHTML=this.renderQuizQ();this.bindQuiz();}
  },

  showQuizResult(){
    const t=this.currentTopic,total=t.quiz.length,score=this.quizState.score,pct=Math.round(score/total*100);
    Progress.recordQuiz(t.id,total,score);
    let emoji,msg;
    if(pct>=80){emoji="\ud83c\udf89";msg="\u592a\u5389\u5bb3\u4e86\uff01\u4f60\u5df2\u7ecf\u638c\u63e1\u4e86\u8fd9\u4e2a\u77e5\u8bc6\u70b9\uff01";Progress.markComplete(t.id);}
    else if(pct>=60){emoji="\ud83d\udc4d";msg="\u4e0d\u9519\u54e6\uff01\u518d\u590d\u4e60\u4e00\u4e0b\u5c31\u66f4\u597d\u4e86\u3002";}
    else{emoji="\ud83d\udcaa";msg="\u522b\u7070\u5fc3\uff01\u56de\u53bb\u770b\u770b\u6982\u5ff5\uff0c\u518d\u6765\u4e00\u6b21\u5427\uff01";}
    document.getElementById("stepContent").innerHTML=
      '<div style="text-align:center;padding:20px 0"><span style="font-size:64px;display:block;margin-bottom:16px">'+emoji+'</span>' +
      '<h3 style="font-size:24px;margin-bottom:8px">\u7ec3\u4e60\u5b8c\u6210\uff01</h3>' +
      '<p style="font-size:48px;font-weight:700;color:var(--primary);margin:16px 0">'+score+'/'+total+'</p>' +
      '<p style="color:var(--text-light);font-size:16px">'+msg+'</p></div>' +
      '<div class="btn-group" style="justify-content:center;flex-wrap:wrap">' +
      '<button class="btn btn-outline" onclick="App.currentStep=4;App.renderStep()">\u91cd\u65b0\u505a\u9898 \ud83d\udd04</button>' +
      '<button class="btn btn-primary" onclick="App.nextStep()">\u67e5\u770b\u603b\u7ed3 \ud83d\udc49</button></div>';
    if(pct>=80) this.showEncouragement();
  },

  // ===== Step 5: 总结笔记 =====
  renderSummary(){
    const t=this.currentTopic;
    const acc=Progress.getQuizAccuracy(t.id);
    let accText=acc!==null?"\u672c\u6b21\u6b63\u786e\u7387\uff1a"+acc+"%":"";
    return '<div class="summary-card"><span class="emoji">\ud83d\udcdd</span><h3>\u672c\u7ae0\u77e5\u8bc6\u603b\u7ed3</h3>' +
      (accText?'<p style="color:var(--secondary);margin-bottom:12px">'+accText+'</p>':'') +
      '<div class="key-points"><strong>\ud83d\udd11 \u6838\u5fc3\u8981\u70b9\uff1a</strong><ul>' +
      t.keyPoints.map(p=>'<li>'+p+'</li>').join("")+'</ul></div>' +
      '<p style="color:var(--text-light);font-size:14px;margin-top:16px">\ud83d\udca1 \u8d39\u66fc\u5b66\u4e60\u6cd5\u7684\u7cbe\u9ad3\uff1a\u80fd\u7528\u7b80\u5355\u7684\u8bdd\u8bb2\u6e05\u695a = \u771f\u6b63\u7406\u89e3\u4e86\uff01</p></div>' +
      '<div class="btn-group" style="justify-content:center;margin-top:24px">' +
      '<button class="btn btn-outline" onclick="App.showHome()">\ud83c\udfe0 \u8fd4\u56de\u9996\u9875</button>' +
      '<button class="btn btn-secondary" onclick="App.startTopic(\''+t.id+'\')">\ud83d\udd04 \u91cd\u65b0\u5b66\u4e60</button></div>';
  },

  nextStep(){if(this.currentStep<this.TOTAL_STEPS-1){this.currentStep++;this.renderStep();}},
  prevStep(){if(this.currentStep>0){this.currentStep--;this.renderStep();}},

  showEncouragement(){
    var msgs=[
      {emoji:"\ud83c\udf1f",title:"\u592a\u68d2\u4e86\uff01",text:"\u4f60\u5c31\u50cf\u8d39\u66fc\u6559\u6388\u4e00\u6837\u5389\u5bb3\uff01"},
      {emoji:"\ud83c\udfc6",title:"\u5b66\u9738\u8ba4\u8bc1\uff01",text:"\u8fd9\u4e2a\u77e5\u8bc6\u70b9\u4f60\u5df2\u7ecf\u638c\u63e1\u4e86\uff01"},
      {emoji:"\ud83d\ude80",title:"\u98de\u901f\u8fdb\u6b65\uff01",text:"\u7ee7\u7eed\u52a0\u6cb9\uff0c\u4e0b\u4e00\u4e2a\u77e5\u8bc6\u70b9\u7b49\u7740\u4f60\uff01"}
    ];
    var m=msgs[Math.floor(Math.random()*msgs.length)];
    var d=document.createElement("div");
    d.innerHTML='<div class="overlay show" onclick="this.parentElement.remove()"></div>' +
      '<div class="encouragement show"><span class="emoji">'+m.emoji+'</span><h3>'+m.title+'</h3><p>'+m.text+'</p>' +
      '<button class="btn btn-primary" onclick="this.closest(\'.encouragement\').parentElement.remove()" style="margin-top:16px">\u7ee7\u7eed\u5b66\u4e60 \ud83d\udcaa</button></div>';
    document.body.appendChild(d);
  }
};

document.addEventListener("DOMContentLoaded",()=>App.init());
