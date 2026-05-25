// flowtrack/screens-customer.jsx — Add/Edit Customer + Customer Detail.
// New customers can also be created WITH a pre-order in one shot:
//   - bags stepper
//   - payment radio: Pay pre-order | Pay on delivery
//   - on save, the pre-order is queued into the Sunday ledger
//
// Pre-orders carry paid + delivered booleans. Pre-paid orders show as paid
// the moment they're saved; on-delivery orders flip to paid when the runner
// marks them delivered.

function AddCustomerScreen({ c, cardStyle, initial, onCancel, onSave }) {
  const [name, setName]   = React.useState(initial?.name || '');
  const [phone, setPhone] = React.useState(initial?.phone || '+233 ');
  const [hall, setHall]   = React.useState(initial?.hall || 'hall7');
  const [floor, setFloor] = React.useState(initial?.floor || 1);
  const [room, setRoom]   = React.useState(initial?.room || null);

  // Order block — only shown for NEW customers.
  const isEdit = !!initial;
  const [includeOrder, setIncludeOrder] = React.useState(!isEdit);
  const [bags, setBags] = React.useState(1);
  const [payment, setPayment] = React.useState('preorder'); // preorder | on-delivery
  const [note, setNote] = React.useState('');

  const hallDef = FT_HALLS[hall];
  const canSave = name.trim().length > 1 && phone.trim().length > 6 && room != null;

  const subtotal = bags * FT_RETAIL_PRICE;

  return (
    <div style={{ background: c.bgMuted, minHeight: '100%', paddingBottom: 140, position: 'relative' }}>
      <div style={{ padding: '14px 12px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <button onClick={onCancel}
          style={{
            border: 0, background: 'transparent', color: c.accent,
            fontWeight: 500, fontSize: 16, padding: '8px 12px', cursor: 'pointer',
          }}>Cancel</button>
        <div style={{ fontSize: 15, fontWeight: 600, color: c.text }}>{isEdit ? 'Edit' : 'New'} customer</div>
        <div style={{ width: 64 }}/>
      </div>

      {/* Avatar preview */}
      <div style={{ padding: '14px 20px 6px', display: 'flex', justifyContent: 'center' }}>
        <Avatar name={name || '··'} c={c} size={80}/>
      </div>

      {/* ── Customer details ─────────────────────────────────────────── */}
      <div style={{ padding: '8px 20px 0', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <SectionLabel c={c}>Customer details</SectionLabel>
        <Card c={c} cardStyle={cardStyle}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <TextField label="Full name" value={name} onChange={setName} placeholder="e.g. Ama Boateng" c={c}/>
            <TextField label="Phone" value={phone} onChange={setPhone} placeholder="+233 24 ..." c={c} type="tel"
              adornment={<Icon.Phone size={16}/>}/>
          </div>
        </Card>

        {/* Hall + Floor */}
        <Card c={c} cardStyle={cardStyle}>
          <div style={{ fontSize: 11, fontWeight: 600, color: c.textMute, textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 10 }}>Hall</div>
          <Segmented value={hall} onChange={(v) => { setHall(v); setFloor(1); setRoom(null); }} c={c}
            options={[
              { value: 'hall7', label: 'Hall 7' },
              { value: 'africa', label: 'Africa Hall' },
            ]}/>
          <div style={{ fontSize: 11, fontWeight: 600, color: c.textMute, textTransform: 'uppercase', letterSpacing: 0.6, margin: '18px 0 10px' }}>Floor</div>
          <div style={{ display: 'flex', gap: 8 }}>
            {Array.from({ length: hallDef.floors }, (_, i) => i + 1).map(f => {
              const on = floor === f;
              return (
                <button key={f} onClick={() => { setFloor(f); setRoom(null); }}
                  style={{
                    flex: 1, height: 44, borderRadius: 12, cursor: 'pointer',
                    background: on ? c.accent : c.bgMuted,
                    color: on ? '#fff' : c.text,
                    border: on ? 0 : `1px solid ${c.border}`,
                    fontWeight: 600, fontSize: 14, fontFamily: FT_FONT_STACK,
                  }}>Floor {f}</button>
              );
            })}
          </div>
        </Card>

        {/* Room map */}
        <Card c={c} cardStyle={cardStyle}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: c.textMute, textTransform: 'uppercase', letterSpacing: 0.6 }}>Room · Floor {floor}</div>
            {room != null && (
              <div style={{ fontSize: 13, fontWeight: 700, color: c.accent, fontVariantNumeric: 'tabular-nums' }}>
                {hallDef.fmtRoom(floor, room)}
              </div>
            )}
          </div>
          <RoomMap hall={hall} floor={floor} selectedRoom={room} onSelect={setRoom} c={c}/>
          <div style={{ marginTop: 10, fontSize: 11, color: c.textFaint, display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <span><i style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 2, background: c.accent, marginRight: 5, verticalAlign: 1 }}/>Selected</span>
            <span><i style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 2, background: c.accentSoft, marginRight: 5, verticalAlign: 1 }}/>Existing</span>
            <span><i style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 2, background: c.bgMuted, marginRight: 5, verticalAlign: 1, border: `1px solid ${c.border}` }}/>Vacant</span>
          </div>
        </Card>

        {/* ── Order block ────────────────────────────────────────────── */}
        {!isEdit && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 4px 0' }}>
              <SectionLabel c={c} noMargin>Add an order</SectionLabel>
              <ToggleSwitch on={includeOrder} onChange={setIncludeOrder} c={c}/>
            </div>

            {includeOrder && (
              <>
                {/* Bags */}
                <Card c={c} cardStyle={cardStyle}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: c.text }}>Bags ordered</div>
                      <div style={{ fontSize: 12, color: c.textMute, marginTop: 4 }}>{ftCedi(FT_RETAIL_PRICE)} per bag · {ftCedi(subtotal)} total</div>
                    </div>
                    <Stepper value={bags} onChange={setBags} min={1} max={9} c={c}/>
                  </div>
                </Card>

                {/* Payment */}
                <Card c={c} cardStyle={cardStyle}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: c.textMute, textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 10 }}>Payment</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <PayChoice
                      c={c}
                      on={payment === 'preorder'}
                      onClick={() => setPayment('preorder')}
                      title="Pay pre-order"
                      desc={`Customer pays ${ftCedi(subtotal)} now. Marked paid in ledger.`}
                      glyph="₵"
                      glyphTint={c.success}
                    />
                    <PayChoice
                      c={c}
                      on={payment === 'on-delivery'}
                      onClick={() => setPayment('on-delivery')}
                      title="Pay on delivery"
                      desc="Marked unpaid until handoff. Collect on drop-off."
                      glyph="⏲"
                      glyphTint={c.warn}
                    />
                  </div>
                </Card>

                {/* Optional note */}
                <Card c={c} cardStyle={cardStyle}>
                  <TextField label="Delivery note (optional)" value={note} onChange={setNote} placeholder="e.g. drop after 6pm" c={c}/>
                </Card>
              </>
            )}
          </>
        )}
      </div>

      {/* Sticky save */}
      <div style={{
        position: 'absolute', left: 0, right: 0, bottom: 0,
        padding: '14px 20px 30px',
        background: `linear-gradient(to bottom, transparent, ${c.bgMuted} 30%)`,
      }}>
        <Button c={c} variant="primary" size="lg" full disabled={!canSave}
          onClick={() => onSave({
            customer: { name: name.trim(), phone: phone.trim(), hall, floor, room },
            order: !isEdit && includeOrder ? { bags, payment, note: note.trim() } : null,
          })}>
          {isEdit ? 'Save changes' : (includeOrder
            ? `Save · queue ${bags} bag${bags>1?'s':''}`
            : 'Save customer')}
        </Button>
      </div>
    </div>
  );
}

