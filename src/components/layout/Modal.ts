/**
 * Modal/Dialog Component
 * 
 * Overlay dialog for tool approvals, confirmations, and other modal interactions.
 * Inspired by Charm's modal patterns with focus trapping.
 */

import {
  BoxRenderable,
  TextRenderable,
  type CliRenderer,
  type Renderable,
} from '@opentui/core';
import { defaultTheme } from '../../themes/default.js';

export interface ModalOptions {
  title?: string;
  width?: number;
  height?: number;
  showCloseButton?: boolean;
  backgroundColor?: string;
  borderColor?: string;
}

export class ModalRenderable extends BoxRenderable {
  private titleText?: TextRenderable;
  private contentContainer: BoxRenderable;
  private onClose?: () => void;
  private previousFocus?: Renderable;

  constructor(
    renderer: CliRenderer,
    content: Renderable,
    options: ModalOptions = {}
  ) {
    const screenWidth = renderer.width;
    const screenHeight = renderer.height;
    const width = options.width ?? Math.floor(screenWidth * 0.6);
    const height = options.height ?? Math.floor(screenHeight * 0.5);

    super(renderer, {
      position: 'absolute',
      left: Math.floor((screenWidth - width) / 2),
      top: Math.floor((screenHeight - height) / 2),
      width: width,
      height: height,
      backgroundColor: options.backgroundColor ?? defaultTheme.colors.surface,
      border: true,
      borderStyle: 'single',
      borderColor: options.borderColor ?? defaultTheme.colors.borderFocus,
      flexDirection: 'column',
      zIndex: 1000,
      padding: 1,
    });

    // Title bar
    if (options.title) {
      const titleBar = new BoxRenderable(renderer, {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingBottom: 1,
        border: false,
        borderBottom: true,
        borderColor: defaultTheme.colors.border,
      });

      this.titleText = new TextRenderable(renderer, {
        content: options.title,
        color: defaultTheme.colors.text,
      });
      titleBar.add(this.titleText);

      if (options.showCloseButton !== false) {
        const closeText = new TextRenderable(renderer, {
          content: '[Esc]',
          color: defaultTheme.colors.textMuted,
        });
        titleBar.add(closeText);
      }

      this.add(titleBar);
    }

    // Content container
    this.contentContainer = new BoxRenderable(renderer, {
      flexDirection: 'column',
      flexGrow: 1,
      border: false,
    });
    this.contentContainer.add(content);
    this.add(this.contentContainer);

    // Store previous focus for restoration
    // Note: This requires integration with FocusManager
  }

  /**
   * Set close handler
   */
  setOnClose(handler: () => void): void {
    this.onClose = handler;
  }

  /**
   * Close the modal
   */
  close(): void {
    if (this.onClose) {
      this.onClose();
    }
    this.destroy();
  }

  /**
   * Update modal title
   */
  setTitle(title: string): void {
    if (this.titleText) {
      this.titleText.content = title;
      this.requestRender();
    }
  }

  /**
   * Get content container for adding components
   */
  getContent(): BoxRenderable {
    return this.contentContainer;
  }
}
