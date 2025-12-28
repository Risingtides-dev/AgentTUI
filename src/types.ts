/**
 * Core type definitions for AgentTUI
 */

// ============================================================================
// Message Types
// ============================================================================

export type MessageRole = 'user' | 'assistant' | 'system' | 'tool';

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: Date;
  toolCalls?: ToolCall[];
  toolCallId?: string; // For tool result messages
  thinking?: string; // AI reasoning tokens
  model?: string;
}

export interface ToolCall {
  id: string;
  name: string;
  arguments: Record<string, unknown>;
  status: ToolCallStatus;
  result?: ToolResult;
}

export type ToolCallStatus =
  | 'pending'      // Awaiting approval
  | 'approved'     // User approved
  | 'rejected'     // User rejected
  | 'executing'    // Currently running
  | 'completed'    // Finished successfully
  | 'failed';      // Execution error

export interface ToolResult {
  success: boolean;
  output?: string;
  error?: string;
  duration?: number;
}

// ============================================================================
// Session Types
// ============================================================================

export interface AgentSession {
  id: string;
  model: string;
  messages: Message[];
  pendingToolCalls: ToolCall[];
  streamState: StreamState;
  createdAt: Date;
  updatedAt: Date;
}

export interface StreamState {
  isStreaming: boolean;
  currentMessageId: string | null;
  thinkingBuffer: string;
  contentBuffer: string;
  tokenCount: number;
}

// ============================================================================
// Pane & Layout Types
// ============================================================================

export interface PaneState {
  id: string;
  sessionId: string;
  title: string;
  isFocused: boolean;
  viewport: ViewportState;
}

export interface ViewportState {
  scrollOffset: number;
  visibleMessages: number;
  isScrolledToBottom: boolean;
}

export type LayoutDirection = 'horizontal' | 'vertical';

export interface LayoutNode {
  id: string;
  type: 'pane' | 'split';
  direction?: LayoutDirection;
  ratio?: number; // 0-1, split position
  children?: [LayoutNode, LayoutNode];
  paneId?: string;
}

// ============================================================================
// Tool Safety Types
// ============================================================================

export enum ToolSafetyLevel {
  ALWAYS_BLOCK = 0,
  REQUIRE_APPROVAL = 1,
  SANDBOXED_AUTO = 2,
}

export interface ToolDefinition {
  name: string;
  description: string;
  safetyLevel: ToolSafetyLevel;
  parameters: ToolParameter[];
}

export interface ToolParameter {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'object' | 'array';
  description: string;
  required: boolean;
}

// ============================================================================
// API Types
// ============================================================================

export interface OpenRouterConfig {
  model: string;
  temperature?: number;
  maxTokens?: number;
  topP?: number;
  stream: true;
}

export interface ChatCompletionRequest {
  model: string;
  messages: APIMessage[];
  temperature?: number;
  max_tokens?: number;
  top_p?: number;
  stream: boolean;
  tools?: APIToolDefinition[];
}

export interface APIMessage {
  role: 'user' | 'assistant' | 'system' | 'tool';
  content: string;
  tool_calls?: APIToolCall[];
  tool_call_id?: string;
}

export interface APIToolCall {
  id: string;
  type: 'function';
  function: {
    name: string;
    arguments: string;
  };
}

export interface APIToolDefinition {
  type: 'function';
  function: {
    name: string;
    description: string;
    parameters: {
      type: 'object';
      properties: Record<string, unknown>;
      required?: string[];
    };
  };
}

// ============================================================================
// Stream Types
// ============================================================================

export interface StreamChunk {
  id: string;
  object: 'chat.completion.chunk';
  created: number;
  model: string;
  choices: StreamChoice[];
}

export interface StreamChoice {
  index: number;
  delta: StreamDelta;
  finish_reason: 'stop' | 'tool_calls' | 'length' | null;
}

export interface StreamDelta {
  role?: 'assistant';
  content?: string;
  tool_calls?: ToolCallDelta[];
}

export interface ToolCallDelta {
  index: number;
  id?: string;
  type?: 'function';
  function?: {
    name?: string;
    arguments?: string;
  };
}

// ============================================================================
// Security Types
// ============================================================================

export type SecurityEventType =
  | 'tool_requested'
  | 'tool_approved'
  | 'tool_rejected'
  | 'tool_executed'
  | 'tool_blocked'
  | 'path_violation'
  | 'pattern_blocked';

export interface SecurityEvent {
  timestamp: string;
  eventType: SecurityEventType;
  tool: string;
  args: Record<string, unknown>;
  approved: boolean;
  sessionId: string;
  userId?: string;
}

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

// ============================================================================
// App State Types
// ============================================================================

export interface AppConfig {
  defaultModel: string;
  theme: 'dark' | 'light';
  maxMessagesPerSession: number;
  autoApproveRead: boolean;
  showThinking: boolean;
  streamBatchSize: number;
}

export interface AppState {
  panes: Map<string, PaneState>;
  sessions: Map<string, AgentSession>;
  focusedPaneId: string | null;
  layout: LayoutNode;
  config: AppConfig;
  isLoading: boolean;
  error: string | null;
}

// ============================================================================
// Event Types
// ============================================================================

export type AppEvent =
  | { type: 'PANE_FOCUS'; paneId: string }
  | { type: 'PANE_SPLIT'; paneId: string; direction: LayoutDirection }
  | { type: 'PANE_CLOSE'; paneId: string }
  | { type: 'MESSAGE_SEND'; paneId: string; content: string }
  | { type: 'TOOL_APPROVE'; toolCallId: string }
  | { type: 'TOOL_REJECT'; toolCallId: string }
  | { type: 'STREAM_START'; sessionId: string }
  | { type: 'STREAM_TOKEN'; sessionId: string; token: string }
  | { type: 'STREAM_END'; sessionId: string }
  | { type: 'STREAM_ERROR'; sessionId: string; error: string };

// ============================================================================
// Ink TUI (Agent Manager) Types
// ============================================================================

export type AgentToolName =
  | 'read'
  | 'glob'
  | 'grep'
  | 'edit'
  | 'bash'
  | 'write'
  | 'task';

export type AgentPermissionLevel = 'allow' | 'ask' | 'deny';

export interface AgentConfig {
  name: string;
  description: string;
  model: string;
  mode: 'subagent';
  maxSteps: number;
  tools: AgentToolName[];
  permissions: Partial<Record<'edit' | 'bash', AgentPermissionLevel>>;
  systemPrompt?: string;
  sourcePath?: string; // file path on disk
}

export type OpenCodeSessionStatus = 'idle' | 'running' | 'error';

export interface OpenCodeSession {
  id: string;
  title: string;
  status: OpenCodeSessionStatus;
  messageCount: number;
}

export type OpenCodeMessageRole = 'user' | 'assistant' | 'system' | 'tool';

export interface OpenCodeMessage {
  id: string;
  role: OpenCodeMessageRole;
  content: string;
  createdAt?: string;
}
