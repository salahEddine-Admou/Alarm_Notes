// Format utilities
const formatNumber = n => {
  n = n.toString();
  return n[1] ? n : '0' + n;
};

const formatTime = (date) => {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hour = date.getHours();
  const minute = date.getMinutes();
  return [year, month, day].map(formatNumber).join('/') + ' ' + [hour, minute].map(formatNumber).join(':');
};

const formatAlarmTime = (hour, minute) => {
  return [hour, minute].map(formatNumber).join(':');
};

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
};

const getCurrentTime = () => {
  const d = new Date();
  return formatNumber(d.getHours()) + ':' + formatNumber(d.getMinutes());
};

const formatDate = (date) => {
  const now = new Date();
  const d = new Date(date);
  const diff = now - d;
  if (diff < 60000) return 'Just now';
  if (diff < 3600000) return Math.floor(diff / 60000) + 'm ago';
  if (diff < 86400000) return Math.floor(diff / 3600000) + 'h ago';
  if (diff < 604800000) return Math.floor(diff / 86400000) + 'd ago';
  return formatTime(d);
};

const getRelativeDay = (hour, minute, alarmDateStr) => {
  const now = new Date();
  let target = new Date(now);
  if (alarmDateStr) {
    const [y, m, d] = alarmDateStr.split('-').map(Number);
    target = new Date(y, m - 1, d, hour, minute, 0, 0);
  } else {
    target.setHours(hour, minute, 0, 0);
    if (target <= now) target.setDate(target.getDate() + 1);
  }
  const diff = target - now;
  if (diff < 0) return 'passed';
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return 'in ' + mins + ' min';
  const hours = Math.floor(mins / 60);
  const remain = mins % 60;
  if (hours < 24) return 'in ' + hours + 'h' + (remain ? ' ' + remain + 'm' : '');
  const days = Math.floor(hours / 24);
  return 'in ' + days + ' day' + (days > 1 ? 's' : '');
};

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const formatRepeatDays = (days, alarmDateStr) => {
  if (alarmDateStr) return alarmDateStr;
  if (!days || !Array.isArray(days) || days.length === 0) return 'Once';
  if (days.length === 7) return 'Every day';
  const wd = [1, 2, 3, 4, 5];
  const we = [0, 6];
  const sameWd = wd.every(d => days.includes(d)) && days.length === 5;
  const sameWe = we.every(d => days.includes(d)) && days.length === 2;
  if (sameWd) return 'Weekdays';
  if (sameWe) return 'Weekends';
  return days.sort((a, b) => a - b).map(d => DAY_LABELS[d]).join(', ');
};

const formatTimerDisplay = (totalSeconds) => {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return formatNumber(m) + ':' + formatNumber(s);
};

const formatChronoDisplay = (totalSeconds) => {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) return formatNumber(h) + ':' + formatNumber(m) + ':' + formatNumber(s);
  return formatNumber(m) + ':' + formatNumber(s);
};

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const getDaysUntilBirthday = (month, day) => {
  const now = new Date();
  let bd = new Date(now.getFullYear(), month - 1, day);
  if (bd < now) bd = new Date(now.getFullYear() + 1, month - 1, day);
  const diff = Math.floor((bd - now) / 86400000);
  return diff;
};

const formatBirthdayDate = (month, day) => MONTH_NAMES[month - 1] + ' ' + day;

module.exports = {
  formatNumber,
  formatTime,
  formatAlarmTime,
  formatDate,
  getRelativeDay,
  getGreeting,
  getCurrentTime,
  formatRepeatDays,
  formatTimerDisplay,
  formatChronoDisplay,
  getDaysUntilBirthday,
  formatBirthdayDate,
  MONTH_NAMES,
  DAY_LABELS
};
