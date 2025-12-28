/**
 * Enhanced styling utilities inspired by Charm's Lipgloss
 * 
 * Provides a rich styling API for terminal UI components
 */

import chalk from 'chalk';

export interface BorderStyle {
  top?: string;
  bottom?: string;
  left?: string;
  right?: string;
  topLeft?: string;
  topRight?: string;
  bottomLeft?: string;
  bottomRight?: string;
}

export interface Padding {
  x?: number;
  y?: number;
  top?: number;
  bottom?: number;
  left?: number;
  right?: number;
}

export interface Margin {
  x?: number;
  y?: number;
  top?: number;
  bottom?: number;
  left?: number;
  right?: number;
}

export interface StyleOptions {
  foreground?: string;
  background?: string;
  bold?: boolean;
  dim?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  border?: boolean | 'rounded' | 'double' | 'thick';
  borderColor?: string;
  padding?: Padding;
  margin?: Margin;
  width?: number;
  height?: number;
  align?: 'left' | 'center' | 'right';
}

/**
 * Apply styling to text content
 */
export function styleText(text: string, options: StyleOptions): string {
  let styled = text;

  // Foreground color
  if (options.foreground) {
    styled = chalk.hex(options.foreground)(styled);
  }

  // Background color
  if (options.background) {
    styled = chalk.bgHex(options.background)(styled);
  }

  // Text styles
  if (options.bold) styled = chalk.bold(styled);
  if (options.dim) styled = chalk.dim(styled);
  if (options.italic) styled = chalk.italic(styled);
  if (options.underline) styled = chalk.underline(styled);
  if (options.strikethrough) styled = chalk.strikethrough(styled);

  return styled;
}

/**
 * Generate border characters based on style
 */
export function getBorderChars(style: boolean | 'rounded' | 'double' | 'thick'): BorderStyle {
  if (style === 'rounded') {
    return {
      top: '─',
      bottom: '─',
      left: '│',
      right: '│',
      topLeft: '╭',
      topRight: '╮',
      bottomLeft: '╰',
      bottomRight: '╯',
    };
  }

  if (style === 'double') {
    return {
      top: '═',
      bottom: '═',
      left: '║',
      right: '║',
      topLeft: '╔',
      topRight: '╗',
      bottomLeft: '╚',
      bottomRight: '╝',
    };
  }

  if (style === 'thick') {
    return {
      top: '━',
      bottom: '━',
      left: '┃',
      right: '┃',
      topLeft: '┏',
      topRight: '┓',
      bottomLeft: '┗',
      bottomRight: '┛',
    };
  }

  // Default single border
  return {
    top: '─',
    bottom: '─',
    left: '│',
    right: '│',
    topLeft: '┌',
    topRight: '┐',
    bottomLeft: '└',
    bottomRight: '┘',
  };
}

/**
 * Apply padding to content
 */
export function applyPadding(content: string, padding: Padding): string {
  const lines = content.split('\n');
  const padX = padding.x ?? padding.left ?? 0;
  const padY = padding.y ?? padding.top ?? 0;
  const padBottom = padding.bottom ?? padding.y ?? 0;

  // Horizontal padding
  const paddedLines = lines.map(line => ' '.repeat(padX) + line + ' '.repeat(padX));

  // Vertical padding
  const topPadding = '\n'.repeat(padY);
  const bottomPadding = '\n'.repeat(padBottom);

  return topPadding + paddedLines.join('\n') + bottomPadding;
}

/**
 * Create a bordered box around content
 */
export function createBorderedBox(
  content: string,
  options: StyleOptions & { title?: string }
): string {
  const borderStyle = options.border === true ? true : options.border || false;
  const borderChars = borderStyle ? getBorderChars(borderStyle === true ? true : borderStyle) : null;
  const borderColor = options.borderColor || '#00AAFF';

  if (!borderChars || !borderChars.top || !borderChars.bottom) {
    return content;
  }

  const lines = content.split('\n');
  const width = options.width || Math.max(...lines.map(l => l.length));
  const title = options.title ? ` ${options.title} ` : '';

  // Top border
  const topBorder = borderChars.topLeft +
    (title ? chalk.hex(borderColor)(title) : '') +
    (borderChars.top || '─').repeat(Math.max(0, width - title.length - 2)) +
    borderChars.topRight;

  // Bottom border
  const bottomBorder = borderChars.bottomLeft +
    (borderChars.bottom || '─').repeat(width) +
    borderChars.bottomRight;

  // Content lines with side borders
  const borderedLines = lines.map(line => {
    const paddedLine = line.padEnd(width);
    return chalk.hex(borderColor)(borderChars.left) +
      paddedLine +
      chalk.hex(borderColor)(borderChars.right);
  });

  return [
    chalk.hex(borderColor)(topBorder),
    ...borderedLines,
    chalk.hex(borderColor)(bottomBorder),
  ].join('\n');
}

/**
 * Predefined style presets
 */
export const styles = {
  pane: {
    border: 'rounded' as const,
    borderColor: '#00AAFF',
    padding: { x: 1, y: 0 },
  },

  focusedPane: {
    border: 'double' as const,
    borderColor: '#00FF00',
    padding: { x: 1, y: 0 },
  },

  message: {
    padding: { x: 2, y: 1 },
    margin: { bottom: 1 },
  },

  userMessage: {
    background: '#2a2a3e',
    foreground: '#ffffff',
    padding: { x: 2, y: 1 },
  },

  assistantMessage: {
    background: '#1a1a2e',
    foreground: '#e0e0e0',
    padding: { x: 2, y: 1 },
  },

  toolCall: {
    border: 'rounded' as const,
    borderColor: '#FFAA00',
    padding: { x: 1, y: 1 },
    background: '#2a1a0e',
  },

  statusBar: {
    background: '#000000',
    foreground: '#00FF00',
    bold: true,
  },

  error: {
    foreground: '#FF0000',
    bold: true,
  },

  success: {
    foreground: '#00FF00',
    bold: true,
  },

  warning: {
    foreground: '#FFAA00',
    bold: true,
  },

  info: {
    foreground: '#00AAFF',
  },
};

/**
 * Apply a style preset to text
 */
export function applyStyle(text: string, preset: keyof typeof styles): string {
  const style = styles[preset];
  return styleText(text, style);
}
