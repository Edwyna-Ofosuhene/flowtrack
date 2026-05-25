// flowtrack/data.jsx — Sample data + helpers for FlowTrack prototype.
// Halls per user spec: Hall 7 (owner's base), Africa Hall.

const FT_HALLS = {
  hall7: {
    id: 'hall7',
    name: 'Hall 7',
    floors: 4,
    roomsPerFloor: 10, // 7-1-01 .. 7-4-10
    fmtRoom: (floor, room) => `7-${floor}-${String(room).padStart(2, '0')}`,
  },
  africa: {
    id: 'africa',
    name: 'Africa Hall',
    floors: 3,
    roomsPerFloor: 12,
    fmtRoom: (floor, room) => `AH-${floor}-${String(room).padStart(2, '0')}`,
  },
};

// Today is treated as Thursday in the demo so the Sunday-queue has tension
// (3 days to drop-off) and depletion ages map nicely to the 7-10 day window.
const FT_TODAY = new Date('2026-05-21T09:00:00');

const daysAgo = (n) => {
  const d = new Date(FT_TODAY);
  d.setDate(d.getDate() - n);
  return d.toISOString();
};

const FT_CUSTOMERS = [
  // High-depletion risk (day 7-10) — surface to top of action queue.
  { id: 'c01', name: 'Ama Boateng',        phone: '+233 24 118 4471', hall: 'africa', floor: 2, room: 5,
    lastSold: daysAgo(9), lastBags: 1, totalBags: 14, joined: '2026-01-12' },
  { id: 'c02', name: 'Kwesi Mensah',       phone: '+233 55 902 3318', hall: 'hall7',  floor: 3, room: 7,
    lastSold: daysAgo(8), lastBags: 1, totalBags: 22, joined: '2025-11-04' },
  { id: 'c03', name: 'Selasi Adjetey',     phone: '+233 20 884 6612', hall: 'hall7',  floor: 1, room: 4,
    lastSold: daysAgo(10), lastBags: 2, totalBags: 31, joined: '2025-10-21' },
  { id: 'c04', name: 'Nana Yaa Owusu',     phone: '+233 24 770 2299', hall: 'africa', floor: 3, room: 11,
    lastSold: daysAgo(7), lastBags: 1, totalBags: 9,  joined: '2026-02-09' },
  // Medium (day 4-6)
  { id: 'c05', name: 'Bismark Asare',      phone: '+233 27 553 9081', hall: 'hall7',  floor: 4, room: 2,
    lastSold: daysAgo(5), lastBags: 2, totalBags: 18, joined: '2025-12-02' },
  { id: 'c06', name: 'Esi Quartey',        phone: '+233 50 411 7762', hall: 'hall7',  floor: 2, room: 9,
    lastSold: daysAgo(4), lastBags: 1, totalBags: 6,  joined: '2026-03-18' },
  // Recent (day 0-3)
  { id: 'c07', name: 'Yaw Dankwa',         phone: '+233 24 005 1188', hall: 'africa', floor: 1, room: 7,
    lastSold: daysAgo(2), lastBags: 1, totalBags: 11, joined: '2026-01-27' },
  { id: 'c08', name: 'Akosua Nyamekye',    phone: '+233 55 661 0420', hall: 'hall7',  floor: 1, room: 8,
    lastSold: daysAgo(1), lastBags: 2, totalBags: 27, joined: '2025-09-15' },
  { id: 'c09', name: 'Kojo Pinamang',      phone: '+233 20 119 3367', hall: 'hall7',  floor: 4, room: 6,
    lastSold: daysAgo(6), lastBags: 1, totalBags: 8,  joined: '2026-02-22' },
  { id: 'c10', name: 'Mavis Tetteh',       phone: '+233 27 884 5520', hall: 'africa', floor: 2, room: 10,
    lastSold: daysAgo(3), lastBags: 1, totalBags: 5,  joined: '2026-03-30' },
];

// Pre-sales queue for the next Sunday batch (target = 50 bags).
// payment: 'preorder' (paid now) | 'on-delivery' (paid on handoff)
// delivered: true once the bags are physically handed over (also flips paid=true
// for on-delivery orders since that's when payment changes hands).
const FT_PRESALES = [
  { id: 'p1', customerId: 'c03', bags: 2, queuedAt: daysAgo(1), payment: 'preorder',    paid: true,  delivered: false, note: 'Wants delivery before noon Sun.' },
  { id: 'p2', customerId: 'c01', bags: 1, queuedAt: daysAgo(1), payment: 'on-delivery', paid: false, delivered: false },
  { id: 'p3', customerId: 'c02', bags: 2, queuedAt: daysAgo(1), payment: 'preorder',    paid: true,  delivered: false },
  { id: 'p4', customerId: 'c04', bags: 1, queuedAt: daysAgo(0), payment: 'on-delivery', paid: false, delivered: false },
  { id: 'p5', customerId: 'c08', bags: 2, queuedAt: daysAgo(0), payment: 'preorder',    paid: true,  delivered: false, note: 'Roommate will be in.' },
  { id: 'p6', customerId: 'c05', bags: 2, queuedAt: daysAgo(0), payment: 'on-delivery', paid: false, delivered: false },
  { id: 'p7', customerId: 'c09', bags: 1, queuedAt: daysAgo(0), payment: 'preorder',    paid: true,  delivered: false },
  { id: 'p8', customerId: 'c06', bags: 3, queuedAt: daysAgo(0), payment: 'on-delivery', paid: false, delivered: false },
  { id: 'p9', customerId: 'c07', bags: 2, queuedAt: daysAgo(0), payment: 'preorder',    paid: true,  delivered: false },
  { id: 'p10', customerId: 'c10', bags: 1, queuedAt: daysAgo(0), payment: 'on-delivery', paid: false, delivered: false },
];

