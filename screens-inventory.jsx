// flowtrack/screens-inventory.jsx — Crew + Inventory tab.
// Renamed semantically: this tab tracks STOCK (per-hall, with a tricycle-drop log)
// and CREW PAYROLL (weekly payout to runners).

function InventoryScreen({ c, cardStyle, stock, inventoryLog, onAddStock }) {
  // Build per-hall totals from the inventory log + the seeded onHand.
  const totalOnHand = (stock.hall7.onHand || 0) + (stock.africa.onHand || 0);
  const lowHall = Object.entries(stock)
    .filter(([k]) => k === 'hall7' || k === 'africa')
    .find(([, v]) => v.onHand <= (stock.reorderThreshold ?? 10));

  return (
    <div style={{ background: c.bgMuted, minHeight: '100%', paddingBottom: 100 }}>
      <div style={{ padding: '14px 20px 4px' }}>
        <div style={{ fontSize: 13, color: c.textMute, fontWeight: 500 }}>Thursday · 21 May</div>
        <div style={{ fontSize: 28, fontWeight: 700, color: c.text, letterSpacing: -0.6 }}>Stock & Crew</div>
      </div>

      {/* Per-hall stock cards */}
      <div style={{ padding: '14px 20px 0', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <SectionLabel c={c}>Stock by hall</SectionLabel>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <HallStockTile c={c} cardStyle={cardStyle} hall="hall7"  stock={stock.hall7}  threshold={stock.reorderThreshold}/>
          <HallStockTile c={c} cardStyle={cardStyle} hall="africa" stock={stock.africa} threshold={stock.reorderThreshold}/>
        </div>
        {lowHall && (
          <div style={{
            padding: '10px 12px', borderRadius: 12,
            background: c.warnSoft, color: c.warn,
            fontSize: 12, fontWeight: 500, lineHeight: 1.4,
          }}>
            <b>{ftHallName(lowHall[0])} stock is low</b> · {lowHall[1].onHand} bags left. Plan the next tricycle drop.
          </div>
        )}
        <Button c={c} variant="primary" size="md" full
          icon={<Icon.Plus size={18}/>} onClick={onAddStock}>
          Add inventory
        </Button>
      </div>

      {/* Inventory log */}
      <div style={{ padding: '22px 20px 10px', display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontSize: 19, fontWeight: 700, color: c.text, letterSpacing: -0.4 }}>Inventory log</div>
          <div style={{ fontSize: 13, color: c.textMute, marginTop: 2 }}>Tricycle drops · supplier top-ups</div>
        </div>
        <div style={{ fontSize: 12, color: c.textMute, fontWeight: 600 }}>{inventoryLog.length} entries</div>
      </div>
      <div style={{ padding: '0 20px' }}>
        <Card c={c} cardStyle={cardStyle} padded={false}>
          {inventoryLog.length === 0 ? (
            <div style={{ padding: '24px 16px', textAlign: 'center', color: c.textFaint, fontSize: 13 }}>
              No drops logged yet. Tap <b>Add inventory</b> to log your first tricycle drop.
            </div>
          ) : inventoryLog.map((it, i) => (
            <div key={it.id} style={{
              display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px',
              borderBottom: i < inventoryLog.length - 1 ? `1px solid ${c.divider}` : 'none',
            }}>
              <div style={{
                width: 42, height: 42, borderRadius: 12, flexShrink: 0,
                background: c.accentSoft, color: c.accentSoftText,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Icon.Tricycle size={22}/>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ fontWeight: 600, fontSize: 15, color: c.text }}>+{it.bags} bags</div>
                  <Pill c={c} tone="accent">{ftHallName(it.hall)}</Pill>
                </div>
                <div style={{ fontSize: 12, color: c.textMute, marginTop: 2 }}>
                  {fmtInvDate(it.date)} · {it.source || '—'}
                </div>
                {it.notes && (
                  <div style={{ fontSize: 11, color: c.textFaint, marginTop: 2, fontStyle: 'italic' }}>
                    {it.notes}
                  </div>
                )}
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: c.textMute }}>Cost</div>
                <div style={{ fontWeight: 700, fontSize: 14, color: c.text, fontVariantNumeric: 'tabular-nums', letterSpacing: -0.2 }}>
                  {ftCedi(it.bags * (it.unitCost ?? FT_BASE_COST))}
                </div>
              </div>
            </div>
          ))}
        </Card>
      </div>

      {/* Crew payroll */}
      <CrewSection c={c} cardStyle={cardStyle}/>
    </div>
  );
}

