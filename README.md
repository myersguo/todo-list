# Todo List Chrome Extension

A simple and elegant todo list Chrome extension built with TypeScript, React, and Zustand. Features popup and side panel views with real-time synchronization across all instances.

## Features

- 🎯 **Multiple Views**: Access via popup, side panel, or keyboard shortcuts
- ⌨️ **Keyboard Shortcuts**: Quick access with customizable shortcuts
- 🔄 **Real-time Sync**: Changes sync instantly between popup and side panel
- 📅 **Auto-categorization**: Todos older than 30 days move to "Older" section
- 🎨 **Priority Levels**: Low, Medium, and High priorities with color-coded badges
- 💾 **Persistent Storage**: Data saved to Chrome Storage API
- 🔒 **Privacy-focused**: All data stored locally on your device
- 📥 **Export**: Export all todos to Markdown file

## Installation

### From Source

```bash
# Clone the repository
git clone https://github.com/myersguo/todo-list.git
cd todo-list

# Install dependencies
npm install

# Build the extension
npm run build
```

### Load into Chrome

1. Open `chrome://extensions`
2. Enable "Developer Mode" (toggle in the top-right corner)
3. Click "Load unpacked"
4. Select the `dist` folder

## Usage

### Keyboard Shortcuts

| Shortcut | Description |
|----------|-------------|
| `Alt+T` (Mac: `MacCtrl+T`) | Open todo popup |
| `Alt+S` (Mac: `MacCtrl+S`) | Toggle side panel (open/close) |

*Note: Users can customize these shortcuts in Chrome's extension settings (`chrome://extensions/shortcuts`)*

### Adding Todos

1. Click the extension icon or use a keyboard shortcut
2. Type your todo title in the input field
3. Optionally add:
   - Description (click the title field to expand)
   - Priority (Low, Medium, High)
4. Press `Enter` or click "Add Todo"

### Managing Todos

- **Mark Complete**: Click the checkbox
- **View Description**: Click the todo title to expand/collapse
- **Delete**: Click the "Delete" button
- **Filter/Sort**: Use the controls above the todo list
- **Export**: Click the "Export" button to download all todos as Markdown file

### Exported Markdown Format

The exported file includes:
- Separate sections for Tasks and Completed todos
- Priority indicators with emojis (🔴 High, 🟡 Medium, 🟢 Low)
- Task titles and descriptions (if provided)
- Creation dates
- Hidden metadata (todo IDs)

## Development

### Project Structure

```
todo-list/
├── public/              # Static assets and manifest
│   ├── manifest.json    # Extension manifest v3
│   └── icon-*.png       # Extension icons
├── src/
│   ├── background/      # Service worker
│   ├── components/      # React components
│   ├── popup/          # Popup view
│   ├── sidepanel/      # Side panel view
│   ├── services/       # State management
│   ├── types/          # TypeScript types
│   └── utils/          # Utility functions
└── dist/               # Build output
```

### Available Scripts

```bash
npm run dev      # Start development server with HMR
npm run build    # Build for production
npm run preview  # Preview production build
```

### Technology Stack

- **React 18**: UI framework
- **TypeScript**: Type safety
- **Zustand**: Lightweight state management
- **Chrome Extension API v3**: Browser integration
- **Vite**: Build tool and dev server
- **Chrome Storage API**: Data persistence

### Key Features Implementation

#### State Management

Uses Zustand with Chrome Storage persistence:
- Automatic hydration on load
- Real-time sync across multiple views
- Efficient change detection to avoid circular updates

#### Multi-view Synchronization

- Listens to `chrome.storage.onChanged` events
- Tracks local changes to avoid reverse sync
- JSON-based comparison to detect actual changes

## Chrome Extension Manifest V3

This extension follows Chrome Extension Manifest V3 specifications:
- Service worker instead of background pages
- Secure content security policy
- No remote code execution

## Browser Compatibility

- **Chrome**: 116+ (for SidePanel API)
- **Edge**: 116+
- **Brave**: 116+
- **Arc**: 116+

*Note: SidePanel feature requires Chrome 116+. On older versions, use the popup only.*

## Privacy & Data

- All data is stored locally using Chrome Storage API
- No external API calls or data transmission
- No analytics or tracking
- Works offline once loaded

## License

MIT License - see LICENSE file for details

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Acknowledgments

- Built with [Vite](https://vitejs.dev/)
- Icons generated with Python PIL
- Inspired by minimal todo app designs
