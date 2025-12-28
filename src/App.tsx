import React from 'react';
import { Box, useInput, useApp } from 'ink';
import { useStore } from './store.js';
import { useSSE } from './hooks/useSSE.js';
import { useAgents } from './hooks/useAgents.js';
import { AgentList } from './components/AgentList.js';
import { AgentForm } from './components/AgentForm.js';
import { StatusView } from './components/StatusView.js';
import { ConversationView } from './components/ConversationView.js';
import { HelpBar } from './components/HelpBar.js';
import type { AgentConfig, OpenCodeSession } from './types.js';

export function App() {
  const { exit } = useApp();
  
  const currentView = useStore((s) => s.currentView);
  const setView = useStore((s) => s.setView);
  const selectedAgent = useStore((s) => s.selectedAgent);
  const selectAgent = useStore((s) => s.selectAgent);
  const selectedSession = useStore((s) => s.selectedSession);
  const selectSession = useStore((s) => s.selectSession);
  const openCodeUrl = useStore((s) => s.openCodeUrl);
  
  const { saveAgent } = useAgents();
  useSSE(openCodeUrl);
  
  // Global keyboard shortcuts
  useInput((input) => {
    // Quit
    if (input === 'q' && currentView !== 'form') {
      exit();
      return;
    }
    
    // View switching (only when not in form)
    if (currentView !== 'form') {
      if (input === '1') {
        setView('list');
        selectAgent(null);
        selectSession(null);
      } else if (input === '2') {
        setView('status');
        selectAgent(null);
        selectSession(null);
      }
    }
  });
  
  // Handlers
  const handleSelectAgent = (agent: AgentConfig) => {
    selectAgent(agent);
    setView('form');
  };
  
  const handleSpawnAgent = (agent: AgentConfig) => {
    // TODO: Implement spawning agent (integration with OpenCode)
    console.log('Spawn agent:', agent.name);
  };
  
  const handleNewAgent = () => {
    selectAgent(null);
    setView('form');
  };
  
  const handleSaveAgent = (agent: AgentConfig) => {
    const result = saveAgent(selectedAgent?.name ?? null, agent);
    if (result.success) {
      setView('list');
      selectAgent(null);
    } else {
      // TODO: Show error message
      console.error('Failed to save agent:', result.error);
    }
  };
  
  const handleCancelForm = () => {
    setView('list');
    selectAgent(null);
  };
  
  const handleSelectSession = (session: OpenCodeSession) => {
    selectSession(session);
    setView('conversation');
  };
  
  const handleBackFromConversation = () => {
    setView('status');
    selectSession(null);
  };
  
  return (
    <Box flexDirection="column" height="100%">
      <Box flexGrow={1}>
        {currentView === 'list' && (
          <AgentList
            onSelect={handleSelectAgent}
            onSpawn={handleSpawnAgent}
            onNew={handleNewAgent}
          />
        )}
        
        {currentView === 'form' && (
          <AgentForm
            agent={selectedAgent}
            onSave={handleSaveAgent}
            onCancel={handleCancelForm}
          />
        )}
        
        {currentView === 'status' && (
          <StatusView onSelectSession={handleSelectSession} />
        )}
        
        {currentView === 'conversation' && selectedSession && (
          <ConversationView
            session={selectedSession}
            onBack={handleBackFromConversation}
          />
        )}
      </Box>
      
      <HelpBar view={currentView} />
    </Box>
  );
}

