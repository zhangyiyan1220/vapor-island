/**
 * 社交功能模块
 * - 访客计数
 * - 留言板
 * - 点赞
 * 使用 localStorage 本地持久化（纯前端实现）
 */

const STORAGE_KEY = 'vapor-island-social';
const VISITOR_KEY = 'vapor-island-visitors';

function loadSocialData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return {
    likes: 0,
    liked: false,
    messages: [
      { id: 1, name: '星尘旅者', text: '这里的风景太美了！✨', time: Date.now() - 86400000 * 3, color: '#FF6FD8' },
      { id: 2, name: '云朵收集家', text: '云海真的好治愈～', time: Date.now() - 86400000 * 2, color: '#6FE3FF' },
      { id: 3, name: '霓虹爱好者', text: '霓虹灯牌也太有感觉了吧！', time: Date.now() - 86400000, color: '#FFE9A8' }
    ],
    totalVisits: 0
  };
}

function saveSocialData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {}
}

// 访客计数 - 模拟在线人数
function recordVisit() {
  try {
    const visits = parseInt(localStorage.getItem(VISITOR_KEY) || '0') + 1;
    localStorage.setItem(VISITOR_KEY, visits.toString());
    return visits;
  } catch (e) {
    return 1;
  }
}

function getTotalVisits() {
  try {
    return parseInt(localStorage.getItem(VISITOR_KEY) || '42');
  } catch (e) {
    return 42;
  }
}

// 模拟在线人数（基于总访问量 + 随机波动）
function getOnlineCount() {
  const total = getTotalVisits();
  const base = Math.min(20, Math.floor(total * 0.05) + 3);
  const variation = Math.floor(Math.random() * 5);
  return base + variation;
}

export function createSocialManager() {
  let data = loadSocialData();
  const totalVisits = recordVisit();
  data.totalVisits = totalVisits;
  saveSocialData(data);

  const listeners = new Set();

  function notify() {
    for (const cb of listeners) {
      try { cb(data); } catch (e) {}
    }
  }

  function subscribe(callback) {
    listeners.add(callback);
    callback(data);
    return () => listeners.delete(callback);
  }

  function like() {
    if (data.liked) return false;
    data.likes++;
    data.liked = true;
    saveSocialData(data);
    notify();
    return true;
  }

  function addMessage(name, text) {
    if (!text || text.trim().length === 0) return false;
    const colors = ['#FF6FD8', '#6FE3FF', '#FFE9A8', '#B8E6D3', '#E8BDC5', '#C4B5FD'];
    const msg = {
      id: Date.now(),
      name: (name || '匿名旅者').slice(0, 12),
      text: text.slice(0, 80),
      time: Date.now(),
      color: colors[Math.floor(Math.random() * colors.length)]
    };
    data.messages.unshift(msg);
    if (data.messages.length > 50) data.messages = data.messages.slice(0, 50);
    saveSocialData(data);
    notify();
    return true;
  }

  function getLikes() { return data.likes; }
  function isLiked() { return data.liked; }
  function getMessages() { return data.messages; }

  return {
    subscribe,
    like,
    addMessage,
    getLikes,
    isLiked,
    getMessages,
    getTotalVisits,
    getOnlineCount
  };
}

export function formatTime(ts) {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return '刚刚';
  if (mins < 60) return `${mins}分钟前`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}小时前`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}天前`;
  const date = new Date(ts);
  return `${date.getMonth() + 1}/${date.getDate()}`;
}
