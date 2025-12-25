/**
 * AppShell - Root application component
 *
 * Main container for the entire application UI.
 */

import {
  BoxRenderable,
  TextRenderable,
  type CliRenderer,
} from '@opentui/core';
import { FocusManager } from '../../state/focus-manager';
import { useAppStore } from '../../state/app-state';

// ============================================================================
// Types
// ============================================================================

export interface AppShellOptions {
  renderer: CliRenderer;
}

// ============================================================================
// AppShell Component
// ============================================================================

export class AppShell {
  private renderer: CliRenderer;
  private focusManager: FocusManager;
  private root: BoxRenderable;
  private statusBar: TextRenderable;
  private contentArea: BoxRenderable;

  constructor(options: AppShellOptions) {
    this.renderer = options.renderer;
    this.focusManager = new FocusManager();

    // Create root container
    this.root = new BoxRenderable(this.renderer, {
      flexDirection: 'column',
      flexGrow: 1,
    });
    this.renderer.root.add(this.root);

    // Create status bar
    this.statusBar = new TextRenderable(this.renderer, {
      content: 'AgentTUI v0.1.0 | Ready',
    });
    this.root.add(this.statusBar);

    // Create content area
    this.contentArea = new BoxRenderable(this.renderer, {
      flexDirection: 'column',
      flexGrow: 1,
      border: true,
      borderColor: '#333333',
    });
    this.root.add(this.contentArea);

    // Set up keyboard shortcuts
    this.setupKeyboardHandlers();

    // Subscribe to store updates
    this.subscribeToStore();
  }

  /**
   * Set up keyboard event handlers
   */
  private setupKeyboardHandlers(): void {
    this.renderer.keyInput.on('keypress', (key) => {
      // Tab navigation
      if (key.name === 'tab') {
        if (key.shift) {
          this.focusManager.focusPrev();
        } else {
          this.focusManager.focusNext();
        }
        return;
      }

      // Enter to activate
      if (key.name === 'return' || key.name === 'enter') {
        this.focusManager.activate();
        return;
      }

      // Pane management shortcuts
      if (key.ctrl) {
        switch (key.name) {
          case 'w':
            // Close current pane
            const state = useAppStore.getState();
            if (state.focusedPaneId) {
              state.closePane(state.focusedPaneId);
            }
            break;
          case '\\':
            // Split vertically
            this.handleSplit('vertical');
            break;
          case '-':
            // Split horizontally
            this.handleSplit('horizontal');
            break;
          case 'k':
            // Command palette (TODO)
            break;
        }
      }
    });
  }

  /**
   * Handle pane split
   */
  private handleSplit(direction: 'horizontal' | 'vertical'): void {
    const state = useAppStore.getState();
    if (state.focusedPaneId) {
      state.splitPane(state.focusedPaneId, direction);
    }
  }

  /**
   * Subscribe to Zustand store updates
   */
  private subscribeToStore(): void {
    useAppStore.subscribe((state) => {
      // Update status bar
      const paneCount = state.panes.size;
      const sessionCount = state.sessions.size;
      const focusedPane = state.focusedPaneId
        ? state.panes.get(state.focusedPaneId)
        : null;
      const session = focusedPane
        ? state.sessions.get(focusedPane.sessionId)
        : null;

      let statusText = `AgentTUI v0.1.0 | Panes: ${paneCount} | Sessions: ${sessionCount}`;
      if (session) {
        statusText += ` | Model: ${session.model}`;
      }
      if (state.isLoading) {
        statusText += ' | Loading...';
      }
      if (state.error) {
        statusText += ` | Error: ${state.error}`;
      }

      this.statusBar.content = statusText;
      this.renderer.requestRender();
    });
  }

  /**
   * Get the content area for adding panes
   */
  getContentArea(): BoxRenderable {
    return this.contentArea;
  }

  /**
   * Get the focus manager
   */
  getFocusManager(): FocusManager {
    return this.focusManager;
  }

  /**
   * Render placeholder content
   */
  renderPlaceholder(): void {
    const placeholder = new TextRenderable(this.renderer, {
      content:
        'Welcome to AgentTUI!\n\n' +
        'Press Ctrl+\\ to split vertically\n' +
        'Press Ctrl+- to split horizontally\n' +
        'Press Ctrl+W to close pane\n' +
        'Press Tab to navigate\n\n' +
        'Create a pane to get started...',
    });
    this.contentArea.add(placeholder);
    this.renderer.requestRender();
  }

  /**
   * Cleanup
   */
  destroy(): void {
    this.focusManager.clear();
    // Note: OpenTUI handles renderable cleanup
  }
}
