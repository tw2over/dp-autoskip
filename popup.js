const defaults = {enabled:true,intro:true,credits:true,next:true};
const fields = Object.fromEntries(Object.keys(defaults).map(key=>[key,document.getElementById(key)]));
function render(){const active=fields.enabled.checked;fields.intro.disabled=fields.credits.disabled=fields.next.disabled=!active;document.getElementById('status').textContent=active?'Sistema ativo':'Sistema pausado';document.getElementById('dot').classList.toggle('active',active);}
chrome.storage.local.get(defaults).then(values=>{for(const key of Object.keys(fields)){fields[key].checked=values[key];fields[key].disabled=false;fields[key].addEventListener('change',()=>{chrome.storage.local.set({[key]:fields[key].checked});render();});}render();});
function showPanel(about){document.getElementById('playbackPanel').hidden=about;document.getElementById('aboutPanel').hidden=!about;document.getElementById('playbackTab').setAttribute('aria-pressed',String(!about));document.getElementById('aboutTab').setAttribute('aria-pressed',String(about));}
document.getElementById('playbackTab').addEventListener('click',()=>showPanel(false));document.getElementById('aboutTab').addEventListener('click',()=>showPanel(true));
