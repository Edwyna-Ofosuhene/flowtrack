// flowtrack/screens-home.jsx — Home (Today's Action Queue) screen.
// Features: greeting, stock + presales summary, weekly trendline, drag-to-reorder
// action queue (high-depletion-risk customers float on top), optional crew payout card.

function HomeScreen({ c, cardStyle, customers, presalesTotal, stock, showCrewPayout, onOpenCustomer, onOpenLedger, onSell, onNewCustomer, reorderQueue, setReorderQueue }) {
  // Auto-sort: high risk first by days desc, then medium, then recent
  const sorted = React.useMemo(() => {
    return [...customers].sort((a, b) => {
      const da = ftDaysSince(a.lastSold);
      const db = ftDaysSince(b.lastSold);
      return db - da;
    });
  }, [customers]);

  // User-applied manual reorder takes precedence (when they drag).
  const queue = reorderQueue && reorderQueue.length === sorted.length
    ? reorderQueue.map(id => sorted.find(x => x.id === id)).filter(Boolean)
    : sorted;

  const highRiskCount = sorted.filter(x => ftRiskLevel(x) === 'high').length;
  const totalSoldThisWeek = FT_WEEK_TREND.reduce((s, d) => s + d.bags, 0);

  // ── drag-to-reorder state ────────────────────────────────────────────────
  const [dragId, setDragId] = React.useState(null);
  const [dragY, setDragY] = React.useState(0);
  const [dragOffset, setDragOffset] = React.useState(0);
  const [hoverIdx, setHoverIdx] = React.useState(null);
  const cardRefs = React.useRef({});
  const ROW_GAP = 10;

  const onDragStart = (e, id) => {
    e.preventDefault();
    const el = cardRefs.current[id];
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setDragId(id);
    setDragOffset(e.clientY - rect.top);
    setDragY(e.clientY);
    const move = (ev) => setDragY(ev.clientY);
    const up = (ev) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      // commit reorder based on hover index at release
      const finalIdx = computeHoverIdx(ev.clientY);
      commitReorder(id, finalIdx);
      setDragId(null);
      setHoverIdx(null);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  const computeHoverIdx = (y) => {
    const list = Object.values(cardRefs.current).filter(Boolean);
    if (!list.length) return 0;
    for (let i = 0; i < queue.length; i++) {
      const el = cardRefs.current[queue[i].id];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (y < r.top + r.height / 2) return i;
    }
    return queue.length - 1;
  };

  React.useEffect(() => {
    if (dragId == null) return;
    setHoverIdx(computeHoverIdx(dragY));
  }, [dragY, dragId]);

  const commitReorder = (id, idx) => {
    const cur = queue.map(x => x.id);
    const from = cur.indexOf(id);
    if (from === -1) return;
    cur.splice(from, 1);
    cur.splice(Math.max(0, Math.min(cur.length, idx)), 0, id);
    setReorderQueue(cur);
  };

  return (
    <div style={{ background: c.bgMuted, minHeight: '100%', paddingBottom: 100 }}>
      {/* Header — greeting + add */}
      <div style={{ padding: '14px 20px 4px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
          <FlowBrandPill c={c}/>
          <div style={{ fontSize: 13, color: c.textMute, fontWeight: 500, letterSpacing: -0.1 }}>Thursday · 21 May</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: c.text, letterSpacing: -0.6 }}>Good morning,&nbsp;Yaw</div>
        </div>
        <button onClick={onNewCustomer}
          style={{
            width: 44, height: 44, borderRadius: 22, border: 0,
            background: c.accent, color: '#fff', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(36, 86, 230, 0.32)',
          }}
          aria-label="Add customer">
          <Icon.Plus size={22}/>
        </button>
      </div>

      {/* Stat strip — stock per hall + presales */}
      <div style={{ padding: '14px 20px 4px' }}>
        <Card c={c} cardStyle={cardStyle} padded={false}>
          <div style={{ display: 'flex', alignItems: 'stretch' }}>
            {/* Hall 7 stock */}
            <div style={{ flex: 1, padding: '14px 8px 14px 16px' }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: c.textMute, textTransform: 'uppercase', letterSpacing: 0.6 }}>Hall 7</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 3, marginTop: 4 }}>
                <span style={{ fontSize: 22, fontWeight: 700, color: c.text, letterSpacing: -0.6, fontVariantNumeric: 'tabular-nums' }}>{stock?.hall7?.onHand ?? 0}</span>
                <span style={{ fontSize: 11, color: c.textMute, fontWeight: 500 }}>bags</span>
              </div>
              <div style={{ fontSize: 10, color: c.textFaint, marginTop: 1 }}>in stock</div>
            </div>
            <div style={{ width: 1, background: c.divider }}/>
            {/* Africa Hall stock */}
            <div style={{ flex: 1, padding: '14px 8px' }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: c.textMute, textTransform: 'uppercase', letterSpacing: 0.6 }}>Africa</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 3, marginTop: 4 }}>
                <span style={{ fontSize: 22, fontWeight: 700, color: c.text, letterSpacing: -0.6, fontVariantNumeric: 'tabular-nums' }}>{stock?.africa?.onHand ?? 0}</span>
                <span style={{ fontSize: 11, color: c.textMute, fontWeight: 500 }}>bags</span>
              </div>
              <div style={{ fontSize: 10, color: c.textFaint, marginTop: 1 }}>in stock</div>
            </div>
            <div style={{ width: 1, background: c.divider }}/>
            {/* Pre-sales */}
            <div style={{ flex: 1.1, padding: '14px 16px 14px 10px', cursor: 'pointer' }} onClick={onOpenLedger}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: c.textMute, textTransform: 'uppercase', letterSpacing: 0.6 }}>Sun queue</div>
                <Icon.ChevronRight size={12}/>
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 3, marginTop: 4 }}>
                <span style={{ fontSize: 22, fontWeight: 700, color: c.text, letterSpacing: -0.6, fontVariantNumeric: 'tabular-nums' }}>{presalesTotal}</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: c.textFaint }}>/{FT_PRESALES_TARGET}</span>
              </div>
              <div style={{ marginTop: 4, height: 3, background: c.bgMuted, borderRadius: 999, overflow: 'hidden' }}>
                <div style={{ width: `${Math.min(100, (presalesTotal / FT_PRESALES_TARGET) * 100)}%`, height: '100%', background: c.accent, borderRadius: 999 }}/>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Weekly trend */}
      <div style={{ padding: '10px 20px 0' }}>
        <Card c={c} cardStyle={cardStyle}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 600, color: c.textMute, textTransform: 'uppercase', letterSpacing: 0.6 }}>This week</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 2 }}>
                <span style={{ fontSize: 22, fontWeight: 700, color: c.text, letterSpacing: -0.6, fontVariantNumeric: 'tabular-nums' }}>{totalSoldThisWeek}</span>
                <span style={{ fontSize: 13, color: c.textMute, fontWeight: 500 }}>bags sold</span>
              </div>
            </div>
            <Pill c={c} tone="success" size="lg">↑ on pace</Pill>
          </div>
          <BarTrend data={FT_WEEK_TREND} c={c}/>
        </Card>
      </div>

      {/* Action queue header */}
      <div style={{ padding: '22px 20px 10px', display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 10 }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 19, fontWeight: 700, color: c.text, letterSpacing: -0.4 }}>Action queue</div>
          <div style={{ fontSize: 13, color: c.textMute, marginTop: 2, whiteSpace: 'nowrap' }}>
            <span style={{ color: c.risk, fontWeight: 600 }}>{highRiskCount} high-risk</span> · {sorted.length} to follow up
          </div>
        </div>
        <button style={{
          border: 0, background: 'transparent', color: c.accent,
          fontWeight: 600, fontSize: 13, cursor: 'pointer', whiteSpace: 'nowrap',
        }}>Auto-sort</button>
      </div>

      {/* Queue cards */}
      <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: ROW_GAP, position: 'relative' }}>
        {queue.map((cust, i) => (
          <QueueCard
            key={cust.id}
            customer={cust}
            c={c}
            cardStyle={cardStyle}
            ref={(el) => { cardRefs.current[cust.id] = el; }}
            isDragging={dragId === cust.id}
            dragY={dragY}
            dragOffset={dragOffset}
            insertGapAbove={dragId !== null && dragId !== cust.id && hoverIdx === i}
            onOpen={() => onOpenCustomer(cust.id)}
            onSell={() => onSell(cust.id)}
            onDragStart={(e) => onDragStart(e, cust.id)}
          />
        ))}
      </div>

      {/* Crew payout — toggleable via Tweaks */}
      {showCrewPayout && (
        <div style={{ padding: '22px 20px 0' }}>
          <div style={{ fontSize: 19, fontWeight: 700, color: c.text, letterSpacing: -0.4, marginBottom: 10 }}>Crew payout · this week</div>
          <Card c={c} cardStyle={cardStyle}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {FT_CREW.filter(r => !r.isOwner).map(r => {
                const owed = r.thisWeekBags * FT_PAYOUT_RATE;
                return (
                  <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: 18,
                      background: c.bgMuted, color: c.textMute,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontWeight: 600, fontSize: 14,
                    }}>{r.initials}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: 15, color: c.text }}>{r.name}</div>
                      <div style={{ fontSize: 12, color: c.textMute }}>{r.thisWeekBags} bags delivered</div>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 16, color: c.text, fontVariantNumeric: 'tabular-nums', letterSpacing: -0.3 }}>
                      {ftCedi(owed)}
                    </div>
                  </div>
                );
              })}
              <div style={{ height: 1, background: c.divider, margin: '2px 0' }}/>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ fontSize: 13, color: c.textMute, fontWeight: 600 }}>Total weekend payout</div>
                <div style={{ fontWeight: 700, fontSize: 18, color: c.accent, fontVariantNumeric: 'tabular-nums', letterSpacing: -0.4 }}>
                  {ftCedi(FT_CREW.filter(r=>!r.isOwner).reduce((s,r)=> s + r.thisWeekBags * FT_PAYOUT_RATE, 0))}
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

