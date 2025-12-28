/**
 * Color palette for AgentTUI
 * Inspired by GitHub Dark theme and modern TUI design patterns
 */

export const colors = {
  // Base colors
  background: '#0D1117',
  surface: '#161B22',
  surfaceElevated: '#1C2128',
  border: '#30363D',
  borderHover: '#484F58',
  borderFocus: '#58A6FF',

  // Text colors
  text: {
    primary: '#C9D1D9',
    secondary: '#8B949E',
    muted: '#6E7681',
    inverse: '#0D1117',
    disabled: '#484F58',
  },

  // Semantic colors
  success: {
    default: '#3FB950',
    hover: '#56D364',
    bg: '#1A472A',
  },
  warning: {
    default: '#D29922',
    hover: '#E3B341',
    bg: '#3D2816',
  },
  error: {
    default: '#F85149',
    hover: '#FF6B6B',
    bg: '#4A1F1A',
  },
  info: {
    default: '#58A6FF',
    hover: '#79C0FF',
    bg: '#1C2B41',
  },

  // Accent colors
  accent: {
    primary: '#58A6FF',
    secondary: '#BC8CFF',
    highlight: '#FFA657',
    subtle: '#30363D',
  },

  // Role colors (for messages)
  role: {
    user: {
      bg: '#1C2B41',
      border: '#58A6FF',
      text: '#C9D1D9',
    },
    assistant: {
      bg: '#161B22',
      border: '#30363D',
      text: '#C9D1D9',
    },
    system: {
      bg: '#1A1F2E',
      border: '#484F58',
      text: '#8B949E',
    },
    tool: {
      bg: '#2D1B3D',
      border: '#BC8CFF',
      text: '#D2A8FF',
    },
  },

  // Focus states
  focus: {
    ring: '#58A6FF',
    bg: '#1C2B41',
    border: '#58A6FF',
  },

  // Status colors
  status: {
    pending: '#D29922',
    approved: '#3FB950',
    rejected: '#F85149',
    executing: '#58A6FF',
    completed: '#3FB950',
    failed: '#F85149',
  },
} as const;

export type ColorKey = keyof typeof colors;
export type TextColorKey = keyof typeof colors.text;
export type RoleColorKey = keyof typeof colors.role;
export type StatusColorKey = keyof typeof colors.status;
