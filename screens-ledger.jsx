// flowtrack/screens-ledger.jsx — Pre-Sales Ledger + LedgerOrderDetail.
//
// The ledger lists every queued pre-order with a paid badge (paid /
// unpaid) and a delivery badge (pending / delivered). Tapping a row
// opens LedgerOrderDetail — the focused order workspace where the
// runner records the handoff.

function LedgerScreen({ c, cardStyle, customers, presales, onBack, onAddToQueue, onOpenOrder, onClearDelivered }) {
  const [hallFilter, setHallFilter] = React.useState('all'); // 'all' | 'hall7' | 'africa'

  // Hydrate pre-sale rows with their customer.
  const allItems = presales.map(p => ({
    ...p,
    customer: customers.find(x => x.id === p.customerId),
  })).filter(q => q.customer);

  // Apply hall filter.
  const queueItems = hallFilter === 'all'
    ? allItems
    : allItems.filter(q => q.customer.hall === hallFilter);

  const totalBags = queueItems.reduce((s, q) => s + q.bags, 0);
  const deliveredBags = queueItems.filter(q => q.delivered).reduce((s, q) => s + q.bags, 0);
  const pendingBags = totalBags - deliveredBags;
  const paidBags = queueItems.filter(q => q.paid).reduce((s, q) => s + q.bags, 0);
  const unpaidBags = totalBags - paidBags;

  // Clearable = delivered AND paid.
  const clearableCount = queueItems.filter(q => q.delivered && q.paid).length;

  const remainingTarget = Math.max(0, FT_PRESALES_TARGET - totalBags);
  const hoursUntilDrop = 78;
  const days = Math.floor(hoursUntilDrop / 24);
  const hrs = hoursUntilDrop % 24;

  const sortedQueue = [...queueItems].sort((a, b) => Number(a.delivered) - Number(b.delivered));

  return (
    <div style={{ background: c.bgMuted, minHeight: '100%', paddingBottom: 100 }}>
      <div style={{ padding: '14px 12px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <button onClick={onBack}
          style={{
            width: 40, height: 40, borderRadius: 20, border: `1px solid ${c.border}`,
            background: c.surface, color: c.text, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
          <Icon.ChevronLeft size={18}/>
        </button>
        <div style={{ fontSize: 15, fontWeight: 600, color: c.text }}>Pre-Sales Ledger</div>
        <div style={{ width: 40 }}/>
      </div>

      {/* Hall filter */}
      <div style={{ padding: '12px 20px 0' }}>
        <Segmented value={hallFilter} onChange={setHallFilter} c={c}
          options={[
            { value: 'all',    label: 'All halls' },
            { value: 'hall7',  label: 'Hall 7' },
            { value: 'africa', label: 'Africa Hall' },
          ]}/>
      </div>

      {/* Hero — progress + countdown */}
      <div style={{ padding: '14px 20px 0' }}>
        <Card c={c} cardStyle={cardStyle}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <ProgressRing value={totalBags} target={FT_PRESALES_TARGET} c={c} size={104} label="queued"/>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: c.textMute, textTransform: 'uppercase', letterSpacing: 0.6 }}>
                Sunday batch
              </div>
              <div style={{ fontSize: 22, fontWeight: 700, color: c.text, letterSpacing: -0.5, lineHeight: 1.15 }}>
                {remainingTarget > 0 ? `${remainingTarget} bags` : 'Target hit!'}<br/>
                <span style={{ color: c.textMute, fontWeight: 600 }}>{remainingTarget > 0 ? 'to clear target' : 'ready to lock in'}</span>
              </div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                <Icon.Clock size={14}/>
                <span style={{ fontSize: 12, color: c.textMute, fontWeight: 500 }}>
                  drop-off in <b style={{ color: c.text, fontVariantNumeric: 'tabular-nums' }}>{days}d {hrs}h</b>
                </span>
              </div>
            </div>
          </div>
          {/* Quick stats: delivered / pending / paid / unpaid */}
          <div style={{
            display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 14,
          }}>
            <StatPill c={c} label="Delivered" value={`${deliveredBags}/${totalBags}`} tone="success"/>
            <StatPill c={c} label="Pending"   value={`${pendingBags} bags`} tone="warn"/>
            <StatPill c={c} label="Paid"      value={`${paidBags} bags`} tone="success"/>
            <StatPill c={c} label="Unpaid"    value={`${unpaidBags} bags`} tone={unpaidBags > 0 ? 'risk' : 'neutral'}/>
          </div>
        </Card>
      </div>

      {/* Queue list */}
      <div style={{ padding: '22px 20px 10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: 19, fontWeight: 700, color: c.text, letterSpacing: -0.4 }}>Queued orders</div>
          <div style={{ fontSize: 13, color: c.textMute, marginTop: 2 }}>
            {queueItems.length} customers · {hallFilter === 'all' ? 'all halls' : ftHallName(hallFilter)}
          </div>
        </div>
        <Button c={c} variant="accent" size="sm" icon={<Icon.Plus size={16}/>} onClick={onAddToQueue}>Add</Button>
      </div>

      {/* Clear-completed strip */}
      {clearableCount > 0 && (
        <div style={{ padding: '0 20px 8px' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 12,
            padding: '10px 14px', borderRadius: 12,
            background: c.successSoft, color: c.success,
          }}>
            <Icon.Check size={18}/>
            <div style={{ flex: 1, fontSize: 13, fontWeight: 600 }}>
              {clearableCount} order{clearableCount > 1 ? 's' : ''} delivered &amp; paid
            </div>
            <button onClick={() => onClearDelivered(hallFilter)}
              style={{
                border: 0, background: c.success, color: '#fff',
                fontWeight: 600, fontSize: 12, padding: '6px 12px',
                borderRadius: 999, cursor: 'pointer', whiteSpace: 'nowrap',
              }}>Clear from queue</button>
          </div>
        </div>
      )}

      <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {sortedQueue.length === 0 ? (
          <Card c={c} cardStyle={cardStyle}>
            <div style={{ padding: '12px 4px', textAlign: 'center', color: c.textMute, fontSize: 13 }}>
              No orders queued for {hallFilter === 'all' ? 'any hall' : ftHallName(hallFilter)}.
            </div>
          </Card>
        ) : sortedQueue.map(q => (
          <LedgerRow key={q.id} order={q} c={c} cardStyle={cardStyle} onClick={() => onOpenOrder(q.id)}/>
        ))}
      </div>

      {/* Lock-in */}
      <div style={{ padding: '20px 20px 0' }}>
        <Button c={c} variant="primary" size="lg" full
          onClick={onBack}
          icon={<Icon.Check size={20}/>}>
          Lock in Sunday batch
        </Button>
        <div style={{ textAlign: 'center', fontSize: 12, color: c.textFaint, marginTop: 10 }}>
          Notifies supplier · {totalBags} bags reserved at {ftCedi(FT_BASE_COST)} cost each
        </div>
      </div>
    </div>
  );
}

function StatPill({ c, label, value, tone = 'neutral' }) {
  const tones = {
    neutral: { bg: c.bgMuted,    fg: c.text,     dot: c.textFaint },
    success: { bg: c.successSoft,fg: c.success,  dot: c.success },
    warn:    { bg: c.warnSoft,   fg: c.warn,     dot: c.warn },
    risk:    { bg: c.riskSoft,   fg: c.risk,     dot: c.risk },
  };
  const t = tones[tone];
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 8,
      padding: '8px 12px', borderRadius: 12, background: t.bg,
    }}>
      <div style={{ width: 8, height: 8, borderRadius: 4, background: t.dot, flexShrink: 0 }}/>
      <div style={{ flex: 1, fontSize: 11, color: c.textMute, fontWeight: 600, letterSpacing: 0.2 }}>{label}</div>
      <div style={{ fontSize: 13, color: t.fg, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{value}</div>
    </div>
  );
}

function LedgerRow({ order, c, cardStyle, onClick }) {
  const cust = order.customer;
  const delivered = order.delivered;
  const paid = order.paid;

  return (
    <Card c={c} cardStyle={cardStyle} padded={false} onClick={onClick}
      style={{
        opacity: delivered ? 0.66 : 1,
        position: 'relative', overflow: 'hidden',
      }}>
      {delivered && (
        <div style={{
          position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, background: c.success,
        }}/>
      )}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px' }}>
        <Avatar name={cust.name} c={c} size={42} tone={ftRiskLevel(cust) === 'high' ? 'risk' : 'accent'}/>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{
              fontWeight: 600, fontSize: 15, color: c.text, letterSpacing: -0.2,
              textDecoration: delivered ? 'line-through' : 'none',
              textDecorationColor: c.textFaint,
            }}>{cust.name}</div>
          </div>
          <div style={{ fontSize: 12, color: c.textMute, marginTop: 2 }}>
            {ftHallName(cust.hall)} · {ftFmtRoom(cust)}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8 }}>
            <PaidBadge c={c} paid={paid}/>
            <DeliveryBadge c={c} delivered={delivered}/>
            {order.note && (
              <div style={{
                fontSize: 10, color: c.textFaint, fontStyle: 'italic',
                whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                maxWidth: 70,
              }} title={order.note}>“{order.note}”</div>
            )}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            minWidth: 52, height: 36, borderRadius: 10,
            background: delivered ? c.successSoft : c.bgMuted,
            color: delivered ? c.success : c.text,
            fontWeight: 700, fontSize: 15, letterSpacing: -0.2,
            fontVariantNumeric: 'tabular-nums',
            padding: '0 10px',
          }}>
            {order.bags} <span style={{ fontSize: 11, marginLeft: 4, fontWeight: 600, opacity: 0.7 }}>bag{order.bags > 1 ? 's' : ''}</span>
          </div>
          <div style={{ fontSize: 11, fontWeight: 600, color: c.textMute, marginTop: 4, fontVariantNumeric: 'tabular-nums' }}>
            {ftCedi(order.bags * FT_RETAIL_PRICE)}
          </div>
        </div>
        <div style={{ color: c.textFaint }}><Icon.ChevronRight/></div>
      </div>
    </Card>
  );
}

