const CONFIG_KEY = 'kiraLoadingConfig';
const UI_KEY = 'kiraUIConfig';
const POSTS_KEY = 'kiraFeedPosts';
const USER_KEY = 'kiraUsername';
const USERS_KEY = 'kiraUsers';
const CONV_KEY = 'kiraConversations';
const FOLLOWS_KEY = 'kiraFollows';
const STYLES_KEY = 'kiraProfileStyles';

const defaultConfig = {
  bgColor: '#000000',
  image: { src: '', x: 100, y: 150, width: 200, height: 200 },
  text: { content: 'kira kg', x: 90, y: 380, size: 32, color: '#ffffff' }
};

const defaultUI = {
  topBar: { text: 'kira kg', bgColor: '#87CEEB', textColor: '#000000', height: 56 },
  bottomBar: { bgColor: '#87CEEB', height: 60 }
};

const defaultProfileStyle = {
  bgColor: '#ffffff',
  username: { fontFamily: 'inherit', fontSize: 24, color: '#111318', x: 0, y: 0 },
  bio: { fontFamily: 'inherit', fontSize: 14, color: '#111318', x: 0, y: 0 },
  avatar: { src: '', size: 84, x: 0, y: 0, borderColor: '#87CEEB', zoom: 100, posX: 50, posY: 50 },
  followBtn: { color: '#87CEEB', textColor: '#000000', fontFamily: 'inherit', x: 0, y: 0 },
  messageBtn: { color: '#e4e6eb', textColor: '#000000', fontFamily: 'inherit', x: 0, y: 0 }
};

function loadConfig(){
  try{ const raw = localStorage.getItem(CONFIG_KEY); if(!raw) return defaultConfig; return {...defaultConfig, ...JSON.parse(raw)}; }
  catch(e){ return defaultConfig; }
}

function loadUI(){
  try{
    const raw = localStorage.getItem(UI_KEY);
    if(!raw) return defaultUI;
    const p = JSON.parse(raw);
    return { topBar:{...defaultUI.topBar,...(p.topBar||{})}, bottomBar:{...defaultUI.bottomBar,...(p.bottomBar||{})} };
  }catch(e){ return defaultUI; }
}

function loadUsers(){
  try{ return JSON.parse(localStorage.getItem(USERS_KEY)) || {}; }catch(e){ return {}; }
}
function saveUsers(u){ localStorage.setItem(USERS_KEY, JSON.stringify(u)); }

function registerUser(name){
  const users = loadUsers();
  if(!users[name]) users[name] = { bio: '', joinedAt: Date.now() };
  saveUsers(users);
}

function userExists(name){
  const users = loadUsers();
  return !!users[name];
}

function loadFollows(){
  try{ return JSON.parse(localStorage.getItem(FOLLOWS_KEY)) || {}; }catch(e){ return {}; }
}
function saveFollows(f){ localStorage.setItem(FOLLOWS_KEY, JSON.stringify(f)); }

function isFollowing(follower, target){
  const f = loadFollows();
  return (f[follower]||[]).includes(target);
}
function toggleFollow(follower, target){
  const f = loadFollows();
  f[follower] = f[follower] || [];
  if(f[follower].includes(target)){
    f[follower] = f[follower].filter(u=>u!==target);
  }else{
    f[follower].push(target);
  }
  saveFollows(f);
}
function countFollowers(target){
  const f = loadFollows();
  return Object.values(f).filter(list=>list.includes(target)).length;
}
function countFollowing(user){
  const f = loadFollows();
  return (f[user]||[]).length;
}

function loadStyles(){
  try{ return JSON.parse(localStorage.getItem(STYLES_KEY)) || {}; }catch(e){ return {}; }
}
function styleFor(user){
  const all = loadStyles();
  const s = all[user] || {};
  return {
    bgColor: s.bgColor ?? defaultProfileStyle.bgColor,
    username: {...defaultProfileStyle.username, ...(s.username||{})},
    bio: {...defaultProfileStyle.bio, ...(s.bio||{})},
    avatar: {...defaultProfileStyle.avatar, ...(s.avatar||{})},
    followBtn: {...defaultProfileStyle.followBtn, ...(s.followBtn||{})},
    messageBtn: {...defaultProfileStyle.messageBtn, ...(s.messageBtn||{})}
  };
}

