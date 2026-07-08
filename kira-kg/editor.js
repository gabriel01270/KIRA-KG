const CONFIG_KEY = 'kiraLoadingConfig';
const UI_KEY = 'kiraUIConfig';
const USERS_KEY = 'kiraUsers';
const POSTS_KEY = 'kiraFeedPosts';
const FOLLOWS_KEY = 'kiraFollows';
const STYLES_KEY = 'kiraProfileStyles';
const USER_DEVICE_KEY = 'kiraUsername';
const PASSWORD = 'CHINIGAMI';

const defaultConfig = {
  bgColor: '#000000',
  image: { src: '', x: 100, y: 150, width: 200, height: 200 },
  text: { content: 'kira kg', x: 90, y: 380, size: 32, color: '#ffffff' }
};

const defaultUI = {
  topBar: { text: 'kira kg', bgColor: '#87CEEB', textColor: '#000000', height: 56 },
  bottomBar: { bgColor: '#87CEEB', height: 60 }
};

function loadConfig(){
  try{
    const raw = localStorage.getItem(CONFIG_KEY);
    if(!raw) return JSON.parse(JSON.stringify(defaultConfig));
    return {...defaultConfig, ...JSON.parse(raw)};
  }catch(e){ return JSON.parse(JSON.stringify(defaultConfig)); }
}

function saveConfig(cfg){ localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg)); }

function loadUI(){
  try{
    const raw = localStorage.getItem(UI_KEY);
    if(!raw) return JSON.parse(JSON.stringify(defaultUI));
    const parsed = JSON.parse(raw);
    return {
      topBar: {...defaultUI.topBar, ...(parsed.topBar||{})},
      bottomBar: {...defaultUI.bottomBar, ...(parsed.bottomBar||{})}
    };
  }catch(e){ return JSON.parse(JSON.stringify(defaultUI)); }
}

function saveUI(ui){ localStorage.setItem(UI_KEY, JSON.stringify(ui)); }

/* ---------------- LOGIN ---------------- */
const loginScreen = document.getElementById('loginScreen');
const editorScreen = document.getElementById('editorScreen');
const passInput = document.getElementById('passInput');
const loginBtn = document.getElementById('loginBtn');
const loginError = document.getElementById('loginError');

function tryLogin(){
  if(passInput.value === PASSWORD){
    loginScreen.style.display = 'none';
    editorScreen.style.display = 'block';
    initEditor();
  }else{
    loginError.textContent = 'Contraseña incorrecta';
  }
}
loginBtn.addEventListener('click', tryLogin);
passInput.addEventListener('keydown', e=>{ if(e.key==='Enter') tryLogin(); });

/* ---------------- EDITOR PANTALLA DE CARGA ---------------- */
let cfg = loadConfig();
let ui = loadUI();

function initEditor(){
  cfg = loadConfig();
  ui = loadUI();
  fillForm();
  fillUIForm();
  updatePreview();
  updateUIPreview();
  attachFormEvents();
  attachUIEvents();
  attachDrag();
  renderUsersList();
}

function fillForm(){
  document.getElementById('bgColor').value = cfg.bgColor;
  document.getElementById('imgUrl').value = cfg.image.src.startsWith('data:') ? '' : cfg.image.src;
  document.getElementById('imgWidth').value = cfg.image.width;
  document.getElementById('imgHeight').value = cfg.image.height;
  document.getElementById('imgX').value = cfg.image.x;
  document.getElementById('imgY').value = cfg.image.y;

  document.getElementById('textContent').value = cfg.text.content;
  document.getElementById('textSize').value = cfg.text.size;
  document.getElementById('textColor').value = cfg.text.color;
  document.getElementById('textX').value = cfg.text.x;
  document.getElementById('textY').value = cfg.text.y;
}

function updatePreview(){
  const screen = document.getElementById('previewScreen');
  const img = document.getElementById('previewImg');
  const text = document.getElementById('previewText');

  screen.style.background = cfg.bgColor;

  img.src = cfg.image.src || '';
  img.style.display = cfg.image.src ? 'block' : 'none';
  img.style.left = cfg.image.x + 'px';
  img.style.top = cfg.image.y + 'px';
  img.style.width = cfg.image.width + 'px';
  img.style.height = cfg.image.height + 'px';

  text.textContent = cfg.text.content;
  text.style.left = cfg.text.x + 'px';
  text.style.top = cfg.text.y + 'px';
  text.style.fontSize = cfg.text.size + 'px';
  text.style.color = cfg.text.color;
}

