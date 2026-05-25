// flowtrack/theme.jsx — Design tokens.
// Two themes: light (white + blue) and dark (blue-black + blue).
// Red is reserved exclusively for the High-Depletion-Risk flame.

const FT_LIGHT = {
  // canvas + surfaces
  bg:        '#FFFFFF',
  bgMuted:   '#F4F6FB',   // subtle cool tint behind cards
  surface:   '#FFFFFF',
  surfaceAlt:'#F7F8FC',
  border:    'rgba(11, 22, 38, 0.08)',
  borderStrong: 'rgba(11, 22, 38, 0.14)',
  divider:   'rgba(11, 22, 38, 0.06)',
  // text
  text:      '#0B1626',
  textMute:  '#54657A',
  textFaint: 'rgba(11, 22, 38, 0.45)',
  // brand
  accent:    '#2456E6',
  accentText:'#FFFFFF',
  accentSoft:'#E6EEFF',
  accentSoftText: '#1A3FB0',
  // semantic
  success:   '#1F9E5F',
  successSoft: 'rgba(31, 158, 95, 0.12)',
  warn:      '#C9760E',
  warnSoft:  'rgba(201, 118, 14, 0.12)',
  risk:      '#E5484D',
  riskSoft:  '#FEECEC',
  riskBorder:'rgba(229, 72, 77, 0.25)',
  // chrome (iOS bezel area visible)
  chrome:    '#F2F2F7',
};

const FT_DARK = {
  bg:        '#06080F',
  bgMuted:   '#0A0E18',
  surface:   '#131A2A',
  surfaceAlt:'#1A2236',
  border:    'rgba(255, 255, 255, 0.07)',
  borderStrong: 'rgba(255, 255, 255, 0.14)',
  divider:   'rgba(255, 255, 255, 0.05)',
  text:      '#F1F4FB',
  textMute:  'rgba(241, 244, 251, 0.62)',
  textFaint: 'rgba(241, 244, 251, 0.38)',
  accent:    '#4D7CFF',
  accentText:'#FFFFFF',
  accentSoft:'rgba(77, 124, 255, 0.16)',
  accentSoftText: '#A8C0FF',
  success:   '#34D399',
  successSoft: 'rgba(52, 211, 153, 0.16)',
  warn:      '#F2A23A',
  warnSoft:  'rgba(242, 162, 58, 0.16)',
  risk:      '#FF5C61',
  riskSoft:  'rgba(255, 92, 97, 0.14)',
  riskBorder:'rgba(255, 92, 97, 0.34)',
  chrome:    '#000000',
};

// Card style maps (flat / outlined / elevated). Each returns a style object
// you can spread directly on a div. `c` is the current theme palette.
function ftCardStyle(style, c) {
  if (style === 'flat') {
    return {
      background: c.surfaceAlt,
      border: '1px solid transparent',
      boxShadow: 'none',
    };
  }
  if (style === 'outlined') {
    return {
      background: c.surface,
      border: `1px solid ${c.border}`,
      boxShadow: 'none',
    };
  }
  // elevated
  return {
    background: c.surface,
    border: `1px solid ${c.border}`,
    boxShadow: c === FT_DARK
      ? '0 1px 0 rgba(255,255,255,0.02) inset, 0 6px 18px rgba(0,0,0,0.32)'
      : '0 1px 2px rgba(11,22,38,0.04), 0 6px 18px rgba(11,22,38,0.06)',
  };
}

Object.assign(window, { FT_LIGHT, FT_DARK, ftCardStyle });
