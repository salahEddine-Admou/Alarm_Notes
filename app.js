// app.js
const { getAlarms, saveAlarms } = require('./utils/storage.js');

App({
  onLaunch() {
    this.checkAlarms();
  },
  onShow() {
    this.checkAlarms();
  },
  checkAlarms() {
    const alarms = getAlarms();
    const now = new Date();
    const todayStr = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => (n < 10 ? '0' : '') + n).join('-');
    const todayDay = now.getDay();
    const currentMins = now.getHours() * 60 + now.getMinutes();
    let changed = false;
    for (const alarm of alarms) {
      if (!alarm.enabled) continue;
      if (alarm.alarmDate) {
        if (alarm.alarmDate !== todayStr) continue;
      } else {
        const repeatDays = alarm.repeatDays || [];
        if (repeatDays.length > 0 && !repeatDays.includes(todayDay)) continue;
      }
      const alarmMins = alarm.hour * 60 + alarm.minute;
      const diff = Math.abs(currentMins - alarmMins);
      const lastFired = alarm.lastFiredDay || '';
      if (diff <= 1 && lastFired !== todayStr) {
        alarm.lastFiredDay = todayStr;
        changed = true;
        wx.vibrateShort({ type: 'heavy' });
        wx.showModal({
          title: '⏰ Alarm',
          content: alarm.label || 'Time\'s up!',
          showCancel: false
        });
      }
    }
    if (changed) saveAlarms(alarms);
  },
  globalData: {
    userInfo: null
  }
});
