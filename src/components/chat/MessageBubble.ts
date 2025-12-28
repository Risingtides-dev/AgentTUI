/**
 * Enhanced MessageBubble component with role-based styling
 * Supports markdown, code blocks, and rich formatting
 */

import {
  BoxRenderable,
  TextRenderable,
  type CliRenderer,
} from '@opentui/core';
import { colors, spacing } from '../../theme';
import type { MessageRole } from '../../types';

export interface MessageBubbleOptions {
  role: MessageRole;
  showTimestamp?: boolean;
  showAvatar?: boolean;
  maxWidth?: number;
}

export class MessageBubble extends BoxRenderable {
  private role: MessageRole;
  private headerComponent?: BoxRenderable;
  private contentComponent: TextRenderable;
  private timestampComponent?: TextRenderable;
  private roleColors: typeof colors.role[keyof typeof colors.role];

  constructor(
    renderer: CliRenderer,
    content: string,
    options: MessageBubbleOptions,
  ) {
    const {
      role,
      showTimestamp = false,
      showAvatar = true,
      maxWidth,
    } = options;

    // Get role-specific colors
    const roleColors = colors.role[role === 'assistant' ? 'assistant' : role === 'system' ? 'system' : role === 'tool' ? 'tool' : 'user'];

    super(renderer, {
      backgroundColor: roleColors.bg,
      borderColor: roleColors.border,
      border: true,
      padding: spacing.md,
      flexDirection: 'column',
      gap: spacing.xs,
      maxWidth,
    });

    this.role = role;
    this.roleColors = roleColors;

    // Create header with role badge if needed
    if (showAvatar || showTimestamp) {
      this.headerComponent = new BoxRenderable(renderer, {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
      });

      if (showAvatar) {
        const avatar = new TextRenderable(renderer, {
          content: getRoleIcon(role),
          color: roleColors.border,
        });
        this.headerComponent.add(avatar);
      }

      if (showTimestamp) {
        const timestamp = new Date().toLocaleTimeString();
        this.timestampComponent = new TextRenderable(renderer, {
          content: timestamp,
          color: colors.text.muted,
        });
        this.headerComponent.add(this.timestampComponent);
      }

      this.add(this.headerComponent);
    }

    // Create content component
    this.contentComponent = new TextRenderable(renderer, {
      content: formatContent(content),
      color: roleColors.text,
    });
    this.add(this.contentComponent);
  }

  /**
   * Update message content
   */
  setContent(content: string): void {
    this.contentComponent.content = formatContent(content);
    this.requestRender();
  }

  /**
   * Update timestamp
   */
  setTimestamp(timestamp: Date): void {
    if (this.timestampComponent) {
      this.timestampComponent.content = timestamp.toLocaleTimeString();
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

function getRoleIcon(role: MessageRole): string {
  switch (role) {
    case 'user':
      return '👤';
    case 'assistant':
      return '🤖';
    case 'system':
      return '⚙️';
    case 'tool':
      return '🔧';
    default:
      return '•';
  }
}

function formatContent(content: string): string {
  // Basic markdown-like formatting
  // TODO: Add full markdown parser later
  let formatted = content;

  // Simple code block detection (```code```)
  formatted = formatted.replace(/```(\w+)?\n([\s\S]*?)```/g, (match, lang, code) => {
    // For now, just preserve code blocks with indentation
    return `\n${code.split('\n').map((line: string) => `  ${line}`).join('\n')}\n`;
  });

  // Inline code (`code`)
  formatted = formatted.replace(/`([^`]+)`/g, (match, code) => {
    return `[${code}]`; // Placeholder for syntax highlighting
  });

  return formatted;
}
