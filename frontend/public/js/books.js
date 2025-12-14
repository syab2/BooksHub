let allBooks = [];

document.addEventListener('DOMContentLoaded', async () => {
  try {
    allBooks = await App.apiFetch('/books');
    renderBooks(allBooks);
    setupSearch();
    setupReserveButtons();
  } catch (e) {
    console.error('Ошибка загрузки книг:', e);
    document.getElementById('books-list').innerHTML = '<div class="col-12 text-center text-muted py-5"><p>Ошибка загрузки книг</p></div>';
  }
});

function renderBooks(books) {
  const container = document.getElementById('books-list');
  const noBooks = document.getElementById('no-books');
  
  if (!books || books.length === 0) {
    container.innerHTML = '';
    noBooks.classList.remove('d-none');
    return;
  }
  
  noBooks.classList.add('d-none');
  
  // Центрируем карточки, если их меньше 4
  if (books.length < 4) {
    container.classList.add('justify-content-center');
  } else {
    container.classList.remove('justify-content-center');
  }
  
  container.innerHTML = books.map(b => {
    const isAvailable = b.available_count > 0;
    const availableCount = b.available_count || 0;
    const coverImg = b.cover_url ? 
      `<img src="${b.cover_url}" alt="${b.title}" class="card-img-top" onerror="this.parentElement.innerHTML='📖'">` :
      `<div class="card-img-top">📖</div>`;
    
    const statusText = isAvailable 
      ? `Доступно: ${availableCount} ${getPluralForm(availableCount, 'экземпляр', 'экземпляра', 'экземпляров')}`
      : 'Выдана';
    
    return `
      <div class="col-md-4 col-lg-3">
        <div class="card card-book fade-in" data-book-id="${b.id}" style="cursor: pointer;">
          ${coverImg}
          <div class="card-body">
            <h5 class="card-title">${escapeHtml(b.title)}</h5>
            <h6 class="card-subtitle">${escapeHtml(b.author)}</h6>
            <p class="card-text">${escapeHtml(b.description || '')}</p>
            <div class="book-status ${isAvailable ? 'available' : 'borrowed'}">
              ${statusText}
            </div>
            <div class="d-flex gap-2 flex-wrap">
              <button class="btn btn-sm btn-primary" data-reserve="${b.id}" ${!isAvailable ? 'disabled' : ''}>
                Забронировать
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');
  
  setupReserveButtons();
  setupCardClicks();
}

function setupSearch() {
  const searchInput = document.getElementById('search-input');
  if (!searchInput) return;
  
  let searchTimeout;
  searchInput.addEventListener('input', (e) => {
    clearTimeout(searchTimeout);
    const query = e.target.value.toLowerCase().trim();
    
    searchTimeout = setTimeout(() => {
      if (query === '') {
        renderBooks(allBooks);
        return;
      }
      
      const filtered = allBooks.filter(book => {
        const title = (book.title || '').toLowerCase();
        const author = (book.author || '').toLowerCase();
        const genre = (book.genre || '').toLowerCase();
        const description = (book.description || '').toLowerCase();
        
        return title.includes(query) || 
               author.includes(query) || 
               genre.includes(query) ||
               description.includes(query);
      });
      
      renderBooks(filtered);
    }, 300);
  });
}

let reserveHandler = null;

function setupReserveButtons() {
  const container = document.getElementById('books-list');
  if (!container) return;
  
  // Удаляем старый обработчик, если он есть
  if (reserveHandler) {
    container.removeEventListener('click', reserveHandler);
  }
  
  // Создаем новый обработчик
  reserveHandler = async (e) => {
    // Останавливаем всплытие события, если клик по кнопке
    const btn = e.target.closest('button[data-reserve]');
    if (btn) {
      e.stopPropagation();
      if (btn.disabled) return;
      
      // Блокируем кнопку во время запроса
      btn.disabled = true;
      const originalText = btn.textContent;
      btn.textContent = 'Бронирование...';
      
      const id = btn.getAttribute('data-reserve');
      if (!App.isLoggedIn()) {
        Modal.error('Для бронирования необходимо войти в систему', () => {
          window.location.href = '/login.html';
        });
        btn.disabled = false;
        btn.textContent = originalText;
        return;
      }
      
      const due = new Date(Date.now() + 7*24*60*60*1000).toISOString();
      try {
        await App.apiFetch('/reservations', { 
          method: 'POST', 
          body: JSON.stringify({ book_id: Number(id), due_at: due }) 
        });
        Modal.success('Книга успешно забронирована!', async () => {
          // Обновляем список книг
          allBooks = await App.apiFetch('/books');
          renderBooks(allBooks);
        });
      } catch (err) {
        Modal.error('Ошибка бронирования: ' + (err.message || 'Неизвестная ошибка'));
        btn.disabled = false;
        btn.textContent = originalText;
      }
    }
  };
  
  container.addEventListener('click', reserveHandler);
}

function setupCardClicks() {
  const container = document.getElementById('books-list');
  if (!container) return;
  
  container.addEventListener('click', (e) => {
    // Находим карточку, на которую кликнули
    const card = e.target.closest('.card[data-book-id]');
    if (!card) return;
    
    // Игнорируем клики по кнопкам
    if (e.target.closest('button')) return;
    
    const bookId = card.getAttribute('data-book-id');
    if (bookId) {
      window.location.href = `/book.html?id=${bookId}`;
    }
  });
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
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
