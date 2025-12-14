let currentBookId = null;
let currentUserId = null;
let currentIsAdmin = false;

document.addEventListener('DOMContentLoaded', async () => {
  const params = new URLSearchParams(location.search);
  const id = params.get('id');
  if (!id) { 
    location.href = '/'; 
    return; 
  }

  currentBookId = id;
  
  // Получаем информацию о текущем пользователе
  try {
    const me = await App.apiFetch('/me');
    currentUserId = me.id;
    currentIsAdmin = me.role === 'admin';
  } catch (e) {
    // Пользователь не авторизован
    currentIsAdmin = false;
  }

  await loadBook(id, currentIsAdmin);
  bindActions(id);
});

async function loadBook(id, isAdmin = false) {
  try {
    const data = await App.apiFetch(`/books/${id}`);
    
    document.getElementById('title').textContent = data.title || 'Без названия';
    document.getElementById('author').textContent = data.author || 'Автор не указан';
    document.getElementById('genre').textContent = (data.genre && data.genre.trim()) ? data.genre : '—';
    document.getElementById('year').textContent = (data.year !== null && data.year !== undefined) ? data.year : '—';
    
    // Описание книги
    const descriptionEl = document.getElementById('book-description');
    if (data.description && data.description.trim()) {
      descriptionEl.textContent = data.description;
      descriptionEl.style.display = 'block';
    } else {
      descriptionEl.textContent = 'Описание отсутствует';
      descriptionEl.style.display = 'block';
    }
    
    // Обложка
    const coverImg = document.getElementById('book-cover');
    const coverPlaceholder = document.getElementById('book-cover-placeholder');
    if (data.cover_url) {
      coverImg.src = data.cover_url;
      coverImg.style.display = 'block';
      coverPlaceholder.style.display = 'none';
    } else {
      coverImg.style.display = 'none';
      coverPlaceholder.style.display = 'flex';
    }
    
    // Статус доступности
    const avail = document.getElementById('availability');
    const reserveBtn = document.getElementById('reserve-btn');
    const returnBtn = document.getElementById('return-btn');
    const availableCount = data.available_count || 0;
    
    if (availableCount > 0) {
      const pluralForm = getPluralForm(availableCount, 'экземпляр', 'экземпляра', 'экземпляров');
      avail.innerHTML = `<div class="book-status available">Доступно: ${availableCount} ${pluralForm}</div>`;
      reserveBtn.classList.remove('d-none');
      reserveBtn.disabled = false;
      reserveBtn.textContent = 'Забронировать книгу';
      returnBtn.classList.add('d-none');
    } else {
      const due = data.next_due_at ? new Date(data.next_due_at).toLocaleDateString('ru-RU') : 'неизвестно';
      avail.innerHTML = `<div class="book-status borrowed">Забронирована. Ожидаемая дата возврата: ${due}</div>`;
      reserveBtn.classList.add('d-none');
      
      // Проверяем, является ли текущий пользователь держателем книги
      if (data.current_holder_id && data.current_holder_id === currentUserId) {
        returnBtn.classList.remove('d-none');
      } else {
        returnBtn.classList.add('d-none');
        reserveBtn.classList.remove('d-none');
        reserveBtn.disabled = true;
        reserveBtn.textContent = 'Книга выдана другому пользователю';
      }
    }

    // Кнопка удаления для администраторов
    const deleteBtn = document.getElementById('delete-btn');
    if (deleteBtn) {
      if (isAdmin) {
        deleteBtn.classList.remove('d-none');
        deleteBtn.style.display = 'inline-flex';
      } else {
        deleteBtn.classList.add('d-none');
        deleteBtn.style.display = 'none';
      }
    }
  } catch (e) {
    console.error('Ошибка загрузки книги:', e);
    Modal.error('Ошибка загрузки книги', () => {
      location.href = '/';
    });
  }
}

function getPluralForm(number, one, few, many) {
  const mod10 = number % 10;
  const mod100 = number % 100;
  
  if (mod100 >= 11 && mod100 <= 19) {
    return many;
  }
  if (mod10 === 1) {
    return one;
  }
  if (mod10 >= 2 && mod10 <= 4) {
    return few;
  }
  return many;
}

function bindActions(id) {
  const reserve = document.getElementById('reserve-btn');
  let isReserving = false;
  
  reserve.onclick = async () => {
    if (isReserving) return; // Предотвращаем множественные клики
    
    if (!App.isLoggedIn()) {
      Modal.error('Для бронирования необходимо войти в систему', () => {
        window.location.href = '/login.html';
      });
      return;
    }
    
    // Блокируем кнопку во время запроса
    isReserving = true;
    reserve.disabled = true;
    const originalText = reserve.textContent;
    reserve.textContent = 'Бронирование...';
    
    const due = new Date(Date.now() + 7*24*60*60*1000).toISOString();
    try {
      await App.apiFetch('/reservations', { 
        method: 'POST', 
        body: JSON.stringify({ book_id: Number(id), due_at: due }) 
      });
      Modal.success('Книга успешно забронирована!', async () => {
        await loadBook(id, currentIsAdmin);
        // Переустанавливаем обработчики после обновления
        bindActions(id);
      });
    } catch (e) {
      Modal.error('Ошибка бронирования: ' + (e.message || 'Неизвестная ошибка'));
      reserve.disabled = false;
      reserve.textContent = originalText;
      isReserving = false;
    }
  };

  const returnBtn = document.getElementById('return-btn');
  returnBtn.onclick = async () => {
    try {
      // Находим активное бронирование для этой книги
      const reservations = await App.apiFetch('/reservations');
      const activeReservation = reservations.find(r => 
        r.book_id === Number(id) && !r.returned_at
      );
      
      if (!activeReservation) {
        Modal.error('Активное бронирование не найдено');
        return;
      }
      
      await App.apiFetch(`/reservations/${activeReservation.id}/return`, { method: 'POST' });
      Modal.success('Книга успешно возвращена!', async () => {
        await loadBook(id, currentIsAdmin);
        // Переустанавливаем обработчики после обновления
        bindActions(id);
      });
    } catch (e) {
      Modal.error('Ошибка возврата: ' + (e.message || 'Неизвестная ошибка'));
    }
  };

  const del = document.getElementById('delete-btn');
  del.onclick = async () => {
    Modal.confirm(
      'Удаление книги',
      'Вы уверены, что хотите удалить эту книгу? Это действие нельзя отменить.',
      async () => {
        try {
          await App.apiFetch(`/books/${id}`, { method: 'DELETE' });
          Modal.success('Книга успешно удалена', () => {
            location.href = '/';
          });
        } catch (e) {
          Modal.error('Ошибка удаления: ' + (e.message || 'Доступно только администратору'));
        }
      }
    );
  };
}
