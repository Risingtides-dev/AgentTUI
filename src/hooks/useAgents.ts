import { useEffect } from 'react';
import { useStore } from '../store.js';
import { loadAgents, saveAgent as saveAgentToFile, deleteAgent as deleteAgentFromFile } from '../utils/yaml.js';
import type { AgentConfig } from '../types.js';

export function useAgents() {
  const agents = useStore((s) => s.agents);
  const setAgents = useStore((s) => s.setAgents);
  const addAgent = useStore((s) => s.addAgent);
  const updateAgent = useStore((s) => s.updateAgent);
  const deleteAgent = useStore((s) => s.deleteAgent);
  
  // Load agents on mount
  useEffect(() => {
    const loadedAgents = loadAgents();
    setAgents(loadedAgents);
  }, [setAgents]);
  
  // Save agent to filesystem and update store
  const saveAgent = (oldName: string | null, agent: AgentConfig) => {
    try {
      // If name changed, delete old file
      if (oldName && oldName !== agent.name) {
        deleteAgentFromFile(oldName);
      }
      
      saveAgentToFile(agent);
      
      if (oldName && oldName !== agent.name) {
        deleteAgent(oldName);
        addAgent(agent);
      } else if (oldName) {
        updateAgent(oldName, agent);
      } else {
        addAgent(agent);
      }
      
      return { success: true };
    } catch (err) {
      return { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
    }
  };
  
  // Delete agent from filesystem and store
  const removeAgent = (name: string) => {
    try {
      deleteAgentFromFile(name);
      deleteAgent(name);
      return { success: true };
    } catch (err) {
      return { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
    }
  };
  
  return {
    agents,
    saveAgent,
    removeAgent,
  };
}

