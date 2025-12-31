chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(['lists', 'activeList'], (result) => {
    if (!result.lists) {
      chrome.storage.local.set({
        lists: { 'Default': [] },
        activeList: 'Default'
      });
    }
  });
});
