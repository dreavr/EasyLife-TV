const screens = {
    welcome: document.getElementById('screen-welcome'),
    home: document.getElementById('screen-home'),
    reminders: document.getElementById('screen-reminders'),
    settings: document.getElementById('screen-settings'),
  };
  
  let currentScreen = 'welcome';
  const lastFocusByScreen = new Map();
  
  function showScreen(name){
    saveLastFocus();
    Object.entries(screens).forEach(([key, el])=>{
      if(key === name){ el.classList.add('active'); el.removeAttribute('aria-hidden'); }
      else { el.classList.remove('active'); el.setAttribute('aria-hidden','true'); }
    });
    currentScreen = name;
    restoreFocus();
  }
  
  function saveLastFocus(){
    const el = document.querySelector(`#screen-${currentScreen} [data-focusable].is-focus`);
    if(el) lastFocusByScreen.set(currentScreen, el);
  }
  function restoreFocus(){
    const stored = lastFocusByScreen.get(currentScreen);
    if(stored && document.body.contains(stored)){ setFocus(stored); }
    else{
      const first = document.querySelector(`#screen-${currentScreen} [data-focusable]`);
      if(first) setFocus(first);
    }
  }
  
  function setFocus(el){
    document.querySelectorAll('[data-focusable].is-focus').forEach(n=>n.classList.remove('is-focus'));
    el.classList.add('is-focus');
    el.focus?.();
  }
  function getCurrentFocus(){
    return document.querySelector(`#screen-${currentScreen} [data-focusable].is-focus`);
  }
  
  function moveFocus(direction){
    const focusables = Array.from(document.querySelectorAll(`#screen-${currentScreen} [data-focusable]`));
    if(!focusables.length) return;
  
    const cur = getCurrentFocus() || focusables[0];
    const curRow = Number(cur.getAttribute('data-row') ?? 0);
    const curCol = Number(cur.getAttribute('data-col') ?? 0);
  
    let targetRow = curRow;
    let targetCol = curCol;
  
    if(direction==='left') targetCol -= 1;
    if(direction==='right') targetCol += 1;
    if(direction==='up') targetRow -= 1;
    if(direction==='down') targetRow += 1;
  
    const candidate = focusables.find(el =>
      Number(el.getAttribute('data-row')) === targetRow &&
      Number(el.getAttribute('data-col')) === targetCol
    );
    if(candidate){ setFocus(candidate); }
  }
  
  function activate(el){
    const role = el.getAttribute('data-role');
    const action = el.getAttribute('data-action');
  
    if(role === 'action' || role === 'nav'){
      switch(action){
        case 'goto-home':       showScreen('home'); return;
        case 'goto-reminders':  showScreen('reminders'); return;
        case 'goto-settings':   showScreen('settings'); return;
        case 'show-apps':       alert('Apps (placeholder)'); return;
        case 'show-profile':    alert('Profile (placeholder)'); return;
        default: return;
      }
    }
  }
  
  function goBack(){
    if(currentScreen === 'settings' || currentScreen === 'reminders'){
      showScreen('home');
    }else if(currentScreen === 'home'){
      showScreen('welcome');
    }else{
    }
  }
  
  function focusByIndex(index){
    const items = Array.from(document.querySelectorAll(`#screen-${currentScreen} [data-focusable]`));
    if(!items.length) return;
  
    if(currentScreen === 'home'){
      const cards = Array.from(document.querySelectorAll('#screen-home .card[data-focusable]'));
      const el = cards[index-1];
      if(el) setFocus(el);
      return;
    }
  
    if(currentScreen === 'reminders'){
      const rems = Array.from(document.querySelectorAll('#screen-reminders .reminder-card[data-focusable]'));
      const el = rems[index-1];
      if(el) setFocus(el);
      return;
    }
  
    const el = items[index-1];
    if(el) setFocus(el);
  }
  
  window.addEventListener('keydown', (e)=>{
    if(e.key === 'Tab'){ e.preventDefault(); return; }
  
    switch(e.key){
      case 'ArrowLeft':  e.preventDefault(); moveFocus('left'); break;
      case 'ArrowRight': e.preventDefault(); moveFocus('right'); break;
      case 'ArrowUp':    e.preventDefault(); moveFocus('up'); break;
      case 'ArrowDown':  e.preventDefault(); moveFocus('down'); break;
  
      case 'Enter':
      case ' ': {
        e.preventDefault();
        const cur = getCurrentFocus();
        if(cur) { cur.click(); activate(cur); }
        break;
      }
  
      case 'Escape':
      case 'Backspace':
        e.preventDefault();
        goBack();
        break;
  
      case 'h': case 'H': e.preventDefault(); showScreen('home'); break;
      case 'r': case 'R': e.preventDefault(); showScreen('reminders'); break;
      case 's': case 'S': e.preventDefault(); showScreen('settings'); break;
  
      case '1': case '2': case '3': case '4': {
        e.preventDefault();
        focusByIndex(Number(e.key));
        break;
      }
  
      default: break;
    }
  });
  
  document.addEventListener('click', (e)=>{
    const el = e.target.closest('[data-focusable]');
    if(!el) return;
    setFocus(el);
    activate(el);
  });
  
  const clockEl = document.getElementById('clock');
  function renderClock(){
    if(!clockEl) return;
    const d = new Date();
    let h = d.getHours();
    const m = d.getMinutes().toString().padStart(2,'0');
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    clockEl.textContent = `${h}:${m} ${ampm}`;
  }
  setInterval(renderClock, 1000); renderClock();

  setFocus(document.getElementById('btn-get-started'));
  