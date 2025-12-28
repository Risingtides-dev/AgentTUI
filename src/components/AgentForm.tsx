import React, { useState } from 'react';
import { Box, Text, useInput } from 'ink';
import TextInput from 'ink-text-input';
import SelectInput from 'ink-select-input';
import type { AgentConfig, ToolName, PermissionLevel } from '../types.js';
import { validateAgentName } from '../utils/yaml.js';

interface AgentFormProps {
  agent: AgentConfig | null;
  onSave: (agent: AgentConfig) => void;
  onCancel: () => void;
}

type FieldIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

const TOOLS: ToolName[] = ['read', 'glob', 'grep', 'edit', 'bash', 'write', 'task'];
const PERMISSIONS: PermissionLevel[] = ['allow', 'ask', 'deny'];

export function AgentForm({ agent, onSave, onCancel }: AgentFormProps) {
  const isNew = !agent;
  
  const [name, setName] = useState(agent?.name ?? '');
  const [description, setDescription] = useState(agent?.description ?? '');
  const [model, setModel] = useState(agent?.mode ?? 'subagent');
  const [maxSteps, setMaxSteps] = useState(String(agent?.maxSteps ?? 25));
  const [tools] = useState(agent?.tools ?? {});
  const [editPermission, setEditPermission] = useState<PermissionLevel>(agent?.permissions.edit ?? 'ask');
  const [bashPermission, setBashPermission] = useState<PermissionLevel>(agent?.permissions.bash ?? 'deny');
  
  const [focusIndex, setFocusIndex] = useState<FieldIndex>(0);
  const [error, setError] = useState<string>('');
  
  const FIELD_COUNT = 8;
  
  useInput((input, key) => {
    // Tab navigation
    if (key.tab && !key.shift) {
      setFocusIndex(((focusIndex + 1) % FIELD_COUNT) as FieldIndex);
      setError('');
      return;
    }
    
    if (key.tab && key.shift) {
      setFocusIndex(((focusIndex - 1 + FIELD_COUNT) % FIELD_COUNT) as FieldIndex);
      setError('');
      return;
    }
    
    // Save on last field
    if (key.return && focusIndex === 7) {
      handleSave();
      return;
    }
    
    // Cancel
    if (key.escape) {
      onCancel();
      return;
    }
    
    // Toggle tools with space when focused on tool fields
    if (input === ' ' && focusIndex === 4) {
      // Tool selection happens in the render
    }
  });
  
  const handleSave = () => {
    // Validate name
    const nameValidation = validateAgentName(name);
    if (!nameValidation.valid) {
      setError(nameValidation.error ?? 'Invalid name');
      setFocusIndex(0);
      return;
    }
    
    // Validate description
    if (!description.trim()) {
      setError('Description is required');
      setFocusIndex(1);
      return;
    }
    
    // Validate maxSteps
    const maxStepsNum = parseInt(maxSteps, 10);
    if (isNaN(maxStepsNum) || maxStepsNum < 1 || maxStepsNum > 100) {
      setError('Max steps must be between 1 and 100');
      setFocusIndex(3);
      return;
    }
    
    const config: AgentConfig = {
      name,
      description,
      mode: model as 'subagent' | 'root',
      maxSteps: maxStepsNum,
      tools,
      permissions: {
        edit: editPermission,
        bash: bashPermission,
      },
    };
    
    onSave(config);
  };
  
  return (
    <Box flexDirection="column" padding={1}>
      <Box marginBottom={1}>
        <Text bold color="cyan">
          {isNew ? 'New Agent' : `Edit Agent: ${agent.name}`}
        </Text>
      </Box>
      
      {error && (
        <Box marginBottom={1}>
          <Text color="red">⚠ {error}</Text>
        </Box>
      )}
      
      {/* Field 0: Name */}
      <Box marginBottom={1}>
        <Box width={20}>
          <Text color={focusIndex === 0 ? 'green' : undefined}>
            {focusIndex === 0 ? '▶ ' : '  '}Name:
          </Text>
        </Box>
        <Box flexGrow={1}>
          {focusIndex === 0 ? (
            <TextInput
              value={name}
              onChange={setName}
              placeholder="my-agent"
            />
          ) : (
            <Text>{name || <Text dimColor>(empty)</Text>}</Text>
          )}
        </Box>
      </Box>
      
      {/* Field 1: Description */}
      <Box marginBottom={1}>
        <Box width={20}>
          <Text color={focusIndex === 1 ? 'green' : undefined}>
            {focusIndex === 1 ? '▶ ' : '  '}Description:
          </Text>
        </Box>
        <Box flexGrow={1}>
          {focusIndex === 1 ? (
            <TextInput
              value={description}
              onChange={setDescription}
              placeholder="A helpful assistant"
            />
          ) : (
            <Text>{description || <Text dimColor>(empty)</Text>}</Text>
          )}
        </Box>
      </Box>
      
      {/* Field 2: Mode */}
      <Box marginBottom={1}>
        <Box width={20}>
          <Text color={focusIndex === 2 ? 'green' : undefined}>
            {focusIndex === 2 ? '▶ ' : '  '}Mode:
          </Text>
        </Box>
        <Box flexGrow={1}>
          {focusIndex === 2 ? (
            <SelectInput
              items={[
                { label: 'subagent', value: 'subagent' },
                { label: 'root', value: 'root' },
              ]}
              onSelect={(item) => setModel(item.value as 'subagent' | 'root')}
            />
          ) : (
            <Text>{model}</Text>
          )}
        </Box>
      </Box>
      
      {/* Field 3: Max Steps */}
      <Box marginBottom={1}>
        <Box width={20}>
          <Text color={focusIndex === 3 ? 'green' : undefined}>
            {focusIndex === 3 ? '▶ ' : '  '}Max Steps:
          </Text>
        </Box>
        <Box flexGrow={1}>
          {focusIndex === 3 ? (
            <TextInput
              value={maxSteps}
              onChange={setMaxSteps}
              placeholder="25"
            />
          ) : (
            <Text>{maxSteps}</Text>
          )}
        </Box>
      </Box>
      
      {/* Field 4: Tools */}
      <Box marginBottom={1} flexDirection="column">
        <Box>
          <Text color={focusIndex === 4 ? 'green' : undefined}>
            {focusIndex === 4 ? '▶ ' : '  '}Tools:
          </Text>
          {focusIndex === 4 && <Text dimColor> (↑/↓ to navigate, Enter to toggle)</Text>}
        </Box>
        <Box marginLeft={2} flexDirection="column">
          {TOOLS.map((tool) => (
            <Box key={tool}>
              <Text color={tools[tool] ? 'green' : 'gray'}>
                [{tools[tool] ? '✓' : ' '}] {tool}
              </Text>
            </Box>
          ))}
        </Box>
      </Box>
      
      {/* Field 5-6: Permissions */}
      <Box marginBottom={1}>
        <Box width={20}>
          <Text color={focusIndex === 5 ? 'green' : undefined}>
            {focusIndex === 5 ? '▶ ' : '  '}Edit Permission:
          </Text>
        </Box>
        <Box flexGrow={1}>
          {focusIndex === 5 ? (
            <SelectInput
              items={PERMISSIONS.map((p) => ({ label: p, value: p }))}
              onSelect={(item) => setEditPermission(item.value as PermissionLevel)}
            />
          ) : (
            <Text color={editPermission === 'allow' ? 'green' : editPermission === 'deny' ? 'red' : 'yellow'}>
              {editPermission}
            </Text>
          )}
        </Box>
      </Box>
      
      <Box marginBottom={1}>
        <Box width={20}>
          <Text color={focusIndex === 6 ? 'green' : undefined}>
            {focusIndex === 6 ? '▶ ' : '  '}Bash Permission:
          </Text>
        </Box>
        <Box flexGrow={1}>
          {focusIndex === 6 ? (
            <SelectInput
              items={PERMISSIONS.map((p) => ({ label: p, value: p }))}
              onSelect={(item) => setBashPermission(item.value as PermissionLevel)}
            />
          ) : (
            <Text color={bashPermission === 'allow' ? 'green' : bashPermission === 'deny' ? 'red' : 'yellow'}>
              {bashPermission}
            </Text>
          )}
        </Box>
      </Box>
      
      {/* Field 7: Save button */}
      <Box marginTop={1}>
        <Text color={focusIndex === 7 ? 'green' : undefined}>
          {focusIndex === 7 ? '▶ ' : '  '}
          <Text bold>[Save]</Text>
        </Text>
      </Box>
      
      <Box marginTop={1} borderStyle="single" borderColor="gray" padding={1}>
        <Text dimColor>
          <Text bold>Tab/Shift+Tab</Text> cycle fields  
          <Text bold> Enter</Text> save  
          <Text bold> Esc</Text> cancel
        </Text>
      </Box>
    </Box>
  );
}

