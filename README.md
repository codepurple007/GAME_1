# NEON RIFT: ASCENDANCE

A retro-futuristic gaming portal featuring Tic-Tac-Toe, Memory Game, and Neon Rift arcade shooter.

## ⚠️ Important: Web Server Required

This application uses ES modules and **requires a web server** to run. You cannot open `index.html` directly in the browser.

## Quick Start

### Option 1: Python (Recommended - Works on all platforms)

1. Open a terminal in the `GAME_1` folder
2. Run:
   ```bash
   python -m http.server 8000
   ```
   (If Python 3, use: `python3 -m http.server 8000`)
3. Open your browser and go to: `http://localhost:8000`

### Option 2: Node.js

1. Open a terminal in the `GAME_1` folder
2. Run:
   ```bash
   npx serve .
   ```
3. Follow the instructions in the terminal to open the URL

### Option 3: VS Code Live Server

1. Install the "Live Server" extension in VS Code
2. Right-click on `index.html`
3. Select "Open with Live Server"

## Features

- **XO_VOID**: Unbeatable AI Tic-Tac-Toe game
- **NEURAL_LINK**: Memory matching game
- **RIFT_DRIVE**: Canvas-based arcade shooter
- **Profile System**: Track your stats and customize your profile
- **AI Tactical Advisor**: Get tips during gameplay (requires Gemini API key)

## Gemini API Setup (Optional)

The AI tactical advisor feature requires a Gemini API key:

1. Get your API key from [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Open the browser console (F12)
3. Run: `window.GEMINI_API_KEY = 'your-api-key-here'`
4. Refresh the page

## File Structure

```
GAME_1/
├── index.html          # Main HTML file
├── styles.css          # All CSS styles
├── main.js             # All game logic
└── services/
    └── geminiService.js # AI service
```

## Troubleshooting

**Black Screen?**
- Make sure you're using a web server (not opening file:// directly)
- Check the browser console (F12) for errors
- Ensure all files are in the same folder

**Module Import Errors?**
- Verify you're accessing via http://localhost (not file://)
- Check that all files are present in the GAME_1 folder

