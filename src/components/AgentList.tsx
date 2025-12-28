import React, { useEffect, useMemo, useState } from 'react';
import { Box, Text, useInput } from 'ink';
import TextInput from 'ink-text-input';
import { useAgents } from '../hooks/useAgents.js';
import type { AgentConfig } from '../types.js';

export default function AgentList({
  onEdit,
  onCreate,
  onOpenStatus,
}: {
  onEdit: (agent: AgentConfig) => void;
  onCreate: () => void;
  onOpenStatus: () => void;
}) {
  const { agents, loading, lastError, agentFilter, setAgentFilter } = useAgents();

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [filterMode, setFilterMode] = useState(false);

  useEffect(() => {
    setSelectedIdx(0);
  }, [agentFilter]);

  const selectedAgent = agents[selectedIdx] ?? null;

  const title = useMemo(() => {
    const suffix = filterMode ? ' (filtering)' : '';
    return `Agents (${agents.length})${suffix}`;
  }, [agents.length, filterMode]);

  useInput((input, key) => {
    if (filterMode) {
      if (key.escape) setFilterMode(false);
      if (key.return) setFilterMode(false);
      return;
    }

    if (input === '/') {
      setFilterMode(true);
      return;
    }

    if (input === 'n') {
      onCreate();
      return;
    }

    if (input === 's') {
      onOpenStatus();
      return;
    }

    if (key.return) {
      if (selectedAgent) onEdit(selectedAgent);
      return;
    }

    if (input === 'j' || key.downArrow) {
      setSelectedIdx((i) => Math.min(agents.length - 1, i + 1));
    }
    if (input === 'k' || key.upArrow) {
      setSelectedIdx((i) => Math.max(0, i - 1));
    }
  });

  return (
    <Box flexDirection="column" flexGrow={1} paddingX={1} paddingY={1}>
      <Box marginBottom={1}>
        <Text bold>{title}</Text>
        {loading ? <Text color="yellow">  loading…</Text> : null}
        {lastError ? <Text color="red">  {lastError}</Text> : null}
      </Box>

      <Box marginBottom={1}>
        <Text color="gray">/ filter: </Text>
        <TextInput value={agentFilter} onChange={setAgentFilter} focus={filterMode} />
        {!filterMode && agentFilter ? <Text color="gray"> (press / to edit)</Text> : null}
      </Box>

      <Box flexDirection="row" flexGrow={1}>
        <Box flexDirection="column" width="45%" marginRight={2}>
          {agents.length === 0 ? (
            <Text color="yellow">No agents found. Press n to create one.</Text>
          ) : (
            agents.map((a, idx) => {
              const active = idx === selectedIdx;
              return (
                <Text key={a.name} color={active ? 'cyan' : undefined}>
                  {active ? '› ' : '  '}
                  <Text bold={active}>{a.name}</Text>
                  <Text color="gray">  ({a.model})</Text>
                </Text>
              );
            })
          )}
        </Box>

        <Box flexDirection="column" flexGrow={1} borderStyle="round" borderColor="gray" paddingX={1}>
          {selectedAgent ? (
            <>
              <Text bold>{selectedAgent.name}</Text>
              <Text color="gray">{selectedAgent.description || '(no description)'}</Text>
              <Text>
                Model: <Text color="green">{selectedAgent.model || '(unset)'}</Text>
              </Text>
              <Text>
                Max steps: <Text color="green">{String(selectedAgent.maxSteps)}</Text>
              </Text>
              <Text>
                Tools:{' '}
                <Text color="green">{selectedAgent.tools.length ? selectedAgent.tools.join(', ') : '(none)'}</Text>
              </Text>
              <Text>
                Perms:{' '}
                <Text color="green">
                  edit={selectedAgent.permissions.edit ?? 'ask'} bash={selectedAgent.permissions.bash ?? 'ask'}
                </Text>
              </Text>
              <Text color="gray">Enter to edit, n to create, s to open Status.</Text>
            </>
          ) : (
            <Text color="gray">Select an agent…</Text>
          )}
        </Box>
      </Box>
    </Box>
  );
}


