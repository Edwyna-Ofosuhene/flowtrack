// flowtrack/screens-people.jsx — People (Customers) page.
// Features:
//   • Hall filter segmented control
//   • Search by name or room
//   • Admin-only delete mode (Manage button → trash icons → confirm)
//   • "New" badge for customers who haven't bought yet (totalBags === 0)
//   • Per-customer "Day N" countdown — alerts admin on Day 7+ with flame chip

function PeopleScreen({ c, cardStyle, customers, onOpenCustomer, onNew, onDelete }) {
  const [q, setQ] = React.useState('');
  const [hallFilter, setHallFilter] = React.useState('all');
  const [manage, setManage] = React.useState(false);
  const [confirmDelete, setConfirmDelete] = React.useState(null); // customer id

  const filtered = customers
    .filter(x => hallFilter === 'all' || x.hall === hallFilter)
    .filter(x =>
      x.name.toLowerCase().includes(q.toLowerCase()) ||
      ftFmtRoom(x).toLowerCase().includes(q.toLowerCase()));

  // Sort: high-risk first, then medium, then by days desc.
  const sorted = [...filtered].sort((a, b) => {
    const da = ftDaysSince(a.lastSold);
    const db = ftDaysSince(b.lastSold);
    return db - da;
  });

  // Group by hall when 'all' is selected.
  const groups = hallFilter === 'all'
    ? Object.entries(sorted.reduce((acc, x) => {
        (acc[x.hall] = acc[x.hall] || []).push(x);
        return acc;
      }, {}))
    : [[hallFilter, sorted]];

  const highRiskTotal = customers.filter(x => x.totalBags > 0 && ftRiskLevel(x) === 'high').length;

  const handleDelete = (id) => {
    onDelete(id);
    setConfirmDelete(null);
  };

  return (
    <div style={{ background: c.bgMuted, minHeight: '100%', paddingBottom: 100 }}>
      <div style={{ padding: '14px 20px 4px', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 28, fontWeight: 700, color: c.text, letterSpacing: -0.6 }}>People</div>
          <div style={{ fontSize: 13, color: c.textMute, marginTop: 2 }}>
            {customers.length} saved · <span style={{ color: c.risk, fontWeight: 600 }}>{highRiskTotal} alert</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => setManage(m => !m)}
            style={{
              height: 36, padding: '0 12px', borderRadius: 18,
              border: manage ? 0 : `1px solid ${c.border}`,
              background: manage ? c.accent : c.surface,
              color: manage ? '#fff' : c.text, cursor: 'pointer',
              fontWeight: 600, fontSize: 13, fontFamily: FT_FONT_STACK,
            }}>
            {manage ? 'Done' : 'Manage'}
          </button>
          <button onClick={onNew}
            style={{
              width: 44, height: 44, borderRadius: 22, border: 0,
              background: c.accent, color: '#fff', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: `0 4px 12px ${c.accent}55`,
            }}
            aria-label="Add customer">
            <Icon.Plus size={22}/>
          </button>
        </div>
      </div>

      {/* Admin warning when manage mode is on */}
      {manage && (
        <div style={{ padding: '10px 20px 0' }}>
          <div style={{
            padding: '10px 12px', borderRadius: 12,
            background: c.riskSoft, color: c.risk,
            fontSize: 12, fontWeight: 500, lineHeight: 1.4,
            display: 'flex', alignItems: 'center', gap: 8,
          }}>
            <div style={{ flexShrink: 0 }}><Icon.Flame size={14}/></div>
            <div><b>Admin mode.</b> Tap a customer's trash icon to remove them from the database. Sales history will be lost.</div>
          </div>
        </div>
      )}

      {/* Hall filter */}
      <div style={{ padding: '12px 20px 0' }}>
        <Segmented value={hallFilter} onChange={setHallFilter} c={c}
          options={[
            { value: 'all',    label: 'All halls' },
            { value: 'hall7',  label: 'Hall 7' },
            { value: 'africa', label: 'Africa Hall' },
          ]}/>
      </div>

      {/* Search */}
      <div style={{ padding: '12px 20px 6px' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          height: 44, padding: '0 14px', borderRadius: 14,
          background: c.surface, border: `1px solid ${c.border}`,
        }}>
          <div style={{ color: c.textMute }}><Icon.Search size={18}/></div>
          <input value={q} onChange={(e) => setQ(e.target.value)}
            placeholder="Search name or room…"
            style={{
              flex: 1, border: 0, background: 'transparent', outline: 'none',
              fontFamily: FT_FONT_STACK, fontSize: 15, color: c.text,
            }}/>
        </div>
      </div>

      {/* Groups */}
      {groups.map(([hallId, list]) => (
        <div key={hallId} style={{ padding: '12px 20px 0' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: c.textMute, textTransform: 'uppercase', letterSpacing: 0.6, padding: '4px 4px 8px' }}>
            {ftHallName(hallId)} · {list.length}
          </div>
          <Card c={c} cardStyle={cardStyle} padded={false}>
            {list.length === 0 ? (
              <div style={{ padding: '14px 16px', textAlign: 'center', color: c.textFaint, fontSize: 13 }}>
                No customers match.
              </div>
            ) : list.map((x, i) => {
              const days = ftDaysSince(x.lastSold);
              const risk = ftRiskLevel(x);
              const isHigh = risk === 'high' && x.totalBags > 0;
              const isNew = x.totalBags === 0;
              return (
                <div key={x.id}
                  onClick={() => !manage && onOpenCustomer(x.id)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '14px 16px', cursor: manage ? 'default' : 'pointer',
                    borderBottom: i < list.length - 1 ? `1px solid ${c.divider}` : 'none',
                  }}>
                  <Avatar name={x.name} c={c} size={40} tone={isHigh ? 'risk' : 'accent'}/>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div style={{ fontWeight: 600, fontSize: 15, color: c.text, letterSpacing: -0.2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{x.name}</div>
                      {isNew && <Pill c={c} tone="accent">NEW</Pill>}
                    </div>
                    <div style={{ fontSize: 12, color: c.textMute, marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {ftFmtRoom(x)}
                      {x.totalBags > 0 && <> · Day {days}</>}
                      {x.totalBags === 0 && <> · awaiting first sale</>}
                    </div>
                  </div>
                  {!manage && isHigh && <FlameChip days={days} c={c}/>}
                  {manage ? (
                    <button onClick={(e) => { e.stopPropagation(); setConfirmDelete(x.id); }}
                      style={{
                        width: 40, height: 40, borderRadius: 12, border: 0,
                        background: c.riskSoft, color: c.risk, cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        flexShrink: 0,
                      }}
                      aria-label={`Delete ${x.name}`}>
                      <TrashIcon size={18}/>
                    </button>
                  ) : (
                    <div style={{ color: c.textFaint, marginLeft: 4, flexShrink: 0 }}><Icon.ChevronRight/></div>
                  )}
                </div>
              );
            })}
          </Card>
        </div>
      ))}

      {/* Delete confirm dialog */}
      {confirmDelete && (() => {
        const cust = customers.find(x => x.id === confirmDelete);
        if (!cust) return null;
        return (
          <ConfirmDialog c={c} cardStyle={cardStyle}
            title="Delete customer?"
            message={<>
              Remove <b>{cust.name}</b> from the database? Their sales history
              and pending orders will be lost. This can't be undone.
            </>}
            confirmLabel="Delete"
            danger
            onCancel={() => setConfirmDelete(null)}
            onConfirm={() => handleDelete(cust.id)}/>
        );
      })()}
    </div>
  );
}

function TrashIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 7h16"/>
      <path d="M9 7V4h6v3"/>
      <path d="M6 7l1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13"/>
      <path d="M10 11v7M14 11v7"/>
    </svg>
  );
}

