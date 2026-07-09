// ===== 进度追踪模块 =====

const Progress = {
  STORAGE_KEY: "feynman-math-5th-progress",

  // 获取所有进度
  getAll() {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      return data ? JSON.parse(data) : {};
    } catch {
      return {};
    }
  },

  // 获取某章节进度
  getChapter(chapterId) {
    const all = this.getAll();
    return all[chapterId] || { step: 0, quizScore: 0, quizTotal: 0, completed: false };
  },

  // 保存某章节进度
  saveChapter(chapterId, data) {
    const all = this.getAll();
    all[chapterId] = { ...all[chapterId], ...data };
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(all));
  },

  // 标记章节完成
  markComplete(chapterId) {
    this.saveChapter(chapterId, { completed: true });
  },

  // 计算总体完成度
  getOverallProgress() {
    const all = this.getAll();
    const total = TOPICS.length;
    const done = TOPICS.filter(t => all[t.id]?.completed).length;
    return { done, total, percent: total > 0 ? Math.round((done / total) * 100) : 0 };
  },

  // 记录答题
  recordQuiz(chapterId, total, score) {
    this.saveChapter(chapterId, { quizTotal: total, quizScore: score });
  },

  // 获取某章节的答题正确率
  getQuizAccuracy(chapterId) {
    const ch = this.getChapter(chapterId);
    if (!ch.quizTotal) return null;
    return Math.round((ch.quizScore / ch.quizTotal) * 100);
  },

  // 重置所有进度
  resetAll() {
    localStorage.removeItem(this.STORAGE_KEY);
  }
};
