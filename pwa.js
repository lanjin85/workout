(() => {
  const button = document.getElementById('lanPwaInstall');
  const hint = document.getElementById('lanPwaHint');
  const hintText = document.getElementById('lanPwaHintText');
  const lang = document.getElementById('language');
  let installPrompt = null;
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const messages = [
    ['앱 설치','브라우저 메뉴에서 홈 화면에 추가 또는 앱 설치를 선택하세요. 아이폰은 Safari의 공유 → 홈 화면에 추가를 사용하세요.','닫기'],
    ['Install app','Use your browser menu: Add to Home screen or Install app. On iPhone, use Safari → Share → Add to Home Screen.','Close'],
    ['安装应用','在浏览器菜单中选择添加到主屏幕或安装应用。iPhone 请使用 Safari → 分享 → 添加到主屏幕。','关闭']
  ];
  const refresh = () => {
    const m = messages[Number(lang?.value) || 0] || messages[0];
    button.textContent = m[0]; hintText.textContent = m[1];
    document.getElementById('lanPwaClose').textContent = m[2];
    button.hidden = standalone();
    if (standalone()) hint.hidden = true;
  };
  window.addEventListener('beforeinstallprompt', event => {event.preventDefault(); installPrompt = event; refresh();});
  window.addEventListener('appinstalled', () => {installPrompt = null; button.hidden = true; hint.hidden = true;});
  button.addEventListener('click', async () => {
    if (!installPrompt) {hint.hidden = !hint.hidden; return;}
    const event = installPrompt; installPrompt = null;
    try {await event.prompt(); const choice = await event.userChoice; if (choice.outcome === 'accepted') {button.hidden = true; hint.hidden = true;}} catch {hint.hidden = false;}
  });
  document.getElementById('lanPwaClose').addEventListener('click', () => {hint.hidden = true;});
  lang?.addEventListener('change', refresh);
  matchMedia('(display-mode: standalone)').addEventListener?.('change', refresh);
  refresh();
  if ('serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker.register('./sw.js').catch(error => console.warn('LAN JIN PWA:', error));
  }
})();
