/**
 * Theme constants for consistent styling across home screen components
 * Uses Tamagui tokens for responsive and accessible design
 */

export const homeTheme = {
  // Color scheme
  colors: {
    primary: '$blue10',
    primaryHover: '$blue11',
    primaryPress: '$blue9',
    secondary: '$gray10',
    background: '$background',
    backgroundHover: '$backgroundHover',
    backgroundPress: '$backgroundPress',
    backgroundStrong: '$backgroundStrong',
    text: '$color12',
    textSecondary: '$color11',
    textMuted: '$color10',
    border: '$borderColor',
    borderHover: '$borderColorHover',
    borderFocus: '$borderColorFocus',
    shadow: '$shadowColor',
    success: '$green10',
    warning: '$orange10',
    error: '$red10',
  },

  // Typography hierarchy
  typography: {
    hero: {
      fontSize: '$9',
      fontWeight: '800',
      lineHeight: '$9',
    },
    title: {
      fontSize: '$7',
      fontWeight: '700',
      lineHeight: '$7',
    },
    heading: {
      fontSize: '$6',
      fontWeight: '600',
      lineHeight: '$6',
    },
    subheading: {
      fontSize: '$5',
      fontWeight: '600',
      lineHeight: '$5',
    },
    body: {
      fontSize: '$4',
      fontWeight: '400',
      lineHeight: '$5',
    },
    bodySmall: {
      fontSize: '$3',
      fontWeight: '400',
      lineHeight: '$4',
    },
    caption: {
      fontSize: '$2',
      fontWeight: '400',
      lineHeight: '$3',
    },
    button: {
      fontSize: '$4',
      fontWeight: '600',
      lineHeight: '$4',
    },
  },

  // Spacing system
  spacing: {
    xs: '$1',
    sm: '$2',
    md: '$3',
    lg: '$4',
    xl: '$5',
    xxl: '$6',
  },

  // Border radius
  radius: {
    sm: '$2',
    md: '$3',
    lg: '$4',
    xl: '$5',
    xxl: '$6',
    full: '$12',
  },

  // Shadows and elevation
  shadows: {
    sm: {
      shadowColor: '$shadowColor',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 1,
    },
    md: {
      shadowColor: '$shadowColor',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 4,
      elevation: 2,
    },
    lg: {
      shadowColor: '$shadowColor',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 8,
      elevation: 4,
    },
    xl: {
      shadowColor: '$shadowColor',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.25,
      shadowRadius: 16,
      elevation: 8,
    },
  },

  // Animation presets
  animations: {
    quick: 'quick',
    bouncy: 'bouncy',
    lazy: 'lazy',
  },

  // Interactive states
  interactions: {
    hover: {
      scale: 1.02,
      opacity: 0.9,
    },
    press: {
      scale: 0.98,
      opacity: 0.8,
    },
    focus: {
      borderColor: '$borderColorFocus',
      shadowRadius: 4,
    },
  },

  // Breakpoint-specific values
  responsive: {
    small: {
      padding: '$3',
      margin: '$2',
      fontSize: '$3',
    },
    medium: {
      padding: '$4',
      margin: '$3',
      fontSize: '$4',
    },
    large: {
      padding: '$5',
      margin: '$4',
      fontSize: '$5',
    },
  },
} as const;

// Accessibility helpers
export const a11y = {
  // Minimum touch target size (44px)
  minTouchTarget: 44,
  
  // WCAG AA contrast ratios
  contrastRatios: {
    normal: 4.5,
    large: 3.0,
  },
  
  // Focus indicators
  focusRing: {
    borderWidth: 2,
    borderColor: '$blue8',
    borderRadius: '$2',
  },
} as const;

// Component-specific theme overrides
export const componentThemes = {
  card: {
    backgroundColor: '$background',
    borderColor: '$borderColor',
    borderWidth: 1,
    borderRadius: '$4',
    padding: '$4',
    ...homeTheme.shadows.md,
  },
  
  button: {
    primary: {
      backgroundColor: '$blue10',
      color: 'white',
      borderColor: '$blue10',
      hoverStyle: {
        backgroundColor: '$blue11',
        borderColor: '$blue11',
      },
      pressStyle: {
        backgroundColor: '$blue9',
        borderColor: '$blue9',
      },
    },
    secondary: {
      backgroundColor: 'transparent',
      color: '$color12',
      borderColor: '$borderColor',
      hoverStyle: {
        backgroundColor: '$backgroundHover',
        borderColor: '$borderColorHover',
      },
      pressStyle: {
        backgroundColor: '$backgroundPress',
        borderColor: '$borderColorPress',
      },
    },
  },
  
  input: {
    backgroundColor: '$background',
    borderColor: '$borderColor',
    borderWidth: 1,
    borderRadius: '$3',
    padding: '$3',
    fontSize: '$4',
    color: '$color12',
    placeholderTextColor: '$color10',
    focusStyle: {
      borderColor: '$borderColorFocus',
      ...homeTheme.shadows.sm,
    },
  },
} as const;