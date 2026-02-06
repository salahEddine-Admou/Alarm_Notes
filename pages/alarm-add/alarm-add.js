// alarm-add.js - Add or edit alarm
const { getAlarms, saveAlarms, generateId } = require('../../utils/storage.js');
const { DAY_LABELS } = require('../../utils/format.js');

Page({
  data: {
    id: null,
    hour: 7,
    minute: 0,
    alarmDate: '',
    label: '',
    enabled: true,
    repeatDays: [],
    dayLabels: DAY_LABELS,
    year: 2025,
    isEdit: false
  },

  onLoad(options) {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const day = now.getDate();
    const dateStr = year + '-' + (month < 10 ? '0' : '') + month + '-' + (day < 10 ? '0' : '') + day;
    this.setData({ year });
    if (options.id) {
      const alarms = getAlarms();
      const alarm = alarms.find(a => a.id === options.id);
      if (alarm) {
        this.setData({
          id: alarm.id,
          hour: alarm.hour,
          minute: alarm.minute,
          alarmDate: alarm.alarmDate || '',
          label: alarm.label || '',
          enabled: alarm.enabled !== false,
          repeatDays: alarm.repeatDays || [],
          isEdit: true
        });
      }
    }
  },

  onDateChange(e) {
    this.setData({ alarmDate: e.detail.value });
  },

  clearDate() {
    this.setData({ alarmDate: '' });
  },

  onTimeChange(e) {
    const val = e.detail.value;
    const [hour, minute] = val.split(':').map(Number);
    this.setData({ hour, minute });
  },

  onLabelInput(e) {
    this.setData({ label: e.detail.value });
  },

  onEnabledChange(e) {
    this.setData({ enabled: e.detail.value });
  },

  toggleDay(e) {
    const day = parseInt(e.currentTarget.dataset.day, 10);
    let repeatDays = [...this.data.repeatDays];
    const idx = repeatDays.indexOf(day);
    if (idx >= 0) {
      repeatDays.splice(idx, 1);
    } else {
      repeatDays.push(day);
    }
    repeatDays.sort((a, b) => a - b);
    this.setData({ repeatDays });
  },

  cancel() {
    wx.navigateBack();
  },

  save() {
    const { id, hour, minute, alarmDate, label, enabled, repeatDays } = this.data;
    const alarms = getAlarms();
    const alarmData = {
      hour,
      minute,
      alarmDate: alarmDate || null,
      label: label.trim(),
      enabled,
      repeatDays: alarmDate ? [] : (repeatDays || [])
    };
    if (id) {
      const idx = alarms.findIndex(a => a.id === id);
      if (idx >= 0) {
        alarms[idx] = { ...alarms[idx], ...alarmData };
      }
    } else {
      alarms.push({ id: generateId(), ...alarmData });
    }
    saveAlarms(alarms);
    wx.navigateBack();
  }
});
