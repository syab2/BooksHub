document.addEventListener('DOMContentLoaded', () => {
  if (window.PAGE === 'login') bindLogin();
  if (window.PAGE === 'register') bindRegister();
});

function bindLogin() {
  const form = document.getElementById('login-form');
  const msgEl = document.getElementById('msg');
  
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    msgEl.innerHTML = '';
    
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    
    if (!email || !password) {
      showError(msgEl, 'Заполните все поля');
      return;
    }
    
    try {
      const data = await App.apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      App.saveToken(data.token);
      location.href = '/';
    } catch (err) {
      showError(msgEl, 'Ошибка входа. Проверьте email и пароль.');
    }
  });
}

function bindRegister() {
  const form = document.getElementById('register-form');
  const msgEl = document.getElementById('msg');
  
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    msgEl.innerHTML = '';
    
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const passwordConfirm = document.getElementById('password-confirm').value;
    
    if (!email || !password || !passwordConfirm) {
      showError(msgEl, 'Заполните все поля');
      return;
    }
    
    if (password !== passwordConfirm) {
      showError(msgEl, 'Пароли не совпадают');
      return;
    }
    
    if (password.length < 6) {
      showError(msgEl, 'Пароль должен содержать не менее 6 символов');
      return;
    }
    
    try {
      await App.apiFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      showSuccess(msgEl, 'Регистрация успешна! Перенаправление на страницу входа...');
      setTimeout(() => {
        location.href = '/login.html';
      }, 1500);
    } catch (err) {
      showError(msgEl, 'Ошибка регистрации. Возможно, такой email уже зарегистрирован.');
    }
  });
}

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
