/**
 * OpenRouter Streaming Test
 *
 * Phase 0 validation: Verify SSE streaming works with OpenRouter API
 *
 * Run with: bun run examples/stream-test.ts
 */

import { createParser, type ParsedEvent, type ReconnectInterval } from 'eventsource-parser';

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

interface StreamDelta {
  role?: string;
  content?: string;
}

interface StreamChoice {
  index: number;
  delta: StreamDelta;
  finish_reason: string | null;
}

interface StreamChunk {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: StreamChoice[];
}

async function testStream(): Promise<void> {
  const apiKey = process.env['OPENROUTER_API_KEY'];

  if (!apiKey) {
    console.error('[FAIL] OPENROUTER_API_KEY not set');
    console.error('  Create .env file with: OPENROUTER_API_KEY=sk-or-...');
    process.exit(1);
  }

  console.log('OpenRouter Streaming Test');
  console.log('=========================');
  console.log('');

  const masked = `${apiKey.slice(0, 12)}...${apiKey.slice(-4)}`;
  console.log(`Using API key: ${masked}`);
  console.log('');

  const requestBody = {
    model: 'anthropic/claude-3.5-haiku',
    messages: [
      {
        role: 'user',
        content: 'Say "Hello from OpenRouter!" and nothing else.',
      },
    ],
    stream: true,
    max_tokens: 50,
  };

  console.log('Sending request to OpenRouter...');
  console.log(`Model: ${requestBody.model}`);
  console.log('');

  try {
    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer': 'https://github.com/Risingtides-dev/AgentTUI',
        'X-Title': 'AgentTUI',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[FAIL] API request failed: ${response.status}`);
      console.error(errorText);
      process.exit(1);
    }

    console.log('[OK] Connection established');
    console.log('');
    console.log('--- Streaming Response ---');

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('No response body');
    }

    const decoder = new TextDecoder();
    let fullContent = '';
    let tokenCount = 0;

    const parser = createParser((event: ParsedEvent | ReconnectInterval) => {
      if (event.type === 'event') {
        const data = event.data;

        if (data === '[DONE]') {
          return;
        }

        try {
          const parsed = JSON.parse(data) as StreamChunk;
          const delta = parsed.choices[0]?.delta;

          if (delta?.content) {
            process.stdout.write(delta.content);
            fullContent += delta.content;
            tokenCount++;
          }
        } catch {
          // Ignore parse errors for malformed chunks
        }
      }
    });

    // Read stream
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }

      const chunk = decoder.decode(value, { stream: true });
      parser.feed(chunk);
    }

    console.log('');
    console.log('--------------------------');
    console.log('');
    console.log('[OK] Stream completed');
    console.log(`Tokens received: ${tokenCount}`);
    console.log(`Full response: "${fullContent}"`);
    console.log('');
    console.log('Phase 0 Validation: OpenRouter streaming PASSED');

  } catch (error) {
    console.error('[FAIL] Streaming error:', error);
    process.exit(1);
  }
}

testStream().catch((error: unknown) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
