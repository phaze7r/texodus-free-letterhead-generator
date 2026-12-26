// Goes in <head>, so it is listening before any other script can fail.
export const recordErrors = `window.__errors=[];addEventListener('error',function(e){var t=e.target;__errors.push(e.message||('could not load '+String(t&&(t.src||t.href)).split('/').pop()))},true);addEventListener('unhandledrejection',function(e){__errors.push(String(e.reason))})`;
