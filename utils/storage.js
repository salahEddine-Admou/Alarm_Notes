// Storage utilities for alarms, notes, and birthdays
const ALARMS_KEY = 'alarm_notes_alarms';
const NOTES_KEY = 'alarm_notes_notes';
const BIRTHDAYS_KEY = 'alarm_notes_birthdays';

const generateId = () => Date.now().toString(36) + Math.random().toString(36).slice(2);

const getAlarms = () => {
  try {
    const data = wx.getStorageSync(ALARMS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
};

const saveAlarms = (alarms) => {
  wx.setStorageSync(ALARMS_KEY, JSON.stringify(alarms));
};

const getNotes = () => {
  try {
    const data = wx.getStorageSync(NOTES_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
};

const saveNotes = (notes) => {
  wx.setStorageSync(NOTES_KEY, JSON.stringify(notes));
};

const getBirthdays = () => {
  try {
    const data = wx.getStorageSync(BIRTHDAYS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
};

const saveBirthdays = (birthdays) => {
  wx.setStorageSync(BIRTHDAYS_KEY, JSON.stringify(birthdays));
};

module.exports = {
  ALARMS_KEY,
  NOTES_KEY,
  BIRTHDAYS_KEY,
  generateId,
  getAlarms,
  saveAlarms,
  getNotes,
  saveNotes,
  getBirthdays,
  saveBirthdays
};
