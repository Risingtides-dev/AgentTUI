import React, { useState } from 'react';
import { Box, Text, useInput } from 'ink';
import { useStore } from '../store.js';
import { useAgents } from '../hooks/useAgents.js';
import type { AgentConfig } from '../types.js';

interface AgentListProps {
  onSelect: (agent: AgentConfig) => void;
  onSpawn: (agent: AgentConfig) => void;
  onNew: () => void;
}

export function AgentList({ onSelect, onSpawn, onNew }: AgentListProps) {
  const { agents } = useAgents();
  const connected = useStore((s) => s.connected);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [filter, setFilter] = useState('');
  const [filterMode, setFilterMode] = useState(false);
  
  // Filter agents
  const filteredAgents = filter
    ? agents.filter((a) =>
        a.name.toLowerCase().includes(filter.toLowerCase()) ||
        a.description.toLowerCase().includes(filter.toLowerCase())
      )
    : agents;
  
  // Ensure selected index is in bounds
  const maxIndex = Math.max(0, filteredAgents.length - 1);
  const currentIndex = Math.min(selectedIndex, maxIndex);
  
  useInput((input, key) => {
    // Filter mode
    if (input === '/') {
      setFilterMode(true);
      return;
    }
    
    if (filterMode) {
      if (key.return) {
        setFilterMode(false);
      } else if (key.escape) {
        setFilter('');
        setFilterMode(false);
      } else if (key.backspace || key.delete) {
        setFilter(filter.slice(0, -1));
      } else if (input && !key.ctrl && !key.meta) {
        setFilter(filter + input);
      }
      return;
    }
    
    // Navigation
    if (input === 'j' || key.downArrow) {
      setSelectedIndex(Math.min(currentIndex + 1, maxIndex));
    } else if (input === 'k' || key.upArrow) {
      setSelectedIndex(Math.max(currentIndex - 1, 0));
    } else if (key.return && filteredAgents[currentIndex]) {
      onSelect(filteredAgents[currentIndex]!);
    } else if (input === 's' && filteredAgents[currentIndex]) {
      onSpawn(filteredAgents[currentIndex]!);
    } else if (input === 'n') {
      onNew();
    }
  });
  
  return (
    <Box flexDirection="column" padding={1}>
      <Box marginBottom={1}>
        <Text bold color="cyan">
          Agent Configurations
        </Text>
        <Text dimColor> ({filteredAgents.length})</Text>
      </Box>
      
      {filterMode && (
        <Box marginBottom={1}>
          <Text>Filter: </Text>
          <Text color="yellow">{filter}</Text>
          <Text dimColor> (Enter to close, Esc to clear)</Text>
        </Box>
      )}
      
      {filter && !filterMode && (
        <Box marginBottom={1}>
          <Text dimColor>Filtered by: </Text>
          <Text color="yellow">{filter}</Text>
          <Text dimColor> (/ to edit)</Text>
        </Box>
      )}
      
      {filteredAgents.length === 0 ? (
        <Box marginTop={1}>
          <Text dimColor>
            {filter ? 'No agents match your filter' : "No agents configured. Press 'n' to create one."}
          </Text>
        </Box>
      ) : (
        <Box flexDirection="column">
          {filteredAgents.map((agent, index) => {
            const isSelected = index === currentIndex;
            const toolCount = Object.values(agent.tools).filter(Boolean).length;
            
            return (
              <Box key={agent.name} marginBottom={1}>
                <Box width={2}>
                  <Text color={isSelected ? 'green' : undefined}>
                    {isSelected ? '▶ ' : '  '}
                  </Text>
                </Box>
                <Box flexDirection="column" flexGrow={1}>
                  <Box>
                    <Text bold color={isSelected ? 'green' : 'white'}>
                      {agent.name}
                    </Text>
                    <Text dimColor> ({agent.maxSteps} steps, {toolCount} tools)</Text>
                  </Box>
                  <Box>
                    <Text dimColor>{agent.description}</Text>
                  </Box>
                </Box>
              </Box>
            );
          })}
        </Box>
      )}
      
      <Box marginTop={1} borderStyle="single" borderColor="gray" padding={1}>
        <Box flexDirection="column">
          <Text dimColor>
            <Text bold>j/k</Text> or <Text bold>arrows</Text> navigate  
            <Text bold> Enter</Text> edit  
            <Text bold> s</Text> spawn  
            <Text bold> n</Text> new  
            <Text bold> /</Text> filter
          </Text>
          <Box marginTop={1}>
            <Text dimColor>OpenCode: </Text>
            <Text color={connected ? 'green' : 'red'}>
              {connected ? '● connected' : '○ disconnected'}
            </Text>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

