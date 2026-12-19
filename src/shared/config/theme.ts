import { createTheme, Theme, ThemeOptions } from '@mui/material/styles';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/400-italic.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/ibm-plex-mono/600.css';

// Design D ("Terminal"): one dark theme, monospace, square corners, amber accent.
export const tokens = {
  bg: '#0E1012',
  bgRaised: '#16191C',
  bar: '#1A1D21',
  border: '#3A3F47',
  borderStrong: '#4A5058',
  divider: '#2F343B',
  text: '#E1E4E8',
  textSoft: '#C9CDD3',
  textDim: '#8F969F',
  accent: '#F2B84B',
  accentDim: '#8C6A2C',
  accentInk: '#1A1300',
  cyan: '#6CC8D0',
  green: '#8BD49C',
  red: '#F08C7E',
  font: "'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
};

// Text set into a box's top border, e.g. "┤ countdown ├".
export const panelTitleSx = {
  position: 'absolute',
  top: -10,
  left: 10,
  px: '6px',
  m: 0,
  backgroundColor: tokens.bg,
  color: tokens.text,
  fontSize: 12,
  fontWeight: 400,
  lineHeight: '18px',
  whiteSpace: 'nowrap',
  '&::before': { content: '"┤ "' },
  '&::after': { content: '" ├"' },
} as const;

// Small dim text button: "edit", "delete", "+ upload".
export const textActionSx = {
  minWidth: 0,
  px: 0.5,
  fontSize: 12,
  color: tokens.textDim,
  '&:hover': { color: tokens.text, backgroundColor: 'transparent' },
} as const;

export const themeConfig = (): ThemeOptions => ({
  shape: {
    borderRadius: 0,
  },
  palette: {
    mode: 'dark',
    primary: {
      main: tokens.accent,
      light: '#F6CD7C',
      dark: '#C4923A',
      contrastText: tokens.accentInk,
    },
    secondary: {
      main: tokens.cyan,
      light: '#9ADDE2',
      dark: '#3E9AA2',
      contrastText: tokens.bg,
    },
    error: { main: tokens.red },
    success: { main: tokens.green },
    background: {
      default: tokens.bg,
      paper: tokens.bg,
    },
    text: {
      primary: tokens.text,
      secondary: tokens.textDim,
    },
    divider: tokens.divider,
  },
  shadows: Array(25).fill('none') as Theme['shadows'],
  typography: {
    fontFamily: tokens.font,
    fontSize: 14,
    button: {
      textTransform: 'none',
      fontWeight: 500,
    },
    h1: { fontSize: 28, fontWeight: 600 },
    h2: { fontSize: 24, fontWeight: 600 },
    h3: { fontSize: 20, fontWeight: 600 },
    h4: { fontSize: 18, fontWeight: 600 },
    h5: { fontSize: 16, fontWeight: 600 },
    h6: { fontSize: 15, fontWeight: 600 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: tokens.bg,
          scrollbarColor: `${tokens.borderStrong} ${tokens.bg}`,
        },
        '::selection': {
          backgroundColor: tokens.accent,
          color: tokens.accentInk,
        },
        'textarea, input': {
          caretColor: tokens.accent,
        },
        'button, input, textarea, select': {
          fontFamily: 'inherit',
        },
        a: {
          color: tokens.textSoft,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          border: `1px solid ${tokens.border}`,
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          border: 0,
        },
      },
    },
    MuiButton: {
      defaultProps: {
        type: 'button',
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          minWidth: 0,
        },
        containedPrimary: {
          fontWeight: 600,
          '&::before': { content: '"[ "', whiteSpace: 'pre' },
          '&::after': { content: '" ]"', whiteSpace: 'pre' },
        },
        outlined: {
          borderColor: tokens.borderStrong,
        },
      },
    },
    MuiButtonGroup: {
      defaultProps: {
        disableElevation: true,
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: 'standard',
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        notchedOutline: {
          borderColor: tokens.borderStrong,
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        root: {
          minHeight: 36,
        },
        indicator: {
          display: 'none',
        },
        flexContainer: {
          gap: 12,
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          minHeight: 36,
          minWidth: 0,
          flexDirection: 'row',
          padding: '4px 6px',
          fontSize: 13,
          color: tokens.textSoft,
          '&::before': { content: '"["', color: tokens.textDim },
          '&::after': { content: '"]"', color: tokens.textDim },
          '&.Mui-selected': {
            backgroundColor: tokens.accent,
            color: tokens.accentInk,
            fontWeight: 600,
            '&::before, &::after': { color: tokens.accentInk },
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          height: 28,
        },
        outlined: {
          borderColor: tokens.borderStrong,
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          '&.Mui-selected, &.Mui-selected:hover': {
            backgroundColor: tokens.accent,
            color: tokens.accentInk,
          },
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          border: `1px solid ${tokens.borderStrong}`,
        },
      },
    },
    MuiInput: {
      styleOverrides: {
        underline: {
          '&::before': { borderBottomColor: tokens.border },
          '&:hover:not(.Mui-disabled, .Mui-error)::before': {
            borderBottomColor: tokens.textDim,
          },
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          color: tokens.textDim,
          fontSize: 13,
        },
      },
    },
    MuiFormLabel: {
      styleOverrides: {
        root: {
          color: tokens.textDim,
          fontSize: 13,
        },
      },
    },
    MuiFormControlLabel: {
      styleOverrides: {
        label: {
          fontSize: 14,
        },
      },
    },
    MuiCheckbox: {
      styleOverrides: {
        root: {
          color: tokens.textDim,
        },
      },
    },
    MuiRadio: {
      styleOverrides: {
        root: {
          color: tokens.textDim,
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          color: tokens.textSoft,
          '&:hover': { color: tokens.text },
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          backgroundColor: tokens.bar,
          border: `1px solid ${tokens.borderStrong}`,
        },
      },
    },
    MuiPopover: {
      styleOverrides: {
        paper: {
          backgroundColor: tokens.bar,
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          fontSize: 14,
          '&.Mui-selected': {
            backgroundColor: tokens.accent,
            color: tokens.accentInk,
            '&:hover, &.Mui-focusVisible': { backgroundColor: tokens.accent },
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottomColor: tokens.divider,
          fontSize: 13,
          padding: '8px 10px',
        },
        head: {
          color: tokens.textDim,
          fontWeight: 400,
          whiteSpace: 'nowrap',
        },
      },
    },
    MuiTableContainer: {
      styleOverrides: {
        root: {
          backgroundColor: 'transparent',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundColor: 'transparent',
          border: `1px solid ${tokens.border}`,
        },
      },
    },
    MuiAccordion: {
      styleOverrides: {
        root: {
          backgroundColor: 'transparent',
          '&::before': { display: 'none' },
        },
      },
    },
    MuiDialogTitle: {
      styleOverrides: {
        root: {
          fontSize: 15,
          fontWeight: 600,
        },
      },
    },
    MuiRating: {
      styleOverrides: {
        iconFilled: { color: tokens.accent },
        iconHover: { color: tokens.accent },
        iconEmpty: { color: tokens.border },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          border: `1px solid ${tokens.borderStrong}`,
        },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: { backgroundColor: tokens.divider },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: tokens.bar,
          border: `1px solid ${tokens.border}`,
          fontFamily: tokens.font,
        },
      },
    },
  },
});

const theme = createTheme(themeConfig());

export default theme;