function applyLoadingScreen(){
  const cfg = loadConfig();
  const screen = document.getElementById('loadingScreen');
  const img = document.getElementById('loadImg');
  const text = document.getElementById('loadText');
  screen.style.background = cfg.bgColor;
  img.style.display = cfg.image.src ? 'block' : 'none';
  if(cfg.image.src) img.src = cfg.image.src;
  img.style.left = cfg.image.x + 'px'; img.style.top = cfg.image.y + 'px';
  img.style.width = cfg.image.width + 'px'; img.style.height = cfg.image.height + 'px';
  text.textContent = cfg.text.content;
  text.style.left = cfg.text.x + 'px'; text.style.top = cfg.text.y + 'px';
  text.style.fontSize = cfg.text.size + 'px'; text.style.color = cfg.text.color;
}

function applyUI(){
  const ui = loadUI();
  const topbar = document.getElementById('topbarEl');
  const bottombar = document.getElementById('bottombarEl');
  const logo = document.getElementById('logoText');
  topbar.style.background = ui.topBar.bgColor;
  topbar.style.minHeight = ui.topBar.height + 'px';
  logo.textContent = ui.topBar.text;
  logo.style.color = ui.topBar.textColor;
  bottombar.style.background = ui.bottomBar.bgColor;
  bottombar.style.minHeight = ui.bottomBar.height + 'px';
  document.documentElement.style.setProperty('--topbar-h', ui.topBar.height + 'px');
  document.documentElement.style.setProperty('--bottombar-h', ui.bottomBar.height + 'px');
}

function hideLoadingScreen(){
  const screen = document.getElementById('loadingScreen');
  screen.style.transition = 'opacity .4s ease';
  screen.style.opacity = '0';
  setTimeout(()=>{ screen.style.display = 'none'; checkUserGate(); }, 400);
}

applyLoadingScreen();
applyUI();
setTimeout(hideLoadingScreen, 2200);
initDock();

function initDock(){
  const dock = document.getElementById('bottombarEl');
  const btns = [...dock.querySelectorAll('.nav-btn')];
  const base = 50, magnification = 70, distance = 140;
  dock.addEventListener('mousemove', e=>{
    btns.forEach(btn=>{
      const rect = btn.getBoundingClientRect();
      const center = rect.left + rect.width/2;
      const dist = Math.abs(e.clientX - center);
      let scale = 1;
      if(dist < distance){
        const factor = 1 - dist/distance;
        scale = 1 + ((magnification - base)/base) * factor;
      }
      btn.style.transform = `scale(${scale})`;
    });
  });
  dock.addEventListener('mouseleave', ()=>{
    btns.forEach(btn=> btn.style.transform = 'scale(1)');
  });
}

/* ---------------- USUARIO (una cuenta por dispositivo, guardada en el archivo de usuarios) ---------------- */
function getUsername(){ return localStorage.getItem(USER_KEY); }

function checkUserGate(){
  const existing = getUsername();
  if(existing && userExists(existing)){
    startApp();
  }else{
    if(existing && !userExists(existing)){
      localStorage.removeItem(USER_KEY);
    }
    document.getElementById('userGate').style.display = 'flex';
  }
}

function usernameTaken(name){
  return userExists(name);
}

document.getElementById('usernameBtn').addEventListener('click', ()=>{
  const input = document.getElementById('usernameInput');
  const err = document.getElementById('usernameError');
  const name = input.value.trim();
  if(!name){ err.textContent = 'Escribe un nombre de usuario'; return; }
  if(!/^[a-zA-Z0-9_.]{3,20}$/.test(name)){ err.textContent = 'Usa solo letras, números, puntos o guiones bajos (3-20)'; return; }
  if(usernameTaken(name)){ err.textContent = 'Ese usuario ya existe, elige otro'; return; }
  localStorage.setItem(USER_KEY, name);
  registerUser(name);
  document.getElementById('userGate').style.display = 'none';
  startApp();
});
document.getElementById('usernameInput').addEventListener('keydown', e=>{ if(e.key==='Enter') document.getElementById('usernameBtn').click(); });

function avatarFor(username){
  const s = styleFor(username);
  return s.avatar.src || 'https://i.pravatar.cc/150?u=' + encodeURIComponent(username);
}

