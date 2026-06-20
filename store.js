/* js/store.js — Centralised state management with localStorage persistence */

const Store = (() => {

  /* ── Initial state shape ── */
  const DEFAULTS = {
    activityLog:  [],
    lastCalc:     null,
    chatHistory:  [],
    userPrefs: {
      name:       '',
      country:    'India',
      darkMode:   false,
    },
  };

  /* ── In-memory state ── */
  let state = Utils.clone(DEFAULTS);

  /* ── Subscribers (simple pub/sub) ── */
  const subscribers = {};

  function subscribe(event, fn) {
    if (!subscribers[event]) subscribers[event] = [];
    subscribers[event].push(fn);
  }

  function emit(event, data) {
    (subscribers[event] || []).forEach(fn => fn(data));
  }

  /* ── Persistence helpers ── */
  function persist(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn('Store: localStorage write failed', e);
    }
  }

  function hydrate(key, fallback) {
    return Utils.safeJSON(localStorage.getItem(key), fallback);
  }

  /* ── Load all persisted state on startup ── */
  function load() {
    state.activityLog  = hydrate(CONFIG.STORAGE.ACTIVITY_LOG,  []);
    state.lastCalc     = hydrate(CONFIG.STORAGE.LAST_CALC,     null);
    state.chatHistory  = hydrate(CONFIG.STORAGE.CHAT_HISTORY,  []);
    state.userPrefs    = { ...DEFAULTS.userPrefs, ...hydrate(CONFIG.STORAGE.USER_PREFS, {}) };
  }

  /* ── Activity log actions ── */
  function addActivity(activity) {
    const entry = {
      id:        Date.now(),
      ...activity,
      timestamp: new Date().toISOString(),
    };
    state.activityLog.unshift(entry);
    persist(CONFIG.STORAGE.ACTIVITY_LOG, state.activityLog);
    emit('activityLog:changed', state.activityLog);
    return entry;
  }

  function removeActivity(id) {
    state.activityLog = state.activityLog.filter(a => a.id !== id);
    persist(CONFIG.STORAGE.ACTIVITY_LOG, state.activityLog);
    emit('activityLog:changed', state.activityLog);
  }

  function clearActivityLog() {
    state.activityLog = [];
    persist(CONFIG.STORAGE.ACTIVITY_LOG, []);
    emit('activityLog:changed', []);
  }

  function getActivityLog() {
    return Utils.clone(state.activityLog);
  }

  function getMonthlyLog(year, month) {
    return state.activityLog.filter(a => {
      const d = new Date(a.date + 'T00:00:00');
      return d.getFullYear() === year && d.getMonth() === month;
    });
  }

  /* ── Calculator result ── */
  function saveCalcResult(result) {
    state.lastCalc = { ...result, savedAt: new Date().toISOString() };
    persist(CONFIG.STORAGE.LAST_CALC, state.lastCalc);
    emit('calc:updated', state.lastCalc);
  }

  function getLastCalc() {
    return state.lastCalc ? Utils.clone(state.lastCalc) : null;
  }

  /* ── Chat history ── */
  function addChatMessage(role, content) {
    const msg = { role, content, ts: Date.now() };
    state.chatHistory.push(msg);
    // Keep last 40 messages to avoid huge localStorage
    if (state.chatHistory.length > 40) state.chatHistory = state.chatHistory.slice(-40);
    persist(CONFIG.STORAGE.CHAT_HISTORY, state.chatHistory);
    return msg;
  }

  function getChatHistory() {
    return Utils.clone(state.chatHistory);
  }

  function clearChatHistory() {
    state.chatHistory = [];
    persist(CONFIG.STORAGE.CHAT_HISTORY, []);
    emit('chat:cleared');
  }

  /* ── User preferences ── */
  function setPrefs(prefs) {
    state.userPrefs = { ...state.userPrefs, ...prefs };
    persist(CONFIG.STORAGE.USER_PREFS, state.userPrefs);
    emit('prefs:changed', state.userPrefs);
  }

  function getPrefs() {
    return Utils.clone(state.userPrefs);
  }

  /* ── Analytics helpers ── */
  function getActivityStats() {
    const log = state.activityLog;
    if (!log.length) return null;

    const now = new Date();
    const thisMonth = getMonthlyLog(now.getFullYear(), now.getMonth());
    const monthTotal = thisMonth.reduce((s, a) => s + (a.co2_kg || 0), 0) / 1000;

    const byCategory = {};
    log.forEach(a => {
      byCategory[a.category] = (byCategory[a.category] || 0) + (a.co2_kg || 0);
    });
    const topCategory = Object.entries(byCategory).sort((x, y) => y[1] - x[1])[0]?.[0] || '—';

    const total = log.reduce((s, a) => s + (a.co2_kg || 0), 0) / 1000;

    return { total, monthTotal, topCategory, count: log.length, thisMonth };
  }

  /* ── Init ── */
  load();

  return {
    subscribe,
    addActivity, removeActivity, clearActivityLog, getActivityLog, getMonthlyLog,
    saveCalcResult, getLastCalc,
    addChatMessage, getChatHistory, clearChatHistory,
    setPrefs, getPrefs,
    getActivityStats,
  };

})();
