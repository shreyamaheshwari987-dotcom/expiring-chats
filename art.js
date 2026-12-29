// art.js: every icon and "photo" in the prototype is drawn here as SVG.
// Nothing in this file affects how the app behaves, so it's a safe place to play.

const ICONS = {
  back: '<path d="M15 4l-8 8 8 8"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  dots: '<g fill="currentColor" stroke="none"><circle cx="6" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="18" cy="12" r="1.8"/></g>',
  camera: '<path d="M4 8h3.5L9 5.5h6L16.500 8H20a1 1 0 0 1 1 1v9.500a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.300" r="3.400"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="M15.500 15.500L20 20"/>',
  check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
  hourglass: '<path d="M6.500 4h11M6.500 20h11M8 4v2.500c0 2.500 4 3.800 4 5.500s-4 3-4 5.500V20M16 4v2.500c0 2.500-4 3.800-4 5.500s4 3 4 5.500V20"/>',
  timer: '<circle cx="12" cy="13.500" r="7"/><path d="M9.500 3.500h5M12 9.500v4l2.500 1.500"/>',
  people: '<circle cx="9" cy="8.500" r="3.300"/><path d="M3 19c0-3.500 2.700-5.500 6-5.500s6 2 6 5.500M15.500 5.500a3.200 3.200 0 0 1 0 6M17.500 14c2 .7 3.500 2.400 3.500 5"/>',
  bell: '<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 1.500h-15zM10 20.500h4"/>',
  image: '<rect x="3.500" y="5" width="17" height="14" rx="2"/><circle cx="9" cy="10" r="1.500"/><path d="M4 17l5-4 3.500 2.500L16 12l4.500 4"/>',
  down: '<path d="M12 4v11M7.500 11l4.500 4.500 4.500-4.500M5 20h14"/>',
  minus: '<circle cx="12" cy="12" r="8"/><path d="M8.500 12h7"/>',
  exit: '<path d="M10 4.500h8.500v15H10M14 12H4.500M8 8.500L4.500 12 8 15.500"/>',
  lock: '<rect x="5.500" y="11" width="13" height="9" rx="2"/><path d="M8.500 11V8a3.500 3.500 0 0 1 7 0v3"/>',
  video: '<rect x="2.500" y="7" width="13" height="10" rx="2.500"/><path d="M15.500 11l5.500-3v8l-5.500-3"/>',
  phone: '<path d="M5 4h3.500l1.800 4.500L8 10.200a12 12 0 0 0 5.800 5.800l1.700-2.300L20 15.500V19a1.500 1.500 0 0 1-1.600 1.500C10.500 20 4 13.500 3.500 5.600A1.500 1.500 0 0 1 5 4z"/>',
  mic: '<rect x="9" y="3.500" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>',
  send: '<path d="M4.500 12L20 4.500 15 20l-3.500-6.500z"/>',
  restore: '<path d="M5 5v5h5M5.500 10a7.500 7.500 0 1 1-1 5"/>',
  calendar: '<rect x="4" y="5.500" width="16" height="14.500" rx="2"/><path d="M4 10h16M8.500 3.500v4M15.500 3.500v4"/>',
  ring: '<circle cx="12" cy="12" r="8" stroke-dasharray="3.500 2.500"/><circle cx="12" cy="12" r="3"/>',
  bubble: '<path d="M4 5h16v11.500H9L4 20z"/>',
  gear: '<circle cx="12" cy="12" r="3.500"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M18.400 5.600l-2.100 2.100M7.700 16.300l-2.100 2.100"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
};
const icon = (name, size = 24) =>
  `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

// Little illustrated "photos". Each one is a sky, some land, and one subject.
let gid = 0;
const pine = (x, y, h, c) =>
  `<path fill="${c}" d="M${x} ${y - h}l${h * .2} ${h * .36}h-${h * .09}l${h * .17} ${h * .3}h-${h * .1}l${h * .16} ${h * .34}h-${h * .68}l${h * .16}-${h * .34}h-${h * .1}l${h * .17}-${h * .3}h-${h * .09}z"/>`;
const peaks = (c, snow) =>
  `<path fill="${c}" d="M0 118L38 70l22 24 40-54 34 44 22-22 44 50v30H0z"/>` +
  (snow ? `<path fill="${snow}" d="M100 40l-17 23 9-3 8 7 8-8 10 4z"/><path fill="${snow}" d="M38 70l-10 13 7-2 5 4 7-5z"/>` : '');
const SCENES = {
  bay: ['#8fd0ec', '#e2f4fa', peaks('#5f86a3', '#fff') + '<path fill="#1c86a8" d="M0 122h200v78H0z"/><path fill="#36a9c4" d="M0 122h200v22c-60 14-120-6-200 8z"/><ellipse cx="112" cy="140" rx="24" ry="6" fill="#2f6b4a"/>' + pine(106, 139, 24, '#24563b') + pine(118, 140, 18, '#24563b') + '<path fill="#1b4a33" d="M0 200v-34c22-10 44 2 58 34z"/>' + pine(16, 178, 74, '#143c29') + pine(42, 192, 56, '#1b4a33')],
  sunset: ['#f7a35c', '#ffd9a0', '<circle cx="132" cy="104" r="18" fill="#fff1c9"/>' + peaks('#8c5a86') + '<path fill="#5a4a86" d="M0 122h200v78H0z"/><path fill="#ffc98a" d="M112 126h40v4h-40zM118 138h30v4h-30zM108 152h46v4h-46zM122 168h22v4h-22z"/><path fill="#2e2550" d="M0 200v-20l70-12 60 32z"/>'],
  trail: ['#bfe3ee', '#eef8f0', peaks('#86a99b') + '<path fill="#5d9560" d="M0 112c60-16 130 8 200-6v94H0z"/><path fill="#e8d3a4" d="M96 112c-24 26 44 34-10 88h56c26-50-46-60-38-88z"/>' + pine(30, 160, 80, '#2c6640') + pine(172, 152, 86, '#2c6640') + pine(60, 134, 44, '#3d7c4e') + pine(144, 130, 40, '#3d7c4e')],
  beach: ['#9fdcf0', '#f3fbf6', '<path fill="#2f9fbd" d="M0 92h200v60H0z"/><path fill="#f2dcae" d="M0 146c70-18 130 14 200-8v62H0z"/><path fill="#fff" opacity=".8" d="M0 143c70-18 130 14 200-8v5c-70 22-130-10-200 8z"/><path fill="#e2503f" d="M104 120a36 30 0 0 1 72 0z"/><path fill="#fff" d="M128 120a12 30 0 0 1 24 0z"/><path stroke="#7a5a3a" stroke-width="3" d="M140 118l6 58"/><rect x="84" y="170" width="44" height="12" rx="2" fill="#3f79c4"/>'],
  cabin: ['#f0b47a', '#fbe6c4', peaks('#9a86a0') + '<path fill="#6d8a63" d="M0 130c60-12 140-6 200 0v70H0z"/>' + pine(28, 170, 104, '#27503a') + pine(178, 168, 96, '#27503a') + '<path fill="#7b4a2c" d="M62 118h78v54H62z"/><path fill="#4b2c1c" d="M52 122l49-38 49 38z"/><path fill="#ffd977" d="M72 132h18v16H72zM112 132h18v16h-18z"/><path fill="#4b2c1c" d="M94 142h14v30H94z"/>'],
  fire: ['#182848', '#3b4a78', '<g fill="#fff"><circle cx="30" cy="26" r="1.500"/><circle cx="72" cy="44" r="1.500"/><circle cx="122" cy="20" r="2"/><circle cx="168" cy="40" r="1.500"/><circle cx="150" cy="66" r="1"/></g>' + pine(24, 150, 96, '#0d1a30') + pine(174, 150, 110, '#0d1a30') + pine(58, 142, 60, '#13233f') + '<path fill="#2b2333" d="M0 146h200v54H0z"/><ellipse cx="100" cy="166" rx="66" ry="20" fill="#8a4a2c"/><path fill="#ff9b3d" d="M100 104c26 30 24 58 0 62-24-4-24-28-8-40 2 6 6 6 8-22z"/><path fill="#ffe08a" d="M100 134c12 14 10 28 0 32-10-4-10-18 0-32z"/><path stroke="#5b3a25" stroke-width="8" stroke-linecap="round" d="M76 170l48-8M76 162l48 8"/>'],
  snow: ['#a9cbe8', '#eef6fc', peaks('#7f9dbd', '#fff') + '<path fill="#fff" d="M0 124c70-24 120 8 200-10v86H0z"/><path fill="#d5e4f2" d="M0 164c70-14 130 16 200-4v40H0z"/>' + pine(34, 166, 78, '#31584f') + pine(168, 158, 70, '#31584f') + '<circle cx="104" cy="164" r="18" fill="#f7fbff"/><circle cx="104" cy="138" r="13" fill="#f7fbff"/><path fill="#e2503f" d="M92 146h25v5H92z"/><path fill="#ef8b3a" d="M104 137l15 3-15 3z"/><circle cx="100" cy="134" r="1.500"/><circle cx="108" cy="134" r="1.500"/>'],
  lights: ['#53204a', '#a63d5e', '<g fill="none" stroke="#ffd98a" stroke-width="1.500"><path d="M0 24q50 40 100 0t100 0M0 56q50 40 100 0t100 0"/></g><g fill="#ffe9b0"><circle cx="25" cy="39" r="5"/><circle cx="50" cy="44" r="5"/><circle cx="75" cy="39" r="5"/><circle cx="125" cy="9" r="5"/><circle cx="25" cy="71" r="5"/><circle cx="50" cy="76" r="5"/><circle cx="75" cy="71" r="5"/><circle cx="150" cy="37" r="5"/></g><path fill="#2f1230" d="M0 160h200v40H0z"/><path fill="#c9542c" d="M66 150h68c0 24-18 32-34 32s-34-8-34-32z"/><path fill="#ffd05a" d="M100 104c14 18 14 36 0 44-14-8-14-26 0-44z"/>'],
  flowers: ['#f6c04a', '#fbe3a1', [[50, 56], [128, 44], [90, 104], [158, 112], [38, 140], [116, 164], [178, 178]].map(([x, y], i) => { const c = i % 2 ? '#e0662a' : '#f0932b'; return Array.from({ length: 10 }, (_, k) => `<ellipse cx="${x}" cy="${y - 20}" rx="10" ry="14" fill="${c}" transform="rotate(${k * 36} ${x} ${y})"/>`).join('') + `<circle cx="${x}" cy="${y}" r="15" fill="#c94f1c"/><circle cx="${x}" cy="${y}" r="8" fill="#f6b73c"/>`; }).join('')],
};
const photo = name => {
  const [a, b, body] = SCENES[name], id = 'g' + (++gid);
  return `<svg class="ph" viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Photo: ${name}"><defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset=".65" stop-color="${b}"/></linearGradient></defs><path fill="url(#${id})" d="M0 0h200v200H0z"/>${body}</svg>`;
};
const TRIP = ['bay', 'sunset', 'trail', 'cabin', 'fire', 'beach', 'snow'];
const WEDDING = ['flowers', 'lights'];