function startApp(){
  document.getElementById('app').style.display = 'block';
  renderStories();
  renderFeed();
  showUserProfile(getUsername());
}

/* ---------------- FEED ---------------- */
const defaultPosts = [
  { id:1, user:'valen.ok', img:'https://picsum.photos/seed/kira1/600/600', caption:'Día de playa 🌊', liked:false },
  { id:2, user:'mateo_dev', img:'https://picsum.photos/seed/kira2/600/600', caption:'Nuevo setup listo 💻', liked:false },
  { id:3, user:'sofi.arte', img:'https://picsum.photos/seed/kira3/600/600', caption:'Pintando todo el finde 🎨', liked:false },
];

function loadPosts(){
  try{
    const raw = localStorage.getItem(POSTS_KEY);
    if(!raw){ localStorage.setItem(POSTS_KEY, JSON.stringify(defaultPosts)); return defaultPosts; }
    return JSON.parse(raw);
  }catch(e){ return defaultPosts; }
}
function savePosts(posts){ localStorage.setItem(POSTS_KEY, JSON.stringify(posts)); }

/* asegura que existan en el archivo de usuarios los autores de las publicaciones por defecto */
(function seedUsers(){
  const posts = loadPosts();
  const users = loadUsers();
  let changed = false;
  posts.forEach(p=>{ if(!users[p.user]){ users[p.user] = {bio:'', joinedAt: Date.now()}; changed = true; } });
  if(changed) saveUsers(users);
})();

function renderStories(){
  const row = document.getElementById('storiesRow');
  const posts = loadPosts();
  const names = [...new Set(posts.map(p=>p.user))];
  row.innerHTML = names.map(n=>`<div class="story" data-user="${n}"><img src="${avatarFor(n)}"><span>${n}</span></div>`).join('');
  row.querySelectorAll('.story').forEach(s=> s.addEventListener('click', ()=> showUserProfile(s.dataset.user)));
}

function renderFeed(){
  const feed = document.getElementById('feed');
  const posts = loadPosts().slice().reverse();
  feed.innerHTML = posts.map(p=>`
    <article class="post" data-id="${p.id}">
      <div class="post-header" data-user="${p.user}">
        <img src="${avatarFor(p.user)}">
        <b>${p.user}</b>
      </div>
      <img class="post-img" src="${p.img}">
      <div class="post-actions">
        <button class="like-btn ${p.liked?'liked':''}" data-id="${p.id}">
          <svg viewBox="0 0 24 24"><path d="M20.8 4.6c-1.8-1.8-4.7-1.8-6.5 0L12 6.9l-2.3-2.3c-1.8-1.8-4.7-1.8-6.5 0-1.8 1.8-1.8 4.7 0 6.5L12 20.8l8.8-8.8c1.8-1.8 1.8-4.7 0-6.5z"></path></svg>
        </button>
        <button><svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg></button>
        <button><svg viewBox="0 0 24 24"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg></button>
      </div>
      <div class="post-caption"><b>${p.user}</b>${p.caption}</div>
    </article>
  `).join('');

  feed.querySelectorAll('.like-btn').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const id = Number(btn.dataset.id);
      const posts = loadPosts();
      const post = posts.find(p=>p.id===id);
      post.liked = !post.liked;
      savePosts(posts);
      renderFeed();
    });
  });
  feed.querySelectorAll('.post-header').forEach(h=> h.addEventListener('click', ()=> showUserProfile(h.dataset.user)));
}

/* ---------------- NAVEGACIÓN ---------------- */
function showView(name){
  document.querySelectorAll('.nav-btn[data-view]').forEach(b=>b.classList.toggle('active', b.dataset.view===name));
  document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));
  document.getElementById('view-'+name).classList.add('active');
}
document.querySelectorAll('.nav-btn[data-view]').forEach(btn=> btn.addEventListener('click', ()=>{
  if(btn.dataset.view==='account') showUserProfile(getUsername());
  showView(btn.dataset.view);
}));

