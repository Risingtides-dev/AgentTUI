// Core types for Agent TUI

export type ViewType = 'list' | 'form' | 'status' | 'conversation';

export type ToolName = 'read' | 'glob' | 'grep' | 'edit' | 'bash' | 'write' | 'task';

export type PermissionLevel = 'allow' | 'ask' | 'deny';

export interface AgentTools {
  read?: boolean;
  glob?: boolean;
  grep?: boolean;
  edit?: boolean;
  bash?: boolean;
  write?: boolean;
  task?: boolean;
}

export interface AgentPermissions {
  edit?: PermissionLevel;
  bash?: PermissionLevel;
}

export interface AgentConfig {
  name: string;
  description: string;
  mode: 'subagent' | 'root';
  maxSteps: number;
  tools: AgentTools;
  permissions: AgentPermissions;
  systemPrompt?: string;
}

export interface OpenCodeSession {
  id: string;
  title: string;
  status: 'idle' | 'running' | 'error';
  messageCount: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface OpenCodeMessage {
  id: string;
  sessionId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  toolCalls?: ToolCall[];
}

export interface ToolCall {
  id: string;
  type: string;
  function: {
    name: string;
    arguments: string;
  };
}

export interface SSEEvent {
  type: 'session.created' | 'session.updated' | 'message.created' | 'message.updated';
  properties: {
    session?: OpenCodeSession;
    message?: OpenCodeMessage;
  };
}

// Application state
export interface AppState {
  // View management
  currentView: ViewType;
  showHelp: boolean;
  
  // Agent management
  agents: AgentConfig[];
  selectedAgent: AgentConfig | null;
  
  // OpenCode sessions
  sessions: OpenCodeSession[];
  selectedSession: OpenCodeSession | null;
  messages: OpenCodeMessage[];
  
  // Connection
  connected: boolean;
  openCodeUrl: string;
  
  // Actions
  setView: (view: ViewType) => void;
  toggleHelp: () => void;
  
  setAgents: (agents: AgentConfig[]) => void;
  selectAgent: (agent: AgentConfig | null) => void;
  addAgent: (agent: AgentConfig) => void;
  updateAgent: (name: string, agent: AgentConfig) => void;
  deleteAgent: (name: string) => void;
  
  setSessions: (sessions: OpenCodeSession[]) => void;
  addSession: (session: OpenCodeSession) => void;
  updateSession: (id: string, session: Partial<OpenCodeSession>) => void;
  selectSession: (session: OpenCodeSession | null) => void;
  
  setMessages: (messages: OpenCodeMessage[]) => void;
  addMessage: (message: OpenCodeMessage) => void;
  
  setConnected: (connected: boolean) => void;
}

// Model options
export const MODELS = [
  'anthropic/claude-3.5-sonnet',
  'anthropic/claude-3-opus',
  'anthropic/claude-3-haiku',
  'openai/gpt-4-turbo',
  'openai/gpt-4',
  'openai/gpt-3.5-turbo',
] as const;

export type Model = typeof MODELS[number];