function SectionLabel({ children, c, noMargin }) {
  return (
    <div style={{
      fontSize: 11, fontWeight: 700, color: c.textMute,
      textTransform: 'uppercase', letterSpacing: 0.8,
      padding: '0 4px', margin: noMargin ? 0 : '4px 0 -4px',
    }}>{children}</div>
  );
}

function PayChoice({ c, on, onClick, title, desc, glyph, glyphTint }) {
  return (
    <div onClick={onClick}
      style={{
        display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer',
        padding: 12, borderRadius: 14,
        border: on ? `2px solid ${c.accent}` : `1px solid ${c.border}`,
        background: on ? c.accentSoft : 'transparent',
      }}>
      <div style={{
        width: 40, height: 40, borderRadius: 12, flexShrink: 0,
        background: on ? c.accent : c.bgMuted,
        color: on ? '#fff' : glyphTint,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 20, fontWeight: 700,
      }}>{glyph}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 600, fontSize: 14, color: on ? c.accentSoftText : c.text, letterSpacing: -0.2 }}>{title}</div>
        <div style={{ fontSize: 12, color: c.textMute, marginTop: 2, lineHeight: 1.35 }}>{desc}</div>
      </div>
      <div style={{
        width: 22, height: 22, borderRadius: 11, marginLeft: 4, flexShrink: 0,
        border: on ? 0 : `2px solid ${c.border}`,
        background: on ? c.accent : 'transparent',
        color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>{on && <Icon.Check size={14}/>}</div>
    </div>
  );
}