const FT_PRESALES_TARGET = 50;

const FT_STOCK = {
  hall7:  { onHand: 24, lastDelivery: '2026-05-19' },
  africa: { onHand: 14, lastDelivery: '2026-05-19' },
  reorderThreshold: 10,
};

// Inventory log — each entry is a tricycle drop or top-up. Sorted newest first.
const FT_INVENTORY_LOG = [
  { id: 'inv3', hall: 'hall7',  bags: 30, date: '2026-05-19', source: 'Voltic depot — Asafo',  unitCost: 7, notes: 'Tricycle drop · afternoon' },
  { id: 'inv2', hall: 'africa', bags: 20, date: '2026-05-19', source: 'Voltic depot — Asafo',  unitCost: 7, notes: 'Same trip' },
  { id: 'inv1', hall: 'hall7',  bags: 25, date: '2026-05-12', source: 'Special Ice — backup', unitCost: 7, notes: '' },
];

// Weekly trend — bags sold by day (Mon-Sun). Thursday (today) is index 3.
const FT_WEEK_TREND = [
  { label: 'M', bags: 6  },
  { label: 'T', bags: 9  },
  { label: 'W', bags: 7  },
  { label: 'T', bags: 11, today: true },
  { label: 'F', bags: 0  },
  { label: 'S', bags: 0  },
  { label: 'S', bags: 0  },
];

const FT_CREW = [
  { id: 'r1', name: 'Kwabena',  initials: 'K',  thisWeekBags: 7 },
  { id: 'r2', name: 'Solomon',  initials: 'S',  thisWeekBags: 5 },
  { id: 'r3', name: 'Owner',    initials: 'YO', thisWeekBags: 3, isOwner: true },
];

const FT_PAYOUT_RATE = 2; // GHS per crew-delivered bag
const FT_BASE_COST = 7;    // GHS per bag (wholesale)
const FT_RETAIL_PRICE = 13; // GHS per bag (self / crew-delivered — includes delivery)
const FT_PICKUP_PRICE = 11; // GHS per bag (room pickup — no delivery fee)

// Price for a given delivery mode.
function ftPriceFor(delivery) {
  return delivery === 'pickup' ? FT_PICKUP_PRICE : FT_RETAIL_PRICE;
}

// Helpers ────────────────────────────────────────────────────────────────────

function ftFmtRoom(c) {
  return FT_HALLS[c.hall].fmtRoom(c.floor, c.room);
}

function ftHallName(id) { return FT_HALLS[id].name; }

function ftDaysSince(iso) {
  const ms = FT_TODAY.getTime() - new Date(iso).getTime();
  return Math.max(0, Math.floor(ms / 86400000));
}

function ftRiskLevel(c) {
  const d = ftDaysSince(c.lastSold);
  if (d >= 7) return 'high';
  if (d >= 4) return 'medium';
  return 'low';
}

function ftCedi(n) {
  return 'GHS ' + Number(n).toLocaleString('en-GH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function ftInitials(name) {
  return name.split(/\s+/).map(p => p[0]).slice(0, 2).join('').toUpperCase();
}

function ftWhatsAppPreview(c, bags = 1) {
  return `Hey ${c.name.split(' ')[0]}! 👋 Quick check — running low on Flow Mineral Water? I've got fresh bags in stock and ${bags === 1 ? 'a bag' : `${bags} bags`} reserved for ${ftFmtRoom(c)} if you want me to drop them by today.`;
}

Object.assign(window, {
  FT_HALLS, FT_TODAY, FT_CUSTOMERS, FT_PRESALES, FT_PRESALES_TARGET,
  FT_STOCK, FT_INVENTORY_LOG, FT_WEEK_TREND, FT_CREW,
  FT_PAYOUT_RATE, FT_BASE_COST, FT_RETAIL_PRICE, FT_PICKUP_PRICE, ftPriceFor,
  ftFmtRoom, ftHallName, ftDaysSince, ftRiskLevel, ftCedi, ftInitials, ftWhatsAppPreview,
});
