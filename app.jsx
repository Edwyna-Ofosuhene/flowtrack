// flowtrack/app.jsx — App root, navigation, tweaks, state for customers /
// presales / per-hall stock / inventory log.

function App() {
  const [t, setTweak] = useTweaks(FT_TWEAK_DEFAULTS);
  const c = t.dark ? FT_DARK : FT_LIGHT;

  // ── state ─────────────────────────────────────────────────────────────
  const [tab, setTab] = React.useState('home');
  // sheet kinds:
  //   order        — sell now / place order
  //   addCustomer  — new or edit
  //   customer     — customer detail
  //   ledgerOrder  — focused pre-order workspace
  //   addStock     — log an inventory drop
  const [sheet, setSheet] = React.useState(null);
  const [customers, setCustomers] = React.useState(FT_CUSTOMERS);
  const [presales, setPresales] = React.useState(FT_PRESALES);
  const [stock, setStock] = React.useState({ ...FT_STOCK });
  const [inventoryLog, setInventoryLog] = React.useState(FT_INVENTORY_LOG);
  const [reorderQueue, setReorderQueue] = React.useState(null);
  const [toast, setToast] = React.useState(null);

  const presalesTotal = presales.reduce((s, p) => s + p.bags, 0);

  // ── helpers ───────────────────────────────────────────────────────────
  const openCustomer    = (id) => setSheet({ kind: 'customer', id });
  const openSell        = (id, mode = 'sell-now') => setSheet({ kind: 'order', id, mode });
  const openPlaceOrder  = (id) => setSheet({ kind: 'order', id, mode: 'place-order' });
  const openNewCust     = ()   => setSheet({ kind: 'addCustomer' });
  const openEditCust    = (id) => setSheet({ kind: 'addCustomer', id });
  const openLedgerOrder = (id) => setSheet({ kind: 'ledgerOrder', id });
  const openAddStock    = ()   => setSheet({ kind: 'addStock' });
  const closeSheet      = ()   => setSheet(null);

  const flashToast = (label, tone = 'success') => {
    setToast({ label, tone });
    setTimeout(() => setToast(null), 2400);
  };

  // Decrement stock from a specific hall.
  const decrementStock = (hall, bags) => {
    setStock(prev => ({
      ...prev,
      [hall]: { ...prev[hall], onHand: Math.max(0, (prev[hall]?.onHand ?? 0) - bags) },
    }));
  };

  // ── Sell now (immediate sale) ────────────────────────────────────────
  const handleMarkSold = ({ customerId, bags, delivery, unit }) => {
    const cust = customers.find(x => x.id === customerId);
    if (!cust) return;
    setCustomers(prev => prev.map(x => x.id === customerId
      ? { ...x, lastSold: FT_TODAY.toISOString(), lastBags: bags, totalBags: x.totalBags + bags }
      : x));
    decrementStock(cust.hall, bags);
    setSheet(null);
    flashToast(`Sold · ${bags} bag${bags>1?'s':''} @ ${ftCedi(unit)} · stock −${bags} (${ftHallName(cust.hall)})`);
  };

  // ── Place order (queue to ledger) ───────────────────────────────────
  const handlePlaceOrder = ({ customerId, bags, payment, note }) => {
    const p = {
      id: 'p' + (Date.now()).toString().slice(-6),
      customerId, bags,
      queuedAt: FT_TODAY.toISOString(),
      payment,
      paid: payment === 'preorder',
      delivered: false,
      note: note || '',
    };
    setPresales(prev => [p, ...prev]);
    setSheet(null);
    setTab('ledger');
    flashToast(`Queued · ${bags} bag${bags>1?'s':''} · ${payment === 'preorder' ? 'Paid' : 'Unpaid'}`);
  };

  // ── Save customer (+ optional initial order) ────────────────────────
  const handleSaveCustomer = ({ customer: cd, order }) => {
    const editingId = sheet?.id;
    let resolvedId = editingId;
    if (editingId) {
      setCustomers(prev => prev.map(x => x.id === editingId ? { ...x, ...cd } : x));
    } else {
      resolvedId = 'c' + (customers.length + 1).toString().padStart(2, '0');
      setCustomers(prev => [...prev, {
        id: resolvedId, ...cd, lastSold: FT_TODAY.toISOString(),
        lastBags: 0, totalBags: 0, joined: FT_TODAY.toISOString().slice(0, 10),
      }]);
    }
    if (order && order.bags > 0) {
      const p = {
        id: 'p' + (Date.now()).toString().slice(-6),
        customerId: resolvedId,
        bags: order.bags,
        queuedAt: FT_TODAY.toISOString(),
        payment: order.payment,
        paid: order.payment === 'preorder',
        delivered: false,
        note: order.note || '',
      };
      setPresales(prev => [p, ...prev]);
      setSheet(null);
      setTab('ledger');
      flashToast(`Queued · ${order.bags} bag${order.bags>1?'s':''} · ${order.payment === 'preorder' ? 'Paid' : 'Unpaid'}`);
    } else {
      setSheet(null);
      if (!editingId) {
        setTab('people');
        flashToast(`Customer saved · ${ftHallName(cd.hall)}`);
      }
    }
  };

  // ── Delete customer (admin) ─────────────────────────────────────────
  const handleDeleteCustomer = (id) => {
    setCustomers(prev => prev.filter(x => x.id !== id));
    // also drop any presales for this customer
    setPresales(prev => prev.filter(p => p.customerId !== id));
    flashToast('Customer removed from database');
  };

  // ── Pre-sale mutations ──────────────────────────────────────────────
  const patchPresale = (id, patch) => {
    setPresales(prev => prev.map(p => p.id === id ? { ...p, ...patch } : p));
  };
  const handleMarkDelivered = (presaleId) => {
    const p = presales.find(x => x.id === presaleId);
    if (!p) return;
    const cust = customers.find(x => x.id === p.customerId);
    const paid = p.payment === 'on-delivery' ? true : p.paid;
    patchPresale(presaleId, { delivered: true, paid });
    if (cust) {
      setCustomers(prev => prev.map(x => x.id === p.customerId
        ? { ...x, lastSold: FT_TODAY.toISOString(), lastBags: p.bags, totalBags: x.totalBags + p.bags }
        : x));
      decrementStock(cust.hall, p.bags);
    }
    flashToast(`Delivered · ${p.bags} bag${p.bags>1?'s':''} · stock −${p.bags}`);
  };
  const handleUndoDelivered = (presaleId) => {
    const p = presales.find(x => x.id === presaleId);
    if (!p) return;
    const cust = customers.find(x => x.id === p.customerId);
    patchPresale(presaleId, { delivered: false });
    // re-add stock
    if (cust) {
      setStock(prev => ({
        ...prev,
        [cust.hall]: { ...prev[cust.hall], onHand: (prev[cust.hall]?.onHand ?? 0) + p.bags },
      }));
    }
    flashToast('Delivery undone · stock restored');
  };
  const handleMarkPaid = (presaleId, paid) => {
    patchPresale(presaleId, { paid });
  };

  // Clear paid + delivered orders from the ledger.
  const handleClearDelivered = (hallScope) => {
    const cleared = presales.filter(p => {
      if (!(p.delivered && p.paid)) return false;
      if (hallScope === 'all') return true;
      const cust = customers.find(x => x.id === p.customerId);
      return cust && cust.hall === hallScope;
    }).length;
    setPresales(prev => prev.filter(p => {
      if (!(p.delivered && p.paid)) return true;
      if (hallScope === 'all') return false;
      const cust = customers.find(x => x.id === p.customerId);
      return !(cust && cust.hall === hallScope);
    }));
    flashToast(`Cleared ${cleared} completed order${cleared !== 1 ? 's' : ''}`);
  };

  // ── Inventory ────────────────────────────────────────────────────────
  const handleAddInventory = ({ hall, bags, date, source, unitCost, notes }) => {
    const entry = {
      id: 'inv' + Date.now().toString().slice(-6),
      hall, bags, date, source, unitCost, notes,
    };
    setInventoryLog(prev => [entry, ...prev]);
    setStock(prev => ({
      ...prev,
      [hall]: {
        ...prev[hall],
        onHand: (prev[hall]?.onHand ?? 0) + bags,
        lastDelivery: date,
      },
    }));
    setSheet(null);
    flashToast(`Logged · +${bags} bags to ${ftHallName(hall)}`);
  };

  // ── screen routing ───────────────────────────────────────────────────
  let screen;
  if (tab === 'home') {
    screen = <HomeScreen
      c={c} cardStyle={t.cardStyle}
      customers={customers}
      presalesTotal={presalesTotal}
      stock={stock}
      showCrewPayout={t.showCrewPayout}
      reorderQueue={reorderQueue}
      setReorderQueue={setReorderQueue}
      onOpenCustomer={openCustomer}
      onOpenLedger={() => setTab('ledger')}
      onSell={openSell}
      onNewCustomer={openNewCust}
    />;
  } else if (tab === 'ledger') {
    screen = <LedgerScreen
      c={c} cardStyle={t.cardStyle}
      customers={customers} presales={presales}
      onBack={() => setTab('home')}
      onAddToQueue={openNewCust}
      onOpenOrder={openLedgerOrder}
      onClearDelivered={handleClearDelivered}
    />;
  } else if (tab === 'people') {
    screen = <PeopleScreen
      c={c} cardStyle={t.cardStyle} customers={customers}
      onOpenCustomer={openCustomer} onNew={openNewCust}
      onDelete={handleDeleteCustomer}/>;
  } else if (tab === 'stock') {
    screen = <InventoryScreen
      c={c} cardStyle={t.cardStyle}
      stock={stock} inventoryLog={inventoryLog}
      onAddStock={openAddStock}/>;
  }

  // ── modal sheet ──────────────────────────────────────────────────────
  let sheetEl = null;
  if (sheet?.kind === 'order') {
    const cust = customers.find(x => x.id === sheet.id);
    if (cust) sheetEl = <OrderSheet c={c} cardStyle={t.cardStyle} customer={cust}
                          initialMode={sheet.mode || 'sell-now'}
                          stock={stock}
                          onClose={closeSheet}
                          onMarkSold={handleMarkSold}
                          onPlaceOrder={handlePlaceOrder}/>;
  } else if (sheet?.kind === 'customer') {
    const cust = customers.find(x => x.id === sheet.id);
    if (cust) sheetEl = <CustomerDetail c={c} cardStyle={t.cardStyle} customer={cust}
                          onBack={closeSheet}
                          onSell={() => openSell(cust.id)}
                          onPlaceOrder={() => openPlaceOrder(cust.id)}
                          onEdit={() => openEditCust(cust.id)}/>;
  } else if (sheet?.kind === 'addCustomer') {
    const initial = sheet.id ? customers.find(x => x.id === sheet.id) : null;
    sheetEl = <AddCustomerScreen c={c} cardStyle={t.cardStyle} initial={initial}
                  onCancel={closeSheet} onSave={handleSaveCustomer}/>;
  } else if (sheet?.kind === 'ledgerOrder') {
    const ord = presales.find(p => p.id === sheet.id);
    const cust = ord ? customers.find(x => x.id === ord.customerId) : null;
    if (ord && cust) sheetEl = <LedgerOrderDetail c={c} cardStyle={t.cardStyle}
                          order={ord} customer={cust}
                          onBack={closeSheet}
                          onMarkDelivered={() => handleMarkDelivered(ord.id)}
                          onUndoDelivered={() => handleUndoDelivered(ord.id)}
                          onMarkPaid={(v) => handleMarkPaid(ord.id, v)}/>;
  } else if (sheet?.kind === 'addStock') {
    sheetEl = <AddInventoryScreen c={c} cardStyle={t.cardStyle}
                onCancel={closeSheet} onSave={handleAddInventory}/>;
  }

  // ── render ───────────────────────────────────────────────────────────
  return (
    <div style={{
      width: '100vw', height: '100vh', display: 'flex',
      alignItems: 'center', justifyContent: 'center',
      background: t.dark ? '#05070d' : '#E8ECF3',
      fontFamily: FT_FONT_STACK,
      WebkitFontSmoothing: 'antialiased',
      overflow: 'hidden',
    }}>
      <TechBadge c={c}/>
      <PwaFrame
        dark={t.dark}
        surface={c.bgMuted}
        statusTint={c.text}
        navTint={c.text}
        url="flowtrack.app"
        urlTitle={tab === 'home' ? 'Today' : tab[0].toUpperCase() + tab.slice(1)}
        onInstall={() => flashToast('PWA installed · add to home screen')}
        frameColor={t.dark ? '#0a0e18' : '#11151f'}>
        <div style={{ position: 'relative', height: '100%', background: c.bgMuted, overflow: 'hidden' }}>
          {/* Scrolling content area — the tab bar sits OUTSIDE this so it stays put. */}
          <div style={{
            position: 'absolute', inset: 0, overflowY: 'auto', overflowX: 'hidden',
          }}>
            {screen}
          </div>

          {/* Modal sheet — has its own scroll, also pads bottom to reveal nav. */}
          {sheetEl && (
            <div style={{
              position: 'absolute', inset: 0, background: c.bgMuted,
              animation: 'ft-sheet-up 280ms cubic-bezier(.2,.7,.2,1)',
              overflowY: 'auto', overflowX: 'hidden',
            }}>
              {sheetEl}
            </div>
          )}

          {/* Fixed nav bar — always visible at the bottom of the device viewport. */}
          {!sheetEl && (
            <TabBar c={c} tab={tab} setTab={setTab} onNew={openNewCust}/>
          )}

          {toast && (
            <div style={{
              position: 'absolute', bottom: 110, left: 16, right: 16,
              padding: '12px 18px', borderRadius: 18,
              background: c === FT_DARK ? '#fff' : '#0B1626',
              color: c === FT_DARK ? '#0B1626' : '#fff',
              fontWeight: 600, fontSize: 13, letterSpacing: -0.2,
              boxShadow: '0 12px 28px rgba(0,0,0,0.25)',
              display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center',
              animation: 'ft-toast-in 260ms cubic-bezier(.2,.7,.2,1)',
              zIndex: 60, textAlign: 'center',
            }}>
              <Icon.Check size={16}/>
              {toast.label}
            </div>
          )}
        </div>
      </PwaFrame>

      <TweaksPanel>
        <TweakSection label="Appearance"/>
        <TweakToggle label="Dark mode" value={t.dark} onChange={(v) => setTweak('dark', v)}/>
        <TweakRadio label="Card style" value={t.cardStyle}
          options={['flat', 'outlined', 'elevated']}
          onChange={(v) => setTweak('cardStyle', v)}/>
        <TweakSection label="Home screen"/>
        <TweakToggle label="Show crew payout" value={t.showCrewPayout}
          onChange={(v) => setTweak('showCrewPayout', v)}/>
        <TweakSection label="Jump to"/>
        <TweakRadio label="Tab" value={tab}
          options={[
            { value: 'home',   label: 'Home' },
            { value: 'ledger', label: 'Ledger' },
          ]}
          onChange={setTab}/>
        <TweakRadio label="Tab 2" value={tab}
          options={[
            { value: 'people', label: 'People' },
            { value: 'stock',  label: 'Stock' },
          ]}
          onChange={setTab}/>
        <TweakButton label="Add inventory" onClick={openAddStock}/>
      </TweaksPanel>

      <style>{`
        @keyframes ft-sheet-up {
          from { transform: translateY(8%); opacity: 0; }
          to   { transform: translateY(0);  opacity: 1; }
        }
        @keyframes ft-toast-in {
          from { transform: translateY(8px); opacity: 0; }
          to   { transform: translateY(0);   opacity: 1; }
        }
        @keyframes ft-fade-in {
          from { opacity: 0; } to { opacity: 1; }
        }
        @keyframes ft-pop-in {
          from { transform: scale(0.96); opacity: 0; }
          to   { transform: scale(1);    opacity: 1; }
        }
        ::-webkit-scrollbar { display: none; }
        @keyframes ft-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%      { opacity: 0.5; transform: scale(0.7); }
        }
      `}</style>
    </div>
  );
}

