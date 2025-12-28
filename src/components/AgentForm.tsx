import React, { useMemo, useState } from 'react';
import { Box, Text, useInput } from 'ink';
import SelectInput from 'ink-select-input';
import TextInput from 'ink-text-input';
import Spinner from 'ink-spinner';
import type { AgentConfig, AgentPermissionLevel, AgentToolName } from '../types.js';
import { useAgents } from '../hooks/useAgents.js';
import { agentNameIsValid } from '../utils/yaml.js';

const MODELS = [
  'openai/gpt-4.1',
  'openai/gpt-4o',
  'anthropic/claude-3.5-sonnet',
  'anthropic/claude-3.7-sonnet',
  'anthropic/claude-3.5-haiku',
  'google/gemini-2.0-flash',
] as const;

const ALL_TOOLS: readonly AgentToolName[] = ['read', 'glob', 'grep', 'edit', 'bash', 'write', 'task'] as const;
const PERMS: readonly AgentPermissionLevel[] = ['allow', 'ask', 'deny'] as const;

export default function AgentForm({
  agent,
  onSave,
  onCancel,
}: {
  agent: AgentConfig | null;
  onSave: (agent: AgentConfig) => void;
  onCancel: () => void;
}) {
  const { save, loading } = useAgents();

  const [focusIndex, setFocusIndex] = useState(0);
  const [name, setName] = useState(agent?.name ?? '');
  const [description, setDescription] = useState(agent?.description ?? '');
  const [model, setModel] = useState(agent?.model ?? MODELS[0]);
  const [maxStepsText, setMaxStepsText] = useState(String(agent?.maxSteps ?? 25));
  const [tools, setTools] = useState<AgentToolName[]>(agent?.tools ?? ['read', 'grep']);
  const [toolCursor, setToolCursor] = useState(0);
  const [permEdit, setPermEdit] = useState<AgentPermissionLevel>(agent?.permissions.edit ?? 'ask');
  const [permBash, setPermBash] = useState<AgentPermissionLevel>(agent?.permissions.bash ?? 'deny');

  const [error, setError] = useState<string | null>(null);

  const fieldCount = 8;
  const lastField = fieldCount - 1;

  const title = agent ? `Edit Agent: ${agent.name}` : 'Create Agent';

  const toolsSet = useMemo(() => new Set(tools), [tools]);

  useInput((input, key) => {
    // Cancel (form owns Esc)
    if (key.escape) {
      onCancel();
      return;
    }

    // Tab navigation
    if (key.tab && !key.shift) {
      setFocusIndex((i) => (i + 1) % fieldCount);
      return;
    }
    if (key.tab && key.shift) {
      setFocusIndex((i) => (i - 1 + fieldCount) % fieldCount);
      return;
    }

    // Tool multiselect nav (only when focused on tools field)
    if (focusIndex === 4) {
      if (input === 'j' || key.downArrow) setToolCursor((c) => Math.min(ALL_TOOLS.length - 1, c + 1));
      if (input === 'k' || key.upArrow) setToolCursor((c) => Math.max(0, c - 1));
      if (input === ' ') {
        const t = ALL_TOOLS[toolCursor];
        setTools((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t].sort()));
      }
      if (key.return) setFocusIndex(5);
      return;
    }

    // Save on Enter when focused on Save field
    if (key.return && focusIndex === lastField) {
      void (async () => {
        setError(null);
        const normalizedName = name.trim();
        if (!agentNameIsValid(normalizedName)) {
          setError('Name is required, lowercase, and must not contain spaces.');
          return;
        }

        const n = Number.parseInt(maxStepsText.trim(), 10);
        if (!Number.isFinite(n) || n <= 0) {
          setError('maxSteps must be a positive integer.');
          return;
        }

        const next: AgentConfig = {
          name: normalizedName,
          description: description.trim(),
          model: model ?? MODELS[0],
          mode: 'subagent',
          maxSteps: n,
          tools,
          permissions: { edit: permEdit, bash: permBash },
          ...(agent?.systemPrompt !== undefined ? { systemPrompt: agent.systemPrompt } : {}),
          ...(agent?.sourcePath !== undefined ? { sourcePath: agent.sourcePath } : {}),
        };

        try {
          const saved = await save(next);
          onSave(saved);
        } catch (e) {
          setError(e instanceof Error ? e.message : 'Failed to save agent');
        }
      })();
      return;
    }
  });

  return (
    <Box flexDirection="column" flexGrow={1} paddingX={1} paddingY={1}>
      <Box marginBottom={1}>
        <Text bold>{title}</Text>
        {loading ? (
          <Text color="yellow">
            {' '}
            <Spinner type="dots" /> saving…
          </Text>
        ) : null}
      </Box>

      {error ? (
        <Box marginBottom={1}>
          <Text color="red">{error}</Text>
        </Box>
      ) : null}

      <Box flexDirection="column" gap={0}>
        <Box>
          <Text bold color={focusIndex === 0 ? 'cyan' : undefined}>
            Name:{' '}
          </Text>
          <TextInput value={name} onChange={setName} focus={focusIndex === 0} />
          {!agentNameIsValid(name.trim()) ? <Text color="red">  (invalid)</Text> : null}
        </Box>

        <Box>
          <Text bold color={focusIndex === 1 ? 'cyan' : undefined}>
            Description:{' '}
          </Text>
          <TextInput value={description} onChange={setDescription} focus={focusIndex === 1} />
        </Box>

        <Box flexDirection="column" marginTop={1}>
          <Text bold color={focusIndex === 2 ? 'cyan' : undefined}>
            Model:
          </Text>
          {focusIndex === 2 ? (
            <SelectInput
              items={MODELS.map((m) => ({ label: m, value: m }))}
              initialIndex={Math.max(0, MODELS.indexOf(model as (typeof MODELS)[number]))}
              onSelect={(item) => {
                setModel(item.value);
                setFocusIndex(3);
              }}
            />
          ) : (
            <Text color="green">{model}</Text>
          )}
        </Box>

        <Box marginTop={1}>
          <Text bold color={focusIndex === 3 ? 'cyan' : undefined}>
            maxSteps:{' '}
          </Text>
          <TextInput value={maxStepsText} onChange={setMaxStepsText} focus={focusIndex === 3} />
        </Box>

        <Box flexDirection="column" marginTop={1}>
          <Text bold color={focusIndex === 4 ? 'cyan' : undefined}>
            Tools (Space to toggle):
          </Text>
          {ALL_TOOLS.map((t, i) => {
            const active = focusIndex === 4 && i === toolCursor;
            const enabled = toolsSet.has(t);
            return (
              <Text key={t} color={active ? 'cyan' : undefined}>
                {active ? '› ' : '  '}
                [{enabled ? 'x' : ' '}] {t}
              </Text>
            );
          })}
        </Box>

        <Box flexDirection="column" marginTop={1}>
          <Text bold color={focusIndex === 5 ? 'cyan' : undefined}>
            Permission: edit
          </Text>
          {focusIndex === 5 ? (
            <SelectInput
              items={PERMS.map((p) => ({ label: p, value: p }))}
              initialIndex={Math.max(0, PERMS.indexOf(permEdit))}
              onSelect={(item) => {
                setPermEdit(item.value);
                setFocusIndex(6);
              }}
            />
          ) : (
            <Text color="green">{permEdit}</Text>
          )}
        </Box>

        <Box flexDirection="column" marginTop={1}>
          <Text bold color={focusIndex === 6 ? 'cyan' : undefined}>
            Permission: bash
          </Text>
          {focusIndex === 6 ? (
            <SelectInput
              items={PERMS.map((p) => ({ label: p, value: p }))}
              initialIndex={Math.max(0, PERMS.indexOf(permBash))}
              onSelect={(item) => {
                setPermBash(item.value);
                setFocusIndex(7);
              }}
            />
          ) : (
            <Text color="green">{permBash}</Text>
          )}
        </Box>

        <Box marginTop={1}>
          <Text bold color={focusIndex === 7 ? 'cyan' : undefined}>
            Save
          </Text>
          <Text color="gray">Press Enter to save, Esc to cancel.</Text>
        </Box>
      </Box>
    </Box>
  );
}


