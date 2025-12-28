/**
 * Enhanced StatusBar component
 * Displays model info, token usage, connection status, and shortcuts
 */

import {
  BoxRenderable,
  TextRenderable,
  type CliRenderer,
} from '@opentui/core';
import { colors, spacing } from '../../theme';
import { Badge } from '../ui/Badge';

export interface StatusBarOptions {
  model?: string;
  tokenUsage?: {
    current: number;
    max: number;
  };
  connectionStatus?: 'connected' | 'disconnected' | 'connecting';
  paneCount?: number;
  showShortcuts?: boolean;
}

export class StatusBar extends BoxRenderable {
  private modelComponent?: TextRenderable;
  private tokenComponent?: TextRenderable;
  private connectionBadge?: Badge;
  private paneComponent?: TextRenderable;
  private shortcutsComponent?: TextRenderable;

  constructor(
    renderer: CliRenderer,
    options: StatusBarOptions = {},
  ) {
    super(renderer, {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderTop: true,
      padding: spacing.xs,
      paddingLeft: spacing.md,
      paddingRight: spacing.md,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.md,
    });

    // Left section: Model and status
    const leftSection = new BoxRenderable(renderer, {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
    });

    // Model indicator
    if (options.model) {
      this.modelComponent = new TextRenderable(renderer, {
        content: `Model: ${options.model}`,
        color: colors.text.secondary,
      });
      leftSection.add(this.modelComponent);
    }

    // Connection status
    if (options.connectionStatus) {
      const statusVariant = options.connectionStatus === 'connected'
        ? 'success'
        : options.connectionStatus === 'connecting'
          ? 'warning'
          : 'error';
      this.connectionBadge = new Badge(renderer, options.connectionStatus, {
        variant: statusVariant,
        size: 'sm',
      });
      leftSection.add(this.connectionBadge);
    }

    this.add(leftSection);

    // Middle section: Token usage
    if (options.tokenUsage) {
      const middleSection = new BoxRenderable(renderer, {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
      });

      const { current, max } = options.tokenUsage;
      const percentage = Math.round((current / max) * 100);
      const tokenColor = percentage > 90
        ? colors.error.default
        : percentage > 75
          ? colors.warning.default
          : colors.success.default;

      this.tokenComponent = new TextRenderable(renderer, {
        content: `Tokens: ${current.toLocaleString()}/${max.toLocaleString()} (${percentage}%)`,
        color: tokenColor,
      });
      middleSection.add(this.tokenComponent);
      this.add(middleSection);
    }

    // Right section: Pane count and shortcuts
    const rightSection = new BoxRenderable(renderer, {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
    });

    if (options.paneCount !== undefined) {
      this.paneComponent = new TextRenderable(renderer, {
        content: `${options.paneCount} pane${options.paneCount !== 1 ? 's' : ''}`,
        color: colors.text.muted,
      });
      rightSection.add(this.paneComponent);
    }

    if (options.showShortcuts) {
      this.shortcutsComponent = new TextRenderable(renderer, {
        content: '[Ctrl+K] Command  [Ctrl+W] Close  [Tab] Focus',
        color: colors.text.muted,
      });
      rightSection.add(this.shortcutsComponent);
    }

    this.add(rightSection);
  }

  /**
   * Update model name
   */
  setModel(model: string): void {
    if (this.modelComponent) {
      this.modelComponent.content = `Model: ${model}`;
      this.requestRender();
    }
  }

  /**
   * Update token usage
   */
  setTokenUsage(current: number, max: number): void {
    if (this.tokenComponent) {
      const percentage = Math.round((current / max) * 100);
      const tokenColor = percentage > 90
        ? colors.error.default
        : percentage > 75
          ? colors.warning.default
          : colors.success.default;

      this.tokenComponent.content = `Tokens: ${current.toLocaleString()}/${max.toLocaleString()} (${percentage}%)`;
      this.tokenComponent.color = tokenColor;
      this.requestRender();
    }
  }

  /**
   * Update connection status
   */
  setConnectionStatus(status: 'connected' | 'disconnected' | 'connecting'): void {
    if (this.connectionBadge) {
      const variant = status === 'connected'
        ? 'success'
        : status === 'connecting'
          ? 'warning'
          : 'error';
      this.connectionBadge.setVariant(variant);
      this.connectionBadge.setContent(status);
      this.requestRender();
    }
  }

  /**
   * Update pane count
   */
  setPaneCount(count: number): void {
    if (this.paneComponent) {
      this.paneComponent.content = `${count} pane${count !== 1 ? 's' : ''}`;
      this.requestRender();
    }
  }

  /**
   * Request render
   */
  private requestRender(): void {
    // Delegate to renderer if available
  }
}