function HallStockTile({ c, cardStyle, hall, stock, threshold = 10 }) {
  const low = stock.onHand <= threshold;
  return (
    <Card c={c} cardStyle={cardStyle}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: c.textMute, textTransform: 'uppercase', letterSpacing: 0.6 }}>{ftHallName(hall)}</div>
          <div style={{
            width: 28, height: 28, borderRadius: 8,
            background: low ? c.warnSoft : c.accentSoft,
            color: low ? c.warn : c.accentSoftText,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Icon.Drop size={16}/>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
          <span style={{ fontSize: 30, fontWeight: 700, color: c.text, letterSpacing: -0.8, fontVariantNumeric: 'tabular-nums' }}>{stock.onHand}</span>
          <span style={{ fontSize: 12, color: c.textMute, fontWeight: 500 }}>bags</span>
        </div>
        <div style={{ fontSize: 11, color: low ? c.warn : c.textFaint, fontWeight: low ? 600 : 500 }}>
          {low ? `Low \u2014 reorder soon` : `last drop ${fmtInvDate(stock.lastDelivery)}`}
        </div>
      </div>
    </Card>
  );
}

function CrewSection({ c, cardStyle }) {
  const totalBags = FT_CREW.filter(r => !r.isOwner).reduce((s, r) => s + r.thisWeekBags, 0);
  const totalPay = totalBags * FT_PAYOUT_RATE;
  return (
    <>
      <div style={{ padding: '24px 20px 10px', display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontSize: 19, fontWeight: 700, color: c.text, letterSpacing: -0.4 }}>Crew payroll</div>
          <div style={{ fontSize: 13, color: c.textMute, marginTop: 2 }}>Weekend payout · Sat 24 May</div>
        </div>
        <Pill c={c} tone="warn" size="lg" icon={<Icon.Clock size={12}/>}>Pay Sat</Pill>
      </div>
      <div style={{ padding: '0 20px 0' }}>
        <Card c={c} cardStyle={cardStyle}>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 600, color: c.textMute, textTransform: 'uppercase', letterSpacing: 0.6 }}>Owed this week</div>
              <div style={{ fontSize: 32, fontWeight: 700, color: c.text, letterSpacing: -0.8, fontVariantNumeric: 'tabular-nums', marginTop: 4 }}>
                {ftCedi(totalPay)}
              </div>
              <div style={{ fontSize: 12, color: c.textMute }}>{totalBags} crew-delivered bags · {ftCedi(FT_PAYOUT_RATE)} / bag</div>
            </div>
          </div>
        </Card>
      </div>
      <div style={{ padding: '14px 20px 0' }}>
        <Card c={c} cardStyle={cardStyle} padded={false}>
          {FT_CREW.map((r, i, arr) => {
            const pay = r.isOwner ? 0 : r.thisWeekBags * FT_PAYOUT_RATE;
            return (
              <div key={r.id} style={{
                display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px',
                borderBottom: i < arr.length - 1 ? `1px solid ${c.divider}` : 'none',
              }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 22,
                  background: r.isOwner ? c.accentSoft : c.bgMuted,
                  color: r.isOwner ? c.accentSoftText : c.text,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 700, fontSize: 15,
                }}>{r.initials}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 15, color: c.text }}>
                    {r.name}{r.isOwner && <span style={{ fontSize: 11, color: c.textMute, fontWeight: 500, marginLeft: 6 }}>· you</span>}
                  </div>
                  <div style={{ fontSize: 12, color: c.textMute, marginTop: 2 }}>{r.thisWeekBags} bags · {r.isOwner ? 'no payout' : ftCedi(FT_PAYOUT_RATE) + '/bag'}</div>
                </div>
                <div style={{ fontWeight: 700, fontSize: 16, color: r.isOwner ? c.textFaint : c.text, fontVariantNumeric: 'tabular-nums', letterSpacing: -0.2 }}>
                  {r.isOwner ? '—' : ftCedi(pay)}
                </div>
              </div>
            );
          })}
        </Card>
      </div>
    </>
  );
}

