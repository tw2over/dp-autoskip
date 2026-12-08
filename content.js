(() => {
  'use strict';
  const defaults = {enabled:true,intro:true,credits:true};
  let settings = {...defaults}, ready = false;
  const selectors = {credits:'[data-qa="end-card-overlay.contentTile"]',intro:'[data-qa="skip-overlay.skipButton"]'};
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
  function scan() {
    if(!ready || !settings.enabled || !(settings.intro || settings.credits)) return;
    const all = [...roots(document)];
    for(const [key,selector] of Object.entries(selectors)) {
      if(!settings[key]) continue;
      for(const root of all) for(const el of root.querySelectorAll(selector)) {
        const btn = el.shadowRoot?.querySelector('button') || el;
        if(!visible(btn)) {clicked.delete(el); continue;}
        if(Date.now() - (clicked.get(el) || 0) < 1500) continue;
        clicked.set(el,Date.now());
        btn.click();
        return;
      }
    }
  }
  setInterval(scan,500);
})();
