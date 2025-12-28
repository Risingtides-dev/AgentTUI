import React, { useCallback, useMemo, useState } from 'react';
import { Box, Text, useApp, useInput } from 'ink';
import AgentList from './components/AgentList.js';
import AgentForm from './components/AgentForm.js';
import StatusView from './components/StatusView.js';
import ConversationView from './components/ConversationView.js';
import HelpBar from './components/HelpBar.js';
import { useStore } from './store.js';
import { useAgents } from './hooks/useAgents.js';
import { useSSE } from './hooks/useSSE.js';
import type { AgentConfig } from './types.js';

const VIEWS = ['list', 'form', 'status', 'conversation'] as const;
type View = (typeof VIEWS)[number];

const App = () => {
  const { exit } = useApp();

  const baseUrl = useStore((s) => s.openCodeBaseUrl);
  const connected = useStore((s) => s.openCodeConnected);
  useSSE(baseUrl);

  useAgents();

  const [view, setView] = useState<View>('list');
  const [helpOpen, setHelpOpen] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState<AgentConfig | null>(null);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);

  useInput((input, key) => {
    if (key.ctrl && input === 'c') exit();
    if (input === 'q') exit();

    if (input === '?' && view !== 'form') setHelpOpen((v) => !v);

    if (input === '1') setView('list');
    if (input === '2') setView('status');
    if (input === '3' && selectedSessionId) setView('conversation');

    if (key.escape && view !== 'form') {
      setHelpOpen(false);
      setView('list');
    }
  });

  const onEditAgent = useCallback((agent: AgentConfig) => {
    setSelectedAgent(agent);
    setView('form');
  }, []);

  const onCreateAgent = useCallback(() => {
    setSelectedAgent(null);
    setView('form');
  }, []);

  const onSavedAgent = useCallback((agent: AgentConfig) => {
    setSelectedAgent(agent);
    setView('list');
  }, []);

  const onCancelAgent = useCallback(() => {
    setView('list');
  }, []);

  const onSelectSession = useCallback((sessionId: string) => {
    setSelectedSessionId(sessionId);
    setView('conversation');
  }, []);

  const helpOverlay = useMemo(() => {
    if (!helpOpen) return null;
    return (
      <Box
        borderStyle="round"
        borderColor="cyan"
        flexDirection="column"
        paddingX={1}
        paddingY={0}
        marginBottom={1}
      >
        <Text bold>Help</Text>
        <Text>- j/k or ↑/↓: navigate</Text>
        <Text>- Enter: select/confirm</Text>
        <Text>- Esc: back/cancel</Text>
        <Text>- Tab / Shift+Tab: cycle form fields</Text>
        <Text>- /: filter agent list</Text>
        <Text>- 1/2/3: list/status/conversation</Text>
        <Text>- ?: toggle help</Text>
        <Text>- q / Ctrl+C: quit</Text>
      </Box>
    );
  }, [helpOpen]);

  return (
    <Box flexDirection="column" height="100%">
      <Box flexDirection="column" flexGrow={1}>
        {helpOverlay}

        {view === 'list' && (
          <AgentList onEdit={onEditAgent} onCreate={onCreateAgent} onOpenStatus={() => setView('status')} />
        )}

        {view === 'form' && (
          <AgentForm agent={selectedAgent} onSave={onSavedAgent} onCancel={onCancelAgent} />
        )}

        {view === 'status' && <StatusView onSelectSession={onSelectSession} />}

        {view === 'conversation' && selectedSessionId && (
          <ConversationView sessionId={selectedSessionId} onBack={() => setView('status')} />
        )}

        {view === 'conversation' && !selectedSessionId && (
          <Box paddingX={1} paddingY={1}>
            <Text color="yellow">No session selected. Press 2 to open Status.</Text>
          </Box>
        )}
      </Box>

      <HelpBar view={view} connected={connected} baseUrl={baseUrl} />
    </Box>
  );
};

export default App;


