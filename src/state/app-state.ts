/**
 * Zustand Store - Global application state
 *
 * Manages panes, sessions, layout, and configuration.
 */

import { create } from 'zustand';
import type {
  AppState,
  AppConfig,
  PaneState,
  AgentSession,
  LayoutNode,
  AppEvent,
} from '../types';

// ============================================================================
// Default Configuration
// ============================================================================

const DEFAULT_CONFIG: AppConfig = {
  defaultModel: 'anthropic/claude-3.5-haiku',
  theme: 'dark',
  maxMessagesPerSession: 500,
  autoApproveRead: true,
  showThinking: true,
  streamBatchSize: 20,
};

// ============================================================================
// Store Interface
// ============================================================================

interface AppStore extends AppState {
  // Actions
  createPane: (sessionId?: string) => string;
  splitPane: (paneId: string, direction: 'horizontal' | 'vertical') => void;
  closePane: (paneId: string) => void;
  focusPane: (paneId: string) => void;
  createSession: (model?: string) => string;
  sendMessage: (paneId: string, content: string) => Promise<void>;
  approveToolCall: (toolCallId: string) => Promise<void>;
  rejectToolCall: (toolCallId: string) => void;
  updateConfig: (config: Partial<AppConfig>) => void;
  dispatch: (event: AppEvent) => void;
}

// ============================================================================
// Helper Functions
// ============================================================================

function generateId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function createDefaultLayout(paneId: string): LayoutNode {
  return {
    id: generateId('layout'),
    type: 'pane',
    paneId,
  };
}

function createDefaultPane(sessionId: string): PaneState {
  return {
    id: generateId('pane'),
    sessionId,
    title: 'Chat',
    isFocused: false,
    viewport: {
      scrollOffset: 0,
      visibleMessages: 0,
      isScrolledToBottom: true,
    },
  };
}

function createDefaultSession(model: string): AgentSession {
  return {
    id: generateId('session'),
    model,
    messages: [],
    pendingToolCalls: [],
    streamState: {
      isStreaming: false,
      currentMessageId: null,
      thinkingBuffer: '',
      contentBuffer: '',
      tokenCount: 0,
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

// ============================================================================
// Store Implementation
// ============================================================================

export const useAppStore = create<AppStore>((set, get) => ({
  // Initial state
  panes: new Map(),
  sessions: new Map(),
  focusedPaneId: null,
  layout: {
    id: 'root',
    type: 'pane',
  },
  config: DEFAULT_CONFIG,
  isLoading: false,
  error: null,

  // Actions
  createPane: (sessionId?: string) => {
    const state = get();
    let session: AgentSession | undefined;
    
    if (sessionId) {
      session = state.sessions.get(sessionId);
    } else {
      const newSessionId = state.createSession();
      session = state.sessions.get(newSessionId);
    }

    if (!session) {
      throw new Error('Failed to create or find session');
    }

    const pane = createDefaultPane(session.id);
    pane.isFocused = state.panes.size === 0; // First pane is focused

    const newPanes = new Map(state.panes);
    newPanes.set(pane.id, pane);

    let newLayout = state.layout;
    if (state.panes.size === 0) {
      // First pane - set as root
      newLayout = createDefaultLayout(pane.id);
    }

    set({
      panes: newPanes,
      layout: newLayout,
      focusedPaneId: pane.isFocused ? pane.id : state.focusedPaneId,
    });

    return pane.id;
  },

  splitPane: (paneId: string, _direction: 'horizontal' | 'vertical') => {
    const state = get();
    const pane = state.panes.get(paneId);
    if (!pane) return;

    // Create new pane with new session
    const newSessionId = state.createSession();
    const newSession = state.sessions.get(newSessionId);
    if (!newSession) {
      throw new Error('Failed to create session for split');
    }
    const newPane = createDefaultPane(newSession.id);
    newPane.isFocused = true;

    const newPanes = new Map(state.panes);
    newPanes.set(newPane.id, newPane);

    // Update focused pane
    const oldPane = newPanes.get(paneId);
    if (oldPane) {
      oldPane.isFocused = false;
    }

    // Update layout tree (simplified - full implementation needed)
    // TODO: Implement proper binary tree split logic

    set({
      panes: newPanes,
      focusedPaneId: newPane.id,
    });
  },

  closePane: (paneId: string) => {
    const state = get();
    const newPanes = new Map(state.panes);
    newPanes.delete(paneId);

    // If closing focused pane, focus another
    let newFocusedId = state.focusedPaneId;
    if (paneId === state.focusedPaneId) {
      const remainingPanes = Array.from(newPanes.keys());
      newFocusedId = remainingPanes[0] ?? null;
      if (newFocusedId) {
        const pane = newPanes.get(newFocusedId);
        if (pane) {
          pane.isFocused = true;
        }
      }
    }

    // TODO: Update layout tree

    set({
      panes: newPanes,
      focusedPaneId: newFocusedId,
    });
  },

  focusPane: (paneId: string) => {
    const state = get();
    const newPanes = new Map(state.panes);

    // Blur current focused pane
    if (state.focusedPaneId) {
      const currentPane = newPanes.get(state.focusedPaneId);
      if (currentPane) {
        currentPane.isFocused = false;
      }
    }

    // Focus new pane
    const newPane = newPanes.get(paneId);
    if (newPane) {
      newPane.isFocused = true;
    }

    set({
      panes: newPanes,
      focusedPaneId: paneId,
    });
  },

  createSession: (model?: string) => {
    const state = get();
    const session = createDefaultSession(model ?? state.config.defaultModel);

    const newSessions = new Map(state.sessions);
    newSessions.set(session.id, session);

    set({ sessions: newSessions });

    return session.id;
  },

  sendMessage: async (_paneId: string, _content: string) => {
    // TODO: Implement actual message sending via OpenRouter
    // For now, just update state
    set({ isLoading: true });

    try {
      // Placeholder - will be implemented with OpenRouter service
      await new Promise((resolve) => setTimeout(resolve, 100));

      set({ isLoading: false });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },

  approveToolCall: async (toolCallId: string) => {
    // TODO: Implement tool call approval
    console.log('Approving tool call:', toolCallId);
  },

  rejectToolCall: (toolCallId: string) => {
    // TODO: Implement tool call rejection
    console.log('Rejecting tool call:', toolCallId);
  },

  updateConfig: (config: Partial<AppConfig>) => {
    set((state) => ({
      config: { ...state.config, ...config },
    }));
  },

  dispatch: (event: AppEvent) => {
    const state = get();
    switch (event.type) {
      case 'PANE_FOCUS':
        state.focusPane(event.paneId);
        break;
      case 'PANE_SPLIT':
        state.splitPane(event.paneId, event.direction);
        break;
      case 'PANE_CLOSE':
        state.closePane(event.paneId);
        break;
      case 'MESSAGE_SEND':
        void state.sendMessage(event.paneId, event.content);
        break;
      case 'TOOL_APPROVE':
        void state.approveToolCall(event.toolCallId);
        break;
      case 'TOOL_REJECT':
        state.rejectToolCall(event.toolCallId);
        break;
      // Stream events handled by session manager
      default:
        console.warn('Unhandled event:', event);
    }
  },
}));
