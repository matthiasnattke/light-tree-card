/* Light Tree Card – a decorated tree that glows like your light: colour, brightness and effect, with controls.
   All Home Assistant languages, follows the user's language.  MIT License – see LICENSE */
const LTC_VERSION = '1.1.0';
// English and German are built in. All other languages of Home Assistant are in light-tree-card-lang.js (made from translations/*.json) and are loaded when needed.
const LTC_ALIAS = { 'es-419': 'es', gsw: 'de', nn: 'nb', no: 'nb' };
const LTC_CODES = ['af', 'ar', 'bg', 'bn', 'bs', 'ca', 'cs', 'cy', 'da', 'el', 'eo', 'es', 'et', 'eu', 'fa', 'fi', 'fr', 'fy', 'ga', 'gl', 'he', 'hi', 'hr', 'hu', 'hy', 'id', 'is', 'it', 'ja', 'ka', 'ko', 'lb', 'lt', 'lv', 'mk', 'ml', 'ms', 'nb', 'nl', 'pl', 'pt', 'pt-BR', 'ro', 'ru', 'sk', 'sl', 'sq', 'sr', 'sr-Latn', 'sv', 'ta', 'te', 'th', 'tr', 'uk', 'ur', 'vi', 'zh-Hans', 'zh-Hant'];
const LTC_CARDS = new Set(), LTC_WAIT = {};
const LTC_LOAD = (l) => {
  if (LTC_WAIT[l]) return;
  LTC_WAIT[l] = import(new URL('./light-tree-card-lang.js?v=' + LTC_VERSION, import.meta.url)).then((m) => {
    const x = m.load(l); if (!x) return;
    LTC_FORM[l] = x.LTC_FORM; LTC_I18N[l] = x.LTC_I18N;
    LTC_CARDS.forEach((ref) => { const c = ref.deref(); if (!c) { LTC_CARDS.delete(ref); return; } const h = c._hass || c._h; if (h) { c._sig = null; c.hass = h; } });
  }).catch((e) => console.warn('light-tree-card: language file not loaded, texts stay in English', e));
};
const LTC_LANG = (h) => {
  const w = String((h && ((h.locale && h.locale.language) || h.language)) || 'en'), l = LTC_ALIAS[w] || (LTC_CODES.includes(w) ? w : w.split('-')[0]);
  if (LTC_I18N[l]) return l;
  if (LTC_CODES.includes(l)) LTC_LOAD(l);
  return 'en';
};
const LTC_I18N = {
  en: { title: 'Light tree', gone: 'not available', off: 'Off', bright: 'Brightness', mode: 'Mode', colour: 'Colour' },
  de: { title: 'Lichterbaum', gone: 'nicht erreichbar', off: 'Aus', bright: 'Helligkeit', mode: 'Modus', colour: 'Farbe' },
};
// Labels of the visual editor follow the language of the Home Assistant user.
const LTC_UI = (o) => { const el = document.querySelector('home-assistant'); return o[LTC_LANG(el && el.hass)]; };
const LTC_FORM = {
  en: { entity: 'Light', title: 'Title', mode_entity: 'Mode selector', tv: 'Television next to the tree', presents: 'Presents from 24 to 26 December', compact: 'Compact view' },
  de: { entity: 'Licht', title: 'Titel', mode_entity: 'Modus-Auswahl', tv: 'Fernseher neben dem Baum', presents: 'Geschenke vom 24. bis 26. Dezember', compact: 'Kompakte Ansicht' },
};
// Numbers and times follow the user's Home Assistant profile (number format, 12/24 hours).
let LTC_F = { n: 'en', t: {} }, LTC_L = null;
const LTC_SYNC = (h) => {
  const l = (h && h.locale) || null; if (!l || l === LTC_L) return; LTC_L = l;
  const num = { comma_decimal: 'en-US', decimal_comma: 'de', space_comma: 'fr', quote_decimal: 'de-CH', system: undefined }, f = l.number_format in num ? num[l.number_format] : l.language || 'en';
  let n = f; try { new Intl.NumberFormat(f); } catch (e) { n = 'en'; }
  LTC_F = { n, t: l.time_format === '12' ? { hour: 'numeric', hour12: true } : l.time_format === '24' ? { hourCycle: 'h23' } : {} };
};
// Accessibility: keyboard operation, names for screen readers, visible focus, no motion when the system asks for it.
const LTC_A11Y = (card, o) => {
  if (!card._i18n) { card._i18n = true; LTC_CARDS.add(new WeakRef(card)); }
  const root = card.shadowRoot; if (!root || root._a11y) return; root._a11y = true;
  try { const s = new CSSStyleSheet(); s.replaceSync('@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}svg{direction:ltr}:is(button,a,input,select,[tabindex]):focus-visible{outline:2px solid var(--primary-color,#03a9f4);outline-offset:-2px}'); root.adoptedStyleSheets = [...root.adoptedStyleSheets, s]; } catch (e) { /* old browser */ }
  const all = (q) => (q ? [...root.querySelectorAll(q)] : []), set = (e, k, v) => { if (v && !e.hasAttribute(k)) e.setAttribute(k, v); }, txt = (e) => (e ? e.textContent.replace(/\s+/g, ' ').trim() : '');
  const foc = () => all('button,a[href],input,select,[tabindex="0"]');
  // Name of a field or group: the label in front of it; for a switch the chosen side.
  const before = (e) => { for (let n = e; n && n !== root; n = n.parentNode) for (let p = n.previousElementSibling; p; p = p.previousElementSibling) if (p.matches(o.label)) return txt(p.querySelector('.on') || p); return ''; };
  const calm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  let last = null;
  // Right-to-left languages: a number and its unit stay together and in their order.
  const ltr = () => {
    if (getComputedStyle(card).direction !== 'rtl') return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), l = []; while (w.nextNode()) l.push(w.currentNode);
    const unit = '(?:°[CF]?|%|mph|km\\/h|m\\/s|kn|Bft|mm|cm|in|hPa|mbar|inHg|mmHg|kPa|psi|kg|g|AM|PM|min|h|s)(?:\\/h)?(?![A-Za-z])(?:\\s?\\/\\s?3\\s?h)?', num = '\\d(?:[\\d.,:/–]*\\d)?'; const re = new RegExp(`(?<![\\w.,])(?:[-+−]?${num}\\s?${unit}|[-+−]${num})|°[CF]`, 'g');
    l.forEach((n) => { if (/[\d°]/.test(n.data) && !n.data.includes('\u2066') && !n.parentNode.closest('style,svg,option')) n.data = n.data.replace(re, '\u2066$&\u2069'); });
  };
  const run = () => {
    ltr();
    all(o.keys).forEach((e) => { if (!e.matches('button,a')) { set(e, 'tabindex', '0'); set(e, 'role', 'button'); } });
    all(o.toggles).forEach((e) => set(e, 'aria-pressed', String(e.classList.contains('on'))));
    all(o.hide).forEach((e) => set(e, 'aria-hidden', 'true'));
    all(o.alert).forEach((e) => set(e, 'role', 'alert'));
    if (o.label) { all('input:not([type=checkbox]),select').forEach((e) => set(e, 'aria-label', before(e))); all(o.groups).forEach((e) => { set(e, 'role', 'group'); set(e, 'aria-label', before(e)); }); }
    all('svg').forEach((e) => { const n = o.svg ? o.svg(e, txt, card) : ''; if (n) { set(e, 'role', 'img'); set(e, 'aria-label', n); } else if (!e.hasAttribute('role')) set(e, 'aria-hidden', 'true'); });
    if (o.more) o.more(root, set, card);
    if (calm) all('animate,animateTransform,animateMotion').forEach((e) => e.remove());
    // The card is redrawn on updates: give the focus back to the same control.
    if (last && !last.el.isConnected && !root.activeElement) { const n = foc()[last.i]; if (n && n.tagName === last.el.tagName) setTimeout(() => { if (n.isConnected && !root.activeElement) n.focus({ preventScroll: true }); }); else last = null; }
  };
  root.addEventListener('focusin', (e) => { last = { el: e.target, i: foc().indexOf(e.target) }; });
  root.addEventListener('focusout', (e) => { const el = e.target; setTimeout(() => { if (last && last.el === el && el.isConnected) last = null; }); });
  root.addEventListener('keydown', (e) => { const t = e.target; if ((e.key === 'Enter' || e.key === ' ') && !e.repeat && o.keys && t.matches(o.keys) && !t.matches('button,a')) { e.preventDefault(); t.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true })); } });
  new MutationObserver(run).observe(root, { childList: true });  new MutationObserver(ltr).observe(root, { childList: true, subtree: true }); run();
};
const ltcReg = (h, id) => (h && h.entities && h.entities[id]) || {};
const ltcIs = (h, id) => id.startsWith('light.') && ltcReg(h, id).platform === 'twinkly';
const LTC_MIX = ['#ff5252', '#ffd54f', '#4fc3f7', '#69f0ae', '#ff80ab', '#b388ff', '#ffab40'];
const LTC_PAINT = [['white', '#ffd9a0', [255, 214, 160]], ['amber', '#ffb300', [255, 160, 0]], ['red', '#e53935', [255, 0, 0]], ['green', '#43a047', [0, 200, 40]], ['blue', '#1e88e5', [0, 90, 255]], ['purple', '#8e24aa', [150, 0, 255]]];
class LightTreeCard extends HTMLElement {
  static getStubConfig(h) { const L = Object.keys((h && h.states) || {}).filter((i) => i.startsWith('light.')); return { entity: L.find((i) => ltcIs(h, i)) || L[0] || '' }; }
  static getConfigForm() {
    const T = LTC_UI(LTC_FORM), pick = (domain) => ({ entity: { filter: { domain } } });
    return {
      schema: [
        { name: 'entity', required: true, selector: pick('light') }, { name: 'title', selector: { text: {} } }, { name: 'compact', selector: { boolean: {} } },
        { name: 'mode_entity', selector: pick('select') }, { name: 'tv', selector: pick('media_player') }, { name: 'presents', default: true, selector: { boolean: {} } },
      ],
      computeLabel: (s) => T[s.name] || '',
    };
  }
  setConfig(c) {
    if (!c || !c.entity || !String(c.entity).startsWith('light.')) throw new Error('entity (light) is required');
    this._c = c; this._sig = null;
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    LTC_A11Y(this, { keys: '.tree', toggles: '.ch', svg: (e, t, card) => (e.classList.contains('tree') ? card._label : '') });
  }
  getCardSize() { return this._c.compact ? 4 : 6; }
  getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 6 }; }
  // Twinkly has a selector for its mode on the same device; it is found by itself.
  _mode() {
    const h = this._hass, c = this._c, r = ltcReg(h, c.entity), E = h.entities || {};
    return c.mode_entity || (r.platform === 'twinkly' && r.device_id && Object.keys(E).find((i) => i.startsWith('select.') && E[i].device_id === r.device_id)) || null;
  }
  set hass(h) {
    LTC_SYNC(h); this._hass = h;
    const c = this._c, s = h.states[c.entity], a = (s && s.attributes) || {}, m = this._mode(), d = new Date();
    const sig = JSON.stringify([LTC_LANG(h), s && s.state, a.brightness, a.rgb_color, a.effect, a.friendly_name, m && h.states[m] && h.states[m].state, c.tv && h.states[c.tv] && h.states[c.tv].state, d.getMonth(), d.getDate()]);
    if (sig !== this._sig) { this._sig = sig; this._render(m); }
  }
  _render(modeId) {
    const h = this._hass, c = this._c; if (!h) return;
    const T = LTC_I18N[LTC_LANG(h)], s = h.states[c.entity], a = (s && s.attributes) || {}, m = modeId ? h.states[modeId] : null, tv = c.tv ? h.states[c.tv] : null;
    const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[x]));
    const say = (o, v) => { try { return (o && h.formatEntityState && h.formatEntityState(o, v)) || v; } catch (e) { return v; } }, word = (k) => (h.localize && h.localize('ui.components.color-picker.colors.' + k)) || k;
    const on = !!s && s.state === 'on', dead = !s || ['unavailable', 'unknown'].includes(s.state);
    const byte = (v) => Math.min(255, Math.max(0, Math.round(Number(v) || 0))), bri = on ? Math.max(1, Math.round((a.brightness == null ? 255 : byte(a.brightness)) / 2.55)) : 0, pc = bri.toLocaleString(LTC_F.n) + ' %';
    const kinds = Array.isArray(a.supported_color_modes) ? a.supported_color_modes : [], paint = kinds.some((k) => ['rgb', 'rgbw', 'rgbww', 'hs', 'xy'].includes(k)), dim = kinds.some((k) => k !== 'onoff');
    const effects = (Array.isArray(a.effect_list) ? a.effect_list : []).filter((x) => typeof x === 'string').slice(0, 12), eff = a.effect && !/^(off|none|solid)$/i.test(a.effect) ? a.effect : null;
    const mode = m && !['unavailable', 'unknown'].includes(m.state) ? m.state : null;
    // One colour, unless the light plays an effect or a film of its own.
    const many = eff || (mode && !['color', 'off'].includes(mode)), rgb = Array.isArray(a.rgb_color) && a.rgb_color.length > 2 ? `rgb(${a.rgb_color.slice(0, 3).map(byte).join(',')})` : '#ffd9a0', one = many ? null : rgb;
    let seed = 7; const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    const sp = many ? 1.2 : 3.2, bulbs = [];
    for (let y = 52, row = 0; y <= 160; y += 12, row++) {
      const hw = (y - 30) * 0.5, n = Math.max(2, Math.round(hw / 9));
      for (let k = 0; k < n; k++) {
        const q = (k + 0.5) / n, x = (120 - hw + q * 2 * hw + (rnd() - 0.5) * 3).toFixed(1), Y = (y + Math.sin(q * Math.PI) * 4 + (row % 2 ? 2 : 0)).toFixed(1), col = one || LTC_MIX[(row * 3 + k) % LTC_MIX.length], st = `style="animation-duration:${sp}s;animation-delay:-${(rnd() * sp).toFixed(2)}s"`;
        bulbs.push(on ? `<g class="tw" ${st}><circle cx="${x}" cy="${Y}" r="6" fill="${col}" opacity="${(bri / 330).toFixed(2)}"/><circle cx="${x}" cy="${Y}" r="2.6" fill="${col}" opacity="${(0.45 + bri / 182).toFixed(2)}"/></g>` : `<circle cx="${x}" cy="${Y}" r="2.6" fill="#5d646b"/>`);
      }
    }
    const d = new Date(), gifts = c.presents !== false && d.getMonth() === 11 && d.getDate() >= 24 && d.getDate() <= 26, tvOn = tv && !['off', 'unavailable', 'unknown', 'standby'].includes(tv.state);
    const state = dead ? T.gone : on ? [say(s), pc, eff || (mode && say(m))].filter(Boolean).join(' · ') : say(s) || T.off, title = c.title != null ? c.title : a.friendly_name || T.title;
    this._label = `${title || T.title}: ${state}`;
    const u = (this._u = this._u || 'l' + Math.random().toString(36).slice(2, 8));
    const chips = mode && Array.isArray(m.attributes.options) ? m.attributes.options.filter((o) => o !== 'off') : effects, isMode = !!(mode && Array.isArray(m.attributes.options));
    this.shadowRoot.innerHTML = `<style>
ha-card{display:block;overflow:hidden}.hd{display:flex;align-items:baseline;justify-content:space-between;gap:8px;padding:12px 16px 8px;flex-wrap:wrap}.ti{font-size:17px;font-weight:600}.st{font-size:13px;color:var(--secondary-text-color,#666)}
.tree{display:block;width:100%;height:auto;cursor:pointer}.compact .tree{height:190px}.tw{animation:tw infinite ease-in-out}@keyframes tw{50%{opacity:.3}}.star{transform-origin:120px 26px;animation:sa 3s ease-in-out infinite}@keyframes sa{50%{transform:scale(1.12)}}
.ct{padding:10px 16px 14px;display:flex;flex-direction:column;gap:10px}.dead .ct{display:none}.ro{display:flex;align-items:center;gap:10px}.lb{font-size:12px;color:var(--secondary-text-color,#666);min-width:64px;max-width:92px;overflow-wrap:anywhere}
input{flex:1;min-width:60px;height:28px;accent-color:#c77700}.cs{display:flex;flex-wrap:wrap;gap:8px;min-width:0}
button{font:inherit;font-size:13px;cursor:pointer;min-height:32px;border-radius:99px;border:1px solid var(--divider-color,#ccc);background:none;color:var(--primary-text-color,#212121);padding:4px 12px;max-width:100%;overflow-wrap:anywhere}.ch.on{background:#2f7d3a;border-color:#2f7d3a;color:#fff}.sw{width:32px;padding:0;border:2px solid var(--divider-color,#ccc)}
</style><ha-card class="${dead ? 'dead' : ''}${c.compact ? ' compact' : ''}"><div class="hd">${title === '' ? '' : `<div class="ti">${esc(title)}</div>`}<div class="st">${esc(state)}</div></div>
<svg viewBox="${c.compact ? '0 6 320 188' : '0 0 320 196'}"${c.compact ? ' preserveAspectRatio="xMidYMid slice"' : ''} class="tree"><defs><linearGradient id="${u}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${on ? '#3b3330' : '#2c2f33'}"/><stop offset="1" stop-color="${on ? '#4a3d35' : '#34383d'}"/></linearGradient><linearGradient id="${u}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a5a3f"/><stop offset="1" stop-color="#5c4330"/></linearGradient><radialGradient id="${u}g" cx="120" cy="110" r="120" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${one || '#ffcf80'}"/><stop offset="1" stop-color="${one || '#ffcf80'}" stop-opacity="0"/></radialGradient><linearGradient id="${u}t" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3f9a4b"/><stop offset="1" stop-color="#1f5f2a"/></linearGradient></defs>
<rect width="320" height="168" fill="url(#${u}w)"/><rect y="168" width="320" height="28" fill="url(#${u}f)"/>${on ? `<rect width="320" height="196" fill="url(#${u}g)" opacity="${(0.2 + bri / 160).toFixed(2)}"/>` : ''}
${c.tv ? `<rect x="214" y="150" width="96" height="16" rx="2" fill="#6d4c33"/><rect x="222" y="86" width="80" height="48" rx="2.5" fill="#15181c" stroke="#30353b"/><rect x="225" y="89" width="74" height="42" rx="1" fill="${tvOn ? '#3f6f9f' : '#1d2126'}"/><rect x="257" y="134" width="10" height="16" fill="#2a2e33"/>` : ''}
<ellipse cx="120" cy="184" rx="44" ry="5" opacity=".25"/><path d="M104,168h32l-4,16h-24z" fill="#a1452f"/><rect x="102" y="165" width="36" height="5" rx="1.5" fill="#bf5a3f"/><rect x="114" y="158" width="12" height="9" fill="#6d4c33"/>
${['M120,96L46,162Q120,170 194,162z', 'M120,62L62,126Q120,134 178,126z', 'M120,32L80,88Q120,95 160,88z'].map((p) => `<path d="${p}" fill="url(#${u}t)"/>`).join('')}
${[[96, 112, '#c62828'], [146, 104, '#ffd54f'], [86, 150, '#1565c0'], [158, 146, '#c62828'], [120, 138, '#ffd54f'], [108, 78, '#1565c0'], [134, 70, '#c62828']].map((b) => `<circle cx="${b[0]}" cy="${b[1]}" r="4.2" fill="${b[2]}"/><circle cx="${b[0] - 1.3}" cy="${b[1] - 1.3}" r="1.2" fill="#fff" opacity=".6"/>`).join('')}${bulbs.join('')}
<g class="${on ? 'star' : ''}">${on ? '<circle cx="120" cy="25" r="13" fill="#ffe082" opacity=".35"/>' : ''}<path d="M120,15l3.2,6.6 7.3,1 -5.3,5.1 1.3,7.2 -6.5,-3.4 -6.5,3.4 1.3,-7.2 -5.3,-5.1 7.3,-1z" fill="${on ? '#ffd54f' : '#9e9682'}"/></g>
${gifts ? '<rect x="62" y="166" width="24" height="18" rx="1.5" fill="#c62828"/><path d="M72,166h4v18h-4zM62,173h24v4h-24z" fill="#ffd54f"/><path d="M74,166q-6,-7 -9,-1q4,2 9,1q6,-7 9,-1q-4,2 -9,1z" fill="#ffd54f"/><rect x="150" y="170" width="30" height="14" rx="1.5" fill="#1565c0"/><rect x="162" y="170" width="5" height="14" fill="#e0e0e0"/><rect x="88" y="174" width="16" height="10" rx="1.2" fill="#2e7d32"/><rect x="94" y="174" width="3" height="10" fill="#ef5350"/>' : ''}</svg>
${c.compact ? '' : `<div class="ct">${dim ? `<div class="ro"><span class="lb">${T.bright}</span><input type="range" min="1" max="100" value="${on ? bri : 60}" aria-label="${T.bright}"></div>` : ''}${chips.length ? `<div class="ro"><span class="lb">${T.mode}</span><div class="cs">${chips.map((o, i) => `<button class="ch${on && o === (isMode ? mode : a.effect) ? ' on' : ''}" data-m="${i}">${esc(isMode ? say(m, o) : o)}</button>`).join('')}</div></div>` : ''}${paint ? `<div class="ro"><span class="lb">${T.colour}</span><div class="cs">${LTC_PAINT.map((w, i) => `<button class="sw" data-c="${i}" style="background:${w[1]}" aria-label="${esc(word(w[0]))}" title="${esc(word(w[0]))}"></button>`).join('')}</div></div>` : ''}</div>`}</ha-card>`;
    const root = this.shadowRoot, go = (srv, data, dom = 'light', id = c.entity) => h.callService(dom, srv, { entity_id: id, ...data });
    root.querySelector('.tree').addEventListener('click', () => { if (!dead) go('toggle'); });
    const r = root.querySelector('input'); if (r) r.addEventListener('change', () => go('turn_on', { brightness_pct: Number(r.value) }));
    root.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => { const o = chips[Number(b.dataset.m)]; if (!isMode) go('turn_on', { effect: o }); else { if (!on) go('turn_on'); go('select_option', { option: o }, 'select', modeId); } }));
    root.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => go('turn_on', { rgb_color: LTC_PAINT[Number(b.dataset.c)][2] })));
  }
}
if (!customElements.get('light-tree-card')) customElements.define('light-tree-card', LightTreeCard);
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === 'light-tree-card')) window.customCards.push({ type: 'light-tree-card', name: 'Light Tree Card', description: 'A decorated tree that glows like your light', preview: true, documentationURL: 'https://github.com/matthiasnattke/light-tree-card', getEntitySuggestion: (h, id) => (ltcIs(h, id) ? { config: { type: 'custom:light-tree-card', entity: id } } : null) });
console.info(`%c LIGHT-TREE-CARD %c ${LTC_VERSION} `, 'color:#fff;background:#2f7d3a;font-weight:700', 'color:#2f7d3a;background:#fff');
{ const el = document.querySelector('home-assistant'); if (el && el.hass) LTC_LANG(el.hass); }