/* ---------------- MODAL NUEVA PUBLICACIÓN ---------------- */
const modal = document.getElementById('createModal');
document.getElementById('btnPlus').addEventListener('click', ()=> modal.classList.add('open'));
document.getElementById('cancelPost').addEventListener('click', ()=> modal.classList.remove('open'));
document.getElementById('confirmPost').addEventListener('click', ()=>{
  const fileInput = document.getElementById('newPostFile');
  const urlInput = document.getElementById('newPostUrl');
  const caption = document.getElementById('newPostCaption').value.trim();
  const finish = (src)=>{
    const posts = loadPosts();
    posts.push({ id: Date.now(), user: getUsername(), img: src || 'https://picsum.photos/seed/'+Date.now()+'/600/600', caption: caption||'', liked:false });
    savePosts(posts);
    renderFeed(); renderStories();
    showUserProfile(getUsername());
    modal.classList.remove('open');
    fileInput.value=''; urlInput.value=''; document.getElementById('newPostCaption').value='';
  };
  if(fileInput.files && fileInput.files[0]){
    const reader = new FileReader();
    reader.onload = e => finish(e.target.result);
    reader.readAsDataURL(fileInput.files[0]);
  }else{ finish(urlInput.value.trim()); }
});

/* ---------------- BUSCADOR ---------------- */
document.getElementById('btnSearch').addEventListener('click', ()=>{
  showView('search');
  document.getElementById('searchInput').value = '';
  renderSearchResults('');
  document.getElementById('searchInput').focus();
});
function renderSearchResults(query){
  const results = document.getElementById('searchResults');
  const users = Object.keys(loadUsers());
  const filtered = query ? users.filter(u=>u.toLowerCase().includes(query.toLowerCase())) : users;
  if(filtered.length===0){ results.innerHTML = '<div class="empty-state">No se encontraron usuarios.</div>'; return; }
  const posts = loadPosts();
  results.innerHTML = filtered.map(u=>{
    const count = posts.filter(x=>x.user===u).length;
    return `<div class="search-item" data-user="${u}"><img src="${avatarFor(u)}"><div><b>${u}</b><span>${count} publicación(es)</span></div></div>`;
  }).join('');
  results.querySelectorAll('.search-item').forEach(item=> item.addEventListener('click', ()=>{
    showUserProfile(item.dataset.user);
    showView('account');
  }));
}
document.getElementById('searchInput').addEventListener('input', e=> renderSearchResults(e.target.value.trim()));
document.getElementById('btnBell').addEventListener('click', ()=> alert('No tienes notificaciones nuevas'));

/* ---------------- PERFIL ---------------- */
let currentProfileUser = null;
let currentTab = 'posts';

function applyProfileStyle(user){
  const s = styleFor(user);
  document.getElementById('view-account').style.background = s.bgColor;

  const nameEl = document.getElementById('profileName');
  nameEl.style.fontFamily = s.username.fontFamily;
  nameEl.style.fontSize = s.username.fontSize + 'px';
  nameEl.style.color = s.username.color;
  nameEl.style.transform = `translate(${s.username.x}px, ${s.username.y}px)`;

  const bioEl = document.getElementById('profileBio');
  bioEl.style.fontFamily = s.bio.fontFamily;
  bioEl.style.fontSize = s.bio.fontSize + 'px';
  bioEl.style.color = s.bio.color;
  bioEl.style.transform = `translate(${s.bio.x}px, ${s.bio.y}px)`;

  const avatarEl = document.getElementById('profileAvatar');
  avatarEl.style.backgroundImage = `url("${avatarFor(user)}")`;
  avatarEl.style.backgroundSize = s.avatar.zoom + '%';
  avatarEl.style.backgroundPosition = `${s.avatar.posX}% ${s.avatar.posY}%`;
  avatarEl.style.width = s.avatar.size + 'px';
  avatarEl.style.height = s.avatar.size + 'px';
  avatarEl.style.borderColor = s.avatar.borderColor;
  avatarEl.style.transform = `translate(${s.avatar.x}px, ${s.avatar.y}px)`;

  const followBtn = document.getElementById('followBtn');
  followBtn.style.background = s.followBtn.color;
  followBtn.style.color = s.followBtn.textColor;
  followBtn.style.fontFamily = s.followBtn.fontFamily;
  followBtn.style.transform = `translate(${s.followBtn.x}px, ${s.followBtn.y}px)`;

  const msgBtn = document.getElementById('messageBtn');
  msgBtn.style.background = s.messageBtn.color;
  msgBtn.style.color = s.messageBtn.textColor;
  msgBtn.style.fontFamily = s.messageBtn.fontFamily;
  msgBtn.style.transform = `translate(${s.messageBtn.x}px, ${s.messageBtn.y}px)`;
}

