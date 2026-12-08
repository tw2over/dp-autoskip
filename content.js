(() => {
  'use strict';
  const defaults = {enabled:true,intro:true,credits:true,next:true};
  let settings = {...defaults}, ready = false;
  const clicked = new WeakMap();
  chrome.storage.onChanged.addListener((changes,area) => {
    if(area === 'local') for(const key of Object.keys(defaults)) if(changes[key]) settings[key] = changes[key].newValue ?? defaults[key];
  });
  chrome.storage.local.get(defaults).then(values => {settings = values; ready = true;});
  function visible(el) {
    return el.getClientRects().length > 0 && (el.checkVisibility?.({checkOpacity:true,checkVisibilityCSS:true}) ?? true) && !el.disabled && el.getAttribute('aria-disabled') !== 'true';
  }
  function* roots(root) {
    yield root;
    for(const el of root.querySelectorAll('*')) if(el.shadowRoot) yield* roots(el.shadowRoot);
  }
  function advance(root) {
    for(const tile of root.querySelectorAll('[data-qa="end-card-overlay.contentTile"]')) {
      const body = tile.closest('[data-qa="end-card-overlay.body"]');
      const play = tile.querySelector('[data-qa="end-card-overlay.playIcon"]');
      if(!body || !play || !visible(tile) || !visible(play)) {clicked.delete(tile); continue;}
      const label = [tile.textContent, tile.getAttribute('aria-label'), body.textContent].filter(Boolean).join(' ');
      if(!/(?:\b[ST]\s*\d+\s*[:·-]?\s*E\s*\d+\b|next episode|pr[oó]ximo epis[oó]dio|siguiente episodio|次のエピソード)/i.test(label)) continue;
      const previous = clicked.get(tile);
      if(previous && Date.now()-previous.time < 1500) continue;
      const attempt = previous ? previous.attempt+1 : 0;
      clicked.set(tile,{time:Date.now(),attempt});
      // Target the native play control first; retry on the enclosing button.
      (attempt % 2 === 0 ? play : tile).click();
      return true;
    }
    return false;
  }
  function scan() {
    if(!ready || !settings.enabled || !(settings.intro || settings.credits || settings.next)) return;
    const all = [...roots(document)];
    if(settings.next) for(const root of all) if(advance(root)) return;
    if(settings.intro || settings.credits) for(const root of all) for(const el of root.querySelectorAll('[data-qa="skip-overlay.skipButton"]')) {
      const btn = el.shadowRoot?.querySelector('button') || el;
      const label = [btn.textContent,btn.getAttribute('aria-label'),el.getAttribute('aria-label'),el.textContent].filter(Boolean).join(' ');
      const isCredits = /credits|cr[eé]ditos|クレジット/i.test(label);
      if(isCredits ? !settings.credits : !settings.intro) continue;
      if(!visible(btn)) {clicked.delete(el); continue;}
      if(Date.now() - (clicked.get(el)?.time || 0) < 1500) continue;
      clicked.set(el,{time:Date.now()});
      btn.click();
      return;
    }
  }
  setInterval(scan,500);
})();