// ── QueueCard ───────────────────────────────────────────────────────────────
const QueueCard = React.forwardRef(function QueueCard(
  { customer, c, cardStyle, isDragging, dragY, dragOffset, insertGapAbove, onOpen, onSell, onDragStart },
  ref
) {
  const risk = ftRiskLevel(customer);
  const days = ftDaysSince(customer.lastSold);
  const isHigh = risk === 'high';

  const wrapperStyle = isDragging ? {
    position: 'fixed', left: 20, right: 20, top: dragY - dragOffset,
    zIndex: 100, pointerEvents: 'none',
    transform: 'scale(1.02)',
    boxShadow: '0 16px 40px rgba(11,22,38,0.22)',
  } : {};

  return (
    <>
      {insertGapAbove && (
        <div style={{
          height: 56, borderRadius: 18,
          border: `2px dashed ${c.accent}`, background: c.accentSoft,
          opacity: 0.55, marginBottom: -10,
        }}/>
      )}
      <div ref={ref} style={{ visibility: isDragging ? 'hidden' : 'visible' }}>
        <div style={wrapperStyle}>
          <Card c={c} cardStyle={cardStyle} padded={false} style={{
            border: isHigh ? `1px solid ${c.riskBorder}` : (ftCardStyle(cardStyle, c).border),
            position: 'relative', overflow: 'hidden',
          }}>
            {/* Risk left-edge accent */}
            {isHigh && (
              <div style={{
                position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, background: c.risk,
              }}/>
            )}
            <div style={{ display: 'flex', alignItems: 'center', padding: '14px 14px 14px 16px', gap: 12 }}>
              {/* Drag handle */}
              <div
                onPointerDown={onDragStart}
                style={{
                  width: 24, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: c.textFaint, cursor: 'grab', flexShrink: 0, touchAction: 'none',
                  marginLeft: -4,
                }}
                aria-label="Drag to reorder">
                <Icon.Drag/>
              </div>
              <Avatar name={customer.name} c={c} tone={isHigh ? 'risk' : 'accent'} size={44}/>
              <div style={{ flex: 1, minWidth: 0 }} onClick={onOpen}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <div style={{ fontWeight: 600, fontSize: 16, color: c.text, letterSpacing: -0.3 }}>{customer.name}</div>
                  {isHigh && <FlameChip days={days} c={c}/>}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3, fontSize: 13, color: c.textMute, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  <span>{ftHallName(customer.hall)} · {ftFmtRoom(customer)}</span>
                  {!isHigh && (
                    <>
                      <span style={{ color: c.textFaint }}>·</span>
                      <span style={{ color: risk === 'medium' ? c.warn : c.textMute, fontWeight: risk === 'medium' ? 600 : 500 }}>
                        Day {days}
                      </span>
                    </>
                  )}
                </div>
              </div>
              <ActionButtons c={c} customer={customer} onSell={onSell}/>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
});

function ActionButtons({ c, customer, onSell }) {
  const btn = (icon, label, bg, fg, onClick) => (
    <button onClick={onClick}
      style={{
        width: 40, height: 40, borderRadius: 12, border: 0,
        background: bg, color: fg, cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        WebkitTapHighlightColor: 'transparent',
      }}
      aria-label={label}>
      {icon}
    </button>
  );
  return (
    <div style={{ display: 'flex', gap: 6 }}>
      {btn(<Icon.Chat size={18}/>, 'WhatsApp', c.accentSoft, c.accentSoftText, onSell)}
    </div>
  );
}

Object.assign(window, { HomeScreen });
