let token = localStorage.getItem('token');
let currentUser = JSON.parse(localStorage.getItem('user') || 'null');
let activeView = 'turnos';

const roles = [
  { id: 1, nombre: 'administrador' },
  { id: 2, nombre: 'guardia' },
  { id: 3, nombre: 'operativo' }
];

const loginPanel = document.getElementById('loginPanel');
const appPanel = document.getElementById('appPanel');
const content = document.getElementById('content');
const sessionInfo = document.getElementById('sessionInfo');

function authHeaders() {
  return { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: { ...authHeaders(), ...(options.headers || {}) }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Error');
  return data;
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  }[char]));
}

function roleName(id) {
  return roles.find((role) => role.id === Number(id))?.nombre || id;
}

function formData(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function normalizeRecord(data) {
  return Object.fromEntries(Object.entries(data).map(([key, value]) => [key, value === '' ? null : value]));
}

function openModal(title, body, onSubmit, options = {}) {
  const modalClass = options.small ? 'modal modal-small' : 'modal';
  const modal = document.createElement('div');
  modal.className = 'modal-backdrop';
  modal.innerHTML = `
    <div class="${modalClass}" role="dialog" aria-modal="true">
      <h3>${escapeHtml(title)}</h3>
      ${body}
    </div>
  `;
  document.body.appendChild(modal);
  const close = () => modal.remove();
  modal.querySelectorAll('[data-cancel]').forEach((button) => button.addEventListener('click', close));
  const form = modal.querySelector('form');
  if (form) {
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      try {
        await onSubmit(normalizeRecord(formData(form)));
        close();
        loadView(activeView);
      } catch (error) {
        alert(error.message);
      }
    });
  }
}

function renderActions(type, row, canDelete = true) {
  const id = row.id;
  return `
    <div class="actions">
      <button class="secondary-btn" data-action="edit" data-type="${type}" data-id="${id}">Editar</button>
      ${canDelete ? `<button class="danger-btn" data-action="delete" data-type="${type}" data-id="${id}">Eliminar</button>` : ''}
    </div>
  `;
}

function renderTable(rows, type, actions = false, canDelete = true) {
  if (!rows.length) return '<p>Sin registros.</p>';
  const keys = Object.keys(rows[0]);
  return `<div class="table-wrap"><table><thead><tr>${keys.map((key) => `<th>${escapeHtml(key)}</th>`).join('')}${actions ? '<th>Acciones</th>' : ''}</tr></thead>
    <tbody>${rows.map((row) => `<tr>${keys.map((key) => `<td>${escapeHtml(row[key])}</td>`).join('')}${actions ? `<td>${renderActions(type, row, canDelete)}</td>` : ''}</tr>`).join('')}</tbody></table></div>`;
}

function usuarioForm(user = {}) {
  return `
    <form class="grid-form">
      <label>Usuario<input name="username" value="${escapeHtml(user.username)}" required></label>
      ${user.id ? '' : '<label>Contrasena<input name="password" type="password" required></label>'}
      <label>Rol<select name="rol_id" required>
        ${roles.map((role) => `<option value="${role.id}" ${Number(user.rol_id) === role.id || user.rol === role.nombre ? 'selected' : ''}>${role.nombre}</option>`).join('')}
      </select></label>
      <label>Estado<select name="estado">
        ${['activo', 'inactivo', 'bloqueado'].map((estado) => `<option value="${estado}" ${user.estado === estado ? 'selected' : ''}>${estado}</option>`).join('')}
      </select></label>
      <div class="modal-actions">
        <button type="submit">Guardar cambios</button>
        <button type="button" class="secondary-btn" data-cancel>Cancelar</button>
      </div>
    </form>
  `;
}

function trabajadorForm(row = {}) {
  return `
    <form class="grid-form">
      <label>Nombres<input name="nombres" value="${escapeHtml(row.nombres)}" required></label>
      <label>Apellidos<input name="apellidos" value="${escapeHtml(row.apellidos)}" required></label>
      <label>Cedula<input name="cedula" value="${escapeHtml(row.cedula)}" required></label>
      <label>Telefono<input name="telefono" value="${escapeHtml(row.telefono)}"></label>
      <label>Direccion<input name="direccion" value="${escapeHtml(row.direccion)}"></label>
      <label>Cargo<input name="cargo" value="${escapeHtml(row.cargo)}" required></label>
      <label>Sueldo<input name="sueldo" type="number" step="0.01" value="${escapeHtml(row.sueldo ?? 0)}"></label>
      <label>Usuario asociado<input name="usuario_id" type="number" value="${escapeHtml(row.usuario_id)}"></label>
      <label>Estado<select name="estado">
        ${['activo', 'inactivo'].map((estado) => `<option value="${estado}" ${row.estado === estado ? 'selected' : ''}>${estado}</option>`).join('')}
      </select></label>
      <div class="modal-actions">
        <button type="submit">Guardar cambios</button>
        <button type="button" class="secondary-btn" data-cancel>Cancelar</button>
      </div>
    </form>
  `;
}

