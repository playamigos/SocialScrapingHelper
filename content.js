let currentUrl = location.href;

function init() {
  // Initial check
  setTimeout(injectOverlay, 1500);

  const observer = new MutationObserver(() => {
    if (location.href !== currentUrl) {
      currentUrl = location.href;
      setTimeout(injectOverlay, 1000); 
    } else {
        if (!document.getElementById('ig-saver-btn')) {
             injectOverlay();
        }
    }
  });

  observer.observe(document.body, { subtree: true, childList: true });
}

function injectOverlay() {
  if (document.getElementById('ig-saver-btn')) return;

  const path = window.location.pathname;
  // Basic check to avoid injecting on feed, explore, etc.
  // Profile paths are usually /username/
  if (path === '/' || path.startsWith('/direct/') || path.startsWith('/explore/') || path.startsWith('/stories/') || path.startsWith('/reels/')) return;

  const header = document.querySelector('header');
  if (!header) return;

  const section = header.querySelector('section');
  if (section) {
      const btn = document.createElement('button');
      btn.id = 'ig-saver-btn';
      btn.textContent = 'Save Profile';
      btn.className = 'ig-saver-button';
      btn.addEventListener('click', saveProfile);
      
      // Try to insert in the row with the username or buttons
      // The structure is often: section > div > h2 (username)
      // Or section > div > div > h2
      // We want to be near the "Follow" or "Message" buttons if possible.
      
      // Strategy: Find the h2 (username), go up to its parent row, and append there.
      const h2 = section.querySelector('h2');
      if (h2) {
          // The container of h2 usually contains the buttons too in a flex row
          // But sometimes the buttons are in a sibling div.
          // Let's just append to the section's first child div which is usually the main info container
          // Or append to the h2's parent.
          h2.parentElement.appendChild(btn);
      } else {
          section.appendChild(btn);
      }
      
      // Check status
      checkIfSaved();
  }
}

function saveProfile() {
    const url = window.location.href.split('?')[0];
    
    chrome.storage.local.get(['lists', 'activeList'], (result) => {
        let lists = result.lists || { 'Default': [] };
        let activeList = result.activeList || 'Default';
        
        if (!lists[activeList]) {
            lists[activeList] = [];
        }
        
        const currentList = lists[activeList];
        
        if (!currentList.includes(url)) {
            currentList.push(url);
            chrome.storage.local.set({ lists: lists }, () => {
                showNotification(`Saved to ${activeList}`);
                updateButtonState(true);
            });
        } else {
            showNotification(`Already in ${activeList}`);
        }
    });
}

function checkIfSaved() {
    const url = window.location.href.split('?')[0];
    chrome.storage.local.get(['lists', 'activeList'], (result) => {
        const lists = result.lists || {};
        const activeList = result.activeList || 'Default';
        const currentList = lists[activeList] || [];
        
        if (currentList.includes(url)) {
            updateButtonState(true);
        } else {
            updateButtonState(false);
        }
    });
}

function updateButtonState(saved) {
    const btn = document.getElementById('ig-saver-btn');
    if (btn) {
        btn.textContent = saved ? 'Saved' : 'Save Profile';
        if (saved) {
            btn.classList.add('saved');
        } else {
            btn.classList.remove('saved');
        }
    }
}

function showNotification(msg) {
    let toast = document.getElementById('ig-saver-toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'ig-saver-toast';
        document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

init();