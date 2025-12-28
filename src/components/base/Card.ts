/**
 * Card Component
 * 
 * Container component with border and padding, for grouping content
 */

import {
  BoxRenderable,
  TextRenderable,
  type CliRenderer,
  type Renderable,
} from '@opentui/core';
import { getTheme } from '../theme/Theme';

export interface CardOptions {
  title?: string;
  padding?: number;
  border?: boolean;
  borderColor?: string;
  backgroundColor?: string;
  width?: number;
  height?: number;
}

export class Card {
  private box: BoxRenderable;
  private titleBox?: BoxRenderable;
  private contentBox: BoxRenderable;
  private theme = getTheme();

  constructor(
    renderer: CliRenderer,
    options: CardOptions = {},
  ) {
    const {
      title,
      padding = this.theme.spacing.md,
      border = true,
      borderColor,
      backgroundColor,
      width,
      height,
    } = options;

    // Main container
    this.box = new BoxRenderable(renderer, {
      flexDirection: 'column',
      border,
      borderColor: borderColor ?? this.theme.colors.border.default,
      backgroundColor: backgroundColor ?? this.theme.colors.background.elevated,
      padding: 0,
      ...(width && { width }),
      ...(height && { height }),
    });

    // Title section (if provided)
    if (title) {
      this.titleBox = new BoxRenderable(renderer, {
        padding: this.theme.spacing.sm,
        paddingLeft: padding,
        paddingRight: padding,
        borderBottom: true,
        borderColor: this.theme.colors.border.default,
        backgroundColor: this.theme.colors.background.default,
      });

      const titleText = new TextRenderable(renderer, {
        content: title,
        color: this.theme.colors.text.primary,
      });
      this.titleBox.add(titleText);
      this.box.add(this.titleBox);
    }

    // Content container
    this.contentBox = new BoxRenderable(renderer, {
      flexDirection: 'column',
      padding,
      flexGrow: 1,
    });
    this.box.add(this.contentBox);
  }

  get renderable(): Renderable {
    return this.box;
  }

  get content(): Renderable {
    return this.contentBox;
  }

  add(child: Renderable): void {
    this.contentBox.add(child);
  }

  remove(child: Renderable): void {
    this.contentBox.remove(child);
  }

  setBorderColor(color: string): void {
    this.box.borderColor = color;
  }

  setBackgroundColor(color: string): void {
    this.box.backgroundColor = color;
  }
}
