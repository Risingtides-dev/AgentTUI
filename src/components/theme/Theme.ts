/**
 * Theme System for AgentTUI
 * 
 * Inspired by Charm's Lipgloss styling patterns, adapted for OpenTUI
 */

export interface ColorPalette {
  primary: string;
  secondary: string;
  success: string;
  warning: string;
  error: string;
  info: string;
  text: {
    primary: string;
    secondary: string;
    dim: string;
    inverse: string;
  };
  border: {
    default: string;
    focused: string;
    active: string;
  };
  background: {
    default: string;
    elevated: string;
    overlay: string;
  };
}

export interface SpacingScale {
  xs: number; // 1
  sm: number; // 2
  md: number; // 4
  lg: number; // 8
  xl: number; // 16
}

export interface BorderStyle {
  rounded: boolean;
  style: 'single' | 'double' | 'thick' | 'none';
  color: string;
}

export interface Theme {
  colors: ColorPalette;
  spacing: SpacingScale;
  borders: {
    default: BorderStyle;
    focused: BorderStyle;
    active: BorderStyle;
  };
  typography: {
    fontFamily: string;
    fontSize: number;
  };
}

/**
 * Dark theme (default)
 * Optimized for modern terminals with 256-color support
 */
export const darkTheme: Theme = {
  colors: {
    primary: '#00AAFF',      // Bright blue - primary actions
    secondary: '#888888',     // Gray - secondary elements
    success: '#00FF88',       // Green - success states
    warning: '#FFAA00',       // Orange - warnings
    error: '#FF4444',         // Red - errors
    info: '#00AAFF',          // Blue - informational
    text: {
      primary: '#FFFFFF',     // White - main text
      secondary: '#CCCCCC',  // Light gray - secondary text
      dim: '#888888',        // Gray - dimmed text
      inverse: '#000000',    // Black - text on light bg
    },
    border: {
      default: '#444444',     // Dark gray - default borders
      focused: '#00AAFF',     // Blue - focused elements
      active: '#00FF88',      // Green - active elements
    },
    background: {
      default: '#000000',     // Black - main background
      elevated: '#1A1A1A',    // Dark gray - elevated surfaces
      overlay: '#000000CC',   // Black with transparency - overlays
    },
  },
  spacing: {
    xs: 1,
    sm: 2,
    md: 4,
    lg: 8,
    xl: 16,
  },
  borders: {
    default: {
      rounded: false,
      style: 'single',
      color: '#444444',
    },
    focused: {
      rounded: false,
      style: 'single',
      color: '#00AAFF',
    },
    active: {
      rounded: false,
      style: 'single',
      color: '#00FF88',
    },
  },
  typography: {
    fontFamily: 'monospace',
    fontSize: 1,
  },
};

/**
 * Light theme (optional)
 */
export const lightTheme: Theme = {
  colors: {
    primary: '#0066CC',
    secondary: '#666666',
    success: '#00AA44',
    warning: '#CC8800',
    error: '#CC0000',
    info: '#0066CC',
    text: {
      primary: '#000000',
      secondary: '#333333',
      dim: '#666666',
      inverse: '#FFFFFF',
    },
    border: {
      default: '#CCCCCC',
      focused: '#0066CC',
      active: '#00AA44',
    },
    background: {
      default: '#FFFFFF',
      elevated: '#F5F5F5',
      overlay: '#FFFFFFCC',
    },
  },
  spacing: {
    xs: 1,
    sm: 2,
    md: 4,
    lg: 8,
    xl: 16,
  },
  borders: {
    default: {
      rounded: false,
      style: 'single',
      color: '#CCCCCC',
    },
    focused: {
      rounded: false,
      style: 'single',
      color: '#0066CC',
    },
    active: {
      rounded: false,
      style: 'single',
      color: '#00AA44',
    },
  },
  typography: {
    fontFamily: 'monospace',
    fontSize: 1,
  },
};

/**
 * Theme manager - singleton pattern
 */
class ThemeManager {
  private currentTheme: Theme = darkTheme;

  get theme(): Theme {
    return this.currentTheme;
  }

  setTheme(theme: Theme): void {
    this.currentTheme = theme;
  }

  useDark(): void {
    this.currentTheme = darkTheme;
  }

  useLight(): void {
    this.currentTheme = lightTheme;
  }
}

export const themeManager = new ThemeManager();

/**
 * Get current theme (convenience function)
 */
export function getTheme(): Theme {
  return themeManager.theme;
}