// ── AddInventoryScreen ──────────────────────────────────────────────────
function AddInventoryScreen({ c, cardStyle, onCancel, onSave }) {
  const todayIso = FT_TODAY.toISOString().slice(0, 10);
  const [hall, setHall]       = React.useState('hall7');
  const [bags, setBags]       = React.useState(20);
  const [date, setDate]       = React.useState(todayIso);
  const [source, setSource]   = React.useState('Voltic depot — Asafo');
  const [unitCost, setUnitCost] = React.useState(FT_BASE_COST);
  const [notes, setNotes]     = React.useState('');

  const canSave = bags > 0 && hall && date;

  return (
    <div style={{ background: c.bgMuted, minHeight: '100%', paddingBottom: 140, position: 'relative' }}>
      <div style={{ padding: '14px 12px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <button onClick={onCancel}
          style={{
            border: 0, background: 'transparent', color: c.accent,
            fontWeight: 500, fontSize: 16, padding: '8px 12px', cursor: 'pointer',
          }}>Cancel</button>
        <div style={{ fontSize: 15, fontWeight: 600, color: c.text }}>Add inventory</div>
        <div style={{ width: 64 }}/>
      </div>

      {/* Hero — bags */}
      <div style={{ padding: '14px 20px 0' }}>
        <Card c={c} cardStyle={cardStyle}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: c.textMute, textTransform: 'uppercase', letterSpacing: 0.6 }}>Bags added</div>
              <div style={{ fontSize: 13, color: c.textMute, marginTop: 4 }}>{ftCedi(bags * unitCost)} cost @ {ftCedi(unitCost)} / bag</div>
            </div>
            <Stepper value={bags} onChange={setBags} min={1} max={200} c={c}/>
          </div>
        </Card>
      </div>

      {/* Hall picker */}
      <div style={{ padding: '14px 20px 0' }}>
        <Card c={c} cardStyle={cardStyle}>
          <div style={{ fontSize: 11, fontWeight: 700, color: c.textMute, textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 10 }}>For which hall?</div>
          <Segmented value={hall} onChange={setHall} c={c}
            options={[
              { value: 'hall7',  label: 'Hall 7' },
              { value: 'africa', label: 'Africa Hall' },
            ]}/>
          <div style={{ fontSize: 12, color: c.textFaint, marginTop: 10, lineHeight: 1.4 }}>
            Sales to <b style={{ color: c.text }}>{ftHallName(hall)}</b> will subtract from this batch, not the other hall's stock.
          </div>
        </Card>
      </div>

      {/* Date + source + cost */}
      <div style={{ padding: '14px 20px 0' }}>
        <Card c={c} cardStyle={cardStyle}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <DateField label="Date received" value={date} onChange={setDate} c={c}/>
            <TextField label="Source / supplier" value={source} onChange={setSource} placeholder="Voltic depot — Asafo" c={c}/>
            <UnitCostField c={c} value={unitCost} onChange={setUnitCost}/>
            <TextField label="Notes (optional)" value={notes} onChange={setNotes} placeholder="e.g. tricycle drop · afternoon" c={c}/>
          </div>
        </Card>
      </div>

      {/* Summary */}
      <div style={{ padding: '14px 20px 0' }}>
        <Card c={c} cardStyle={cardStyle} style={{ background: c.accentSoft, border: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: c.accentSoftText }}>
              {ftHallName(hall)} stock after drop
            </div>
            <div style={{ fontSize: 22, fontWeight: 700, color: c.accentSoftText, fontVariantNumeric: 'tabular-nums', letterSpacing: -0.4 }}>
              +{bags} bags
            </div>
          </div>
        </Card>
      </div>

      <div style={{
        position: 'absolute', left: 0, right: 0, bottom: 0,
        padding: '14px 20px 30px',
        background: `linear-gradient(to bottom, transparent, ${c.bgMuted} 30%)`,
      }}>
        <Button c={c} variant="primary" size="lg" full disabled={!canSave}
          onClick={() => onSave({ hall, bags, date, source: source.trim(), unitCost, notes: notes.trim() })}>
          Log drop · {bags} bags
        </Button>
      </div>
    </div>
  );
}

function DateField({ label, value, onChange, c }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div style={{ fontSize: 12, fontWeight: 600, color: c.textMute, textTransform: 'uppercase', letterSpacing: 0.6 }}>{label}</div>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        height: 52, padding: '0 16px', borderRadius: 14,
        background: c.bgMuted, border: `1px solid ${c.border}`,
      }}>
        <div style={{ color: c.textMute }}><Icon.Clock size={16}/></div>
        <input type="date" value={value} onChange={(e) => onChange(e.target.value)}
          style={{
            flex: 1, border: 0, background: 'transparent', outline: 'none',
            fontFamily: FT_FONT_STACK, fontSize: 16, color: c.text,
          }}/>
      </div>
    </div>
  );
}

function UnitCostField({ c, value, onChange }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div style={{ fontSize: 12, fontWeight: 600, color: c.textMute, textTransform: 'uppercase', letterSpacing: 0.6 }}>Wholesale cost per bag</div>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        height: 52, padding: '0 16px', borderRadius: 14,
        background: c.bgMuted, border: `1px solid ${c.border}`,
      }}>
        <div style={{ color: c.textMute, fontWeight: 700 }}>GHS</div>
        <input type="number" min={1} step={0.5} value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          style={{
            flex: 1, border: 0, background: 'transparent', outline: 'none',
            fontFamily: FT_FONT_STACK, fontSize: 16, color: c.text,
            textAlign: 'right', fontVariantNumeric: 'tabular-nums',
          }}/>
      </div>
    </div>
  );
}

function fmtInvDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d)) return iso;
  const days = Math.floor((FT_TODAY.getTime() - d.getTime()) / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return days + ' days ago';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

Object.assign(window, { InventoryScreen, AddInventoryScreen, fmtInvDate });