function trabajadorEditForm(row = {}) {
  return `
    <form class="grid-form">
      <label>Nombres<input name="nombres" value="${escapeHtml(row.nombres)}" required></label>
      <label>Apellidos<input name="apellidos" value="${escapeHtml(row.apellidos)}" required></label>
      <label>Cedula<input name="cedula" value="${escapeHtml(row.cedula)}" required></label>
      <label>Cargo<input name="cargo" value="${escapeHtml(row.cargo)}" required></label>
      <label>Telefono<input name="telefono" value="${escapeHtml(row.telefono)}"></label>
      <label>Direccion<input name="direccion" value="${escapeHtml(row.direccion)}"></label>
      <label>Sueldo<input name="sueldo" type="number" step="0.01" value="${escapeHtml(row.sueldo ?? 0)}"></label>
      <label>Usuario asociado<input name="usuario_id" type="number" value="${escapeHtml(row.usuario_id)}"></label>
      <label>Estado<select name="estado">
        ${['activo', 'inactivo'].map((estado) => `<option value="${estado}" ${row.estado === estado ? 'selected' : ''}>${estado}</option>`).join('')}
      </select></label>
      <div class="modal-actions">
        <button type="submit">Guardar cambios</button>
        <button type="button" class="secondary-btn" data-cancel>Cancelar</button>
      </div>
    </form>
  `;
}

function turnoForm(row = {}) {
  return `
    <form class="grid-form">
      <label>ID trabajador<input name="trabajador_id" type="number" value="${escapeHtml(row.trabajador_id)}" required></label>
      <label>Fecha<input name="fecha" type="date" value="${escapeHtml(String(row.fecha || '').slice(0, 10))}" required></label>
      <label>Hora inicio<input name="hora_inicio" type="time" value="${escapeHtml(String(row.hora_inicio || '').slice(0, 5))}" required></label>
      <label>Hora fin<input name="hora_fin" type="time" value="${escapeHtml(String(row.hora_fin || '').slice(0, 5))}" required></label>
      <label>Ubicacion<input name="ubicacion" value="${escapeHtml(row.ubicacion)}" required></label>
      <label>Observacion<textarea name="observacion">${escapeHtml(row.observacion)}</textarea></label>
      <label>Estado<select name="estado">
        ${['programado', 'cancelado', 'completado'].map((estado) => `<option value="${estado}" ${row.estado === estado ? 'selected' : ''}>${estado}</option>`).join('')}
      </select></label>
      <div class="modal-actions">
        <button type="submit">Guardar cambios</button>
        <button type="button" class="secondary-btn" data-cancel>Cancelar</button>
      </div>
    </form>
  `;
}

function cumplimientoForm(row = {}) {
  return `
    <form class="grid-form">
      <label>ID turno<input name="turno_id" type="number" value="${escapeHtml(row.turno_id)}" required></label>
      <label>ID trabajador<input name="trabajador_id" type="number" value="${escapeHtml(row.trabajador_id || row.id)}" required></label>
      <label>Cumplido<select name="cumplido">
        <option value="true" ${row.cumplido ? 'selected' : ''}>Si</option>
        <option value="false" ${row.cumplido === false ? 'selected' : ''}>No</option>
      </select></label>
      <label>Observacion<textarea name="observacion_guardia">${escapeHtml(row.observacion_guardia)}</textarea></label>
      <div class="modal-actions">
        <button type="submit">Guardar cambios</button>
        <button type="button" class="secondary-btn" data-cancel>Cancelar</button>
      </div>
    </form>
  `;
}

function confirmDelete(label, onDelete) {
  openModal('Eliminar registro', `
    <p>Confirme la eliminacion de ${escapeHtml(label)}.</p>
    <form>
      <div class="modal-actions">
        <button type="submit" class="danger-btn">Eliminar</button>
        <button type="button" class="secondary-btn" data-cancel>Cancelar</button>
      </div>
    </form>
  `, onDelete);
}

