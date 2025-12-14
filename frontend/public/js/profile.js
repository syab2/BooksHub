document.addEventListener('DOMContentLoaded', async () => {
  if (!App.isLoggedIn()) { 
    location.href = '/login.html'; 
    return; 
  }
  
  await loadUserInfo();
  await loadReservations();
});

async function loadUserInfo() {
  try {
    const me = await App.apiFetch('/me');
    const userNameEl = document.getElementById('user-name');
    if (userNameEl) {
      userNameEl.textContent = me.email || 'Пользователь';
    }
  } catch (e) {
    console.error('Ошибка загрузки информации о пользователе:', e);
  }
}

async function loadReservations() {
  const currentBooksEl = document.getElementById('current-books');
  const historyBooksEl = document.getElementById('history-books');
  
  try {
    const items = await App.apiFetch('/reservations');
    const list = Array.isArray(items)
      ? items
      : Array.isArray(items?.data)
        ? items.data
        : [];
    
    if (!Array.isArray(items)) {
      console.warn('Unexpected reservations payload', items);
    }
    
    // Разделяем на текущие и историю
    const currentBooks = list.filter(i => !i.returned_at);
    const historyBooks = list.filter(i => i.returned_at).sort((a, b) => 
      new Date(b.returned_at) - new Date(a.returned_at)
    );
    
    // Отображаем текущие книги
    if (currentBooks.length === 0) {
      currentBooksEl.innerHTML = '<div class="text-center text-muted py-4"><p>У вас нет активных бронирований</p></div>';
    } else {
      currentBooksEl.innerHTML = currentBooks.map(i => {
        const title = i.title || `Книга #${i.book_id}`;
        const dueDate = new Date(i.due_at).toLocaleDateString('ru-RU');
        const bookLink = `/book.html?id=${i.book_id}`;
        
        return `
          <div class="list-group-item d-flex justify-content-between align-items-center">
            <div>
              <a href="${bookLink}" style="text-decoration: none; color: inherit;">
                <strong>${escapeHtml(title)}</strong>
              </a>
              <div class="text-muted small">Срок возврата: ${dueDate}</div>
            </div>
            <button class="btn btn-sm btn-secondary" data-id="${i.id}">Вернуть</button>
          </div>
        `;
      }).join('');
    }
    
    // Отображаем историю
    if (historyBooks.length === 0) {
      historyBooksEl.innerHTML = '<div class="text-center text-muted py-4"><p>История выдачи пуста</p></div>';
    } else {
      historyBooksEl.innerHTML = historyBooks.map(i => {
        const title = i.title || `Книга #${i.book_id}`;
        const dueDate = new Date(i.due_at).toLocaleDateString('ru-RU');
        const returnedDate = new Date(i.returned_at).toLocaleDateString('ru-RU');
        const bookLink = `/book.html?id=${i.book_id}`;
        
        return `
          <div class="list-group-item">
            <div>
              <a href="${bookLink}" style="text-decoration: none; color: inherit;">
                <strong>${escapeHtml(title)}</strong>
              </a>
              <div class="text-muted small mt-1">
                Выдана: ${dueDate} | Возвращена: ${returnedDate}
              </div>
            </div>
          </div>
        `;
      }).join('');
    }
    
    // Обработчик кнопок возврата
    currentBooksEl.addEventListener('click', async (e) => {
      const btn = e.target.closest('button[data-id]');
      if (!btn) return;
      
      const id = btn.getAttribute('data-id');
      try {
      await App.apiFetch(`/reservations/${id}/return`, { method: 'POST' });
      Modal.success('Книга успешно возвращена!', async () => {
        await loadReservations();
      });
    } catch (e) {
      Modal.error('Ошибка возврата: ' + (e.message || 'Неизвестная ошибка'));
    }
    });
    
  } catch (e) {
    console.error('Ошибка загрузки бронирований:', e);
    currentBooksEl.innerHTML = '<div class="text-danger">Ошибка загрузки данных</div>';
    historyBooksEl.innerHTML = '<div class="text-danger">Ошибка загрузки данных</div>';
  }
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