function showUserProfile(user){
  if(!userExists(user)) return;
  currentProfileUser = user;
  const isOwn = user === getUsername();
  const users = loadUsers();
  const posts = loadPosts().filter(p=>p.user===user);

  document.getElementById('profileName').textContent = user;
  document.getElementById('profileBio').textContent = (users[user] && users[user].bio) || '';

  document.getElementById('statFollowers').textContent = countFollowers(user);
  document.getElementById('statFollowing').textContent = countFollowing(user);
  document.getElementById('statVideos').textContent = 0;
  document.getElementById('statPosts').textContent = posts.length;

  document.getElementById('brushBtn').style.display = isOwn ? 'flex' : 'none';
  document.getElementById('profileActions').style.display = isOwn ? 'none' : 'flex';

  if(!isOwn){
    const following = isFollowing(getUsername(), user);
    const followBtn = document.getElementById('followBtn');
    followBtn.textContent = following ? 'Siguiendo' : 'Seguir';
    followBtn.classList.toggle('following', following);
  }

  applyProfileStyle(user);
  renderProfileTab();
}

document.getElementById('followBtn').addEventListener('click', ()=>{
  if(!currentProfileUser || currentProfileUser===getUsername()) return;
  toggleFollow(getUsername(), currentProfileUser);
  showUserProfile(currentProfileUser);
});
document.getElementById('messageBtn').addEventListener('click', ()=>{
  if(currentProfileUser) openConversation(currentProfileUser);
});

document.querySelector('.nav-btn[data-view="message"]').addEventListener('click', ()=>{
  showConversationList();
});

/* ---------------- MENSAJERÍA ---------------- */
function loadConversations(){ try{ return JSON.parse(localStorage.getItem(CONV_KEY)) || {}; }catch(e){ return {}; } }
function saveConversations(c){ localStorage.setItem(CONV_KEY, JSON.stringify(c)); }
function convKey(a,b){ return [a,b].sort().join('|'); }

function getMessages(a,b){
  const all = loadConversations();
  return all[convKey(a,b)] || [];
}

function ensureConversation(a,b){
  const all = loadConversations();
  const k = convKey(a,b);
  if(!all[k]) all[k] = [];
  saveConversations(all);
}

function sendMessage(from, to, text){
  const all = loadConversations();
  const k = convKey(from, to);
  all[k] = all[k] || [];
  all[k].push({ from, text, time: Date.now() });
  saveConversations(all);
}

function conversationPartners(own){
  const all = loadConversations();
  const list = [];
  Object.keys(all).forEach(k=>{
    const parts = k.split('|');
    const a = parts[0], b = parts[1];
    if(a===own || b===own){
      const partner = (a===own && b===own) ? own : (a===own ? b : a);
      const msgs = all[k];
      const lastTime = msgs.length ? msgs[msgs.length-1].time : 0;
      list.push({ partner, lastTime, lastMsg: msgs.length ? msgs[msgs.length-1].text : '' });
    }
  });
  list.sort((x,y)=> y.lastTime - x.lastTime);
  return list;
}

function showConversationList(){
  document.getElementById('convListWrap').style.display = 'block';
  document.getElementById('chatView').style.display = 'none';
  renderConversationList();
}

function renderConversationList(){
  const own = getUsername();
  const list = document.getElementById('convList');
  const convs = conversationPartners(own);
  if(convs.length === 0){
    list.innerHTML = '<div class="empty-state">No tienes conversaciones todavía.</div>';
    return;
  }
  list.innerHTML = convs.map(c=>`
    <div class="conv-item" data-user="${c.partner}">
      <img src="${avatarFor(c.partner)}">
      <div class="conv-info">
        <b>${c.partner === own ? c.partner + ' (tú)' : c.partner}</b>
        <span>${(c.lastMsg||'').slice(0,40)}</span>
      </div>
    </div>
  `).join('');
  list.querySelectorAll('.conv-item').forEach(item=>{
    item.addEventListener('click', ()=> openConversation(item.dataset.user));
  });
}

