import './ui.js';
// The 3D worlds need WebGL 2. Without it the pages still work, over a painted gradient.
const ok = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();
if (ok) requestAnimationFrame(() => setTimeout(() => { try { require('./run.js'); } catch (e) { console.error(e); document.documentElement.classList.add('no3d'); } }, 30)); else document.documentElement.classList.add('no3d');
