/**
 * Modal Component
 * 
 * Overlay modal dialog, inspired by Bubble Tea modal patterns
 */

import {
  BoxRenderable,
  TextRenderable,
  type CliRenderer,
  type Renderable,
} from '@opentui/core';
import { getTheme } from '../theme/Theme';
import { Card } from '../base/Card';

export interface ModalOptions {
  title?: string;
  width?: number;
  height?: number;
  onClose?: () => void;
  showCloseButton?: boolean;
}

export class Modal {
  private backdrop: BoxRenderable;
  private card: Card;
  private isVisible = false;
  private theme = getTheme();
  private options: ModalOptions;

  constructor(
    renderer: CliRenderer,
    options: ModalOptions = {},
  ) {
    this.options = {
      width: 60,
      height: 20,
      showCloseButton: true,
      ...options,
    };

    // Backdrop (overlay)
    this.backdrop = new BoxRenderable(renderer, {
      width: '100%',
      height: '100%',
      backgroundColor: this.theme.colors.background.overlay,
      position: 'absolute',
      top: 0,
      left: 0,
      zIndex: 1000,
      display: 'none', // Hidden by default
    });

    // Modal card (centered)
    this.card = new Card(renderer, {
      title: this.options.title,
      width: this.options.width,
      height: this.options.height,
      borderColor: this.theme.colors.border.focused,
      backgroundColor: this.theme.colors.background.elevated,
    });

    // Center the card
    const cardContainer = new BoxRenderable(renderer, {
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      width: '100%',
      height: '100%',
    });
    cardContainer.add(this.card.renderable);
    this.backdrop.add(cardContainer);

    // Close button in title (if enabled)
    if (this.options.showCloseButton && this.options.title) {
      // Note: This would require extending Card to support title actions
      // For now, we'll handle it via keyboard (Escape)
    }
  }

  get renderable(): Renderable {
    return this.backdrop;
  }

  get content(): Renderable {
    return this.card.content;
  }

  show(): void {
    this.isVisible = true;
    this.backdrop.display = 'flex';
  }

  hide(): void {
    this.isVisible = false;
    this.backdrop.display = 'none';
  }

  toggle(): void {
    if (this.isVisible) {
      this.hide();
    } else {
      this.show();
    }
  }

  add(child: Renderable): void {
    this.card.add(child);
  }

  remove(child: Renderable): void {
    this.card.remove(child);
  }

  setTitle(title: string): void {
    this.options.title = title;
    // Would need to update Card title
  }

  handleEscape(): void {
    if (this.isVisible) {
      this.hide();
      this.options.onClose?.();
    }
  }
}
