/**
 * Spacing system for AgentTUI
 * Uses consistent spacing scale for padding, margins, and gaps
 */

export const spacing = {
  xs: 1,
  sm: 2,
  md: 4,
  lg: 6,
  xl: 8,
  '2xl': 12,
  '3xl': 16,
  '4xl': 20,
  '5xl': 24,
} as const;

export type Spacing = keyof typeof spacing;

/**
 * Get spacing value
 */
export function getSpacing(key: Spacing): number {
  return spacing[key];
}

/**
 * Convert spacing to CSS-like string for OpenTUI
 */
export function spacingToPadding(size: Spacing): {
  top: number;
  right: number;
  bottom: number;
  left: number;
} {
  const value = spacing[size];
  return {
    top: value,
    right: value,
    bottom: value,
    left: value,
  };
}
