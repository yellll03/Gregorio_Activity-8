// Single source of truth for the app's color palette, so every component
// pulls from the same three brand colors instead of scattering ad-hoc hexes.
export const COLORS = {
  bg: '#111613', // page background, darkest surfaces
  surface: '#172B23', // cards, panels, table rows
  accent: '#2F6542', // primary buttons, badges, active borders
  accentLight: '#5FA97D', // lighter accent for links/hover on dark backgrounds
  yellow: '#D9B36C', // muted gold accent for micro-labels/metadata/badges
  onYellow: '#1B2A20', // dark readable text placed on top of the gold accent
  text: '#EAF2ED', // primary readable text
  textMuted: 'rgba(234, 242, 237, 0.55)', // secondary/supporting text
  border: 'rgba(255, 255, 255, 0.08)', // shared subtle border color
  danger: '#E4737A', // validation error text (delete stays Bootstrap "danger")
};

// Shared className for every text input / select / textarea so they all
// share the same background, border, radius, and text color.
export const FIELD_CLASSNAME = 'rounded-3';
export const FIELD_STYLE = {
  backgroundColor: COLORS.bg,
  borderColor: COLORS.border,
  color: COLORS.text,
};

// Shared className/style for the small uppercase micro-labels above fields,
// table headers, and coordinate metadata.
export const MICRO_LABEL_STYLE = {
  color: COLORS.yellow,
  letterSpacing: '0.06em',
};
