const glyphs={
 top:'<path fill="currentColor" stroke="none" d="M2 2h20l-5 5H7v10l-5 5z"/><path d="M10 17h7v-7M11 11h2v2h-2z" opacity=".6"/>',
 bottom:'<path fill="currentColor" stroke="none" d="M22 22H2l5-5h10V7l5-5z"/><path d="M14 7H7v7M11 11h2v2h-2z" opacity=".6"/>',
 mid:'<path d="M3 3h9L9 6H6v3l-3 3zm18 18h-9l3-3h3v-3l3-3z" opacity=".6"/><path stroke="none" fill="currentColor" d="M15 2h7v6L8 22H2v-6z"/>',
 jungle:'<path stroke="none" fill="currentColor" d="M8 1c5 4 7 10 6 15l-2 7-5-6-5-9 6 4 2 4C10 10 8 5 8 1zm6 8 6-9c-2 5-2 9-4 14zm0 13c2-7 5-10 9-14l-4 9z"/>',
 support:'<path fill="currentColor" stroke="none" d="M7 3h10l-2 3H9zM0 6l9 2-4 3 4 2-2 1-5-3zm24 0-9 2 4 3-4 2 2 1 5-3zM12 7l3 5-2 1 1 6-2 3-2-3 1-6-2-1z"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3M12 14v3"/>',
 plus:'<path d="M12 4v16M4 12h16"/>',copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M5 16H3V3h12v2"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',check:'<path d="m4 12 5 5L20 6"/>',chev:'<path d="m6 9 6 6 6-6"/>',
 book:'<path d="M12 6v15M3 4q4-1.5 9 2 5-3.5 9-2v15q-4-1.5-9 2-5-3.5-9-2z"/>',
 search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
 adjust:'<path d="M3 6h5m4 0h9M3 12h10m4 0h4M3 18h5m4 0h9"/><circle cx="10" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="10" cy="18" r="2"/>',
 sword:'<path d="M3 21l5-5M4 12l8 8m-5-5L18 3h3v3L10 18"/><path d="M14 14l5 5m1-4-5 5M3 3l3 1 3 4-2 1z"/>',
 bag:'<path d="M4 7h16l1 14H3zM9 9V5a3 3 0 0 1 6 0v4"/>',
 bolt:'<path d="M14 2 4 14h7l-1 8 10-12h-7z"/>',
 coin:'<ellipse cx="10" cy="7" rx="7.5" ry="3.5"/><path d="M2.5 7v5c0 4 15 4 15 0V7m-12 8v2c0 4 16 4 16 0v-5l-4-2"/>',
 star:'<path d="M12 2l2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8z"/>',
 refresh:'<path d="M3 3v6h6m12 12v-6h-6M4 9a8.5 8.5 0 0 1 16-1M4 16a8.5 8.5 0 0 0 16-1"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8v.3"/>',
 edit:'<path d="m5 15-1 5 5-1L21 7l-4-4zM14 6l4 4"/>',
 shield:'<path d="M12 2 3 5v6c0 6 6 9 9 11 3-2 9-5 9-11V5zM12 2v19"/>'
};
export const icon=(name,size=18)=>'<svg aria-hidden="true" focusable="false" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(glyphs[name]||'')+'</svg>';
