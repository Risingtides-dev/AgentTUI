/**
 * Pane Component - Individual chat pane container
 *
 * Each pane displays a chat session with messages and input.
 */

import {
  BoxRenderable,
  TextRenderable,
  type CliRenderer,
} from '@opentui/core';
import type { PaneState, AgentSession } from '../../types';
import { FocusManager } from '../../state/focus-manager';

// ============================================================================
// Types
// ============================================================================

export interface PaneOptions {
  renderer: CliRenderer;
  paneState: PaneState;
  session: AgentSession;
  focusManager: FocusManager;
}

// ============================================================================
// Pane Component
// ============================================================================

export class Pane {
  private renderer: CliRenderer;
  private paneState: PaneState;
  private session: AgentSession;
  private focusManager: FocusManager;
  private container: BoxRenderable;
  private header: TextRenderable;
  private contentArea: BoxRenderable;
  private footer: TextRenderable;

  constructor(options: PaneOptions) {
    this.renderer = options.renderer;
    this.paneState = options.paneState;
    this.session = options.session;
    this.focusManager = options.focusManager;

    // Create container
    this.container = new BoxRenderable(this.renderer, {
      flexDirection: 'column',
      flexGrow: 1,
      border: true,
      borderColor: this.paneState.isFocused ? '#00AAFF' : '#333333',
      padding: 1,
    });

    // Create header
    this.header = new TextRenderable(this.renderer, {
      content: `${this.session.model} | Session: ${this.session.id.slice(0, 8)}...`,
    });
    this.container.add(this.header);

    // Create content area (messages will go here)
    this.contentArea = new BoxRenderable(this.renderer, {
      flexDirection: 'column',
      flexGrow: 1,
      padding: 1,
    });
    this.container.add(this.contentArea);

    // Create footer (input will go here)
    this.footer = new TextRenderable(this.renderer, {
      content: 'Chat input will appear here...',
    });
    this.container.add(this.footer);

    // Register with focus manager
    this.focusManager.register({
      id: this.paneState.id,
      renderable: this.container,
      onFocus: () => {
        this.container.borderColor = '#00AAFF';
        this.renderer.requestRender();
      },
      onBlur: () => {
        this.container.borderColor = '#333333';
        this.renderer.requestRender();
      },
    });
  }

  /**
   * Get the container renderable
   */
  getContainer(): BoxRenderable {
    return this.container;
  }

  /**
   * Get the content area for messages
   */
  getContentArea(): BoxRenderable {
    return this.contentArea;
  }

  /**
   * Update pane state
   */
  updateState(paneState: PaneState): void {
    this.paneState = paneState;
    this.container.borderColor = paneState.isFocused ? '#00AAFF' : '#333333';
    this.renderer.requestRender();
  }

  /**
   * Update session data
   */
  updateSession(session: AgentSession): void {
    this.session = session;
    this.header.content = `${session.model} | Session: ${session.id.slice(0, 8)}...`;
    this.renderer.requestRender();
  }

  /**
   * Render placeholder content
   */
  renderPlaceholder(): void {
    const placeholder = new TextRenderable(this.renderer, {
      content:
        `Session: ${this.session.id.slice(0, 8)}...\n` +
        `Model: ${this.session.model}\n` +
        `Messages: ${this.session.messages.length}\n\n` +
        'Start chatting...',
    });
    this.contentArea.add(placeholder);
    this.renderer.requestRender();
  }

  /**
   * Cleanup
   */
  destroy(): void {
    this.focusManager.unregister(this.paneState.id);
  }
}