// ── RoomMap — floor grid of rooms; existing customers tinted ───────────────
function RoomMap({ hall, floor, selectedRoom, onSelect, c }) {
  const hallDef = FT_HALLS[hall];
  const N = hallDef.roomsPerFloor;
  const occupied = new Set(
    FT_CUSTOMERS.filter(x => x.hall === hall && x.floor === floor).map(x => x.room)
  );
  const half = Math.ceil(N / 2);
  const topRow = Array.from({ length: half }, (_, i) => i + 1);
  const botRow = Array.from({ length: N - half }, (_, i) => half + 1 + i);
  return (
    <div style={{
      background: c.bgMuted, borderRadius: 14, padding: '14px 12px',
      border: `1px dashed ${c.border}`,
    }}>
      <RoomRow rooms={topRow}     selected={selectedRoom} occupied={occupied} onSelect={onSelect} c={c}/>
      <div style={{
        margin: '12px auto', height: 10, borderRadius: 5,
        background: c.surfaceAlt,
        position: 'relative', maxWidth: '85%',
      }}>
        <div style={{
          position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)',
          fontSize: 9, color: c.textFaint, letterSpacing: 1.2, fontWeight: 600,
          background: c.surfaceAlt, padding: '0 8px',
        }}>CORRIDOR</div>
      </div>
      <RoomRow rooms={botRow} selected={selectedRoom} occupied={occupied} onSelect={onSelect} c={c}/>
    </div>
  );
}

