function abrirPremio() {
  window.open('premio.html', '_blank');
}

const codeBox = document.getElementById('codeBox');
const copyBtn = document.getElementById('copyBtn');
const adminBtn = document.getElementById('adminBtn');
const adminPanel = document.getElementById('adminPanel');
const loginForm = document.getElementById('loginForm');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const loginMessage = document.getElementById('loginMessage');
const editCodeSection = document.getElementById('editCodeSection');
const newCodeInput = document.getElementById('newCode');
const saveCodeBtn = document.getElementById('saveCodeBtn');
const saveMessage = document.getElementById('saveMessage');

const STORAGE_KEY = 'vivaSorteReleaseCode';
const DEFAULT_CODE = 'ABC123XYZ';
const ADMIN_LOCK_KEY = 'vivaSorteAdminLock';
const CLIENT_ID_KEY = 'vivaSorteClientId';
const ADMIN_LOCK_TIMEOUT = 10 * 60 * 1000; // 10 minutos

function getClientId() {
  let clientId = sessionStorage.getItem(CLIENT_ID_KEY);
  if (!clientId) {
    clientId = 'client-' + Math.random().toString(36).slice(2) + Date.now();
    sessionStorage.setItem(CLIENT_ID_KEY, clientId);
  }
  return clientId;
}

const clientId = getClientId();

function getAdminLock() {
  try {
    return JSON.parse(localStorage.getItem(ADMIN_LOCK_KEY));
  } catch {
    return null;
  }
}

function setAdminLock() {
  const lock = { clientId, timestamp: Date.now() };
  localStorage.setItem(ADMIN_LOCK_KEY, JSON.stringify(lock));
  return lock;
}

function clearAdminLock() {
  const lock = getAdminLock();
  if (lock && lock.clientId === clientId) {
    localStorage.removeItem(ADMIN_LOCK_KEY);
  }
}

function isAdminLocked() {
  const lock = getAdminLock();
  if (!lock || !lock.timestamp) {
    return false;
  }
  if (Date.now() - lock.timestamp > ADMIN_LOCK_TIMEOUT) {
    localStorage.removeItem(ADMIN_LOCK_KEY);
    return false;
  }
  return lock.clientId !== clientId;
}

function tryShowAdmin() {
  if (isAdminLocked()) {
    loginMessage.textContent = 'A área admin já está em uso por outra sessão. Tente novamente mais tarde.';
    loginMessage.style.color = '#f87171';
    return;
  }
  setAdminLock();
  adminPanel.classList.remove('hidden');
  loginForm.classList.remove('hidden');
  editCodeSection.classList.add('hidden');
  loginMessage.textContent = '';
  saveMessage.textContent = '';
}

function releaseAdminLock() {
  clearAdminLock();
}

function carregarCodigo() {
  const savedCode = localStorage.getItem(STORAGE_KEY);
  codeBox.textContent = savedCode ? savedCode : DEFAULT_CODE;
}

function copiarCodigo() {
  const code = codeBox.textContent.trim();
  navigator.clipboard.writeText(code)
    .then(() => {
      copyBtn.textContent = 'Código copiado!';
      setTimeout(() => {
        copyBtn.textContent = 'Copiar Código';
      }, 1800);
    })
    .catch(() => {
      copyBtn.textContent = 'Erro ao copiar';
      setTimeout(() => {
        copyBtn.textContent = 'Copiar Código';
      }, 1800);
    });
}

function mostrarAdmin() {
  tryShowAdmin();
}

function isValidAdminUser(username, password) {
  if (password !== '1234') {
    return false;
  }
  if (username === 'admin') {
    return true;
  }
  const match = username.match(/^admin(\d+)$/);
  if (!match) {
    return false;
  }
  const number = Number(match[1]);
  return number >= 1 && number <= 100;
}

function fazerLogin(event) {
  event.preventDefault();
  const username = usernameInput.value.trim();
  const password = passwordInput.value.trim();

  if (isValidAdminUser(username, password)) {
    loginMessage.textContent = 'Acesso autorizado.';
    loginMessage.style.color = '#22c55e';
    setAdminLock();
    loginForm.classList.add('hidden');
    editCodeSection.classList.remove('hidden');
    newCodeInput.value = codeBox.textContent.trim();
  } else {
    loginMessage.textContent = 'Usuário ou senha incorretos.';
    loginMessage.style.color = '#f87171';
  }
}

function salvarCodigo() {
  const novoCodigo = newCodeInput.value.trim();
  if (!novoCodigo) {
    saveMessage.textContent = 'Digite um código válido.';
    saveMessage.style.color = '#f87171';
    return;
  }
  localStorage.setItem(STORAGE_KEY, novoCodigo);
  codeBox.textContent = novoCodigo;
  saveMessage.textContent = 'Código atualizado com sucesso.';
  saveMessage.style.color = '#22c55e';
}

if (copyBtn) {
  copyBtn.addEventListener('click', copiarCodigo);
}

if (adminBtn) {
  adminBtn.addEventListener('click', mostrarAdmin);
}

if (loginForm) {
  loginForm.addEventListener('submit', fazerLogin);
}

if (saveCodeBtn) {
  saveCodeBtn.addEventListener('click', salvarCodigo);
}

window.addEventListener('beforeunload', releaseAdminLock);

carregarCodigo();
