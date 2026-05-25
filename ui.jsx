// flowtrack/ui.jsx — Shared UI primitives for FlowTrack.
// All components accept a `c` (current theme palette) prop.

const FT_FONT_STACK = "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'SF Pro Display', system-ui, sans-serif";

// ── Icons — flat, line-style, currentColor ──────────────────────────────────
const Icon = {
  Home: ({ size = 22 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 10.5 12 3l9 7.5V20a1.5 1.5 0 0 1-1.5 1.5H4.5A1.5 1.5 0 0 1 3 20z"/><path d="M9.5 21.5v-7h5v7"/>
    </svg>
  ),
  Drop: ({ size = 22 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3.5s-6 6.5-6 11a6 6 0 0 0 12 0c0-4.5-6-11-6-11z"/>
    </svg>
  ),
  People: ({ size = 22 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="8" r="3.5"/><path d="M2.5 20.5c.6-3.3 3.4-5.5 6.5-5.5s5.9 2.2 6.5 5.5"/>
      <circle cx="17" cy="7" r="2.5"/><path d="M16 14.5c2.7.2 4.7 2.1 5.5 4.5"/>
    </svg>
  ),
  Truck: ({ size = 22 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.5 6.5h11v9H2.5z"/><path d="M13.5 9.5h5l3 3v3h-8z"/>
      <circle cx="7" cy="18" r="2"/><circle cx="17.5" cy="18" r="2"/>
    </svg>
  ),
  Plus: ({ size = 22 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M12 5v14M5 12h14"/>
    </svg>
  ),
  Phone: ({ size = 18 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 4.5h3l2 5-2.5 1.5a11 11 0 0 0 5.5 5.5l1.5-2.5 5 2v3a2 2 0 0 1-2 2C10 21 3 14 3 6.5a2 2 0 0 1 2-2z"/>
    </svg>
  ),
  Chat: ({ size = 18 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3.5 12c0-4.4 3.8-8 8.5-8s8.5 3.6 8.5 8-3.8 8-8.5 8c-1 0-2-.2-2.9-.5l-4.1 1.5 1.3-3.6A7.7 7.7 0 0 1 3.5 12z"/>
    </svg>
  ),
  ChevronRight: ({ size = 18 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m9 6 6 6-6 6"/>
    </svg>
  ),
  ChevronLeft: ({ size = 18 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m15 6-6 6 6 6"/>
    </svg>
  ),
  ChevronDown: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m6 9 6 6 6-6"/>
    </svg>
  ),
  Close: ({ size = 20 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M6 6l12 12M18 6 6 18"/>
    </svg>
  ),
  Check: ({ size = 18 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m5 12.5 4.5 4.5L19 7"/>
    </svg>
  ),
  Drag: ({ size = 18 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <circle cx="9" cy="6" r="1.4"/><circle cx="15" cy="6" r="1.4"/>
      <circle cx="9" cy="12" r="1.4"/><circle cx="15" cy="12" r="1.4"/>
      <circle cx="9" cy="18" r="1.4"/><circle cx="15" cy="18" r="1.4"/>
    </svg>
  ),
  Search: ({ size = 18 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="6.5"/><path d="m20 20-4-4"/>
    </svg>
  ),
  Pickup: ({ size = 22 }) => (
    // a hand carrying a bag — represents room pickup
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 4.5h8l-1 5H9z"/><path d="M7 9.5h10v9a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z"/>
      <path d="M12 13v4"/>
    </svg>
  ),
  WalkSelf: ({ size = 22 }) => (
    // a person walking
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="13" cy="5" r="2"/><path d="M11 13l-2 3 2 4M11 13l4-2 3 3M11 13l-3-3"/>
    </svg>
  ),
  Tricycle: ({ size = 22 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="18" r="2.2"/>
      <path d="M3 9.5h7l2 8.5M10 9.5l3-3h4l2 6"/>
    </svg>
  ),
  Flame: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.5c-.6 2.8-2.5 4-2.5 6.5C9.5 11 11 11.8 11 13c0 1-.7 1.5-1.5 1.5-2 0-3.5-1.7-3.5-4.2 0 0-1.5 2-1.5 4.7C4.5 18.6 7.8 22 12 22s7.5-3.4 7.5-7.5c0-5.2-5-7.6-7.5-12z"/>
    </svg>
  ),
  Edit: ({ size = 18 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 20.5h4l11-11-4-4-11 11z"/><path d="m14 6.5 4 4"/>
    </svg>
  ),
  Clock: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>
    </svg>
  ),
};

// ── Avatar — initials in soft accent ────────────────────────────────────────
function Avatar({ name, size = 44, c, tone = 'accent' }) {
  const palette = tone === 'risk'
    ? { bg: c.riskSoft, fg: c.risk }
    : { bg: c.accentSoft, fg: c.accentSoftText };
  return (
    <div style={{
      width: size, height: size, borderRadius: size / 2,
      background: palette.bg, color: palette.fg,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontWeight: 600, fontSize: size * 0.36, letterSpacing: 0.2,
      flexShrink: 0,
    }}>{ftInitials(name)}</div>
  );
}

// ── FlameChip — high-depletion-risk indicator + countdown ──────────────────
function FlameChip({ days, c, size = 'sm' }) {
  const pad = size === 'lg' ? '5px 10px 5px 8px' : '3px 8px 3px 6px';
  const fz  = size === 'lg' ? 12 : 11;
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: pad, borderRadius: 999,
      background: c.riskSoft, color: c.risk,
      border: `1px solid ${c.riskBorder}`,
      fontWeight: 600, fontSize: fz, letterSpacing: -0.1,
      lineHeight: 1, whiteSpace: 'nowrap', flexShrink: 0,
    }}>
      <Icon.Flame size={fz}/>
      <span>Day {days}</span>
    </div>
  );
}

// ── Pill — generic small status chip ───────────────────────────────────────
function Pill({ children, c, tone = 'neutral', icon = null, size = 'sm' }) {
  const tones = {
    neutral: { bg: c.bgMuted,    fg: c.textMute,        bd: c.border },
    accent:  { bg: c.accentSoft, fg: c.accentSoftText,  bd: 'transparent' },
    success: { bg: c.successSoft,fg: c.success,         bd: 'transparent' },
    warn:    { bg: c.warnSoft,   fg: c.warn,            bd: 'transparent' },
    risk:    { bg: c.riskSoft,   fg: c.risk,            bd: c.riskBorder },
  };
  const t = tones[tone];
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: size === 'lg' ? '5px 10px' : '3px 8px',
      borderRadius: 999, background: t.bg, color: t.fg,
      border: `1px solid ${t.bd}`,
      fontWeight: 600, fontSize: size === 'lg' ? 12 : 11,
      letterSpacing: -0.1, lineHeight: 1, whiteSpace: 'nowrap', flexShrink: 0,
    }}>
      {icon}{children}
    </div>
  );
}

// ── Card — themed wrapper using current card style ─────────────────────────
function Card({ children, c, cardStyle = 'elevated', style = {}, onClick, padded = true, interactive }) {
  const base = ftCardStyle(cardStyle, c);
  return (
    <div
      onClick={onClick}
      style={{
        borderRadius: 18,
        padding: padded ? 16 : 0,
        cursor: onClick ? 'pointer' : 'default',
        transition: 'transform 120ms ease, box-shadow 120ms ease',
        ...base,
        ...style,
      }}
      onMouseDown={onClick ? (e) => { e.currentTarget.style.transform = 'scale(0.98)'; } : undefined}
      onMouseUp={onClick ? (e) => { e.currentTarget.style.transform = ''; } : undefined}
      onMouseLeave={onClick ? (e) => { e.currentTarget.style.transform = ''; } : undefined}
    >
      {children}
    </div>
  );
}

// ── Button — primary / secondary / ghost / danger ──────────────────────────
function Button({ children, c, variant = 'primary', size = 'md', icon, onClick, disabled, style = {}, full }) {
  const palettes = {
    primary: { bg: c.accent, fg: c.accentText, bd: 'transparent' },
    secondary: { bg: c.bgMuted, fg: c.text, bd: c.border },
    ghost: { bg: 'transparent', fg: c.accent, bd: 'transparent' },
    accent: { bg: c.accentSoft, fg: c.accentSoftText, bd: 'transparent' },
    success: { bg: c.success, fg: '#fff', bd: 'transparent' },
  };
  const p = palettes[variant];
  const sizes = {
    sm: { h: 36, fz: 14, px: 14, gap: 6 },
    md: { h: 48, fz: 15, px: 18, gap: 8 },
    lg: { h: 56, fz: 17, px: 22, gap: 10 },
  };
  const s = sizes[size];
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        gap: s.gap, height: s.h, padding: `0 ${s.px}px`,
        background: p.bg, color: p.fg, border: `1px solid ${p.bd}`,
        borderRadius: s.h / 2.4, fontFamily: FT_FONT_STACK,
        fontSize: s.fz, fontWeight: 600, letterSpacing: -0.2,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        width: full ? '100%' : undefined,
        WebkitTapHighlightColor: 'transparent',
        transition: 'transform 120ms ease, opacity 120ms ease',
        ...style,
      }}
      onMouseDown={(e) => !disabled && (e.currentTarget.style.transform = 'scale(0.97)')}
      onMouseUp={(e) => (e.currentTarget.style.transform = '')}
      onMouseLeave={(e) => (e.currentTarget.style.transform = '')}
    >
      {icon}{children}
    </button>
  );
}

// ── Stepper — quantity control with big touch targets ──────────────────────
function Stepper({ value, onChange, min = 1, max = 9, c }) {
  const btn = (label, delta, disabled) => (
    <button
      onClick={() => !disabled && onChange(value + delta)}
      disabled={disabled}
      style={{
        width: 44, height: 44, border: `1px solid ${c.border}`,
        background: c.surface, color: disabled ? c.textFaint : c.text,
        borderRadius: 14, fontSize: 22, fontWeight: 500,
        cursor: disabled ? 'not-allowed' : 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>{label}</button>
  );
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 14 }}>
      {btn('−', -1, value <= min)}
      <div style={{
        minWidth: 64, textAlign: 'center', fontSize: 28, fontWeight: 700,
        color: c.text, fontVariantNumeric: 'tabular-nums', letterSpacing: -0.6,
      }}>{value}</div>
      {btn('+', +1, value >= max)}
    </div>
  );
}

// ── SegmentedRow — single-row choice ───────────────────────────────────────
function Segmented({ value, options, onChange, c }) {
  return (
    <div style={{
      display: 'flex', padding: 4, background: c.bgMuted, borderRadius: 12, gap: 2,
    }}>
      {options.map(opt => {
        const v = typeof opt === 'object' ? opt.value : opt;
        const l = typeof opt === 'object' ? opt.label : opt;
        const on = v === value;
        return (
          <button key={v}
            onClick={() => onChange(v)}
            style={{
              flex: 1, height: 36, border: 0, borderRadius: 9,
              background: on ? c.surface : 'transparent',
              color: on ? c.text : c.textMute,
              fontWeight: on ? 600 : 500, fontSize: 14, letterSpacing: -0.1,
              fontFamily: FT_FONT_STACK, cursor: 'pointer',
              boxShadow: on ? '0 1px 2px rgba(0,0,0,0.08)' : 'none',
              transition: 'all 150ms ease',
            }}>{l}</button>
        );
      })}
    </div>
  );
}

// ── TextField — basic labeled input ────────────────────────────────────────
function TextField({ label, value, onChange, placeholder, c, type = 'text', adornment }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label && (
        <div style={{
          fontSize: 12, fontWeight: 600, color: c.textMute,
          textTransform: 'uppercase', letterSpacing: 0.6,
        }}>{label}</div>
      )}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        height: 52, padding: '0 16px', borderRadius: 14,
        background: c.bgMuted, border: `1px solid ${c.border}`,
      }}>
        {adornment && <div style={{ color: c.textMute }}>{adornment}</div>}
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          style={{
            flex: 1, border: 0, background: 'transparent', outline: 'none',
            fontFamily: FT_FONT_STACK, fontSize: 16, color: 'inherit',
            color: c.text, letterSpacing: -0.2,
          }}
        />
      </div>
    </div>
  );
}

