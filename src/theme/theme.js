export const LIGHT_THEME = {
  isDark: false,
  background: '#F7F6F2',
  surface: '#FFFFFF',
  surfaceSubtle: '#EFECE5',
  border: '#E5E2D9',
  textPrimary: '#1A1A18',
  textSecondary: '#5A5851',
  textMuted: '#66635B',
  accent: '#B83B2A',
  accentSoft: '#F6E6E3',
  accentText: '#FFFFFF',
  danger: '#A62B2B',
  dangerSoft: '#F8E7E7',
  warningBg: '#FDF3DF',
  warningBorder: '#E9CFA0',
  warningText: '#6F4E11',
  overlay: 'rgba(20, 20, 18, 0.45)',
  switchTrackOff: '#D4D0C5',
  browserToolbar: '#F7F6F2',
  browserControls: '#B83B2A',
};

export const DARK_THEME = {
  isDark: true,
  background: '#121316',
  surface: '#1B1D22',
  surfaceSubtle: '#23262D',
  border: '#2B2E36',
  textPrimary: '#ECEBE6',
  textSecondary: '#B5B7B2',
  textMuted: '#92958F',
  accent: '#E36D5A',
  accentSoft: '#352220',
  accentText: '#121316',
  danger: '#F07171',
  dangerSoft: '#3A1F21',
  warningBg: '#322818',
  warningBorder: '#5C4826',
  warningText: '#F0CC83',
  overlay: 'rgba(0, 0, 0, 0.65)',
  switchTrackOff: '#3A3E48',
  browserToolbar: '#1B1D22',
  browserControls: '#E36D5A',
};

export const TEXT_SIZE_OPTIONS = [
  {
    key: 'small',
    label: 'Small',
    shortLabel: 'S',
    headlineSize: 15,
    headlineLineHeight: 21,
    excerptSize: 13,
    excerptLineHeight: 19,
    metaSize: 11,
    metaLineHeight: 15,
  },
  {
    key: 'normal',
    label: 'Normal',
    shortLabel: 'M',
    headlineSize: 17,
    headlineLineHeight: 24,
    excerptSize: 14,
    excerptLineHeight: 20,
    metaSize: 12,
    metaLineHeight: 16,
  },
  {
    key: 'large',
    label: 'Large',
    shortLabel: 'L',
    headlineSize: 20,
    headlineLineHeight: 27,
    excerptSize: 15,
    excerptLineHeight: 22,
    metaSize: 13,
    metaLineHeight: 18,
  },
  {
    key: 'xlarge',
    label: 'XL',
    shortLabel: 'XL',
    headlineSize: 23,
    headlineLineHeight: 31,
    excerptSize: 17,
    excerptLineHeight: 24,
    metaSize: 14,
    metaLineHeight: 19,
  },
];

export function getTheme(darkMode) {
  return darkMode ? DARK_THEME : LIGHT_THEME;
}

export function getTypeScale(textSize) {
  return (
    TEXT_SIZE_OPTIONS.find((opt) => opt.key === textSize) ||
    TEXT_SIZE_OPTIONS[1]
  );
}
