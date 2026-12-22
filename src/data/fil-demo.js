/* ==========================================================================
   FIL — sample project (all numbers are fictional)
   Coordinates are km on a schematic 10 × 7 km map, not real addresses.
   Money is in UZS per month unless noted. Text is [en, uz, ru].
   ========================================================================== */
const MLN = 1e6;

const FIL_PROJECT = {
  company: 'Demo Retail Group',
  what: ['Apparel for women and children', 'Ayollar va bolalar kiyimi', 'Женская и детская одежда'],
  city: ['Bukhara', 'Buxoro', 'Бухара'],
  audience: ['Women aged 23–45', '23–45 yoshli ayollar', 'Женщины 23–45 лет'],
  audienceShare: 0.17, // share of residents, sample assumption
  margin: 38 // gross margin, %
};

const MAP = { w: 10, h: 7, cell: 0.5 };
// Population centres: x, y, spread (km), people per km² at the centre
const POP = [[4.8, 3.3, 1.25, 8600], [2.3, 2.1, 0.95, 6400], [7.1, 2.0, 0.9, 7000], [6.6, 5.0, 1.0, 6100], [2.9, 5.2, 0.85, 4300], [8.8, 3.9, 0.7, 2600]];
const ROADS = ['M-20 340 C200 300 340 350 480 330 S820 300 1020 350', 'M470 -20 C490 160 450 260 480 330 S560 560 540 720', 'M-20 130 C180 190 300 160 470 190 S800 160 1020 110', 'M120 720 C230 560 300 540 520 520 S820 540 1020 600', 'M720 -20 C700 140 730 260 700 330 S660 560 700 720'];

const BRANCHES = [
  { id: 'b1', name: ['Branch 1 · Centre', '1-filial · Markaz', 'Филиал 1 · Центр'], x: 4.7, y: 3.5, area: 520, access: 88, rev: 760 * MLN, profit: 141 * MLN, buyers: 3350 },
  { id: 'b2', name: ['Branch 2 · West', '2-filial · Gʻarb', 'Филиал 2 · Запад'], x: 2.1, y: 2.4, area: 430, access: 70, rev: 498 * MLN, profit: 68 * MLN, buyers: 2380 },
  { id: 'b3', name: ['Branch 3 · South', '3-filial · Janub', 'Филиал 3 · Юг'], x: 6.3, y: 5.4, area: 480, access: 64, rev: 505 * MLN, profit: 57 * MLN, buyers: 2460 },
  { id: 'b4', name: ['Branch 4 · Kogon', '4-filial · Kogon', 'Филиал 4 · Каган'], far: ['Kogon, outside the map', 'Kogon, xaritadan tashqarida', 'Каган, вне карты'], area: 360, access: 58, people: 24000, rivals: 2, rev: 322 * MLN, profit: 28 * MLN, buyers: 1690 },
  { id: 'b5', name: ['Branch 5 · Gijduvan', '5-filial · Gʻijduvon', 'Филиал 5 · Гиждуван'], far: ['Gijduvan, outside the map', 'Gʻijduvon, xaritadan tashqarida', 'Гиждуван, вне карты'], area: 340, access: 66, people: 28500, rivals: 2, rev: 361 * MLN, profit: 45 * MLN, buyers: 1840 }
];

// rent = whole shop per month; access = 0–100 (road, parking, stops)
const SITES = [
  { id: 'n1', x: 7.2, y: 2.2, area: 450, access: 84, rent: 34 * MLN },
  { id: 'n2', x: 5.4, y: 2.9, area: 420, access: 90, rent: 58 * MLN },
  { id: 'n3', x: 2.6, y: 1.6, area: 460, access: 72, rent: 30 * MLN },
  { id: 'n4', x: 6.8, y: 4.4, area: 430, access: 68, rent: 31 * MLN },
  { id: 'n5', x: 3.1, y: 5.0, area: 400, access: 61, rent: 19 * MLN },
  { id: 'n6', x: 8.7, y: 3.7, area: 380, access: 55, rent: 16 * MLN },
  { id: 'n7', x: 3.9, y: 3.9, area: 500, access: 78, rent: 52 * MLN },
  { id: 'n8', x: 7.7, y: 1.3, area: 480, access: 74, rent: 27 * MLN },
  { id: 'n9', x: 5.6, y: 5.9, area: 420, access: 59, rent: 22 * MLN },
  { id: 'n10', x: 1.2, y: 3.6, area: 390, access: 52, rent: 14 * MLN }
].map((s, i) => ({ ...s, name: [`Site ${i + 1}`, `${i + 1}-nomzod`, `Место ${i + 1}`] }));

const RIVALS = [[4.4, 3.1], [5.1, 3.2], [5.0, 2.7], [4.3, 3.7], [5.7, 3.3], [3.8, 3.5], [2.4, 2.0], [1.8, 2.6], [3.0, 1.9], [6.9, 1.8], [6.4, 4.8], [7.0, 4.7], [6.9, 5.6], [3.3, 5.5], [8.0, 2.4]];

export { MLN, FIL_PROJECT, MAP, POP, ROADS, BRANCHES, SITES, RIVALS };
