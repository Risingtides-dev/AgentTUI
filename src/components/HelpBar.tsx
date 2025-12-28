import React from 'react';
import { Box, Text } from 'ink';

type View = 'list' | 'form' | 'status' | 'conversation';

export default function HelpBar({
  view,
  connected,
  baseUrl,
}: {
  view: View;
  connected: boolean;
  baseUrl: string;
}) {
  const left =
    view === 'list'
      ? 'j/k:nav  Enter:edit  n:new  /:filter  2:status  ?:help  q:quit'
      : view === 'status'
        ? 'j/k:nav  Enter:view  r:refresh  1:list  ?:help  q:quit'
        : view === 'conversation'
          ? 'j/k:scroll  Esc:back  2:status  ?:help  q:quit'
          : 'Tab:next  Shift+Tab:prev  Enter:save  Esc:cancel';

  return (
    <Box borderStyle="single" borderColor="gray" paddingX={1}>
      <Box flexGrow={1}>
        <Text color="gray">{left}</Text>
      </Box>
      <Box>
        <Text>
          OpenCode:{' '}
          <Text color={connected ? 'green' : 'red'}>{connected ? 'connected' : 'disconnected'}</Text>
          <Text color="gray"> ({baseUrl})</Text>
        </Text>
      </Box>
    </Box>
  );
}


