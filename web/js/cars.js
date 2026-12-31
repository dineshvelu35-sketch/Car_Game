/* The 40 cars: shapes, prices, performance, paint, wheels and assembly.
   Every car, name and badge here is made up for this game. */
(function () {
  const C = CARSHAPE;
  const B = { // base shapes, metres
    micro: { type: 'hatch', L: 3.35, W: 1.48, H: 1.45, wb: 2.2, fo: .6, wr: .27, gc: .19, hf: .76, hc: .95, b0: .93, b1: .97, hr: .96, hd: .99, zc: .4, zrf: .98, zrr: -.38, zd: -.55, rw: .7, ly0: .58, ly1: .73, ty0: .64, ty1: .86, qw: 2, rd: .07 },
    hatch: { type: 'hatch', L: 3.88, W: 1.72, H: 1.49, wb: 2.48, fo: .76, wr: .31, gc: .19, hf: .8, hc: 1.0, b0: .97, b1: 1.03, hr: 1.0, hd: 1.05, zc: .48, zrf: 1.2, zrr: -.36, zd: -.58, rw: .69, ly0: .62, ly1: .76, ty0: .7, ty1: .92, qw: 2, rd: .1, x3: .995, x4: .925 },
    sedan: { type: 'sedan', L: 4.42, W: 1.74, H: 1.46, wb: 2.6, fo: .84, wr: .315, gc: .17, hf: .77, hc: .97, b0: .94, b1: .99, hr: .98, hd: 1.0, zc: .5, zrf: 1.28, zrr: .5, zd: -.22, rw: .67, ly0: .6, ly1: .73, ty0: .72, ty1: .88, rd: .13, x3: .995, x4: .925 },
    classic: { type: 'sedan', L: 4.3, W: 1.66, H: 1.58, wb: 2.46, fo: .78, wr: .31, gc: .2, hf: .86, hc: 1.04, b0: 1.0, b1: 1.02, hr: .8, hd: 1.0, zc: .3, zrf: .82, zrr: .42, zd: -.12, rw: .66, ly0: .66, ly1: .8, ty0: .6, ty1: .74, rd: .16, rt: .1, hoodP: .5, hoodR: .07, hip: .03, hipF: .05, tf: .86, tr: .84, round: 1.5, cl: .2, sh: 0, chrome: 1, grille: 'tall', cw: .72, x4: .9, he: 0, te: .2 },
    van: { type: 'hatch', L: 3.55, W: 1.5, H: 1.8, wb: 2.2, fo: .66, wr: .28, gc: .2, hf: .98, hc: 1.12, b0: 1.06, b1: 1.08, hr: 1.02, hd: 1.08, zc: -.22, zrf: .36, zrr: -.55, zd: -.6, rw: .82, ly0: .68, ly1: .84, ty0: .7, ty1: .9, qw: 3, rd: .03, rc: .04, round: .6, grille: 'none', cl: 1, x4: .95, hoodP: 1, rt: .02 },
    mpv: { type: 'hatch', L: 4.55, W: 1.8, H: 1.74, wb: 2.75, fo: .82, wr: .33, gc: .2, hf: .9, hc: 1.12, b0: 1.05, b1: 1.09, hr: 1.05, hd: 1.1, zc: .38, zrf: 1.05, zrr: -.72, zd: -.84, rw: .73, ly0: .7, ly1: .84, ty0: .8, ty1: 1.0, qw: 3, rd: .06, clad: 0, chrome: 1, grille: 'tall' },
    csuv: { type: 'hatch', L: 3.99, W: 1.79, H: 1.62, wb: 2.5, fo: .76, wr: .345, gc: .24, hf: .95, hc: 1.12, b0: 1.06, b1: 1.12, hr: 1.08, hd: 1.13, zc: .5, zrf: 1.16, zrr: -.5, zd: -.66, rw: .7, ly0: .74, ly1: .88, ty0: .84, ty1: 1.0, mid: .6, qw: 3, rd: .08, clad: 1, rails: 1, x3: 1.0, x4: .94, hoodC: 1, cl: 1.2, arch: .015 },
    suv: { type: 'hatch', L: 4.66, W: 1.92, H: 1.78, wb: 2.75, fo: .86, wr: .38, gc: .25, hf: 1.04, hc: 1.21, b0: 1.15, b1: 1.2, hr: 1.16, hd: 1.21, zc: .55, zrf: 1.24, zrr: -.68, zd: -.82, rw: .72, ly0: .84, ly1: .98, ty0: .9, ty1: 1.08, mid: .66, qw: 3, rd: .06, clad: 1, rails: 1, grille: 'tall', x3: 1.0, x4: .95, hoodC: 1.2, cl: 1.3, arch: .02 },
    jeep: { type: 'hatch', L: 3.98, W: 1.82, H: 1.84, wb: 2.45, fo: .66, wr: .39, gc: .3, hf: 1.08, hc: 1.18, b0: 1.16, b1: 1.17, hr: 1.12, hd: 1.18, zc: .62, zrf: .86, zrr: -.66, zd: -.7, rw: .82, ly0: .8, ly1: 1.0, ty0: .8, ty1: 1.02, mid: .68, qw: 2, rd: .02, rc: .035, clad: 1, round: .35, x3: 1.0, x4: .975, hoodC: 2, cl: 2, sh: 1.4, he: 1.5, te: 1.5, rt: 0, spare: 1, nose: [.03, .0, .0, .01, .04], tail: [.02, 0, 0, 0, .02], doors: 2, arch: .02, flare: .03, tf: .92, tr: .98, rf: .4, cw: .9, hoodP: .9, roundlamp: 1 },
    pickup: { type: 'pickup', L: 5.1, W: 1.88, H: 1.8, wb: 3.1, fo: .88, wr: .39, gc: .27, hf: 1.08, hc: 1.2, b0: 1.14, b1: 1.16, hr: 1.16, hd: 1.18, bed: .78, zc: .55, zrf: 1.18, zrr: 1.06, zd: .98, rw: .72, ly0: .84, ly1: .99, ty0: .84, ty1: 1.06, mid: .66, rd: .04, clad: 1, grille: 'tall', x3: 1, x4: .965, hoodC: 1.2, cl: 1.2, sh: 1, arch: .02, bp: .56, te: 2 },
    coupe: { type: 'sedan', L: 4.38, W: 1.84, H: 1.34, wb: 2.6, fo: .84, wr: .34, gc: .14, hf: .7, hc: .9, b0: .88, b1: .95, hr: .97, hd: .96, zc: .62, zrf: 1.42, zrr: .62, zd: -.42, rw: .62, ly0: .56, ly1: .67, ty0: .74, ty1: .86, rd: .17, doors: 2, hip: .05, x3: 1.0, x4: .915, flare: .02, intake: 3, diff: 1, rt: .1, bp: .62, lampIn: .012 },
    super: { type: 'sedan', L: 4.45, W: 1.98, H: 1.16, wb: 2.65, fo: .93, wr: .345, gc: .1, hf: .52, hc: .76, b0: .76, b1: .86, hr: .86, hd: .88, zc: .22, zrf: 1.18, zrr: .95, zd: -.2, rw: .56, ly0: .45, ly1: .54, ty0: .68, ty1: .78, mid: .47, rd: .1, doors: 2, hip: .07, hipF: .025, x3: 1.0, x4: .9, flare: .03, grille: 'low', intake: 2, vents: 1, diff: 1, rt: .2, bp: .66, tl: 'bar', engine: 0, tailIn: .03, lampIn: .01, hoodP: .85, nose: [.0, .0, .06, .14, .3], hoodR: -.01, panel: 1, scoop: 1, blackroof: 1, round: 1.15, cl: 1.2 }
  };
  const S = (b, o) => Object.assign({}, B[b], o);
  /* price in rupees, top km/h, z = 0-100 in seconds, g = grip 0-1, t = toughness 0-1 */
  const CARS = [
    ['Chittu', 'Small hatch', 0, 122, 15.5, .50, .35, S('micro'), 0, 'red'],
    ['Maina', 'Small hatch', 180000, 130, 14.6, .52, .36, S('micro', { L: 3.45, H: 1.5, hf: .8, b1: 1.0, ly0: .62, ly1: .77, grille: 'low' }), 1, 'silver'],
    ['Raasa 57', 'Old family saloon', 240000, 126, 15, .46, .7, S('classic'), 2, 'cream'],
    ['Kutti Van', 'Microvan', 290000, 124, 14.8, .48, .45, S('van'), 0, 'white'],
    ['Bulbul', 'Hatchback', 380000, 142, 13.4, .55, .4, S('hatch', { L: 3.7, W: 1.66, wb: 2.42 }), 3, 'blue'],
    ['Titli', 'Hatchback', 460000, 148, 12.7, .57, .4, S('hatch', { H: 1.52, grille: 'low', tl: 'side', b1: 1.06, blackpillar: 1 }), 4, 'orange'],
    ['Koyal', 'Compact sedan', 560000, 154, 12.2, .57, .44, S('sedan', { L: 3.99, wb: 2.45, fo: .76, zd: -.3, H: 1.5 }), 3, 'maroon'],
    ['Kaadai', 'Tall hatch', 640000, 152, 12, .56, .48, S('hatch', { H: 1.6, W: 1.7, L: 3.7, gc: .22, clad: 1, rails: 1 }), 5, 'lime'],
    ['Hiran', 'Sedan', 780000, 166, 11.2, .6, .46, S('sedan'), 6, 'white'],
    ['Vandu', 'Hot hatch', 900000, 174, 9.9, .66, .42, S('hatch', { H: 1.45, gc: .16, wr: .325, blackroof: 1, wing: .5, vents: 1, diff: 1 }), 7, 'yellow'],
    ['Nilgai', 'Compact SUV', 1050000, 170, 10.8, .61, .6, S('csuv'), 8, 'teal'],
    ['Oorvasi MPV', 'Seven-seater', 1180000, 168, 11.2, .58, .62, S('mpv'), 9, 'silver'],
    ['Kaalai', '4x4', 1350000, 160, 11, .62, .82, S('jeep'), 10, 'olive'],
    ['Chinkara', 'Sedan', 1500000, 184, 9.8, .65, .5, S('sedan', { L: 4.6, W: 1.8, wb: 2.7, hf: .74, H: 1.44, tl: 'bar', blackpillar: 1, zrr: .4 }), 11, 'black'],
    ['Sambar', 'Compact SUV', 1680000, 178, 10, .63, .64, S('csuv', { L: 4.3, wb: 2.6, W: 1.82, tl: 'bar', blackroof: 1, ly0: .82, ly1: .9 }), 12, 'red'],
    ['Gaur', 'Pickup', 1900000, 172, 10.2, .6, .86, S('pickup'), 10, 'grey'],
    ['Kaattu Poonai', 'Coupe', 2200000, 196, 8.6, .69, .48, S('coupe', { L: 4.2 }), 13, 'blue'],
    ['Haathi', 'Big SUV', 2600000, 186, 9.4, .64, .8, S('suv'), 14, 'white'],
    ['Barasingha', 'Big sedan', 3000000, 206, 8.2, .7, .56, S('sedan', { L: 4.9, W: 1.86, wb: 2.86, H: 1.47, wr: .335, hf: .8, hc: 1.0, b0: .97, b1: 1.02, chrome: 1, grille: 'tall', fo: .86 }), 15, 'navy'],
    ['Thekku', 'Electric hatch', 3400000, 190, 6.9, .7, .5, S('hatch', { L: 4.1, wb: 2.68, W: 1.8, H: 1.52, grille: 'none', tl: 'bar', blackroof: 1, wr: .335, lampIn: .015, ly0: .7, ly1: .78 }), 12, 'mint'],
    ['Karadi', '4x4', 3900000, 184, 8.6, .67, .9, S('jeep', { L: 4.35, wb: 2.65, W: 1.9, wr: .41, H: 1.9, doors: 4, blackroof: 1 }), 14, 'sand'],
    ['Minnal', 'Electric sedan', 4600000, 222, 5.6, .73, .55, S('sedan', { L: 4.75, W: 1.88, wb: 2.9, H: 1.43, hf: .7, hc: .93, b0: .91, b1: .98, zrf: 1.3, zrr: .3, zd: -.5, fo: .8, wr: .345, grille: 'none', tl: 'bar', blackroof: 1, rd: .18, hr: 1.0, lampIn: .012 }), 16, 'pearl'],
    ['Puyal', 'Sports coupe', 5400000, 236, 5.9, .77, .5, S('coupe', { wing: .3, vents: 1 }), 17, 'orange'],
    ['Aanai', 'Luxury SUV', 6300000, 224, 6.6, .72, .78, S('suv', { L: 4.95, wb: 2.95, W: 1.98, wr: .4, H: 1.74, clad: 0, chrome: 1, tl: 'bar', rw: .7, zrr: -.6 }), 15, 'black'],
    ['Rajaali', 'Sports sedan', 7400000, 250, 4.9, .79, .56, S('sedan', { L: 4.8, W: 1.9, wb: 2.85, H: 1.42, wr: .35, hf: .75, vents: 1, diff: 1, wing: .18, grille: 'tall', blackpillar: 1, gc: .14, flare: .02, hip: .03 }), 18, 'green'],
    ['Oosi', 'Track special', 8600000, 244, 4.6, .84, .42, S('coupe', { L: 4.0, wb: 2.45, W: 1.8, H: 1.24, hf: .64, hc: .84, b0: .82, b1: .88, hr: .88, hd: .88, wing: .5, vents: 1, zrf: 1.38 }), 13, 'yellow'],
    ['Kazhugu', 'Grand tourer', 10000000, 268, 4.4, .82, .55, S('coupe', { L: 4.7, W: 1.94, wb: 2.8, H: 1.32, wr: .355, zc: .86, zrf: 1.7, zrr: .5, zd: -.42, grille: 'tall', chrome: 1, fo: .86 }), 15, 'maroon'],
    ['Karuppan', 'Performance SUV', 11800000, 262, 4.3, .8, .82, S('suv', { L: 4.85, W: 2.0, wb: 2.95, H: 1.64, wr: .41, zrr: -.35, zd: -.62, blackroof: 1, vents: 1, diff: 1, tl: 'bar', rails: 0, wing: .15, clad: 0, ly0: .88, ly1: .97 }), 18, 'black'],
    ['Sooravali', 'Sports coupe', 13800000, 284, 3.9, .86, .52, S('coupe', { L: 4.45, W: 1.9, H: 1.28, hf: .66, hc: .86, b0: .84, b1: .92, hr: .93, hd: .93, vents: 1, tl: 'bar', wing: .3, wr: .35, blackroof: 1 }), 17, 'red'],
    ['Oliyan', 'Electric GT', 16000000, 276, 3.3, .85, .58, S('coupe', { L: 4.8, W: 1.96, wb: 2.95, H: 1.36, fo: .82, grille: 'none', tl: 'bar', wr: .36, zrf: 1.4, zrr: .4, zd: -.55, doors: 4, blackroof: 1, rd: .2 }), 16, 'teal'],
    ['Siruthai', 'Supercar', 19000000, 302, 3.4, .9, .5, S('super'), 19, 'orange'],
    ['Naagam', 'Supercar', 22500000, 310, 3.3, .91, .5, S('super', { L: 4.6, hf: .54, ly0: .47, ly1: .53, vents: 0, intake: 3, hip: .09, wing: .16, blackroof: 0 }), 20, 'green'],
    ['Ther', 'Rally legend', 26000000, 292, 3.0, .95, .8, S('hatch', { L: 4.1, W: 1.92, H: 1.44, gc: .16, wr: .345, wing: .75, vents: 1, diff: 1, flare: .07, blackroof: 1, arch: .02, tl: 'bar' }), 18, 'white'],
    ['Vaal', 'Supercar', 30000000, 322, 3.0, .92, .52, S('super', { L: 4.7, W: 2.0, H: 1.13, hc: .73, b0: .73, b1: .84, wing: .22, zrr: 1.0 }), 17, 'yellow'],
    ['Idi', 'Electric hypercar', 36000000, 330, 2.4, .93, .55, S('super', { L: 4.65, W: 2.02, wb: 2.72, vents: 1, ly0: .48, ly1: .52, blackroof: 1, H: 1.18 }), 16, 'blue'],
    ['Velvi', 'Hypercar', 43000000, 340, 2.7, .95, .55, S('super', { L: 4.72, W: 2.04, H: 1.12, hf: .5, wing: .5, hip: .1 }), 20, 'red'],
    ['Karumbuli', 'Hypercar', 52000000, 352, 2.5, .96, .58, S('super', { L: 4.8, W: 2.04, H: 1.11, hf: .5, hip: .11, hipF: .045, wing: .26, zd: -.35 }), 19, 'black'],
    ['Thaavu', 'Track hypercar', 64000000, 358, 2.3, .99, .52, S('super', { L: 4.75, W: 2.06, H: 1.08, hc: .7, b0: .72, wing: .8, hipF: .05, blackroof: 1 }), 18, 'lime'],
    ['Agaayam', 'Electric hypercar', 78000000, 372, 2.0, .98, .6, S('super', { L: 4.85, W: 2.05, wb: 2.8, H: 1.12, wing: .16, zd: -.45, zrr: .85, ly0: .47, ly1: .51 }), 16, 'pearl'],
    ['Emperor E40', 'The one', 100000000, 395, 1.9, 1.0, .66, S('super', { L: 4.9, W: 2.08, wb: 2.8, H: 1.1, hf: .49, hc: .71, b0: .73, b1: .85, hip: .12, hipF: .05, wing: .34, zd: -.5 }), 20, 'gold']
  ].map((r, i) => ({ id: i, name: r[0], kind: r[1], price: r[2], top: r[3], z: r[4], grip: r[5], tough: r[6], S: r[7], wheel: r[8], paint: r[9] }));

  /* one number for how good a car is, 100 to 999, and its class letter */
  const pr = c => Math.round(100 + 899 * Math.min(1, .4 * (c.top - 120) / 275 + .3 * (15.5 - c.z) / 13.6 + .3 * (c.grip - .46) / .54));
  const cls = c => { const p = pr(c); return p < 240 ? 'E' : p < 400 ? 'D' : p < 550 ? 'C' : p < 700 ? 'B' : p < 850 ? 'A' : 'S'; };
  /* paint shop: finish = solid, metal, pearl, matte. cost = share of car price (with a floor) */
  const PAINTS = [
    ['red', 'Chilli red', 0xb0120f, 'solid', 1], ['white', 'Veshti white', 0xe9e9e4, 'solid', 1], ['cream', 'Filter coffee cream', 0xd9c79c, 'solid', 1], ['yellow', 'Taxi yellow', 0xf0a800, 'solid', 1],
    ['orange', 'Kanakambaram', 0xe04a10, 'solid', 1], ['green', 'Bus green', 0x0c5a38, 'solid', 1], ['black', 'Lamp soot black', 0x0a0b0d, 'solid', 1], ['sand', 'Thar sand', 0xa58a5e, 'solid', 1],
    ['silver', 'Eversilver', 0xb4b9be, 'metal', 2], ['grey', 'Monsoon grey', 0x4a5057, 'metal', 2], ['blue', 'Marina blue', 0x0d47a8, 'metal', 2], ['navy', 'Night duty navy', 0x0e1d3d, 'metal', 2],
    ['maroon', 'Kanchi maroon', 0x5c0a1c, 'metal', 2], ['teal', 'Kayal teal', 0x0b6a72, 'metal', 2], ['olive', 'Fauji olive', 0x4a5130, 'matte', 2], ['lime', 'Raw mango', 0x86b81a, 'metal', 2],
    ['mint', 'Elaichi mint', 0x8fc9ae, 'pearl', 3], ['pearl', 'Malligai pearl', 0xf2ede6, 'pearl', 3], ['gold', 'Temple bell gold', 0xb07a22, 'metal', 3], ['violet', 'Kathirikkai violet', 0x3b1463, 'pearl', 3],
    ['mblack', 'Matte black', 0x15161a, 'matte', 3], ['pink', 'Rose milk', 0xe2768f, 'pearl', 3]
  ].map(p => ({ id: p[0], name: p[1], hex: p[2], fin: p[3], tier: p[4] }));

  /* ---------- materials ---------- */
  const std = o => { const m = new THREE.MeshStandardMaterial(o); m.shadowSide = THREE.DoubleSide; return m; };
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  let MAT = null;
  function mats() {
    if (MAT) return MAT;
    const mesh = cv(64, 64, (g) => { g.fillStyle = '#050607'; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#3a3f44'; g.lineWidth = 5; g.beginPath(); for (let i = -64; i < 128; i += 32) { g.moveTo(i, 0); g.lineTo(i + 64, 64); g.moveTo(i + 64, 0); g.lineTo(i, 64); } g.stroke(); });
    mesh.wrapS = mesh.wrapT = THREE.RepeatWrapping; mesh.repeat.set(22, 22);
    MAT = {
      glass: std({ color: 0x1b2227, metalness: .85, roughness: .05, envMapIntensity: 1.1 }),
      lamp: std({ color: 0xc9d2d8, metalness: .75, roughness: .13, emissive: 0xfff4e0, emissiveIntensity: .12 }),
      tail: std({ color: 0x6a0408, metalness: .3, roughness: .12, emissive: 0xff0a05, emissiveIntensity: .22 }),
      grille: std({ map: mesh, metalness: .5, roughness: .45 }),
      trim: std({ color: 0x14161a, roughness: .72 }), gloss: std({ color: 0x07080a, roughness: .16, metalness: .2 }),
      chrome: std({ color: 0xd9dde0, metalness: 1, roughness: .14 }), dark: std({ color: 0x030304, roughness: 1 }),
      line: std({ color: 0x050506, roughness: .9 }), drl: std({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 1.6 }),
      rubber: std({ color: 0x131416, roughness: .86 }), rim: std({ color: 0xb9bec3, metalness: .95, roughness: .24 }), rimd: std({ color: 0x25282c, metalness: .8, roughness: .35 }),
      disc: std({ color: 0x6d7075, metalness: .9, roughness: .4 }), cal: std({ color: 0xb8140c, roughness: .4 }), parts: std({ vertexColors: true, roughness: .42, metalness: .2 })
    };
    return MAT;
  }
  function paintMat(p, hq) {
    const f = p.fin, o = { color: p.hex, metalness: f === 'metal' ? .55 : f === 'pearl' ? .25 : 0, roughness: f === 'matte' ? .62 : f === 'metal' ? .38 : .45 };
    if (!hq) { if (f !== 'matte') { o.roughness = .24; o.metalness = Math.max(.12, o.metalness * .8); } return std(o); }
    const m = new THREE.MeshPhysicalMaterial(o); m.shadowSide = THREE.DoubleSide; m.clearcoat = f === 'matte' ? .08 : 1; m.clearcoatRoughness = f === 'matte' ? .5 : .035;
    if (f === 'pearl') { m.sheen = .6; m.sheenRoughness = .4; m.sheenColor = new THREE.Color(0xbfd8ff); }
    return m;
  }

  /* ---------- merging ---------- */
  /* join plain-coloured parts into one mesh with the colour stored per point */
  function joinColours(bag, into, table) { const t = { p: [], n: [], u: [], i: [], c: [] }; for (const k of Object.keys(bag.m)) { const c = table[k]; if (!c) continue; const a = bag.m[k], s = t.p.length / 3; for (const q of ['p', 'n', 'u']) for (const v of a[q]) t[q].push(v); for (let i = 0; i < a.p.length / 3; i++) t.c.push(c[0], c[1], c[2]); for (const v of a.i) t.i.push(v + s); delete bag.m[k]; } if (t.i.length) bag.m[into] = t; }
  const hex = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
  const PARTC = { glass: hex(0x1a2026), lamp: hex(0xe6ecf0), tail: hex(0xc3121a), grille: hex(0x0c0d0f), trim: hex(0x17191c), gloss: hex(0x0a0b0d), chrome: hex(0xc4c8cc), dark: hex(0x050506), line: hex(0x0a0a0b), drl: hex(0xffffff), rubber: hex(0x151618), rim: hex(0xaeb3b8), rimd: hex(0x2a2d31), disc: hex(0x55585c), cal: hex(0xb8140c) };
  class Bag {
    constructor() { this.m = {}; }
    add(g, mat, mx) {
      const b = this.m[mat] = this.m[mat] || { p: [], n: [], u: [], i: [] };
      if (!g.attributes.normal) g.computeVertexNormals();
      const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, s = b.p.length / 3, v = new THREE.Vector3(), nm = mx ? new THREE.Matrix3().getNormalMatrix(mx) : null;
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); if (mx) v.applyMatrix4(mx); b.p.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i); if (nm) v.applyMatrix3(nm).normalize(); b.n.push(v.x, v.y, v.z); b.u.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0); }
      const flip = mx && mx.determinant() < 0; const ix = g.index ? g.index.array : [...Array(p.count).keys()];
      for (let i = 0; i < ix.length; i += 3) flip ? b.i.push(ix[i] + s, ix[i + 2] + s, ix[i + 1] + s) : b.i.push(ix[i] + s, ix[i + 1] + s, ix[i + 2] + s);
    }
    geos() {
      const o = {}; for (const k in this.m) { const b = this.m[k], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2)); if (b.c) g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3)); g.setIndex(b.i); o[k] = g; } return o;
    }
  }
  const T = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx || 1, sy || sx || 1, sz || sx || 1));

  /* ---------- wheels: axle along x, outer face towards +x ---------- */
  const WHEELS = [[8, 'steel'], [4, 'cap'], [6, 'chromecap'], [7, 'bar'], [5, 'bar'], [6, 'bar'], [5, 'y'], [10, 'bar'], [5, 'wide'], [8, 'bar'], [6, 'off'], [5, 'y'], [5, 'blade'], [6, 'y'], [6, 'wide'], [12, 'bar'], [5, 'aero'], [5, 'y'], [10, 'y'], [5, 'blade'], [7, 'y']];
  const wheelCache = {};
  function wheel(style, r, hq) {
    const key = style + '|' + r.toFixed(3) + '|' + (hq ? 1 : 0); if (wheelCache[key]) return wheelCache[key];
    const [n, kind] = WHEELS[style], bag = new Bag(), w = Math.min(.3, .15 + r * .22), seg = hq ? 40 : 18, off = kind === 'off';
    const rr = r * (off ? .62 : kind === 'steel' || kind === 'cap' || kind === 'chromecap' ? .64 : .73), hx = w / 2, Rz = T(0, 0, 0, 0, 0, -Math.PI / 2);
    const lathe = (pts, mat) => bag.add(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg), mat, Rz);
    // lathe runs along y, turned to x; order gives outward faces
    lathe([[rr, -hx * .92], [rr + .02, -hx], [r * .94, -hx], [r * .985, -hx * .8], [r, -hx * .5], [r, hx * .5], [r * .985, hx * .8], [r * .94, hx], [rr + .02, hx], [rr, hx * .92]], 'rubber');
    const rimM = kind === 'off' || style === 17 || style === 19 ? 'rimd' : 'rim';
    lathe([[rr, hx * .95], [rr * .965, hx * .97], [rr * .94, hx * .8], [rr * .9, hx * .3], [rr * .9, -hx * .9]], rimM);
    lathe([[rr * .9, -hx * .3], [0, -hx * .3]], 'dark'); lathe([[rr * .74, -hx * .02], [rr * .74, -hx * .12]], 'disc'); lathe([[0, -hx * .02], [rr * .74, -hx * .02]].reverse(), 'disc');
    if (kind === 'steel' || kind === 'cap' || kind === 'chromecap') {
      const m = kind === 'chromecap' ? 'chrome' : 'rim'; lathe([[rr * .93, hx * .62], [rr * .8, hx * .78], [rr * .5, hx * .72], [rr * .3, hx * .95], [0, hx * 1.0]], m);
      if (kind !== 'chromecap') for (let i = 0; i < n; i++) { const a = i / n * 6.283; bag.add(new THREE.CylinderGeometry(rr * .09, rr * .09, .01, 8), 'dark', T(hx * .77, Math.cos(a) * rr * .68, Math.sin(a) * rr * .68, 0, 0, Math.PI / 2)); }
    } else {
      const spoke = (a0, a1, wa, wb, x0, x1, th) => { // hub -> rim bar
        const r0 = rr * .16, r1 = rr * .95, P = [], pt = (a, rad, wd, x) => { const c = Math.cos(a), s = Math.sin(a); return [[x, c * rad - s * wd, s * rad + c * wd], [x, c * rad + s * wd, s * rad - c * wd]]; };
        const st = 4, v = []; for (let i = 0; i <= st; i++) { const t = i / st, a = a0 + (a1 - a0) * t, x = x0 + (x1 - x0) * Math.pow(t, 1.6), wd = wa + (wb - wa) * t, rad = r0 + (r1 - r0) * t; const f = pt(a, rad, wd * .72, x), b = pt(a, rad, wd, x - th); v.push(b[0], f[0], f[1], b[1]); }
        const pos = [], ix = []; for (const q of v) pos.push(...q);
        for (let i = 0; i < st; i++) for (let k = 0; k < 3; k++) { const a = i * 4 + k, b = a + 4; ix.push(a, a + 1, b, a + 1, b + 1, b); }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); const gg = g.toNonIndexed(); gg.computeVertexNormals(); bag.add(gg, rimM);
      };
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2, u = rr / n;
        if (kind === 'bar') spoke(a, a, u * .8, u * .62, hx * .62, hx * .86, .03);
        else if (kind === 'wide' || kind === 'off') spoke(a, a, u * 1.2, u * 1.5, hx * .5, hx * .8, .04);
        else if (kind === 'y') { spoke(a, a + 1.05 / n, u * .62, u * .42, hx * .58, hx * .9, .03); spoke(a, a - 1.05 / n, u * .62, u * .42, hx * .58, hx * .9, .03); }
        else if (kind === 'blade') spoke(a, a + .42, u * .9, u * 1.0, hx * .55, hx * .9, .03);
        else if (kind === 'aero') spoke(a, a + .12, u * 1.3, u * 2.5, hx * .7, hx * .9, .02);
      }
      lathe([[rr * .95, hx * .72], [rr * .2, hx * .72]].slice(0, 0).concat([[rr * .24, hx * .4], [rr * .22, hx * .66], [rr * .1, hx * .74], [0, hx * .74]]), rimM);
    }
    if (hq) bag.add(new THREE.BoxGeometry(hx * .3, rr * .3, rr * .5), 'cal', T(hx * .02, rr * .62, 0));
    joinColours(bag, 'parts', hq ? { rubber: PARTC.rubber, dark: PARTC.dark, disc: PARTC.disc, cal: PARTC.cal } : PARTC);
    const g = new THREE.Group(), M = mats(), ge = bag.geos(); g.userData.w = w;
    for (const k in ge) { const m = new THREE.Mesh(ge[k], M[k]); m.castShadow = k === 'rubber' || k === 'parts'; g.add(m); }
    return wheelCache[key] = g;
  }

  /* ---------- number plate ---------- */
  const STATES = ['TN', 'KL', 'KA', 'MH', 'DL', 'AP', 'PB', 'RJ'];
  const plates = {}; function plateTex(txt) { return plates[txt] || (plates[txt] = cv(256, 64, (g, w, h) => { g.fillStyle = '#f4f4f0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#111'; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = '#111'; g.font = '700 40px Khand, Arial Narrow, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 3); })); }

  /* ---------- assembly ---------- */
  const bodyCache = {};
  function bodyGeo(car, lod) {
    const key = car.id + '|' + lod; if (bodyCache[key]) return bodyCache[key];
    const S = car.S, m0 = C.cage(S), info = m0.info; let m = m0; for (let i = 0; i < lod; i++) m = m.subdivide();
    const order = ['paint', 'glass', 'lamp', 'tail', 'grille', 'trim', 'gloss', 'chrome', 'dark'], bag = new Bag();
    const g = C.toGeometry(m, order), nm = g.userData.mats;
    g.groups.forEach((gr, i) => { const s = new THREE.BufferGeometry(); s.setAttribute('position', g.attributes.position); s.setAttribute('normal', g.attributes.normal); s.setAttribute('uv', g.attributes.uv); s.setIndex([...g.index.array.slice(gr.start, gr.start + gr.count)]); compact(s); bag.add(s, nm[i]); });
    bag.add(C.lineRibbon(m, lod > 1 ? .0035 : .005), 'line');
    const near = (y, z, xmin) => { let b = null, d = 9; for (const v of m.V) if (v[0] > (xmin || .55) * info.hw) { const q = Math.hypot(v[1] - y, v[2] - z); if (q < d) { d = q; b = v; } } return b; };
    const both = (geo, mat, mx) => { bag.add(geo, mat, mx); bag.add(geo, mat, new THREE.Matrix4().makeScale(-1, 1, 1).multiply(mx)); };
    /* floor, so you never see through */
    bag.add(new THREE.BoxGeometry(info.hw * 1.5, .12, S.L * .8), 'dark', T(0, S.gc + .1, (info.zf + info.zr) / 2)); bag.add(new THREE.BoxGeometry(info.hw * 1.05, S.hf * .5, S.L * .86), 'dark', T(0, S.hf * .5, (info.zf + info.zr) / 2));
    /* mirrors, handles */
    const mz = info.zc - .28, by = info.belt(mz); const mp = near(by + .05, mz, .7);
    const mc = S.chrome ? 'chrome' : S.blackroof ? 'gloss' : 'paint';
    both(new THREE.SphereGeometry(1, lod > 1 ? 14 : 8, lod > 1 ? 10 : 6), mc, T(mp[0] + .13, by + .1, mz, 0, .15, 0, .095, .062, .055)); both(new THREE.BoxGeometry(.12, .02, .04), 'trim', T(mp[0] + .05, by + .055, mz, 0, 0, .3));
    both(new THREE.PlaneGeometry(.13, .08), 'chrome', T(mp[0] + .132, by + .1, mz - .056, 0, Math.PI, 0));
    const hy = info.belt(0) - .12; for (const z of S.doors === 2 ? [info.D1 + .02] : [info.D1 + .12, info.D2 + .14]) { const p = near(hy, z); both(new THREE.CapsuleGeometry(.011, .13, 3, 6), S.chrome ? 'chrome' : 'paint', T(p[0] + .014, hy, z, Math.PI / 2, 0, 0)); }
    /* lamps */
    const lb = C.groupBox(m, 'lamp_L') || C.groupBox(m, 'lamp_R');
    if (lb) {
      const cx = Math.abs(lb.c[0]), dz = (lb.mx[2] - lb.mn[2]), h = lb.mx[1] - lb.mn[1];
      const cand = m.F.filter(f => f.g === 'lamp_L' || f.g === 'lamp_R').map(f => { let c = [0, 0, 0]; for (const i of f.v) c = C.add(c, m.V[i]); return C.mul(c, 1 / f.v.length); }).filter(c => c[0] > 0);
      const at = (t) => { const x0 = Math.min(...cand.map(c => c[0])), x1 = Math.max(...cand.map(c => c[0])); const x = x0 + (x1 - x0) * t; let b = null, d = 9; for (const c of cand) { const q = Math.abs(c[0] - x) + Math.abs(c[1] - lb.c[1]) * 1.4; if (q < d) { d = q; b = c; } } return b; };
      if (S.roundlamp || car.id === 2) { const p = at(.42), r = Math.min(.12, h * .62); both(new THREE.SphereGeometry(r, 18, 12), 'lamp', T(p[0], p[1], p[2] - r * .55)); both(new THREE.TorusGeometry(r * 1.02, r * .13, 8, 24), 'chrome', T(p[0], p[1], p[2] + .005)); }
      else for (const t of h > .085 ? [.28, .62] : [.3]) { const p = at(t), r = Math.min(.05, h * .33); both(new THREE.SphereGeometry(r, 12, 8), 'chrome', T(p[0], p[1], p[2] - r * .35)); both(new THREE.SphereGeometry(r * .7, 10, 8), 'drl', T(p[0], p[1], p[2] - r * .05)); }
    }
    if (lod > 0) { const pl = C.lineRibbon(m, .03, 'pillar'); if (pl.index.count) bag.add(pl, 'gloss'); if (car.price > 700000 && !S.roundlamp) { const dr = C.lineRibbon(m, .007, 'drl'); if (dr.index.count) bag.add(dr, 'drl'); } }
    /* exhausts, rails, wing, spare, scoops, badge */
    if (!/Electric/.test(car.kind)) { const tw = S.diff ? .3 : .52, ex = new THREE.CylinderGeometry(.04, .04, .12, 12, 1, true); both(ex, 'chrome', T(info.hw * tw, S.gc + .09, info.zr + .05, Math.PI / 2, 0, 0)); both(new THREE.CircleGeometry(.038, 12), 'dark', T(info.hw * tw, S.gc + .09, info.zr + .02, 0, Math.PI, 0)); }
    if (S.rails) { const rx = info.hw * S.rw * .93, rp = z => { let b = null, d = 9; for (const v of m.V) if (v[0] > 0 && v[1] > S.H - .22) { const q = Math.abs(v[0] - rx) * 2 + Math.abs(v[2] - z); if (q < d) { d = q; b = v; } } return b; };
      const z0 = info.zrf - .22, z1 = info.zrr + .14, pts = [0, .06, .3, .5, .7, .94, 1].map((t, i) => { const z = z0 + (z1 - z0) * t, p = rp(z); return new THREE.Vector3(rx, p[1] + (i === 0 || i === 6 ? -.005 : .045), z); }); both(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, .013, 6), S.blackroof ? 'gloss' : 'chrome', new THREE.Matrix4()); }
    if (S.wing) {
      const w = S.wing, z = S.type === 'hatch' ? info.zrr + .02 : info.zr + .16, y0 = S.type === 'hatch' ? S.H - (S.rd || .06) - .01 : S.hr, h = S.type === 'hatch' ? .03 + w * .12 : .05 + w * .36, span = info.hw * (1.45 + w * .35);
      const sh = new THREE.Shape(); sh.moveTo(-.14 - w * .06, 0); sh.quadraticCurveTo(-.05, .045, .14, .012); sh.lineTo(.14, 0); sh.quadraticCurveTo(0, .012, -.14 - w * .06, 0);
      const wg = new THREE.ExtrudeGeometry(sh, { depth: span, bevelEnabled: false, curveSegments: 6 }); bag.add(wg, w > .35 ? 'gloss' : 'paint', T(-span / 2, y0 + h, z, 0, Math.PI / 2, 0).multiply(T(0, 0, 0, 0, 0, .12)));
      both(new THREE.BoxGeometry(.02, h + .03, .14), 'gloss', T(span * (w > .35 ? .3 : .42), y0 + h / 2, z)); if (w > .35) both(new THREE.BoxGeometry(.012, .13, .34), 'gloss', T(span / 2, y0 + h, z));
    }
    if (S.spare) { const wm = wheel(car.wheel, S.wr * .96, true); for (const c of wm.children) bag.add(c.geometry, c.material === mats().parts ? 'rubber' : 'rim', T(0, S.ty0 + .1, info.zr - .1, 0, Math.PI / 2, 0)); bag.add(new THREE.BoxGeometry(info.hw * 1.7, .13, .14), 'trim', T(0, S.gc + .13, info.zr - .04)); bag.add(new THREE.BoxGeometry(info.hw * 1.7, .14, .16), 'trim', T(0, S.gc + .16, info.zf + .05)); }
    if (S.type === 'pickup') { const bar = new THREE.CatmullRomCurve3([[.8, .95], [.8, S.H - .12], [.72, S.H - .06], [0, S.H - .05], [-.72, S.H - .06], [-.8, S.H - .12], [-.8, .95]].map(p => new THREE.Vector3(p[0], p[1], info.zd - .3))); bag.add(new THREE.TubeGeometry(bar, 30, .032, 8), 'chrome'); }
    if (S.scoop) both(new THREE.BoxGeometry(.05, .16, .34), 'gloss', T(info.hw * .965, S.mid + .16, info.D2 + .02, 0, -.12, 0));
    const badge = (z, y, ry) => bag.add(new THREE.CylinderGeometry(.045, .045, .012, 20), 'chrome', T(0, y, z, Math.PI / 2, 0, 0)); const surf = (y, front) => { let b = front ? -9 : 9; for (const v of m.V) if (Math.abs(v[0]) < .06 && Math.abs(v[1] - y) < .04) b = front ? Math.max(b, v[2]) : Math.min(b, v[2]); return b; };
    const fyb = S.grille === 'none' || S.grille === 'low' ? lerp3(S.ly1, S.hf, .3) : (S.ly0 + S.ly1) / 2; badge(surf(fyb, true) + .006, fyb); badge(surf(S.ty1 + .04, false) - .006, S.ty1 + .03);
    joinColours(bag, 'parts', lod < 2 ? PARTC : { trim: PARTC.trim, dark: PARTC.dark, line: PARTC.line });
    const out = { geos: bag.geos(), info, S, pf: [S.ly0 - .17, surf(S.ly0 - .17, true)], pr: [S.tl === 'bar' ? S.ty0 - .13 : (S.ty0 + S.ty1) / 2 - .02, 0] }; if (S.grille === 'tall') out.pf[0] = S.gc + .14, out.pf[1] = surf(out.pf[0], true); out.pr[1] = surf(out.pr[0], false);
    let tri = 0; for (const k in out.geos) tri += out.geos[k].index.count / 3; out.tri = tri;
    return bodyCache[key] = out;
  }
  const lerp3 = (a, b, t) => a + (b - a) * t;
  function compact(g) { const ix = g.index.array, map = new Map(), at = ['position', 'normal', 'uv'].map(k => [k, g.attributes[k], []]), ni = []; for (const i of ix) { let k = map.get(i); if (k === undefined) { k = map.size; map.set(i, k); for (const [, a, o] of at) for (let c = 0; c < a.itemSize; c++) o.push(a.array[i * a.itemSize + c]); } ni.push(k); } for (const [k, a, o] of at) g.setAttribute(k, new THREE.Float32BufferAttribute(o, a.itemSize)); g.setIndex(ni); }

  function build(id, opt) {
    opt = opt || {}; const car = CARS[id], lod = opt.lod == null ? 2 : opt.lod, hq = !!opt.hq, bg = bodyGeo(car, lod), M = mats(), g = new THREE.Group(), body = new THREE.Group();
    const pm = paintMat(PAINTS.find(p => p.id === (opt.paint || car.paint)), hq), tail = opt.own ? M.tail.clone() : M.tail, lamp = opt.own ? M.lamp.clone() : M.lamp;
    for (const k in bg.geos) { const m = new THREE.Mesh(bg.geos[k], k === 'paint' ? pm : k === 'tail' ? tail : k === 'lamp' ? lamp : M[k]); m.castShadow = k === 'paint' || k === 'glass' || k === 'trim' || k === 'dark' || k === 'parts'; m.name = k; body.add(m); }
    if (lod > 1) { const txt = opt.plate || STATES[id % 8] + ' 00 ' + car.name[0].toUpperCase() + 'R ' + String(1000 + id * 137).slice(-4), pt = new THREE.MeshStandardMaterial({ map: plateTex(txt), roughness: .5 }), pg = new THREE.PlaneGeometry(.46, .115); const a = new THREE.Mesh(pg, pt); a.position.set(0, bg.pf[0], bg.pf[1] + .012); body.add(a); const b = new THREE.Mesh(pg, pt); b.position.set(0, bg.pr[0], bg.pr[1] - .012); b.rotation.y = Math.PI; body.add(b); }
    g.add(body); const S = car.S, wh = [], W = wheel(car.wheel, S.wr, lod > 1);
    for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const st = new THREE.Group(), sp = new THREE.Group(), w = W.clone(); if (sx < 0) w.rotation.y = Math.PI; sp.add(w); st.add(sp); st.position.set(sx * (bg.info.hw - W.userData.w / 2 - .02 + (S.flare > .025 ? .02 : 0)), S.wr, sz * S.wb / 2); g.add(st); wh.push({ st, sp, front: sz > 0 }); }
    g.userData = { car, body, wheels: wh, paint: pm, tail, lamp, half: [bg.info.hw, S.L / 2], info: bg.info, zmid: (bg.info.zf + bg.info.zr) / 2, tri: bg.tri };
    return g;
  }
  window.CARS = CARS; window.PAINTS = PAINTS; window.CARKIT = { build, mats, paintMat, Bag, joinColours, hex, PARTC, pr, cls, T, cv, wheel, std };
})();
