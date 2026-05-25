// flowtrack/screens-order.jsx — Sell water / Place order sheet.
//
// MODE TOGGLE at the top:
//   • Sell now — customer is here, you mark it sold and stock decrements.
//   • Place order — they're not here yet; queue to the Sunday ledger with
//     pre-order or pay-on-delivery payment, plus optional delivery method.
//
// Pricing varies by delivery type:
//   • Room pickup        → GHS 11 / bag (no delivery fee)
//   • Self-delivered     → GHS 13 / bag
//   • Crew-delivered     → GHS 13 / bag (triggers GHS 2 / bag runner payout)

function OrderSheet({ c, cardStyle, customer, initialMode = 'sell-now', stock, onClose, onMarkSold, onPlaceOrder }) {
  const [mode, setMode] = React.useState(initialMode); // 'sell-now' | 'place-order'
  const [bags, setBags] = React.useState(customer.lastBags || 1);
  const [delivery, setDelivery] = React.useState('crew'); // pickup | self | crew
  const [runner, setRunner] = React.useState('r1');
  const [whatsappPreview, setWhatsappPreview] = React.useState(false);
  // Place-order extras
  const [payment, setPayment] = React.useState('preorder');
  const [note, setNote] = React.useState('');

  const unit = ftPriceFor(delivery);
  const subtotal = bags * unit;
  const cost = bags * FT_BASE_COST;
  const payout = delivery === 'crew' ? bags * FT_PAYOUT_RATE : 0;
  const net = subtotal - cost - payout;

  const hallStock = stock?.[customer.hall]?.onHand ?? 0;
  const insufficient = mode === 'sell-now' && bags > hallStock;

  const deliveryOpts = [
    { key: 'pickup', label: 'Room pickup',    desc: `Customer collects \u2014 ${ftCedi(FT_PICKUP_PRICE)} / bag (no delivery fee)`, payout: 0,                         icon: <Icon.Pickup/> },
    { key: 'self',   label: 'Self-delivered', desc: `You drop it off \u2014 ${ftCedi(FT_RETAIL_PRICE)} / bag`,                         payout: 0,                         icon: <Icon.WalkSelf/> },
    { key: 'crew',   label: 'Crew delivered', desc: `Runner drops \u2014 ${ftCedi(FT_RETAIL_PRICE)} / bag, ${ftCedi(FT_PAYOUT_RATE)} payout`, payout: FT_PAYOUT_RATE * bags, icon: <Icon.Tricycle/> },
  ];

  const messagePreview = ftWhatsAppPreview(customer, bags);

  const handleSubmit = () => {
    if (mode === 'sell-now') {
      onMarkSold({ customerId: customer.id, bags, delivery, unit, subtotal,
                   runner: delivery === 'crew' ? runner : null });
    } else {
      onPlaceOrder({ customerId: customer.id, bags, payment,
                     deliveryHint: delivery, unit, subtotal, note: note.trim() });
    }
  };

  return (
    <div style={{ background: c.bgMuted, minHeight: '100%', paddingBottom: 160, position: 'relative' }}>
      {/* Top bar */}
      <div style={{ padding: '14px 12px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <button onClick={onClose}
          style={{
            width: 40, height: 40, borderRadius: 20, border: 0,
            background: c.bgMuted, color: c.text, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
          <Icon.Close size={20}/>
        </button>
        <div style={{ fontSize: 15, fontWeight: 600, color: c.text }}>
          {mode === 'sell-now' ? 'New sale' : 'Place order'}
        </div>
        <div style={{ width: 40 }}/>
      </div>

      {/* Mode toggle */}
      <div style={{ padding: '8px 20px 0' }}>
        <Segmented value={mode} onChange={setMode} c={c}
          options={[
            { value: 'sell-now',    label: 'Sell now' },
            { value: 'place-order', label: 'Place order' },
          ]}/>
        <div style={{ fontSize: 12, color: c.textFaint, marginTop: 8, padding: '0 4px', lineHeight: 1.35 }}>
          {mode === 'sell-now'
            ? 'Customer is here. Decrements stock immediately and logs the sale.'
            : 'Customer ordered ahead. Queues to the Sunday ledger; stock decrements only when you mark it delivered.'}
        </div>
      </div>

      {/* Customer header */}
      <div style={{ padding: '12px 20px 6px' }}>
        <Card c={c} cardStyle={cardStyle}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <Avatar name={customer.name} c={c} size={56} tone={ftRiskLevel(customer) === 'high' ? 'risk' : 'accent'}/>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 18, color: c.text, letterSpacing: -0.4 }}>{customer.name}</div>
              <div style={{ fontSize: 13, color: c.textMute, marginTop: 2 }}>{ftHallName(customer.hall)} · {ftFmtRoom(customer)} · Floor {customer.floor}</div>
              <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
                {ftRiskLevel(customer) === 'high' && <FlameChip days={ftDaysSince(customer.lastSold)} c={c}/>}
                <Pill c={c} tone="neutral">{customer.totalBags} bags lifetime</Pill>
                {stock && (
                  <Pill c={c} tone={hallStock <= 10 ? 'warn' : 'accent'}>{hallStock} in {ftHallName(customer.hall)}</Pill>
                )}
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Quantity */}
      <div style={{ padding: '14px 20px 0' }}>
        <Card c={c} cardStyle={cardStyle}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 600, color: c.textMute, textTransform: 'uppercase', letterSpacing: 0.6 }}>Quantity</div>
              <div style={{ fontSize: 13, color: c.textMute, marginTop: 4 }}>{ftCedi(unit)} per bag · <b style={{ color: c.text }}>{ftCedi(subtotal)}</b> total</div>
            </div>
            <Stepper value={bags} onChange={setBags} min={1} max={9} c={c}/>
          </div>
          {insufficient && (
            <div style={{
              marginTop: 12, padding: '8px 12px', borderRadius: 10,
              background: c.warnSoft, color: c.warn,
              fontSize: 12, fontWeight: 600,
            }}>
              Only {hallStock} bags left in {ftHallName(customer.hall)}. Log a drop on the Stock tab first.
            </div>
          )}
        </Card>
      </div>

      {/* Delivery method */}
      <div style={{ padding: '14px 20px 0' }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: c.textMute, textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 8, padding: '0 4px' }}>
          {mode === 'sell-now' ? 'Delivery method' : 'Delivery method (planned)'}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {deliveryOpts.map(opt => {
            const on = delivery === opt.key;
            return (
              <Card key={opt.key} c={c} cardStyle={cardStyle} padded={false}
                onClick={() => setDelivery(opt.key)}
                style={{
                  border: on ? `2px solid ${c.accent}` : (ftCardStyle(cardStyle, c).border ? `1px solid ${c.border}` : '1px solid transparent'),
                  background: on ? c.accentSoft : (ftCardStyle(cardStyle, c).background),
                }}>
                <div style={{ display: 'flex', alignItems: 'center', padding: '14px 16px', gap: 12 }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: 12, flexShrink: 0,
                    background: on ? c.accent : c.bgMuted,
                    color: on ? '#fff' : c.textMute,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    {opt.icon}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 15, color: on ? c.accentSoftText : c.text, letterSpacing: -0.2 }}>{opt.label}</div>
                    <div style={{ fontSize: 12, color: c.textMute, marginTop: 2, lineHeight: 1.35 }}>{opt.desc}</div>
                  </div>
                  <div style={{
                    width: 22, height: 22, borderRadius: 11, marginLeft: 4,
                    border: on ? 0 : `2px solid ${c.border}`,
                    background: on ? c.accent : 'transparent',
                    color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  }}>{on && <Icon.Check size={14}/>}</div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Runner picker — only when crew + sell-now */}
        {mode === 'sell-now' && delivery === 'crew' && (
          <div style={{ marginTop: 10 }}>
            <Card c={c} cardStyle={cardStyle}>
              <div style={{ fontSize: 11, fontWeight: 600, color: c.textMute, textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 10 }}>Assign runner</div>
              <div style={{ display: 'flex', gap: 8 }}>
                {FT_CREW.filter(r => !r.isOwner).map(r => {
                  const on = runner === r.id;
                  return (
                    <button key={r.id} onClick={() => setRunner(r.id)}
                      style={{
                        flex: 1, padding: '10px 12px', borderRadius: 12,
                        border: on ? `2px solid ${c.accent}` : `1px solid ${c.border}`,
                        background: on ? c.accentSoft : c.surface, cursor: 'pointer',
                        display: 'flex', alignItems: 'center', gap: 10, fontFamily: FT_FONT_STACK,
                      }}>
                      <div style={{
                        width: 30, height: 30, borderRadius: 15,
                        background: on ? c.accent : c.bgMuted,
                        color: on ? '#fff' : c.textMute,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontWeight: 600, fontSize: 13,
                      }}>{r.initials}</div>
                      <div style={{ textAlign: 'left' }}>
                        <div style={{ fontWeight: 600, fontSize: 14, color: c.text }}>{r.name}</div>
                        <div style={{ fontSize: 11, color: c.textMute }}>{r.thisWeekBags} this wk</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </Card>
          </div>
        )}
      </div>

      {/* Place-order: payment + note */}
      {mode === 'place-order' && (
        <>
          <div style={{ padding: '14px 20px 0' }}>
            <Card c={c} cardStyle={cardStyle}>
              <div style={{ fontSize: 11, fontWeight: 600, color: c.textMute, textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 10 }}>Payment</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <PayChoice c={c} on={payment === 'preorder'} onClick={() => setPayment('preorder')}
                  title="Pay pre-order" desc={`Customer pays ${ftCedi(subtotal)} now. Marked paid in ledger.`}
                  glyph="₵" glyphTint={c.success}/>
                <PayChoice c={c} on={payment === 'on-delivery'} onClick={() => setPayment('on-delivery')}
                  title="Pay on delivery" desc="Marked unpaid until handoff. Collect on drop-off."
                  glyph="⏲" glyphTint={c.warn}/>
              </div>
            </Card>
          </div>
          <div style={{ padding: '14px 20px 0' }}>
            <Card c={c} cardStyle={cardStyle}>
              <TextField label="Delivery note (optional)" value={note} onChange={setNote} placeholder="e.g. drop after 6pm" c={c}/>
            </Card>
          </div>
        </>
      )}

      {/* WhatsApp preview (sell-now only) */}
      {mode === 'sell-now' && (
        <div style={{ padding: '14px 20px 0' }}>
          <Card c={c} cardStyle={cardStyle}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{
                width: 40, height: 40, borderRadius: 20, flexShrink: 0,
                background: '#25D366', color: '#fff',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Icon.Chat size={20}/>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14, color: c.text }}>Send WhatsApp on tap</div>
                <div style={{ fontSize: 12, color: c.textMute, marginTop: 1 }}>Auto-copies the template</div>
              </div>
              <ToggleSwitch on={whatsappPreview} onChange={setWhatsappPreview} c={c}/>
            </div>
            {whatsappPreview && (
              <div style={{ marginTop: 12, padding: 12, background: '#DCF8C6', color: '#0B1626', borderRadius: 12, position: 'relative' }}>
                <div style={{ fontSize: 13, lineHeight: 1.45, letterSpacing: -0.1 }}>{messagePreview}</div>
                <div style={{ fontSize: 10, color: 'rgba(11,22,38,0.45)', marginTop: 4, textAlign: 'right' }}>9:42 AM ✓✓</div>
                <div style={{
                  position: 'absolute', bottom: -4, right: 12, width: 12, height: 12,
                  background: '#DCF8C6', transform: 'rotate(45deg)',
                }}/>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Financial summary */}
      <div style={{ padding: '14px 20px 0' }}>
        <Card c={c} cardStyle={cardStyle}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 14 }}>
            <FinRow label={`${bags} × ${ftCedi(unit)}`} value={ftCedi(subtotal)} c={c}/>
            <FinRow label="Cost of goods" value={'− ' + ftCedi(cost)} c={c} muted/>
            {payout > 0 && <FinRow label="Crew payout" value={'− ' + ftCedi(payout)} c={c} muted/>}
            <div style={{ height: 1, background: c.divider, margin: '4px 0' }}/>
            <FinRow label={mode === 'sell-now' ? 'Net profit' : 'Projected profit'} value={ftCedi(net)} c={c} highlight/>
          </div>
        </Card>
      </div>

      {/* Sticky bottom CTA */}
      <div style={{
        position: 'absolute', left: 0, right: 0, bottom: 0,
        padding: '14px 20px 30px',
        background: `linear-gradient(to bottom, transparent, ${c.bgMuted} 30%)`,
      }}>
        <Button c={c} variant="primary" size="lg" full disabled={insufficient}
          icon={mode === 'sell-now' ? <Icon.Check size={20}/> : <Icon.Drop size={20}/>}
          onClick={handleSubmit}>
          {mode === 'sell-now'
            ? `Mark as sold · ${ftCedi(subtotal)}`
            : `Add to ledger · ${bags} bag${bags > 1 ? 's' : ''}`}
        </Button>
      </div>
    </div>
  );
}

function FinRow({ label, value, c, muted, highlight }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <span style={{ color: muted ? c.textMute : c.text, fontWeight: muted ? 500 : 600 }}>{label}</span>
      <span style={{
        color: highlight ? c.success : (muted ? c.textMute : c.text),
        fontWeight: highlight ? 700 : (muted ? 500 : 600),
        fontVariantNumeric: 'tabular-nums', letterSpacing: -0.2,
        fontSize: highlight ? 16 : 14,
      }}>{value}</span>
    </div>
  );
}

function ToggleSwitch({ on, onChange, c }) {
  return (
    <button onClick={() => onChange(!on)}
      style={{
        width: 44, height: 26, borderRadius: 13, border: 0,
        background: on ? c.success : c.bgMuted, position: 'relative',
        cursor: 'pointer', transition: 'background 150ms ease',
        flexShrink: 0,
      }}>
      <div style={{
        position: 'absolute', top: 2, left: on ? 20 : 2,
        width: 22, height: 22, borderRadius: 11, background: '#fff',
        boxShadow: '0 1px 2px rgba(0,0,0,0.2)',
        transition: 'left 150ms ease',
      }}/>
    </button>
  );
}

Object.assign(window, { OrderSheet, FinRow, ToggleSwitch });
