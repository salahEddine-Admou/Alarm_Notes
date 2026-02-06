// birthday-add.js - Add or edit birthday
const { getBirthdays, saveBirthdays, generateId } = require('../../utils/storage.js');
const { MONTH_NAMES } = require('../../utils/format.js');

Page({
  data: {
    id: null,
    name: '',
    month: 1,
    day: 1,
    year: 2025,
    isEdit: false,
    calendarMonth: 1,
    calendarYear: 2025,
    monthNames: MONTH_NAMES,
    calendarDays: []
  },

  onLoad(options) {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const day = now.getDate();
    this.setData({ year });
    if (options.id) {
      const birthdays = getBirthdays();
      const b = birthdays.find(x => x.id === options.id);
      if (b) {
        this.setData({
          id: b.id,
          name: b.name || '',
          month: b.month || 1,
          day: b.day || 1,
          calendarMonth: b.month || 1,
          calendarYear: year,
          isEdit: true
        });
      } else {
        this.setData({ calendarMonth: month, calendarYear: year });
      }
    } else {
      this.setData({ month, day, calendarMonth: month, calendarYear: year });
    }
    this.buildCalendar();
  },

  buildCalendar() {
    const { calendarMonth, calendarYear, month, day } = this.data;
    const first = new Date(calendarYear, calendarMonth - 1, 1);
    const last = new Date(calendarYear, calendarMonth, 0);
    const startOffset = first.getDay();
    const daysInMonth = last.getDate();
    const days = [];
    for (let i = 0; i < startOffset; i++) {
      days.push({ empty: true });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      days.push({
        day: d,
        selected: d === day && calendarMonth === month
      });
    }
    this.setData({ calendarDays: days });
  },

  prevMonth() {
    let { calendarMonth, calendarYear } = this.data;
    calendarMonth--;
    if (calendarMonth < 1) {
      calendarMonth = 12;
      calendarYear--;
    }
    this.setData({ calendarMonth, calendarYear }, () => this.buildCalendar());
  },

  nextMonth() {
    let { calendarMonth, calendarYear } = this.data;
    calendarMonth++;
    if (calendarMonth > 12) {
      calendarMonth = 1;
      calendarYear++;
    }
    this.setData({ calendarMonth, calendarYear }, () => this.buildCalendar());
  },

  selectDay(e) {
    const d = e.currentTarget.dataset.day;
    if (!d) return;
    this.setData({ month: this.data.calendarMonth, day: d }, () => this.buildCalendar());
  },

  onNameInput(e) {
    this.setData({ name: e.detail.value });
  },

  onDateChange(e) {
    const val = e.detail.value;
    const [y, m, d] = val.split('-').map(Number);
    this.setData({ month: m, day: d, calendarMonth: m, calendarYear: y }, () => this.buildCalendar());
  },

  cancel() {
    wx.navigateBack();
  },

  save() {
    const { id, name, month, day } = this.data;
    const n = name.trim();
    if (!n) {
      wx.showToast({ title: 'Enter a name', icon: 'none' });
      return;
    }
    const birthdays = getBirthdays();
    const year = new Date().getFullYear();
    const dateStr = year + '-' + (month < 10 ? '0' : '') + month + '-' + (day < 10 ? '0' : '') + day;
    if (id) {
      const idx = birthdays.findIndex(x => x.id === id);
      if (idx >= 0) {
        birthdays[idx] = { ...birthdays[idx], name: n, month, day };
      }
    } else {
      birthdays.push({ id: generateId(), name: n, month, day });
    }
    saveBirthdays(birthdays);
    wx.navigateBack();
  }
});
