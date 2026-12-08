# VoxelCraft — 3D voxel sandbox (HTML / CSS / JS + three.js)

## Ishga tushirish / How to launch
Variant 1 (eng oson): `index.html` faylini brauzerda (Chrome / Edge / Firefox / Safari) ikki marta bosib oching.
Variant 2 (tavsiya): papkada lokal server ishga tushiring, so'ng http://localhost:8000 ni oching:

    python3 -m http.server 8000      # yoki: npx serve .

three.js (r128) `js/lib/three.min.js` ichida — internet shart emas.

## Fayllar
index.html · css/style.css · css/responsive.css · js/blocks.js · js/world.js · js/inventory.js ·
js/crafting.js · js/save-system.js · js/player.js · js/controls.js · js/main.js · js/lib/three.min.js

## Boshqaruv
Kompyuter: WASD harakat, Space sakrash, Shift yugurish (uchayotganda pastga), sichqoncha qarash,
chap tugma ushlab turish — qazish, o'ng tugma — blok qo'yish, 1–9 / g'ildirak — hotbar,
E — inventar va crafting, Esc — pauza, F yoki Space×2 — uchish (Creative).
Telefon: chap joystick, o'ng tomonni sudrab qarash, ▲ sakrash, ⛏ qazish (ushlab turing), ▣ qo'yish,
🎒 inventar, ☰ menyu, Run, ✈/▼ uchish (Creative).
Saqlash: pauza menyusida Save / Load; o'yin har 30 soniyada va chiqishda avtomatik saqlanadi (localStorage).
