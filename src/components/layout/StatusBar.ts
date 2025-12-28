/**
 * Status Bar Component
 * 
 * Always-visible status bar at the bottom of the screen.
 * Shows current mode, status messages, and keyboard shortcuts.
 * Inspired by Charm's status bar patterns.
 */

import {
  BoxRenderable,
  TextRenderable,
  type CliRenderer,
} from '@opentui/core';
import { defaultTheme } from '../../themes/default.js';

export interface StatusBarOptions {
  height?: number;
  backgroundColor?: string;
  borderColor?: string;
}

export class StatusBar extends BoxRenderable {
  private leftSection: TextRenderable;
  private centerSection: TextRenderable;
  private rightSection: TextRenderable;
  private height: number;

  constructor(renderer: CliRenderer, options: StatusBarOptions = {}) {
    const height = options.height ?? 1;
    const bgColor = options.backgroundColor ?? defaultTheme.colors.surface;
    const borderColor = options.borderColor ?? defaultTheme.colors.border;

    super(renderer, {
      flexDirection: 'row',
      height: height,
      backgroundColor: bgColor,
      border: true,
      borderStyle: 'single',
      borderColor: borderColor,
      alignItems: 'center',
      paddingLeft: 1,
      paddingRight: 1,
      justifyContent: 'space-between',
    });

    this.height = height;

    // Left section - Mode/Status
    this.leftSection = new TextRenderable(renderer, {
      content: '',
      color: defaultTheme.colors.textSecondary,
    });
    this.add(this.leftSection);

    // Center section - Status message
    this.centerSection = new TextRenderable(renderer, {
      content: '',
      color: defaultTheme.colors.text,
    });
    this.add(this.centerSection);

    // Right section - Keyboard shortcuts
    this.rightSection = new TextRenderable(renderer, {
      content: '',
      color: defaultTheme.colors.textMuted,
    });
    this.add(this.rightSection);
  }

  /**
   * Update status bar content
   */
  update(
    mode: string,
    status: string,
    shortcuts: string[] = []
  ): void {
    this.leftSection.content = mode;
    this.centerSection.content = status;
    this.rightSection.content = shortcuts.join(' • ');
    this.requestRender();
  }

  /**
   * Update left section (mode)
   */
  setMode(mode: string): void {
    this.leftSection.content = mode;
    this.requestRender();
  }

  /**
   * Update center section (status)
   */
  setStatus(status: string): void {
    this.centerSection.content = status;
    this.requestRender();
  }

  /**
   * Update right section (shortcuts)
   */
  setShortcuts(shortcuts: string[]): void {
    this.rightSection.content = shortcuts.join(' • ');
    this.requestRender();
  }

  /**
   * Show error status
   */
  showError(message: string): void {
    this.centerSection.content = `⚠ ${message}`;
    this.centerSection.color = defaultTheme.colors.error;
    this.requestRender();
  }

  /**
   * Show success status
   */
  showSuccess(message: string): void {
    this.centerSection.content = `✓ ${message}`;
    this.centerSection.color = defaultTheme.colors.success;
    this.requestRender();
  }

  /**
   * Show warning status
   */
  showWarning(message: string): void {
    this.centerSection.content = `⚠ ${message}`;
    this.centerSection.color = defaultTheme.colors.warning;
    this.requestRender();
  }

  /**
   * Reset status to normal
   */
  reset(): void {
    this.centerSection.color = defaultTheme.colors.text;
    this.requestRender();
  }
}
