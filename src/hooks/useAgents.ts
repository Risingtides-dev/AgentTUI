import { useCallback, useEffect, useMemo, useState } from 'react';
import { getFilteredAgents, useStore } from '../store.js';
import { loadAgentsFromDisk, saveAgentToDisk } from '../utils/yaml.js';
import type { AgentConfig } from '../types.js';

export function useAgents() {
  const agents = useStore((s) => getFilteredAgents(s));
  const agentsLoaded = useStore((s) => s.agentsLoaded);
  const agentFilter = useStore((s) => s.agentFilter);
  const setAgentFilter = useStore((s) => s.setAgentFilter);
  const setAgents = useStore((s) => s.setAgents);
  const upsertAgent = useStore((s) => s.upsertAgent);

  const [loading, setLoading] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setLastError(null);
    try {
      const loaded = await loadAgentsFromDisk();
      setAgents(loaded);
    } catch (e) {
      setLastError(e instanceof Error ? e.message : 'Failed to load agents');
      setAgents([]);
    } finally {
      setLoading(false);
    }
  }, [setAgents]);

  const save = useCallback(
    async (agent: AgentConfig) => {
      setLoading(true);
      setLastError(null);
      try {
        const saved = await saveAgentToDisk(agent);
        upsertAgent(saved);
        return saved;
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'Failed to save agent';
        setLastError(msg);
        throw new Error(msg);
      } finally {
        setLoading(false);
      }
    },
    [upsertAgent],
  );

  useEffect(() => {
    if (!agentsLoaded) void reload();
  }, [agentsLoaded, reload]);

  return useMemo(
    () => ({
      agents,
      loading,
      lastError,
      reload,
      save,
      agentFilter,
      setAgentFilter,
    }),
    [agents, loading, lastError, reload, save, agentFilter, setAgentFilter],
  );
}


