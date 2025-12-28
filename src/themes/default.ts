/**
 * Default Theme for AgentTUI
 * 
 * Provides consistent colors, spacing, and styling across the application.
 * Inspired by Charm's Lip Gloss styling system.
 */

export interface Theme {
  colors: {
    // Primary palette
    primary: string;
    primaryDark: string;
    primaryLight: string;
    
    // Semantic colors
    success: string;
    warning: string;
    error: string;
    info: string;
    
    // UI colors
    background: string;
    surface: string;
    surfaceLight: string;
    border: string;
    borderFocus: string;
    
    // Text colors
    text: string;
    textSecondary: string;
    textMuted: string;
    
    // Role-specific (for messages)
    userBg: string;
    assistantBg: string;
    systemBg: string;
    toolBg: string;
  };
  
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
  
  borders: {
    single: 'single';
    double: 'double';
    round: 'round';
  };
}

export const defaultTheme: Theme = {
  colors: {
    // Primary palette - Blue accent
    primary: '#00AAFF',
    primaryDark: '#0088CC',
    primaryLight: '#33BBFF',
    
    // Semantic colors
    success: '#00FF88',
    warning: '#FFAA00',
    error: '#FF4444',
    info: '#00AAFF',
    
    // UI colors - Dark theme
    background: '#0a0a0f',
    surface: '#1a1a2e',
    surfaceLight: '#2a2a3e',
    border: '#444444',
    borderFocus: '#00AAFF',
    
    // Text colors
    text: '#FAFAFA',
    textSecondary: '#AAAAAA',
    textMuted: '#666666',
    
    // Role-specific backgrounds
    userBg: '#1a3a5e',
    assistantBg: '#2a2a3e',
    systemBg: '#3a2a1e',
    toolBg: '#2a1a3e',
  },
  
  spacing: {
    xs: 1,
    sm: 2,
    md: 4,
    lg: 6,
    xl: 8,
  },
  
  borders: {
    single: 'single',
    double: 'double',
    round: 'round',
  },
};

/**
 * Get role-specific background color
 */
export function getRoleColor(role: 'user' | 'assistant' | 'system' | 'tool'): string {
  const roleMap = {
    user: defaultTheme.colors.userBg,
    assistant: defaultTheme.colors.assistantBg,
    system: defaultTheme.colors.systemBg,
    tool: defaultTheme.colors.toolBg,
  };
  return roleMap[role] ?? defaultTheme.colors.surface;
}

/**
 * Get semantic color by status
 */
export function getStatusColor(status: 'success' | 'warning' | 'error' | 'info'): string {
  return defaultTheme.colors[status];
}