function attachFormEvents(){
  document.getElementById('bgColor').oninput = e=>{ cfg.bgColor = e.target.value; updatePreview(); };

  document.getElementById('imgFile').onchange = e=>{
    const file = e.target.files[0];
    if(!file) return;
    const reader = new FileReader();
    reader.onload = ev=>{
      cfg.image.src = ev.target.result;
      document.getElementById('imgUrl').value = '';
      updatePreview();
    };
    reader.readAsDataURL(file);
  };

  document.getElementById('imgUrl').oninput = e=>{ cfg.image.src = e.target.value.trim(); updatePreview(); };
  document.getElementById('imgWidth').oninput = e=>{ cfg.image.width = Number(e.target.value)||1; updatePreview(); };
  document.getElementById('imgHeight').oninput = e=>{ cfg.image.height = Number(e.target.value)||1; updatePreview(); };
  document.getElementById('imgX').oninput = e=>{ cfg.image.x = Number(e.target.value)||0; updatePreview(); };
  document.getElementById('imgY').oninput = e=>{ cfg.image.y = Number(e.target.value)||0; updatePreview(); };

  document.getElementById('textContent').oninput = e=>{ cfg.text.content = e.target.value; updatePreview(); };
  document.getElementById('textSize').oninput = e=>{ cfg.text.size = Number(e.target.value)||1; updatePreview(); };
  document.getElementById('textColor').oninput = e=>{ cfg.text.color = e.target.value; updatePreview(); };
  document.getElementById('textX').oninput = e=>{ cfg.text.x = Number(e.target.value)||0; updatePreview(); };
  document.getElementById('textY').oninput = e=>{ cfg.text.y = Number(e.target.value)||0; updatePreview(); };

  document.getElementById('saveBtn').onclick = ()=>{
    saveConfig(cfg);
    alert('Cambios guardados. Se reflejarán en la pantalla pública.');
  };

  document.getElementById('resetBtn').onclick = ()=>{
    if(confirm('¿Restablecer a los valores por defecto?')){
      cfg = JSON.parse(JSON.stringify(defaultConfig));
      fillForm();
      updatePreview();
    }
  };
}

/* ---------------- EDITOR PANTALLA PRINCIPAL (barras) ---------------- */
function fillUIForm(){
  document.getElementById('topText').value = ui.topBar.text;
  document.getElementById('topColor').value = ui.topBar.bgColor;
  document.getElementById('topTextColor').value = ui.topBar.textColor;
  document.getElementById('topHeight').value = ui.topBar.height;

  document.getElementById('bottomColor').value = ui.bottomBar.bgColor;
  document.getElementById('bottomHeight').value = ui.bottomBar.height;
}

function updateUIPreview(){
  const top = document.getElementById('uiPreviewTop');
  const bottom = document.getElementById('uiPreviewBottom');
  const text = document.getElementById('uiPreviewText');

  top.style.background = ui.topBar.bgColor;
  top.style.height = ui.topBar.height + 'px';
  text.textContent = ui.topBar.text;
  text.style.color = ui.topBar.textColor;

  bottom.style.background = ui.bottomBar.bgColor;
  bottom.style.height = ui.bottomBar.height + 'px';
}

function attachUIEvents(){
  document.getElementById('topText').oninput = e=>{ ui.topBar.text = e.target.value; updateUIPreview(); };
  document.getElementById('topColor').oninput = e=>{ ui.topBar.bgColor = e.target.value; updateUIPreview(); };
  document.getElementById('topTextColor').oninput = e=>{ ui.topBar.textColor = e.target.value; updateUIPreview(); };
  document.getElementById('topHeight').oninput = e=>{ ui.topBar.height = Number(e.target.value)||56; updateUIPreview(); };

  document.getElementById('bottomColor').oninput = e=>{ ui.bottomBar.bgColor = e.target.value; updateUIPreview(); };
  document.getElementById('bottomHeight').oninput = e=>{ ui.bottomBar.height = Number(e.target.value)||60; updateUIPreview(); };

  document.getElementById('saveUiBtn').onclick = ()=>{
    saveUI(ui);
    alert('Cambios guardados. Se reflejarán en la pantalla pública.');
  };

  document.getElementById('resetUiBtn').onclick = ()=>{
    if(confirm('¿Restablecer a los valores por defecto?')){
      ui = JSON.parse(JSON.stringify(defaultUI));
      fillUIForm();
      updateUIPreview();
    }
  };
}

