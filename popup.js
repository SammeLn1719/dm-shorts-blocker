// Time to Focus - Popup Script
class PopupManager {
  constructor() {
    this.elements = {};
    this.init();
  }

  init() {
    this.cacheElements();
    this.bindEvents();
    this.loadStatus();
    // Статистика удалена
  }

  cacheElements() {
    this.elements = {
      statusValue: document.getElementById('statusValue'),
      youtubeToggle: document.getElementById('youtubeToggle'),
      tiktokToggle: document.getElementById('tiktokToggle'),
      reloadBtn: document.getElementById('reloadBtn'),
      settingsBtn: document.getElementById('settingsBtn')
    };
  }

  bindEvents() {
    // Переключатель YouTube Shorts
    this.elements.youtubeToggle.addEventListener('change', (e) => {
      this.toggleYouTube(e.target.checked);
    });

    // Переключатель TikTok
    this.elements.tiktokToggle.addEventListener('change', (e) => {
      this.toggleTikTok(e.target.checked);
    });

    // Кнопка обновления страницы
    this.elements.reloadBtn.addEventListener('click', () => {
      this.reloadTab();
    });

    // Кнопка настроек
    this.elements.settingsBtn.addEventListener('click', () => {
      this.openSettings();
    });
  }

  async loadStatus() {
    try {
      const result = await chrome.storage.sync.get(['youtubeShortsEnabled', 'tiktokEnabled']);
      const youtubeEnabled = result.youtubeShortsEnabled !== false; // По умолчанию включено
      const tiktokEnabled = result.tiktokEnabled !== false; // По умолчанию включено
      
      this.elements.youtubeToggle.checked = youtubeEnabled;
      this.elements.tiktokToggle.checked = tiktokEnabled;
      
      this.updateStatus(youtubeEnabled || tiktokEnabled);
    } catch (error) {
      console.error('Ошибка загрузки статуса:', error);
      // По умолчанию включено
      this.elements.youtubeToggle.checked = true;
      this.elements.tiktokToggle.checked = true;
      this.updateStatus(true);
    }
  }

  updateStatus(anyEnabled) {
    if (anyEnabled) {
      this.elements.statusValue.textContent = 'Активна';
      this.elements.statusValue.className = 'status-value';
    } else {
      this.elements.statusValue.textContent = 'Отключена';
      this.elements.statusValue.className = 'status-value blocked';
    }
  }

  async toggleYouTube(enabled) {
    try {
      await chrome.storage.sync.set({ youtubeShortsEnabled: enabled });
      
      // Получаем текущее состояние TikTok для обновления общего статуса
      const result = await chrome.storage.sync.get(['tiktokEnabled']);
      const tiktokEnabled = result.tiktokEnabled !== false;
      const anyEnabled = enabled || tiktokEnabled;
      
      this.updateStatus(anyEnabled);
      this.showNotification(enabled ? 'YouTube Shorts блокировка включена' : 'YouTube Shorts блокировка отключена');
    } catch (error) {
      console.error('Ошибка изменения настройки:', error);
      this.elements.youtubeToggle.checked = !enabled;
    }
  }

  async toggleTikTok(enabled) {
    try {
      await chrome.storage.sync.set({ tiktokEnabled: enabled });
      
      // Получаем текущее состояние YouTube для обновления общего статуса
      const result = await chrome.storage.sync.get(['youtubeShortsEnabled']);
      const youtubeEnabled = result.youtubeShortsEnabled !== false;
      const anyEnabled = enabled || youtubeEnabled;
      
      this.updateStatus(anyEnabled);
      this.showNotification(enabled ? 'TikTok блокировка включена' : 'TikTok блокировка отключена');
    } catch (error) {
      console.error('Ошибка изменения настройки:', error);
      this.elements.tiktokToggle.checked = !enabled;
    }
  }

  async reloadTab() {
    try {
      await chrome.runtime.sendMessage({ action: 'reloadTab' });
      this.showNotification('Страница обновлена');
    } catch (error) {
      console.error('Ошибка обновления страницы:', error);
    }
  }

  openSettings() {
    // Показываем справку по использованию
    const helpText = `n
      🎯 Как использовать:
      
      • YouTube Shorts - включить/выключить блокировку Shorts
      • TikTok - включить/выключить блокировку TikTok
      • Обновить - применить изменения на странице
      
      📊 Функции:
      • Отдельная блокировка YouTube Shorts
      • Отдельная блокировка TikTok
      • Автоматическое скрытие элементов
      • Перенаправление на главные страницы
      
      🔧 Настройте блокировку по своему усмотрению!
    `;
    
    this.showNotification(helpText, 8000); // Показываем 8 секунд
  }

  // Функции статистики удалены

  async sendMessageToContentScript(message) {
    try {
      const [tab] = await chrome.tabs.query({ 
        active: true, 
        currentWindow: true 
      });
      
      if (tab && tab.url && tab.url.includes('youtube.com')) {
        await chrome.tabs.sendMessage(tab.id, message);
      }
    } catch (error) {
      console.error('Ошибка отправки сообщения в content script:', error);
    }
  }

  showNotification(message, duration = 2000) {
    // Создаем временное уведомление
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: #28a745;
      color: white;
      padding: 8px 16px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
      z-index: 10000;
      box-shadow: 0 2px 8px rgba(0,0,0,0.2);
      animation: slideDown 0.3s ease-out;
    `;

    // Добавляем CSS анимацию
    if (!document.getElementById('popup-notification-styles')) {
      const style = document.createElement('style');
      style.id = 'popup-notification-styles';
      style.textContent = `
        @keyframes slideDown {
          from { transform: translateX(-50%) translateY(-20px); opacity: 0; }
          to { transform: translateX(-50%) translateY(0); opacity: 1; }
        }
      `;
      document.head.appendChild(style);
    }

    document.body.appendChild(notification);

    // Удаляем уведомление через указанное время
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, duration);
  }

  // Метод для обновления статистики
  updateStats(type, count = 1) {
    if (type === 'blocked') {
      this.stats.blocked += count;
      chrome.storage.sync.set({ blockedCount: this.stats.blocked });
    } else if (type === 'redirected') {
      this.stats.redirected += count;
      chrome.storage.sync.set({ redirectedCount: this.stats.redirected });
    }
    
    this.updateStatsDisplay();
  }
}

// Инициализируем popup после загрузки DOM
document.addEventListener('DOMContentLoaded', () => {
  new PopupManager();
});

// Слушаем сообщения от content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  // Обработка сообщений от content script
});
