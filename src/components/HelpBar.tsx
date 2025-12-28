import React from 'react';
import { Box, Text } from 'ink';
import type { ViewType } from '../types.js';

interface HelpBarProps {
  view: ViewType;
}

export function HelpBar({ view }: HelpBarProps) {
  const shortcuts = getShortcutsForView(view);
  
  return (
    <Box borderStyle="single" borderColor="gray" paddingX={1}>
      <Text dimColor>
        {shortcuts.map((shortcut, index) => (
          <Text key={index}>
            {index > 0 && '  '}
            <Text bold>{shortcut.key}</Text> {shortcut.action}
          </Text>
        ))}
      </Text>
    </Box>
  );
}

interface Shortcut {
  key: string;
  action: string;
}

function getShortcutsForView(view: ViewType): Shortcut[] {
  const common: Shortcut[] = [
    { key: '1', action: 'agents' },
    { key: '2', action: 'status' },
    { key: '?', action: 'help' },
    { key: 'q', action: 'quit' },
  ];
  
  switch (view) {
    case 'list':
      return [
        { key: 'j/k', action: 'navigate' },
        { key: 'Enter', action: 'edit' },
        { key: 's', action: 'spawn' },
        { key: 'n', action: 'new' },
        { key: '/', action: 'filter' },
        ...common,
      ];
      
    case 'form':
      return [
        { key: 'Tab', action: 'next field' },
        { key: 'Shift+Tab', action: 'prev field' },
        { key: 'Enter', action: 'save' },
        { key: 'Esc', action: 'cancel' },
      ];
      
    case 'status':
      return [
        { key: 'j/k', action: 'navigate' },
        { key: 'Enter', action: 'view' },
        { key: 'r', action: 'refresh' },
        { key: 'Esc', action: 'back' },
        ...common,
      ];
      
    case 'conversation':
      return [
        { key: 'j/k', action: 'scroll' },
        { key: 'r', action: 'refresh' },
        { key: 'Esc', action: 'back' },
        ...common,
      ];
      
    default:
      return common;
  }
}

