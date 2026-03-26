// Track side panel state for toggle functionality
let isSidePanelOpen = false;

// Listen to side panel open/close events to keep state in sync
// @ts-expect-error - onOpened is available in Chrome 116+ but not yet in @types/chrome
chrome.sidePanel.onOpened?.addListener(() => {
  isSidePanelOpen = true;
});

// @ts-expect-error - onClosed is available in Chrome 116+ but not yet in @types/chrome
chrome.sidePanel.onClosed?.addListener(() => {
  isSidePanelOpen = false;
});

// Handle keyboard shortcuts with toggle capability
chrome.commands.onCommand.addListener(async (_command, tab) => {
  if (isSidePanelOpen) {
    const windowId = tab?.windowId;
    if (windowId && windowId !== -2) {
      // @ts-expect-error - close() requires CloseOptions with tabId or windowId
      chrome.sidePanel.close({ windowId }).catch((err: unknown) => {
        // Fallback: try closing without specific window
        // @ts-expect-error
        chrome.sidePanel.close();
      });
    } else {
      // Fallback: try closing without specific window
      // @ts-expect-error
      chrome.sidePanel.close();
    }
  } else {
    const windowId = tab?.windowId;
    if (windowId && windowId !== -2) {
      chrome.sidePanel.open({ windowId });
    } else {
      chrome.sidePanel.open({ windowId: chrome.windows.WINDOW_ID_CURRENT });
    }
  }
});

// Handle extension install/update
chrome.runtime.onInstalled.addListener((_details) => {
  // Extension installed/updated
  updateBadge();
});

// Keep service worker alive for message passing
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'PING') {
    sendResponse({ status: 'alive' });
  }
  return true;
});

// Update badge with count of incomplete todos
function updateBadge() {
  // Get todos from storage
  chrome.storage.sync.get('todo-storage', (result) => {
    const data = result['todo-storage'];
    if (data && data.state && data.state.todos) {
      const todos = data.state.todos;
      const incompleteCount = todos.filter((todo: any) => !todo.isCompleted).length;

      if (incompleteCount > 0) {
        // Set badge text
        chrome.action.setBadgeText({ text: incompleteCount.toString() });
        // Set badge color (low saturation blue-gray)
        chrome.action.setBadgeBackgroundColor({ color: '#6B7280' });
      } else {
        // Clear badge when no incomplete todos
        chrome.action.setBadgeText({ text: '' });
      }
    } else {
      // No todos found, clear badge
      chrome.action.setBadgeText({ text: '' });
    }
  });
}

// Listen for storage changes to update badge
chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'sync' && changes['todo-storage']) {
    updateBadge();
  }
});