/* ---------------- ARRASTRAR ELEMENTOS EN LA VISTA PREVIA ---------------- */
function attachDrag(){
  const screen = document.getElementById('previewScreen');
  let dragging = null, offX = 0, offY = 0;

  function startDrag(el, e){
    dragging = el;
    const rect = el.getBoundingClientRect();
    const point = e.touches ? e.touches[0] : e;
    offX = point.clientX - rect.left;
    offY = point.clientY - rect.top;
    e.preventDefault();
  }

  function onMove(e){
    if(!dragging) return;
    const screenRect = screen.getBoundingClientRect();
    const point = e.touches ? e.touches[0] : e;
    let x = point.clientX - screenRect.left - offX;
    let y = point.clientY - screenRect.top - offY;
    x = Math.max(0, Math.min(x, screenRect.width - dragging.offsetWidth));
    y = Math.max(0, Math.min(y, screenRect.height - dragging.offsetHeight));

    if(dragging.id === 'previewImg'){
      cfg.image.x = Math.round(x); cfg.image.y = Math.round(y);
      document.getElementById('imgX').value = cfg.image.x;
      document.getElementById('imgY').value = cfg.image.y;
    }else{
      cfg.text.x = Math.round(x); cfg.text.y = Math.round(y);
      document.getElementById('textX').value = cfg.text.x;
      document.getElementById('textY').value = cfg.text.y;
    }
    updatePreview();
  }

  function endDrag(){ dragging = null; }

  ['previewImg','previewText'].forEach(id=>{
    const el = document.getElementById(id);
    el.addEventListener('mousedown', e=>startDrag(el,e));
    el.addEventListener('touchstart', e=>startDrag(el,e), {passive:false});
  });

  window.addEventListener('mousemove', onMove);
  window.addEventListener('touchmove', onMove, {passive:false});
  window.addEventListener('mouseup', endDrag);
  window.addEventListener('touchend', endDrag);
}

/* ---------------- GESTIÓN DE USUARIOS ---------------- */
function loadUsers(){ try{ return JSON.parse(localStorage.getItem(USERS_KEY)) || {}; }catch(e){ return {}; } }
function saveUsers(u){ localStorage.setItem(USERS_KEY, JSON.stringify(u)); }

function avatarFor(u){ return 'https://i.pravatar.cc/100?u=' + encodeURIComponent(u); }

function renderUsersList(){
  const list = document.getElementById('usersList');
  const users = loadUsers();
  const names = Object.keys(users);
  if(names.length===0){
    list.innerHTML = '<div class="empty-state">Aún no hay usuarios registrados.</div>';
    return;
  }
  list.innerHTML = names.map(n=>`
    <div class="user-row">
      <img src="${avatarFor(n)}">
      <b>${n}</b>
      <button data-user="${n}">Eliminar</button>
    </div>
  `).join('');

  list.querySelectorAll('button').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const name = btn.dataset.user;
      if(!confirm(`¿Eliminar por completo la cuenta "${name}"? Se borrarán sus publicaciones y ajustes.`)) return;
      deleteUser(name);
      renderUsersList();
    });
  });
}

function deleteUser(name){
  const users = loadUsers();
  delete users[name];
  saveUsers(users);

  try{
    const posts = JSON.parse(localStorage.getItem(POSTS_KEY)) || [];
    localStorage.setItem(POSTS_KEY, JSON.stringify(posts.filter(p=>p.user!==name)));
  }catch(e){}

  try{
    const follows = JSON.parse(localStorage.getItem(FOLLOWS_KEY)) || {};
    delete follows[name];
    Object.keys(follows).forEach(k=>{ follows[k] = follows[k].filter(u=>u!==name); });
    localStorage.setItem(FOLLOWS_KEY, JSON.stringify(follows));
  }catch(e){}

  try{
    const styles = JSON.parse(localStorage.getItem(STYLES_KEY)) || {};
    delete styles[name];
    localStorage.setItem(STYLES_KEY, JSON.stringify(styles));
  }catch(e){}
}
