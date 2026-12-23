const paths = {
  flag:'<path d="M5 22V3m0 1q4-3 8 0t8 0v10q-4 3-8 0t-8 0z"/>',
  build:'<path d="m4 20-2-2 10-10a6 6 0 0 1 8-6l-4 4 3 3 4-4a6 6 0 0 1-7 8Z"/>',
  rover:'<path d="M4 15h16l-1-6-5-4H7L5 9ZM5 10h14M12 5v5"/><circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/>',
  chevron:'<path stroke-width="3.7" d="m9 5 7 7-7 7"/>',
  needle:'<path d="M12 2 21 21 12 16 3 21Z" fill="currentColor"/><path d="M12 4v11L5 19Z" fill="#ffee95" stroke="none"/>',
  gear:'<circle cx="12" cy="12" r="7" stroke-width="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1" stroke-width="4"/>',
  play:'<path fill="currentColor" d="M5 4.6Q5 1.7 7.8 3.3l12 7Q23 12 19.8 13.7l-12 7Q5 22.3 5 19.4Z"/>',
  compass:'<circle cx="12" cy="12" r="10"/><path fill="currentColor" stroke-width="1.6" d="M17.6 6.4 14 14l-7.6 3.6L10 10z"/><circle cx="12" cy="12" r="1" fill="#fff4d2" stroke="none"/>',
  gamepad:'<path d="M6 5q-3 0-4 6l-1 6q0 5 5 1l2-2h8l2 2q5 4 5-1l-1-6q-1-6-4-6zM5 10.5h5M7.5 8v5m8-1h.01M18 9h.01"/>',
  sound:'<path fill="currentColor" d="M3 9h3l5-5v16l-5-5H3Z"/><path d="M15 8q4 4 0 8M18 4q8 8 0 16"/>',
  mute:'<path fill="currentColor" d="M3 9h3l5-5v16l-5-5H3Z"/><path d="m16 9 6 6m0-6-6 6"/>',
  expand:'<path d="M3 9V4q0-1 1-1h5m6 0h5q1 0 1 1v5m0 6v5q0 1-1 1h-5m-6 0H4q-1 0-1-1v-5"/>',
  shrink:'<path d="M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3"/>',
  pin:'<path fill="currentColor" d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle fill="#1b4938" stroke="none" cx="12" cy="10" r="3.2"/>',
  pause:'<path stroke-width="5" d="M7 5v14M17 5v14"/>',
  skip:'<path d="M3 5v14l10-7z" fill="currentColor"/><path d="M18 5v14" stroke-width="4"/>',
  book:'<path d="M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15"/>',
  close:'<path d="M5 5l14 14M5 19 19 5"/>',
  heart:'<path d="M12 21C9 18 2 14 2 8c0-5 6-8 10-2 4-6 10-3 10 2 0 6-7 10-10 13Z" fill="currentColor"/>',
  wave:'<path stroke-width="1.8" d="M6 12 3 7c-1-2 1-3 2-2l4 5-3-7q-.4-2 2-1l4 7-1-6q.4-2 2-1l2 7V5c0-2 2-2 2 0l1 8 2-3q3-1 2 2l-4 8q-4 5-10 1L2 14q-1-3 2-2l4 3Z"/>',
  jump:'<path d="M5 10l7-7 7 7M12 3v13M4 20h16" stroke-width="3"/>',
  bolt:'<path d="M14 2 4 14h7l-1 8 10-12h-7z" fill="currentColor"/>',
  light:'<path d="m6 10 3 4v7h6v-7l3-4V8H6zm3 4h6m-3-10V1M6 5 4 3m14 2 2-2"/>',
  mountain:'<path d="m1 20 9-16 5 9 3-5 5 12ZM6 11l3 1 2-2 3 1"/>',
  home:'<path d="M2 11 12 2l10 9M5 9v12h5v-6h4v6h5V9"/>',
  flower:'<path d="M12 6c2-8 10-2 5 3 8-1 6 8-1 6 5 7-5 10-6 3-5 6-11-2-4-5-8-3-2-11 3-6Q9 1 12 6Z"/><circle cx="12" cy="12" r="2"/>',
  reset:'<path d="M4 10a8.5 8.5 0 1 1 2 8m-2-8V4m0 6h6"/>',
  check:'<path stroke-width="3.4" d="m4 12 5 5L20 6"/>'
}
export function icon(name) {
  return '<i aria-hidden="true"><svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">'+paths[name]+'</svg></i>'
}
