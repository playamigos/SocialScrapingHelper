# Instagram Profile Saver Chrome Extension

This Chrome extension allows you to save Instagram profile links to persistent lists directly from the profile page.

## Features

- **Overlay Button**: Adds a "Save Profile" button to Instagram profile pages (next to the username or in the header).
- **List Management**: Create multiple lists to organize your saved profiles.
- **Persistence**: Lists are saved in your browser's local storage.
- **Clipboard Export**: Copy an entire list of links to your clipboard, formatted for easy pasting into Google Sheets (one link per row).

## Installation

1.  Open Chrome and navigate to `chrome://extensions/`.
2.  Enable **Developer mode** in the top right corner.
3.  Click **Load unpacked**.
4.  Select the folder containing this extension (the folder with `manifest.json`).

## Usage

1.  **Pin the Extension**: Click the puzzle piece icon in Chrome and pin "Instagram Profile Saver".
2.  **Create a List**: Click the extension icon, click the `+` button, enter a name, and click "Save".
3.  **Select a List**: Use the dropdown in the popup to select the active list.
4.  **Save a Profile**: Go to an Instagram profile. You should see a "Save Profile" button near the username. Click it to save the current profile to the active list.
5.  **Export**: Open the extension popup and click "Copy List to Clipboard". Paste into Google Sheets or Excel.

## Troubleshooting

- If the "Save Profile" button doesn't appear, try refreshing the page.
- Ensure you are on a profile page (e.g., `instagram.com/username/`).
