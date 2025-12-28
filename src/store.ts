import { create } from 'zustand';
import type { AgentConfig, OpenCodeMessage, OpenCodeSession } from './types.js';

export type ViewName = 'list' | 'form' | 'status' | 'conversation';

export interface AppStoreState {
  // config
  openCodeBaseUrl: string;
  openCodeConnected: boolean;

  // agents
  agents: AgentConfig[];
  agentsLoaded: boolean;
  agentFilter: string;

  // sessions/messages
  sessionsById: Record<string, OpenCodeSession>;
  sessionOrder: string[];
  messagesBySessionId: Record<string, OpenCodeMessage[]>;

  // actions
  setOpenCodeConnected: (connected: boolean) => void;
  setAgentFilter: (filter: string) => void;
  setAgents: (agents: AgentConfig[]) => void;
  upsertAgent: (agent: AgentConfig) => void;
  upsertSession: (session: OpenCodeSession) => void;
  setSessions: (sessions: OpenCodeSession[]) => void;
  setMessagesForSession: (sessionId: string, messages: OpenCodeMessage[]) => void;
  upsertMessage: (sessionId: string, msg: OpenCodeMessage) => void;
}

export const useStore = create<AppStoreState>((set) => ({
  openCodeBaseUrl: 'http://localhost:10240',
  openCodeConnected: false,

  agents: [],
  agentsLoaded: false,
  agentFilter: '',

  sessionsById: {},
  sessionOrder: [],
  messagesBySessionId: {},

  setOpenCodeConnected: (connected) => set({ openCodeConnected: connected }),
  setAgentFilter: (filter) => set({ agentFilter: filter }),
  setAgents: (agents) => set({ agents, agentsLoaded: true }),
  upsertAgent: (agent) =>
    set((s) => {
      const next = [...s.agents];
      const idx = next.findIndex((a) => a.name === agent.name);
      if (idx >= 0) next[idx] = agent;
      else next.push(agent);
      next.sort((a, b) => a.name.localeCompare(b.name));
      return { agents: next, agentsLoaded: true };
    }),

  upsertSession: (session) =>
    set((s) => {
      const exists = Boolean(s.sessionsById[session.id]);
      const sessionsById = { ...s.sessionsById, [session.id]: session };
      const sessionOrder = exists ? s.sessionOrder : [session.id, ...s.sessionOrder];
      return { sessionsById, sessionOrder };
    }),

  setSessions: (sessions) =>
    set(() => {
      const sessionsById: Record<string, OpenCodeSession> = {};
      const sessionOrder: string[] = [];
      for (const sess of sessions) {
        sessionsById[sess.id] = sess;
        sessionOrder.push(sess.id);
      }
      return { sessionsById, sessionOrder };
    }),

  setMessagesForSession: (sessionId, messages) =>
    set((s) => ({
      messagesBySessionId: { ...s.messagesBySessionId, [sessionId]: messages },
    })),

  upsertMessage: (sessionId, msg) =>
    set((s) => {
      const existing = s.messagesBySessionId[sessionId] ?? [];
      const idx = existing.findIndex((m) => m.id === msg.id);
      const next = [...existing];
      if (idx >= 0) next[idx] = msg;
      else next.push(msg);
      return { messagesBySessionId: { ...s.messagesBySessionId, [sessionId]: next } };
    }),
}));

export function getFilteredAgents(state: Pick<AppStoreState, 'agents' | 'agentFilter'>): AgentConfig[] {
  const q = state.agentFilter.trim().toLowerCase();
  if (!q) return state.agents;
  return state.agents.filter((a) => a.name.toLowerCase().includes(q));
}

export function getOrderedSessions(state: Pick<AppStoreState, 'sessionsById' | 'sessionOrder'>): OpenCodeSession[] {
  return state.sessionOrder
    .map((id) => state.sessionsById[id])
    .filter((s): s is OpenCodeSession => s !== undefined);
}