function PaidBadge({ c, paid }) {
  return paid ? (
    <Pill c={c} tone="success" icon={<Icon.Check size={10}/>}>Paid</Pill>
  ) : (
    <Pill c={c} tone="risk">Unpaid</Pill>
  );
}

function DeliveryBadge({ c, delivered }) {
  return delivered ? (
    <Pill c={c} tone="success">Delivered</Pill>
  ) : (
    <Pill c={c} tone="warn">Pending</Pill>
  );
}

// ── LedgerOrderDetail ──────────────────────────────────────────────────────
// Customer + order summary, paid badge (togglable for on-delivery), prominent
// Mark-as-Delivered CTA (locks the order so you don't double-deliver).
function LedgerOrderDetail({ c, cardStyle, order, customer, onBack, onMarkDelivered, onMarkPaid, onUndoDelivered }) {
  if (!order || !customer) return null;
  const total = order.bags * FT_RETAIL_PRICE;

  return (
    <div style={{ background: c.bgMuted, minHeight: '100%', paddingBottom: 140, position: 'relative' }}>
      <div style={{ padding: '14px 12px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <button onClick={onBack}
          style={{
            width: 40, height: 40, borderRadius: 20, border: `1px solid ${c.border}`,
            background: c.surface, color: c.text, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
          <Icon.ChevronLeft size={18}/>
        </button>
        <div style={{ fontSize: 15, fontWeight: 600, color: c.text }}>Pre-order</div>
        <div style={{ width: 40 }}/>
      </div>

      {/* Customer header */}
      <div style={{ padding: '14px 20px 6px' }}>
        <Card c={c} cardStyle={cardStyle}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <Avatar name={customer.name} c={c} size={56} tone={ftRiskLevel(customer) === 'high' ? 'risk' : 'accent'}/>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 18, color: c.text, letterSpacing: -0.4 }}>{customer.name}</div>
              <div style={{ fontSize: 13, color: c.textMute, marginTop: 2 }}>{ftHallName(customer.hall)} · {ftFmtRoom(customer)} · Floor {customer.floor}</div>
              <div style={{ fontSize: 12, color: c.textFaint, marginTop: 2 }}>{customer.phone}</div>
            </div>
            <button
              style={{
                width: 40, height: 40, borderRadius: 20, border: 0, flexShrink: 0,
                background: '#25D366', color: '#fff', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
              aria-label="WhatsApp">
              <Icon.Chat size={18}/>
            </button>
          </div>
        </Card>
      </div>

      {/* Status pair — payment + delivery */}
      <div style={{ padding: '12px 20px 0', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <StatusTile
          c={c} cardStyle={cardStyle}
          label="Payment"
          value={order.paid ? 'Paid' : 'Unpaid'}
          desc={order.payment === 'preorder' ? 'Paid pre-order' : 'Pay on delivery'}
          tone={order.paid ? 'success' : 'risk'}
          icon={order.paid ? <Icon.Check size={20}/> : <span style={{ fontSize: 20, fontWeight: 700 }}>₵</span>}
        />
        <StatusTile
          c={c} cardStyle={cardStyle}
          label="Delivery"
          value={order.delivered ? 'Delivered' : 'Pending'}
          desc={order.delivered ? 'Closed — won\'t double-drop' : 'Awaiting handoff'}
          tone={order.delivered ? 'success' : 'warn'}
          icon={order.delivered ? <Icon.Check size={20}/> : <Icon.Clock size={20}/>}
        />
      </div>

      {/* Order summary */}
      <div style={{ padding: '14px 20px 0' }}>
        <Card c={c} cardStyle={cardStyle}>
          <div style={{ fontSize: 11, fontWeight: 600, color: c.textMute, textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 12 }}>Order</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '4px 0 12px' }}>
            <div style={{
              width: 56, height: 56, borderRadius: 18, flexShrink: 0,
              background: c.accentSoft, color: c.accentSoftText,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Icon.Drop size={28}/>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 24, fontWeight: 700, color: c.text, letterSpacing: -0.5, lineHeight: 1.1 }}>
                {order.bags} <span style={{ fontSize: 14, fontWeight: 600, color: c.textMute }}>bag{order.bags > 1 ? 's' : ''} of water</span>
              </div>
              <div style={{ fontSize: 13, color: c.textMute, marginTop: 2 }}>
                {order.bags} × {ftCedi(FT_RETAIL_PRICE)} = <b style={{ color: c.text, fontVariantNumeric: 'tabular-nums' }}>{ftCedi(total)}</b>
              </div>
            </div>
          </div>
          {order.note && (
            <div style={{
              padding: '10px 12px', borderRadius: 12,
              background: c.bgMuted, color: c.textMute,
              fontSize: 12, lineHeight: 1.4, fontStyle: 'italic',
            }}>
              <span style={{ color: c.textFaint, fontStyle: 'normal', fontWeight: 600, marginRight: 6, textTransform: 'uppercase', letterSpacing: 0.6, fontSize: 10 }}>Note</span>
              “{order.note}”
            </div>
          )}
        </Card>
      </div>

      {/* On-delivery: collect payment switch */}
      {order.payment === 'on-delivery' && !order.delivered && (
        <div style={{ padding: '12px 20px 0' }}>
          <Card c={c} cardStyle={cardStyle}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{
                width: 40, height: 40, borderRadius: 12, flexShrink: 0,
                background: order.paid ? c.successSoft : c.warnSoft,
                color: order.paid ? c.success : c.warn,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 18, fontWeight: 700,
              }}>₵</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14, color: c.text }}>Collected {ftCedi(total)}?</div>
                <div style={{ fontSize: 12, color: c.textMute, marginTop: 1 }}>Flip on once cash / MoMo lands.</div>
              </div>
              <ToggleSwitch on={order.paid} onChange={onMarkPaid} c={c}/>
            </div>
          </Card>
        </div>
      )}

      {/* Sticky CTA — Mark as Delivered (or undo if already delivered) */}
      <div style={{
        position: 'absolute', left: 0, right: 0, bottom: 0,
        padding: '14px 20px 30px',
        background: `linear-gradient(to bottom, transparent, ${c.bgMuted} 30%)`,
      }}>
        {!order.delivered ? (
          <>
            <Button c={c} variant="success" size="lg" full
              icon={<Icon.Check size={20}/>} onClick={onMarkDelivered}>
              Mark as delivered
            </Button>
            <div style={{ textAlign: 'center', fontSize: 11, color: c.textFaint, marginTop: 10 }}>
              Locks the order so you don't deliver twice.
              {order.payment === 'on-delivery' && !order.paid && (
                <> · <span style={{ color: c.warn, fontWeight: 600 }}>Reminder: collect {ftCedi(total)} first.</span></>
              )}
            </div>
          </>
        ) : (
          <>
            <div style={{
              padding: '14px 16px', borderRadius: 14,
              background: c.successSoft, color: c.success,
              display: 'flex', alignItems: 'center', gap: 10,
              marginBottom: 10,
            }}>
              <Icon.Check size={20}/>
              <div style={{ flex: 1, fontWeight: 600, fontSize: 14 }}>Order closed — bags handed off.</div>
            </div>
            <Button c={c} variant="secondary" size="md" full onClick={onUndoDelivered}>
              Undo delivery
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

function StatusTile({ c, cardStyle, label, value, desc, tone, icon }) {
  const tones = {
    success: { bg: c.successSoft, fg: c.success },
    warn:    { bg: c.warnSoft,    fg: c.warn },
    risk:    { bg: c.riskSoft,    fg: c.risk },
  };
  const t = tones[tone];
  return (
    <Card c={c} cardStyle={cardStyle}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: c.textMute, textTransform: 'uppercase', letterSpacing: 0.8 }}>{label}</div>
          <div style={{
            width: 32, height: 32, borderRadius: 10,
            background: t.bg, color: t.fg,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            {icon}
          </div>
        </div>
        <div style={{ fontSize: 22, fontWeight: 700, color: t.fg, letterSpacing: -0.4, lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: 11, color: c.textMute, lineHeight: 1.3 }}>{desc}</div>
      </div>
    </Card>
  );
}

Object.assign(window, { LedgerScreen, LedgerOrderDetail });