// ── Expo badge ──────────────────────────────────────────────────────────
function TechBadge({ c }) {
  return (
    <div style={{
      position: 'absolute', top: 24, left: 24,
      display: 'flex', flexDirection: 'column', gap: 8,
      fontFamily: FT_FONT_STACK,
    }}>
      <div style={{
        display: 'flex', alignItems: 'center',
        padding: 4, borderRadius: 999,
        background: '#0B1626', color: '#fff',
        fontSize: 11.5, fontWeight: 600, letterSpacing: -0.05,
        boxShadow: '0 4px 14px rgba(0,0,0,0.18)',
        border: '1px solid rgba(255,255,255,0.06)',
      }}>
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          padding: '4px 10px 4px 4px',
          borderRight: '1px solid rgba(255,255,255,0.1)',
        }}>
          <span style={{
            width: 18, height: 18, borderRadius: 9, background: '#fff',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg width="11" height="11" viewBox="0 0 180 180">
              <circle cx="90" cy="90" r="90" fill="#000"/>
              <path d="M120 130L65 50v80M120 50v80" stroke="#fff" strokeWidth="10" fill="none"/>
            </svg>
          </span>
          Next.js
        </span>
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          padding: '4px 10px 4px 8px',
        }}>
          <span style={{
            width: 18, height: 18, borderRadius: 9,
            background: 'linear-gradient(135deg, #3ECF8E, #249361)',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg width="10" height="12" viewBox="0 0 24 28" fill="#fff">
              <path d="M14 0v12h9L10 28V16H1z"/>
            </svg>
          </span>
          Supabase
        </span>
      </div>
      <div style={{
        display: 'inline-flex', alignItems: 'center', gap: 6, alignSelf: 'flex-start',
        padding: '4px 10px 4px 8px', borderRadius: 999,
        background: 'rgba(62, 207, 142, 0.12)', color: '#1f9e5f',
        border: '1px solid rgba(62, 207, 142, 0.25)',
        fontSize: 10.5, fontWeight: 700, letterSpacing: 0.4, textTransform: 'uppercase',
      }}>
        <span style={{
          width: 6, height: 6, borderRadius: 3, background: '#3ECF8E',
          boxShadow: '0 0 8px #3ECF8E',
          animation: 'ft-pulse 1.4s ease-in-out infinite',
        }}/>
        Realtime
      </div>
      <div style={{
        alignSelf: 'flex-start',
        padding: '4px 10px', borderRadius: 999,
        background: 'rgba(36, 86, 230, 0.1)', color: '#2456E6',
        border: '1px solid rgba(36, 86, 230, 0.2)',
        fontSize: 10.5, fontWeight: 700, letterSpacing: 0.4, textTransform: 'uppercase',
      }}>
        Installable PWA
      </div>
    </div>
  );
}

