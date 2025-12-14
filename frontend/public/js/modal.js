// Система модальных окон для BookHub
// Экспортируем объект Modal СРАЗУ, чтобы он был доступен другим скриптам

(function() {
  'use strict';

  class Modal {
    constructor() {
      this.modal = null;
    }

    init() {
      // Создаем структуру модального окна, если её еще нет
      if (!document.getElementById('bookhub-modal')) {
        const modalHTML = `
          <div id="bookhub-modal" class="modal-overlay" style="display: none;">
            <div class="modal-container">
              <div class="modal-header">
                <h3 class="modal-title" id="modal-title"></h3>
                <button class="modal-close" id="modal-close" aria-label="Закрыть">&times;</button>
              </div>
              <div class="modal-body" id="modal-body"></div>
              <div class="modal-footer" id="modal-footer">
                <button class="btn btn-primary" id="modal-ok">OK</button>
              </div>
            </div>
          </div>
        `;
        
        if (document.body) {
          document.body.insertAdjacentHTML('beforeend', modalHTML);
        } else {
          // Если body еще не загружен, ждем
          const initWhenReady = () => {
            if (document.body && !document.getElementById('bookhub-modal')) {
              document.body.insertAdjacentHTML('beforeend', modalHTML);
              this.setupEvents();
            }
          };
          
          if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initWhenReady);
          } else {
            initWhenReady();
          }
          return;
        }
      }

      this.modal = document.getElementById('bookhub-modal');
      if (this.modal) {
        this.setupEvents();
      }
    }

    setupEvents() {
      if (!this.modal) return;
      
      const closeBtn = document.getElementById('modal-close');
      const okBtn = document.getElementById('modal-ok');
      const overlay = this.modal;

      // Закрытие по клику на крестик
      if (closeBtn) {
        closeBtn.onclick = () => this.hide();
      }

      // Закрытие по клику на OK
      if (okBtn) {
        okBtn.onclick = () => this.hide();
      }

      // Закрытие по клику на overlay
      if (overlay) {
        overlay.onclick = (e) => {
          if (e.target === overlay) {
            this.hide();
          }
        };
      }

      // Закрытие по Escape
      const escapeHandler = (e) => {
        if (e.key === 'Escape' && this.modal && this.modal.style.display !== 'none') {
          this.hide();
        }
      };
      document.removeEventListener('keydown', escapeHandler);
      document.addEventListener('keydown', escapeHandler);
    }

    show(title, message, type = 'info', onConfirm = null) {
      // Убеждаемся, что модальное окно инициализировано
      if (!this.modal) {
        this.init();
      }

      // Дополнительная проверка после инициализации
      if (!this.modal) {
        console.error('Modal not initialized');
        return;
      }

      const titleEl = document.getElementById('modal-title');
      const bodyEl = document.getElementById('modal-body');
      const footerEl = document.getElementById('modal-footer');

      if (!titleEl || !bodyEl || !footerEl) {
        console.error('Modal elements not found');
        this.init();
        // Повторная попытка после инициализации
        setTimeout(() => {
          this.show(title, message, type, onConfirm);
        }, 50);
        return;
      }

      // Гарантируем, что в футере есть основная кнопка OK
      footerEl.innerHTML = '<button class="btn btn-primary" id="modal-ok">OK</button>';
      const okBtn = document.getElementById('modal-ok');

      // Устанавливаем заголовок
      titleEl.textContent = title;

      // Устанавливаем сообщение
      bodyEl.innerHTML = `<p>${this.escapeHtml(message)}</p>`;

      // Устанавливаем тип (влияет на стиль)
      this.modal.className = `modal-overlay modal-${type}`;

      // Настраиваем кнопки
      if (onConfirm) {
        okBtn.textContent = 'Подтвердить';
        okBtn.onclick = () => {
          onConfirm();
          this.hide();
        };
      } else {
        okBtn.textContent = 'OK';
        okBtn.onclick = () => this.hide();
      }

      // Показываем модальное окно
      this.modal.style.display = 'flex';
      this.modal.classList.add('show');
      // Принудительно устанавливаем стили
      requestAnimationFrame(() => {
        if (this.modal) {
          this.modal.style.visibility = 'visible';
          this.modal.style.opacity = '1';
        }
      });
      document.body.style.overflow = 'hidden';
    }

    hide() {
      if (this.modal) {
        this.modal.style.opacity = '0';
        this.modal.style.visibility = 'hidden';
        this.modal.classList.remove('show');
        setTimeout(() => {
          if (this.modal) {
            this.modal.style.display = 'none';
          }
        }, 200);
        document.body.style.overflow = '';
      }
    }

    escapeHtml(text) {
      const div = document.createElement('div');
      div.textContent = text;
      return div.innerHTML;
    }
  }

  // Глобальный экземпляр
  let modalInstance = null;

  function getModalInstance() {
    if (!modalInstance) {
      modalInstance = new Modal();
    }
    return modalInstance;
  }

  // Функции для экспорта
  function showModal(title, message, type = 'info', onConfirm = null) {
    const modal = getModalInstance();
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        modal.init();
        setTimeout(() => modal.show(title, message, type, onConfirm), 10);
      });
    } else {
      modal.init();
      setTimeout(() => modal.show(title, message, type, onConfirm), 10);
    }
  }

  function showSuccess(message, onConfirm = null) {
    showModal('Успешно', message, 'success', onConfirm);
  }

  function showError(message, onConfirm = null) {
    showModal('Ошибка', message, 'error', onConfirm);
  }

  function showInfo(message, onConfirm = null) {
    showModal('Информация', message, 'info', onConfirm);
  }

  function showConfirm(title, message, onConfirm, onCancel = null) {
    const modal = getModalInstance();
    
    const doShow = () => {
      modal.init();
      
      setTimeout(() => {
        if (!modal.modal) {
          modal.init();
        }

        const titleEl = document.getElementById('modal-title');
        const bodyEl = document.getElementById('modal-body');
        const footerEl = document.getElementById('modal-footer');

        if (!titleEl || !bodyEl || !footerEl || !modal.modal) {
          console.error('Modal elements not found');
          return;
        }

        titleEl.textContent = title;
        bodyEl.innerHTML = `<p>${modal.escapeHtml(message)}</p>`;
        modal.modal.className = 'modal-overlay modal-confirm';

        // Создаем кнопки подтверждения и отмены
        footerEl.innerHTML = `
          <button class="btn btn-secondary" id="modal-cancel">Отмена</button>
          <button class="btn btn-primary" id="modal-confirm">Подтвердить</button>
        `;

        const confirmBtn = document.getElementById('modal-confirm');
        const cancelBtn = document.getElementById('modal-cancel');
        
        if (confirmBtn) {
          confirmBtn.onclick = () => {
            if (onConfirm) onConfirm();
            modal.hide();
          };
        }
        
        if (cancelBtn) {
          cancelBtn.onclick = () => {
            if (onCancel) onCancel();
            modal.hide();
          };
        }

        modal.modal.style.display = 'flex';
        modal.modal.classList.add('show');
        requestAnimationFrame(() => {
          if (modal.modal) {
            modal.modal.style.visibility = 'visible';
            modal.modal.style.opacity = '1';
          }
        });
        document.body.style.overflow = 'hidden';
      }, 10);
    };

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', doShow);
    } else {
      doShow();
    }
  }

  // Экспортируем СРАЗУ, до инициализации DOM
  window.Modal = {
    show: showModal,
    success: showSuccess,
    error: showError,
    info: showInfo,
    confirm: showConfirm
  };

  // Инициализируем при готовности DOM
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      getModalInstance().init();
    });
  } else {
    getModalInstance().init();
  }

})();