function ConfirmDialog({ c, title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', danger, onConfirm, onCancel }) {
  return (
    <div style={{
      position: 'absolute', inset: 0, zIndex: 80,
      background: 'rgba(11,22,38,0.55)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24, animation: 'ft-fade-in 200ms ease',
    }} onClick={onCancel}>
      <div onClick={(e) => e.stopPropagation()}
        style={{
          background: c.surface, borderRadius: 22, padding: 22,
          width: '100%', maxWidth: 320,
          boxShadow: '0 20px 48px rgba(0,0,0,0.3)',
          border: `1px solid ${c.border}`,
          animation: 'ft-pop-in 220ms cubic-bezier(.2,.7,.2,1)',
        }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
          {danger && (
            <div style={{
              width: 36, height: 36, borderRadius: 18,
              background: c.riskSoft, color: c.risk,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}>
              <TrashIcon size={18}/>
            </div>
          )}
          <div style={{ fontSize: 17, fontWeight: 700, color: c.text, letterSpacing: -0.3 }}>{title}</div>
        </div>
        <div style={{ fontSize: 13, color: c.textMute, lineHeight: 1.45, marginBottom: 18 }}>{message}</div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button c={c} variant="secondary" size="md" full onClick={onCancel}>{cancelLabel}</Button>
          <Button c={c} variant={danger ? 'primary' : 'primary'} size="md" full
            style={danger ? { background: c.risk } : null}
            onClick={onConfirm}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { PeopleScreen, ConfirmDialog, TrashIcon });
