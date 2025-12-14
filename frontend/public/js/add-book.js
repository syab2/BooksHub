document.addEventListener('DOMContentLoaded', async () => {
  // Проверка прав администратора
  try {
    const me = await App.apiFetch('/me');
    if (me.role !== 'admin') { 
      location.href = '/'; 
      return; 
    }
  } catch (e) { 
    location.href = '/login.html'; 
    return; 
  }

  const form = document.getElementById('add-form');
  const msgEl = document.getElementById('msg');
  
  form.onsubmit = async (e) => {
    e.preventDefault();
    msgEl.innerHTML = '';
    
    const title = document.getElementById('title').value.trim();
    const author = document.getElementById('author').value.trim();
    const genre = document.getElementById('genre').value.trim();
    const year = document.getElementById('year').value ? parseInt(document.getElementById('year').value) : null;
    const coverUrl = document.getElementById('cover-url').value.trim();
    const description = document.getElementById('description').value.trim();
    const available = Number(document.getElementById('available').value || '1');
    
    if (!title || !author) {
      showError(msgEl, 'Заполните обязательные поля: название и автор');
      return;
    }
    
    if (available < 1) {
      showError(msgEl, 'Количество экземпляров должно быть не менее 1');
      return;
    }
    
    if (year && (year < 1000 || year > 9999)) {
      showError(msgEl, 'Год издания должен быть в диапазоне 1000-9999');
      return;
    }
    
    try {
      const bookData = {
        title,
        author,
        description: description || null,
        available_count: available
      };
      
      if (genre) bookData.genre = genre;
      if (year) bookData.year = year;
      if (coverUrl) bookData.cover_url = coverUrl;
      
      await App.apiFetch('/books', { 
        method: 'POST', 
        body: JSON.stringify(bookData) 
      });
      
      showSuccess(msgEl, 'Книга успешно добавлена! Перенаправление...');
      setTimeout(() => {
        location.href = '/';
      }, 1500);
    } catch (e) {
      showError(msgEl, 'Ошибка добавления: ' + (e.message || 'Неизвестная ошибка'));
    }
  };
});

function showError(el, message) {
  el.innerHTML = `<div class="alert alert-danger">${escapeHtml(message)}</div>`;
}

function showSuccess(el, message) {
  el.innerHTML = `<div class="alert alert-success">${escapeHtml(message)}</div>`;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
