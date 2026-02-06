# Alarm & Notes — Miniapp

A WeChat-style miniapp combining **alarms** and **notes** in a single widget-friendly experience.

## Features

- **Alarms**: Add, edit, delete, and toggle alarms. Time picker, optional labels, and countdown until next ring.
- **Notes**: Quick notes with add/edit/delete. Relative timestamps (e.g. "Just now", "5m ago").
- **Widget-style UI**: Dark theme and compact cards for quick access.
- **Use as widget**: Add to My Mini Programs (or equivalent) for fast access from chat or home.

## Pages

| Page       | Path                  | Description                     |
|-----------|------------------------|---------------------------------|
| Index     | `/pages/index/index`   | Main dashboard with alarms & notes |
| Alarm Add | `/pages/alarm-add/alarm-add` | Add or edit an alarm      |
| Note Add  | `/pages/note-add/note-add`   | Add or edit a note       |

## How Alarms Work

- Alarms are stored locally and checked when the app launches or returns to foreground.
- When the current time is within 1 minute of an alarm and it hasn’t fired today, it triggers:
  - Vibration
  - Modal dialog with alarm label or "Time's up!"
- **Note**: Background execution is limited in miniapps, so alarms fire when the app is opened around the set time.

## Use as a Widget

1. Open the miniapp.
2. Add it to **My Mini Programs** / **Favorites** for quick access.
3. Use it as a fast tool from chat or home.

## Project Structure

```
Alarm_Notes/
├── app.js, app.json, app.wxss
├── pages/
│   ├── index/          # Main dashboard
│   ├── alarm-add/      # Add/edit alarms
│   ├── note-add/       # Add/edit notes
│   └── logs/           # (legacy)
├── utils/
│   ├── storage.js      # Alarm & note storage
│   ├── format.js       # Time/date formatting
│   └── util.js
└── README.md
```

## Run

Open this project in WeChat DevTools or a compatible miniapp IDE and preview.