let currentChatUser = null;

function openConversation(otherUser){
  const own = getUsername();
  ensureConversation(own, otherUser);
  currentChatUser = otherUser;

  document.getElementById('chatAvatar').src = avatarFor(otherUser);
  document.getElementById('chatUser').textContent = otherUser === own ? otherUser + ' (tú)' : otherUser;

  showView('message');
  document.getElementById('convListWrap').style.display = 'none';
  document.getElementById('chatView').style.display = 'flex';
  renderChatMessages();
}

function renderChatMessages(){
  const own = getUsername();
  const messages = getMessages(own, currentChatUser);
  const box = document.getElementById('chatMessages');
  if(messages.length === 0){
    box.innerHTML = '<div class="empty-state">Aún no hay mensajes. ¡Envía el primero!</div>';
  }else{
    box.innerHTML = messages.map(m=>`
      <div class="chat-bubble ${m.from===own ? 'mine' : 'theirs'}">${m.text}</div>
    `).join('');
  }
  box.scrollTop = box.scrollHeight;
}

document.getElementById('backToList').addEventListener('click', showConversationList);

document.getElementById('chatSend').addEventListener('click', sendChatMessage);
document.getElementById('chatInput').addEventListener('keydown', e=>{ if(e.key==='Enter') sendChatMessage(); });

function sendChatMessage(){
  const input = document.getElementById('chatInput');
  const text = input.value.trim();
  if(!text || !currentChatUser) return;
  sendMessage(getUsername(), currentChatUser, text);
  input.value = '';
  renderChatMessages();
  renderConversationList();
}

document.querySelectorAll('.tab-btn').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    currentTab = btn.dataset.tab;
    renderProfileTab();
  });
});

function renderProfileTab(){
  const content = document.getElementById('profileContent');
  if(currentTab==='posts'){
    const posts = loadPosts().filter(p=>p.user===currentProfileUser);
    content.innerHTML = posts.length ? `<div class="content-grid">${posts.map(p=>`<img src="${p.img}">`).join('')}</div>` : '<div class="empty-state">Aún no hay publicaciones.</div>';
  }else if(currentTab==='videos'){
    content.innerHTML = '<div class="empty-state">Aún no hay videos publicados.</div>';
  }else if(currentTab==='saved'){
    content.innerHTML = '<div class="empty-state">No hay contenido guardado.</div>';
  }else{
    content.innerHTML = '<div class="empty-state">No hay contenido compartido.</div>';
  }
}

/* Refresca si se edita desde otra pestaña (incluye borrado de usuarios y estilos) */
window.addEventListener('storage', (e)=>{
  if(e.key === CONFIG_KEY) applyLoadingScreen();
  if(e.key === UI_KEY) applyUI();
  if(e.key === USERS_KEY && getUsername() && !userExists(getUsername())){
    localStorage.removeItem(USER_KEY);
    location.reload();
  }
  if(e.key === STYLES_KEY && currentProfileUser) applyProfileStyle(currentProfileUser);
});

/* ---------------- ANIMACIÓN TIPO DOCK EN LA BARRA INFERIOR ---------------- */
(function initDock(){
  const dock = document.getElementById('bottombarEl');
  const items = Array.from(dock.querySelectorAll('.nav-btn'));
  const baseSize = 22;
  const magnifySize = 34;
  const distance = 90;

  function reset(){
    items.forEach(btn=>{
      btn.style.transform = 'translateY(0) scale(1)';
      const svg = btn.querySelector('svg');
      svg.style.width = baseSize + 'px';
      svg.style.height = baseSize + 'px';
    });
  }

  dock.addEventListener('mousemove', e=>{
    items.forEach(btn=>{
      const rect = btn.getBoundingClientRect();
      const center = rect.left + rect.width / 2;
      const dist = Math.abs(e.clientX - center);
      const t = Math.max(0, 1 - dist / distance);
      const size = baseSize + (magnifySize - baseSize) * t;
      const lift = t * 10;
      const svg = btn.querySelector('svg');
      svg.style.width = size + 'px';
      svg.style.height = size + 'px';
      btn.style.transform = `translateY(${-lift}px)`;
    });
  });

  dock.addEventListener('mouseleave', reset);
  reset();
})();
