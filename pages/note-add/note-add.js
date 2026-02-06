// note-add.js - Add or edit note
const { getNotes, saveNotes, generateId } = require('../../utils/storage.js');

const NOTE_COLORS = ['#ff8c42', '#4ecdc4', '#45b7d1', '#96ceb4', '#ffeaa7', '#dfe6e9', '#a29bfe'];

Page({
  data: {
    id: null,
    content: '',
    pinned: false,
    color: '#ff8c42',
    colors: NOTE_COLORS,
    charCount: 0,
    isEdit: false
  },

  onLoad(options) {
    if (options.id) {
      const notes = getNotes();
      const note = notes.find(n => n.id === options.id);
      if (note) {
        this.setData({
          id: note.id,
          content: note.content || '',
          pinned: !!note.pinned,
          color: note.color || '#ff8c42',
          charCount: (note.content || '').length,
          isEdit: true
        });
      }
    }
  },

  onContentInput(e) {
    const content = e.detail.value;
    this.setData({ content, charCount: content.length });
  },

  togglePin() {
    this.setData({ pinned: !this.data.pinned });
  },

  selectColor(e) {
    const color = e.currentTarget.dataset.color;
    this.setData({ color });
  },

  save() {
    const { id, content, pinned, color } = this.data;
    const text = content.trim();
    if (!text) {
      wx.showToast({ title: 'Enter some text', icon: 'none' });
      return;
    }
    const notes = getNotes();
    const ts = Date.now();
    if (id) {
      const idx = notes.findIndex(n => n.id === id);
      if (idx >= 0) {
        notes[idx] = { ...notes[idx], content: text, updatedAt: ts, pinned, color };
      }
    } else {
      notes.unshift({
        id: generateId(),
        content: text,
        updatedAt: ts,
        createdAt: ts,
        pinned,
        color
      });
    }
    saveNotes(notes);
    wx.navigateBack();
  },

  cancel() {
    wx.navigateBack();
  }
});
