/**
 * Card component for elevated containers
 * Provides consistent styling for content containers
 */

import {
  BoxRenderable,
  TextRenderable,
  type CliRenderer,
} from '@opentui/core';
import { colors, spacing } from '../../theme';

export interface CardOptions {
  title?: string;
  variant?: 'default' | 'elevated' | 'outlined';
  padding?: keyof typeof spacing;
}

export class Card extends BoxRenderable {
  private titleComponent?: TextRenderable;
  private contentContainer: BoxRenderable;

  constructor(
    renderer: CliRenderer,
    options: CardOptions = {},
  ) {
    const {
      title,
      variant = 'default',
      padding = 'md',
    } = options;

    // Determine background based on variant
    const bgColor = variant === 'elevated'
      ? colors.surfaceElevated
      : variant === 'outlined'
        ? colors.background
        : colors.surface;

    const borderColor = variant === 'outlined'
      ? colors.border
      : undefined;

    super(renderer, {
      backgroundColor: bgColor,
      borderColor,
      border: variant === 'outlined',
      padding: spacing[padding],
      flexDirection: 'column',
      gap: spacing.sm,
    });

    // Create title if provided
    if (title) {
      this.titleComponent = new TextRenderable(renderer, {
        content: title,
        color: colors.text.primary,
      });
      this.add(this.titleComponent);
    }

    // Create content container
    this.contentContainer = new BoxRenderable(renderer, {
      flexDirection: 'column',
      flexGrow: 1,
    });
    this.add(this.contentContainer);
  }

  /**
   * Get the content container to add children
   */
  getContent(): BoxRenderable {
    return this.contentContainer;
  }

  /**
   * Set card title
   */
  setTitle(title: string): void {
    if (this.titleComponent) {
      this.titleComponent.content = title;
    } else {
      // Create title component if it doesn't exist
      this.titleComponent = new TextRenderable(this.renderer, {
        content: title,
        color: colors.text.primary,
      });
      // Insert before content container
      const contentIndex = this.children.indexOf(this.contentContainer);
      this.insert(this.titleComponent, contentIndex);
    }
    this.requestRender();
  }

  /**
   * Request render
   */
  private requestRender(): void {
    // Delegate to renderer if available
  }
}
