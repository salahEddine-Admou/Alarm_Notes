// index.js - Main dashboard: Alarms, Timer, Notes, Birthdays
const { getAlarms, saveAlarms, getNotes, saveNotes, getBirthdays, saveBirthdays } = require('../../utils/storage.js');
const { getRelativeDay, formatDate, getGreeting, getCurrentTime, formatRepeatDays, formatTimerDisplay, formatChronoDisplay, getDaysUntilBirthday } = require('../../utils/format.js');

Page({
  data: {
    alarms: [],
    notes: [],
    filteredNotes: [],
    birthdays: [],
    activeTab: 'alarms',
    searchQuery: '',
    greeting: '',
    currentTime: '',
    nextAlarm: null,
    timerSeconds: 0,
    timerDisplay: '00:00',
    timerRunning: false,
    timerId: null,
    timerMode: 'timer',
    chronoSeconds: 0,
    chronoDisplay: '00:00',
    chronoRunning: false,
    chronoLaps: []
  },

  timerId: null,
  chronoId: null,

  onLoad() {
    this.loadData();
  },

  onShow() {
    this.loadData();
    this.setData({
      greeting: getGreeting(),
      currentTime: getCurrentTime()
    });
  },

  onHide() {
    if (this.timerId) clearInterval(this.timerId);
    if (this.chronoId) clearInterval(this.chronoId);
  },

  onUnload() {
    if (this.timerId) clearInterval(this.timerId);
    if (this.chronoId) clearInterval(this.chronoId);
  },

  loadData() {
    let alarms = getAlarms();
    let notes = getNotes();
    notes.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || (b.updatedAt || 0) - (a.updatedAt || 0));
    alarms = alarms.map(a => ({
      ...a,
      countdown: a.enabled ? getRelativeDay(a.hour, a.minute, a.alarmDate) : '',
      repeatText: formatRepeatDays(a.repeatDays, a.alarmDate)
    }));
    notes = notes.map(n => ({ ...n, updatedAt: formatDate(n.updatedAt) }));
    const nextAlarm = alarms.filter(a => a.enabled).sort((a, b) => {
      const am = a.hour * 60 + a.minute;
      const bm = b.hour * 60 + b.minute;
      const now = new Date().getHours() * 60 + new Date().getMinutes();
      const da = am >= now ? am - now : am + 1440 - now;
      const db = bm >= now ? bm - now : bm + 1440 - now;
      return da - db;
    })[0] || null;
    const filteredNotes = this.filterNotesBySearch(notes, this.data.searchQuery);
    let birthdays = getBirthdays();
    birthdays = birthdays.map(b => ({
      ...b,
      daysLeft: getDaysUntilBirthday(b.month, b.day)
    })).sort((a, b) => a.daysLeft - b.daysLeft);
    this.setData({ alarms, notes, filteredNotes, nextAlarm, birthdays });
  },

  filterNotesBySearch(notes, query) {
    if (!query || !query.trim()) return notes;
    const q = query.toLowerCase().trim();
    return notes.filter(n => (n.content || '').toLowerCase().includes(q));
  },

  onSearchInput(e) {
    const searchQuery = e.detail.value;
    const filteredNotes = this.filterNotesBySearch(this.data.notes, searchQuery);
    this.setData({ searchQuery, filteredNotes });
  },

  switchTab(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({ activeTab: tab });
  },

  goAddAlarm() {
    wx.navigateTo({ url: '/pages/alarm-add/alarm-add' });
  },

  goAddNote() {
    wx.navigateTo({ url: '/pages/note-add/note-add' });
  },

  goAddBirthday() {
    wx.navigateTo({ url: '/pages/birthday-add/birthday-add' });
  },

  setTimerPreset(e) {
    const mins = parseInt(e.currentTarget.dataset.mins, 10);
    const secs = mins * 60;
    this.setData({
      timerSeconds: secs,
      timerDisplay: formatTimerDisplay(secs)
    });
  },

  timerStart() {
    if (this.data.timerSeconds <= 0) return;
    if (this.timerId) clearInterval(this.timerId);
    this.setData({ timerRunning: true });
    this.timerId = setInterval(() => {
      let s = this.data.timerSeconds - 1;
      if (s <= 0) {
        clearInterval(this.timerId);
        this.timerId = null;
        this.setData({ timerSeconds: 0, timerDisplay: '00:00', timerRunning: false });
        wx.vibrateShort({ type: 'heavy' });
        wx.showModal({ title: '⏱ Timer', content: 'Time\'s up!', showCancel: false });
        return;
      }
      this.setData({
        timerSeconds: s,
        timerDisplay: formatTimerDisplay(s)
      });
    }, 1000);
  },

  timerPause() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    this.setData({ timerRunning: false });
  },

  timerReset() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    this.setData({
      timerSeconds: 0,
      timerDisplay: '00:00',
      timerRunning: false
    });
  },

  switchTimerMode(e) {
    const mode = e.currentTarget.dataset.mode;
    if (this.timerId) clearInterval(this.timerId);
    if (this.chronoId) clearInterval(this.chronoId);
    this.timerId = null;
    this.chronoId = null;
    this.setData({
      timerMode: mode,
      timerRunning: false,
      chronoRunning: false,
      chronoLaps: []
    });
  },

  chronoStart() {
    if (this.chronoId) clearInterval(this.chronoId);
    this.setData({ chronoRunning: true });
    this.chronoId = setInterval(() => {
      const s = this.data.chronoSeconds + 1;
      this.setData({
        chronoSeconds: s,
        chronoDisplay: formatChronoDisplay(s)
      });
    }, 1000);
  },

  chronoStop() {
    if (this.chronoId) {
      clearInterval(this.chronoId);
      this.chronoId = null;
    }
    this.setData({ chronoRunning: false });
  },

  chronoReset() {
    if (this.chronoId) {
      clearInterval(this.chronoId);
      this.chronoId = null;
    }
    this.setData({
      chronoSeconds: 0,
      chronoDisplay: '00:00',
      chronoRunning: false,
      chronoLaps: []
    });
  },

  chronoLap() {
    const laps = [...this.data.chronoLaps];
    const place = laps.length + 1;
    const label = place === 1 ? '1st' : place === 2 ? '2nd' : place === 3 ? '3rd' : place + 'th';
    laps.push({
      place,
      placeLabel: label,
      seconds: this.data.chronoSeconds,
      display: formatChronoDisplay(this.data.chronoSeconds)
    });
    this.setData({ chronoLaps: laps });
  },

  editBirthday(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/birthday-add/birthday-add?id=${id}` });
  },

  deleteBirthday(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: 'Delete birthday',
      content: 'Are you sure?',
      success: (res) => {
        if (res.confirm) {
          const birthdays = getBirthdays().filter(b => b.id !== id);
          saveBirthdays(birthdays);
          this.loadData();
        }
      }
    });
  },

  editAlarm(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/alarm-add/alarm-add?id=${id}` });
  },

  toggleAlarm(e) {
    const id = e.currentTarget.dataset.id;
    const alarms = getAlarms();
    const idx = alarms.findIndex(a => a.id === id);
    if (idx >= 0) {
      alarms[idx].enabled = !alarms[idx].enabled;
      saveAlarms(alarms);
      this.loadData();
    }
  },

  deleteAlarm(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: 'Delete alarm',
      content: 'Are you sure?',
      success: (res) => {
        if (res.confirm) {
          const alarms = getAlarms().filter(a => a.id !== id);
          saveAlarms(alarms);
          this.loadData();
        }
      }
    });
  },

  editNote(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/note-add/note-add?id=${id}` });
  },

  togglePinNote(e) {
    const id = e.currentTarget.dataset.id;
    const notes = getNotes();
    const idx = notes.findIndex(n => n.id === id);
    if (idx >= 0) {
      notes[idx].pinned = !notes[idx].pinned;
      saveNotes(notes);
      this.loadData();
    }
  },

  deleteNote(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: 'Delete note',
      content: 'Are you sure?',
      success: (res) => {
        if (res.confirm) {
          const notes = getNotes().filter(n => n.id !== id);
          saveNotes(notes);
          this.loadData();
        }
      }
    });
  },

  onFabTap() {
    const t = this.data.activeTab;
    if (t === 'alarms') this.goAddAlarm();
    else if (t === 'notes') this.goAddNote();
    else if (t === 'birthdays') this.goAddBirthday();
  },

  addToWidget() {
    wx.showToast({
      title: 'Add to My Mini Programs for quick access!',
      icon: 'none',
      duration: 2500
    });
  }
});