function RoomRow({ rooms, selected, occupied, onSelect, c }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${rooms.length}, 1fr)`, gap: 6 }}>
      {rooms.map(n => {
        const on = selected === n;
        const occ = occupied.has(n);
        return (
          <button key={n} onClick={() => onSelect(n)}
            style={{
              aspectRatio: '1 / 1', borderRadius: 8, cursor: 'pointer', fontFamily: FT_FONT_STACK,
              background: on ? c.accent : (occ ? c.accentSoft : c.surface),
              color: on ? '#fff' : (occ ? c.accentSoftText : c.text),
              border: on ? 0 : `1px solid ${c.border}`,
              fontWeight: 600, fontSize: 12, letterSpacing: -0.2,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: on ? `0 4px 10px ${c.accent}40` : 'none',
              transform: on ? 'scale(1.06)' : 'none',
              transition: 'all 150ms ease',
            }}>{String(n).padStart(2,'0')}</button>
        );
      })}
    </div>
  );
}

// ── Customer Detail — overview + actions ───────────────────────────────────
function CustomerDetail({ c, cardStyle, customer, onBack, onSell, onPlaceOrder, onEdit }) {
  const days = ftDaysSince(customer.lastSold);
  const risk = ftRiskLevel(customer);
  const isHigh = risk === 'high';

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
        <div style={{ fontSize: 15, fontWeight: 600, color: c.text }}>Customer</div>
        <button onClick={onEdit}
          style={{
            width: 40, height: 40, borderRadius: 20, border: `1px solid ${c.border}`,
            background: c.surface, color: c.text, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
          <Icon.Edit size={18}/>
        </button>
      </div>

      {/* Profile header */}
      <div style={{ padding: '18px 20px 0', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
        <Avatar name={customer.name} c={c} size={88} tone={isHigh ? 'risk' : 'accent'}/>
        <div>
          <div style={{ fontSize: 24, fontWeight: 700, color: c.text, letterSpacing: -0.5 }}>{customer.name}</div>
          <div style={{ fontSize: 14, color: c.textMute, marginTop: 4 }}>{ftHallName(customer.hall)} · {ftFmtRoom(customer)} · Floor {customer.floor}</div>
        </div>
        {isHigh && (
          <div style={{ marginTop: 4 }}>
            <FlameChip days={days} c={c} size="lg"/>
          </div>
        )}
      </div>

      {/* Native bridges */}
      <div style={{ padding: '20px 20px 0', display: 'flex', gap: 10 }}>
        <Button c={c} variant="secondary" size="md" full icon={<Icon.Phone size={16}/>}>Call</Button>
        <Button c={c} variant="secondary" size="md" full icon={<Icon.Chat size={16}/>}
          style={{ background: '#25D366', color: '#fff', border: 0 }}>WhatsApp</Button>
      </div>

      {/* Stats */}
      <div style={{ padding: '16px 20px 0' }}>
        <Card c={c} cardStyle={cardStyle} padded={false}>
          <div style={{ display: 'flex' }}>
            {[
              { label: 'Last sold',   value: `${days}d ago`, sub: customer.lastBags + ' bag' + (customer.lastBags > 1 ? 's' : '') },
              { label: 'Total bags',  value: customer.totalBags, sub: 'lifetime' },
              { label: 'Avg cycle',   value: '8 d',   sub: 'between buys' },
            ].map((s, i, arr) => (
              <React.Fragment key={i}>
                <div style={{ flex: 1, padding: '14px 8px', textAlign: 'center' }}>
                  <div style={{ fontSize: 10, fontWeight: 600, color: c.textMute, textTransform: 'uppercase', letterSpacing: 0.8 }}>{s.label}</div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: c.text, marginTop: 4, letterSpacing: -0.3, fontVariantNumeric: 'tabular-nums' }}>{s.value}</div>
                  <div style={{ fontSize: 11, color: c.textFaint, marginTop: 2 }}>{s.sub}</div>
                </div>
                {i < arr.length - 1 && <div style={{ width: 1, background: c.divider }}/>}
              </React.Fragment>
            ))}
          </div>
        </Card>
      </div>

      {/* Recent activity */}
      <div style={{ padding: '20px 20px 10px', fontSize: 19, fontWeight: 700, color: c.text, letterSpacing: -0.4 }}>
        Recent activity
      </div>
      <div style={{ padding: '0 20px' }}>
        <Card c={c} cardStyle={cardStyle} padded={false}>
          {[
            { date: `Day ${days}`, label: `${customer.lastBags} bag${customer.lastBags > 1 ? 's' : ''} · Crew delivered`, hint: ftCedi(customer.lastBags * FT_RETAIL_PRICE) },
            { date: `Day ${days + 8}`, label: '1 bag · Self-delivered', hint: ftCedi(13) },
            { date: `Day ${days + 15}`, label: '2 bags · Room pickup', hint: ftCedi(26) },
          ].map((r, i, arr) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px',
              borderBottom: i < arr.length - 1 ? `1px solid ${c.divider}` : 'none',
            }}>
              <div style={{
                width: 38, height: 38, borderRadius: 12, background: c.bgMuted,
                color: c.accent, display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Icon.Drop size={18}/>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14, color: c.text }}>{r.label}</div>
                <div style={{ fontSize: 12, color: c.textMute, marginTop: 2 }}>{r.date} ago</div>
              </div>
              <div style={{ fontWeight: 600, fontSize: 14, color: c.text, fontVariantNumeric: 'tabular-nums' }}>{r.hint}</div>
            </div>
          ))}
        </Card>
      </div>

      {/* Sticky CTA — Sell now / Place order */}
      <div style={{
        position: 'absolute', left: 0, right: 0, bottom: 0,
        padding: '14px 20px 30px',
        background: `linear-gradient(to bottom, transparent, ${c.bgMuted} 30%)`,
      }}>
        <div style={{ display: 'flex', gap: 10 }}>
          <Button c={c} variant="secondary" size="lg" full
            icon={<Icon.Clock size={20}/>}
            onClick={onPlaceOrder}>
            Place order
          </Button>
          <Button c={c} variant="primary" size="lg" full
            icon={<Icon.Drop size={20}/>}
            onClick={onSell}>
            Sell now
          </Button>
        </div>
        <div style={{ textAlign: 'center', fontSize: 11, color: c.textFaint, marginTop: 10, lineHeight: 1.4 }}>
          <b>Sell now</b> if {customer.name.split(' ')[0]} is here · <b>Place order</b> to queue for later pickup or delivery.
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { AddCustomerScreen, CustomerDetail, RoomMap, SectionLabel, PayChoice });
