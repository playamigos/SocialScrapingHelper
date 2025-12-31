document.addEventListener('DOMContentLoaded', () => {
  const listSelector = document.getElementById('listSelector');
  const createListBtn = document.getElementById('createListBtn');
  const deleteListBtn = document.getElementById('deleteListBtn');
  const newListContainer = document.getElementById('newListContainer');
  const newListName = document.getElementById('newListName');
  const saveNewListBtn = document.getElementById('saveNewListBtn');
  const cancelNewListBtn = document.getElementById('cancelNewListBtn');
  const copyBtn = document.getElementById('copyBtn');
  const clearListBtn = document.getElementById('clearListBtn');
  const linkList = document.getElementById('linkList');
  const countSpan = document.getElementById('count');
  const statusDiv = document.getElementById('status');

  // Load data
  loadLists();

  // Event Listeners
  listSelector.addEventListener('change', () => {
    const selectedList = listSelector.value;
    chrome.storage.local.set({ activeList: selectedList }, () => {
      renderLinks(selectedList);
    });
  });

  createListBtn.addEventListener('click', () => {
    newListContainer.classList.remove('hidden');
    newListName.focus();
  });

  cancelNewListBtn.addEventListener('click', () => {
    newListContainer.classList.add('hidden');
    newListName.value = '';
  });

  saveNewListBtn.addEventListener('click', () => {
    const name = newListName.value.trim();
    if (name) {
      chrome.storage.local.get(['lists'], (result) => {
        const lists = result.lists || { 'Default': [] };
        if (!lists[name]) {
          lists[name] = [];
          chrome.storage.local.set({ lists: lists, activeList: name }, () => {
            loadLists(); // Reload UI
            newListContainer.classList.add('hidden');
            newListName.value = '';
          });
        } else {
          alert('List already exists!');
        }
      });
    }
  });

  deleteListBtn.addEventListener('click', () => {
    const selectedList = listSelector.value;
    if (confirm(`Are you sure you want to delete list "${selectedList}"?`)) {
        chrome.storage.local.get(['lists'], (result) => {
            const lists = result.lists || {};
            delete lists[selectedList];
            // If no lists left, create Default
            let nextList = Object.keys(lists)[0];
            if (!nextList) {
                lists['Default'] = [];
                nextList = 'Default';
            }
            chrome.storage.local.set({ lists: lists, activeList: nextList }, () => {
                loadLists();
            });
        });
    }
  });

  copyBtn.addEventListener('click', () => {
    const selectedList = listSelector.value;
    chrome.storage.local.get(['lists'], (result) => {
      const lists = result.lists || {};
      const links = lists[selectedList] || [];
      if (links.length > 0) {
        const text = links.join('\n');
        navigator.clipboard.writeText(text).then(() => {
          showStatus('Copied to clipboard!');
        });
      } else {
        showStatus('List is empty.');
      }
    });
  });

  clearListBtn.addEventListener('click', () => {
    const selectedList = listSelector.value;
    if (confirm(`Are you sure you want to clear all links from "${selectedList}"?`)) {
      chrome.storage.local.get(['lists'], (result) => {
        const lists = result.lists || {};
        lists[selectedList] = [];
        chrome.storage.local.set({ lists: lists }, () => {
          renderLinks(selectedList);
          showStatus('List cleared.');
        });
      });
    }
  });

  function loadLists() {
    chrome.storage.local.get(['lists', 'activeList'], (result) => {
      let lists = result.lists;
      let activeList = result.activeList;

      if (!lists || Object.keys(lists).length === 0) {
        lists = { 'Default': [] };
        activeList = 'Default';
        chrome.storage.local.set({ lists, activeList });
      }

      // Populate selector
      listSelector.innerHTML = '';
      Object.keys(lists).forEach(name => {
        const option = document.createElement('option');
        option.value = name;
        option.textContent = name;
        if (name === activeList) {
          option.selected = true;
        }
        listSelector.appendChild(option);
      });

      // If active list was deleted or not found, default to first
      if (!lists[activeList]) {
          activeList = Object.keys(lists)[0];
          chrome.storage.local.set({ activeList });
          listSelector.value = activeList;
      }

      renderLinks(activeList);
    });
  }

  function renderLinks(listName) {
    chrome.storage.local.get(['lists'], (result) => {
      const lists = result.lists || {};
      const links = lists[listName] || [];
      
      linkList.innerHTML = '';
      countSpan.textContent = links.length;

      links.forEach((link, index) => {
        const li = document.createElement('li');
        
        const textSpan = document.createElement('span');
        textSpan.textContent = link;
        textSpan.title = link;
        textSpan.style.flexGrow = '1';
        textSpan.style.overflow = 'hidden';
        textSpan.style.textOverflow = 'ellipsis';
        
        const removeBtn = document.createElement('button');
        removeBtn.textContent = '×';
        removeBtn.title = 'Remove link';
        removeBtn.className = 'remove-btn';
        removeBtn.onclick = () => removeLink(listName, index);

        li.appendChild(textSpan);
        li.appendChild(removeBtn);
        linkList.appendChild(li);
      });
    });
  }

  function removeLink(listName, index) {
    chrome.storage.local.get(['lists'], (result) => {
      const lists = result.lists || {};
      if (lists[listName]) {
        lists[listName].splice(index, 1);
        chrome.storage.local.set({ lists: lists }, () => {
          renderLinks(listName);
        });
      }
    });
  }

  function showStatus(msg) {
    statusDiv.textContent = msg;
    setTimeout(() => {
      statusDiv.textContent = '';
    }, 2000);
  }
});