// Tiny Flow Mineral Water brand mark — used in the header.
function FlowBrandPill({ c }) {
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: '4px 10px 4px 6px', borderRadius: 999,
      background: c.accentSoft, color: c.accentSoftText,
      fontSize: 11, fontWeight: 700, letterSpacing: 0.2,
    }}>
      <span style={{
        width: 16, height: 16, borderRadius: 8,
        background: c.accent, color: '#fff',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <svg width="9" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3s7 7 7 12a7 7 0 1 1-14 0c0-5 7-12 7-12z"/></svg>
      </span>
      <span>FLOW MINERAL WATER</span>
    </div>
  );
}

// ── TabBar ──────────────────────────────────────────────────────────────
function TabBar({ c, tab, setTab, onNew }) {
  const items = [
    { id: 'home',    label: 'Home',    icon: Icon.Home   },
    { id: 'ledger',  label: 'Ledger',  icon: Icon.Drop   },
    { id: 'add',     label: '',        action: 'add'     },
    { id: 'people',  label: 'People',  icon: Icon.People },
    { id: 'stock',   label: 'Stock',   icon: Icon.Truck  },
  ];
  return (
    <div style={{
      position: 'absolute', bottom: 18, left: 12, right: 12,
      borderRadius: 28, padding: 6,
      background: c === FT_DARK ? 'rgba(19,26,42,0.94)' : 'rgba(255,255,255,0.94)',
      backdropFilter: 'blur(20px) saturate(180%)',
      WebkitBackdropFilter: 'blur(20px) saturate(180%)',
      border: `1px solid ${c.border}`,
      boxShadow: c === FT_DARK
        ? '0 10px 30px rgba(0,0,0,0.4)'
        : '0 10px 30px rgba(11,22,38,0.12)',
      display: 'flex', alignItems: 'center', justifyContent: 'space-around',
      zIndex: 50,
    }}>
      {items.map(item => {
        if (item.action === 'add') {
          return (
            <button key={item.id} onClick={onNew}
              style={{
                width: 48, height: 48, borderRadius: 24, border: 0,
                background: c.accent, color: '#fff', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: `0 6px 16px ${c.accent}66`,
                marginTop: -22,
              }}
              aria-label="Add customer">
              <Icon.Plus size={24}/>
            </button>
          );
        }
        const Active = tab === item.id;
        return (
          <button key={item.id} onClick={() => setTab(item.id)}
            style={{
              flex: 1, height: 52, border: 0, background: 'transparent', cursor: 'pointer',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
              color: Active ? c.accent : c.textMute,
              fontFamily: FT_FONT_STACK,
            }}>
            <item.icon size={22}/>
            <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: 0.1 }}>{item.label}</div>
          </button>
        );
      })}
    </div>
  );
}

Object.assign(window, { App, TechBadge, FlowBrandPill, TabBar });