// ── Progress ring — used for the Sunday batch goal ─────────────────────────
function ProgressRing({ value, target, size = 120, c, label = 'bags' }) {
  const r = (size - 12) / 2;
  const C = 2 * Math.PI * r;
  const pct = Math.min(1, value / target);
  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={r} stroke={c.bgMuted} strokeWidth="8" fill="none"/>
        <circle cx={size/2} cy={size/2} r={r} stroke={c.accent} strokeWidth="8" fill="none"
          strokeDasharray={C} strokeDashoffset={C * (1 - pct)} strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 600ms ease' }}/>
      </svg>
      <div style={{
        position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
      }}>
        <div style={{ fontSize: 24, fontWeight: 700, color: c.text, letterSpacing: -0.6, fontVariantNumeric: 'tabular-nums' }}>
          {value}<span style={{ color: c.textFaint, fontWeight: 600 }}>/{target}</span>
        </div>
        <div style={{ fontSize: 11, color: c.textMute, textTransform: 'uppercase', letterSpacing: 0.8, fontWeight: 600 }}>{label}</div>
      </div>
    </div>
  );
}

// ── BarTrend — tiny weekly bag-sold chart ──────────────────────────────────
function BarTrend({ data, c }) {
  const max = Math.max(...data.map(d => d.bags), 8);
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 56 }}>
      {data.map((d, i) => {
        const h = Math.max(4, (d.bags / max) * 48);
        const dim = d.bags === 0;
        return (
          <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
            <div style={{
              width: '100%', height: h, borderRadius: 4,
              background: dim ? c.bgMuted : (d.today ? c.accent : c.accentSoft),
              border: d.today ? 'none' : (dim ? `1px dashed ${c.border}` : 'none'),
            }}/>
            <div style={{ fontSize: 10, fontWeight: 600, color: d.today ? c.accent : c.textFaint }}>{d.label}</div>
          </div>
        );
      })}
    </div>
  );
}

Object.assign(window, {
  FT_FONT_STACK, Icon, Avatar, FlameChip, Pill, Card, Button, Stepper,
  Segmented, TextField, ProgressRing, BarTrend,
});
