// The game's look: 'real' (filmic, physically lit, no ink) or the original 'comic' style. Read once at load,
// before any material compiles, because the comic look patches three.js's lighting shaders themselves.
// Settings → Visual style saves it and reloads; ?style=comic or ?style=real overrides it for one visit.
// The comic look stays the default until the realistic one has its photo textures.
function pick() {
  try {
    const q = new URLSearchParams(location.search).get('style');
    if (q === 'comic' || q === 'real') return q;
    return JSON.parse(localStorage.getItem('nightwalker.gfx'))?.style === 'real' ? 'real' : 'comic';
  } catch {
    return 'comic';
  }
}
export const STYLE = pick();
export const REAL = STYLE === 'real';