async function handleAction(event) {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const { action, type, id } = button.dataset;

  if (type === 'usuarios') {
    if (action === 'edit') {
      const row = window.currentRows.find((item) => String(item.id) === id);
      row.rol_id = roles.find((role) => role.nombre === row.rol)?.id || row.rol_id;
      openModal('Editar usuario', usuarioForm(row), (payload) => api(`/api/usuarios/${id}`, { method: 'PUT', body: JSON.stringify(payload) }));
    } else {
      confirmDelete(`usuario #${id}`, () => api(`/api/usuarios/${id}`, { method: 'DELETE' }));
    }
  }

  if (type === 'trabajadores') {
    if (action === 'edit') {
      const row = await api(`/api/trabajadores/${id}`);
      openModal(
        'Editar trabajador',
        trabajadorEditForm(row),
        (payload) => api(`/api/trabajadores/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
        { small: true }
      );
    } else {
      confirmDelete(`trabajador #${id}`, () => api(`/api/trabajadores/${id}`, { method: 'DELETE' }));
    }
  }

  if (type === 'turnos') {
    if (action === 'edit') {
      const row = await api(`/api/turnos/${id}`);
      openModal('Editar turno', turnoForm(row), (payload) => api(`/api/turnos/${id}`, { method: 'PUT', body: JSON.stringify(payload) }));
    } else {
      confirmDelete(`turno #${id}`, () => api(`/api/turnos/${id}`, { method: 'DELETE' }));
    }
  }
}

function canUse(view) {
  if (currentUser.rol === 'administrador') return true;
  if (currentUser.rol === 'operativo') return ['trabajadores', 'turnos'].includes(view);
  if (currentUser.rol === 'guardia') return ['turnos', 'cumplimiento'].includes(view);
  return false;
}

function showApp() {
  loginPanel.classList.add('hidden');
  appPanel.classList.remove('hidden');
  sessionInfo.textContent = `${currentUser.username} (${currentUser.rol})`;
  document.querySelectorAll('nav button').forEach((button) => {
    button.classList.toggle('hidden', !canUse(button.dataset.view));
  });
  loadView(currentUser.rol === 'guardia' ? 'turnos' : 'turnos');
}

async function renderTrabajadores() {
  content.innerHTML = `
    <h2>Trabajadores</h2>
    <div class="toolbar">
      <label>Buscar<input id="q"></label>
      <button id="search">Buscar</button>
      ${currentUser.rol === 'administrador' ? '<button id="createTrabajador">Crear</button>' : ''}
    </div>
    <div id="table"></div>
  `;
  const runSearch = async () => {
    const q = document.getElementById('q').value;
    const rows = await api(`/api/trabajadores?q=${encodeURIComponent(q)}&rol=${encodeURIComponent(currentUser.rol)}`);
    window.currentRows = rows;
    document.getElementById('table').innerHTML = renderTable(rows, 'trabajadores', currentUser.rol === 'administrador');
  };
  document.getElementById('search').onclick = runSearch;
  document.getElementById('createTrabajador')?.addEventListener('click', () => {
    openModal('Crear trabajador', trabajadorForm(), (payload) => api('/api/trabajadores', { method: 'POST', body: JSON.stringify(payload) }));
  });
  await runSearch();
}

async function renderTurnos() {
  const rows = await api('/api/turnos');
  window.currentRows = rows;
  const canEdit = ['administrador', 'operativo'].includes(currentUser.rol);
  content.innerHTML = `
    <h2>Turnos</h2>
    <div class="toolbar">${canEdit ? '<button id="createTurno">Crear</button>' : ''}</div>
    ${renderTable(rows, 'turnos', canEdit, currentUser.rol === 'administrador')}
  `;
  document.getElementById('createTurno')?.addEventListener('click', () => {
    openModal('Crear turno', turnoForm(), (payload) => api('/api/turnos', { method: 'POST', body: JSON.stringify(payload) }));
  });
}

async function renderCumplimiento() {
  const rows = await api('/api/cumplimiento');
  window.currentRows = rows;
  content.innerHTML = `
    <h2>Cumplimiento</h2>
    <div class="toolbar"><button id="createCumplimiento">Crear</button></div>
    ${renderTable(rows, 'cumplimiento', false)}
  `;
  document.getElementById('createCumplimiento').addEventListener('click', () => {
    openModal('Registrar cumplimiento', cumplimientoForm(), (payload) => api('/api/cumplimiento', { method: 'POST', body: JSON.stringify(payload) }));
  });
}

async function renderUsuarios() {
  const rows = await api('/api/usuarios');
  window.currentRows = rows;
  content.innerHTML = `
    <h2>Usuarios</h2>
    <div class="toolbar"><button id="createUsuario">Crear</button></div>
    ${renderTable(rows, 'usuarios', true)}
  `;
  document.getElementById('createUsuario').addEventListener('click', () => {
    openModal('Crear usuario', usuarioForm(), (payload) => api('/api/usuarios', { method: 'POST', body: JSON.stringify(payload) }));
  });
}

async function loadView(view) {
  activeView = view;
  content.innerHTML = '<p>Cargando...</p>';
  try {
    if (view === 'trabajadores') await renderTrabajadores();
    if (view === 'turnos') await renderTurnos();
    if (view === 'cumplimiento') await renderCumplimiento();
    if (view === 'auditoria') {
      const rows = await api('/api/auditoria');
      content.innerHTML = `<h2>Auditoria</h2>${renderTable(rows, 'auditoria')}`;
    }
    if (view === 'usuarios') await renderUsuarios();
  } catch (error) {
    content.innerHTML = `<p class="warning">${escapeHtml(error.message)}</p>`;
  }
}

content.addEventListener('click', handleAction);

document.getElementById('loginForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  try {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await response.json().catch(() => ({ error: 'El servidor no respondio JSON. Revise la consola de Node.' }));
    if (!response.ok) return alert(data.error || 'No se pudo iniciar sesion');
    token = data.token;
    currentUser = data.user;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(currentUser));
    showApp();
  } catch (error) {
    alert(`No se pudo conectar con el servidor: ${error.message}`);
  }
});

document.querySelectorAll('nav button').forEach((button) => {
  button.addEventListener('click', () => loadView(button.dataset.view));
});

document.getElementById('logoutBtn').addEventListener('click', () => {
  localStorage.clear();
  location.reload();
});

if (token && currentUser) showApp();
