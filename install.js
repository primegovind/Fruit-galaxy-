/* Install standard progressive web app using browser-provided install UI. */
(() => {
 'use strict';
 let installEvent = null;
 const status = document.getElementById('installStatus');
 const isApp = () => window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true ||
    window.matchMedia('(display-mode: fullscreen)').matches;
 function setInstalled() {
   status.textContent = 'Fruit Galaxy is running as an installed web app.';
   document.getElementById('installAndroid').disabled = true;
   document.getElementById('installIOS').disabled = true;
 }
 window.addEventListener('beforeinstallprompt', event => {
   event.preventDefault();
   installEvent = event;
   status.textContent = 'Ready to install on your device.';
 });
 window.addEventListener('appinstalled', () => {
   installEvent = null;
   setInstalled();
 });
 if (isApp()) setInstalled();
 function androidInstructions() {
   openModal('↓', 'Install on Android',
    '<div class="install-instructions"><ol><li>Open this page in <strong>Chrome</strong> on Android.</li><li>Open Chrome’s three-dot menu.</li><li>Choose <strong>Install app</strong> or <strong>Add to Home screen</strong>, then confirm.</li><li>Open Fruit Galaxy from your home screen.</li></ol><p>This installs the web app, not an APK file.</p></div>',
    [{text:'Back to game',action:closeModal}]);
 }
 document.getElementById('installAndroid').addEventListener('click', async () => {
   if (isApp()) return setInstalled();
   if (!installEvent) return androidInstructions();
   const event = installEvent;
   installEvent = null;
   try {
      event.prompt();
      const choice = await event.userChoice;
      if (choice.outcome === 'accepted') status.textContent = 'Installation confirmed. Check your home screen.';
      else status.textContent = 'You can install any time from the browser menu.';
   } catch (_) { androidInstructions(); }
 });
 document.getElementById('installIOS').addEventListener('click', () => {
   if (isApp()) return setInstalled();
   openModal('+', 'Install on iPhone or iPad',
    '<div class="install-instructions"><ol><li>Open the game in <strong>Safari</strong>.</li><li>Tap the <strong>Share</strong> button (or Share in the page menu).</li><li>Select <strong>Add to Home Screen</strong>.</li><li>Enable <strong>Open as Web App</strong> if shown, then tap <strong>Add</strong>.</li></ol><p>The game opens from your home screen as a web app. No IPA file is required.</p></div>',
    [{text:'Back to game',action:closeModal}]);
 });
})();
