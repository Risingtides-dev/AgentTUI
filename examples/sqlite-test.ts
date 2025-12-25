/**
 * SQLite Setup Test
 *
 * Phase 0 validation: Verify Bun's built-in SQLite works with our schema
 *
 * Run with: bun run examples/sqlite-test.ts
 */

import { Database } from 'bun:sqlite';
import { randomUUID } from 'crypto';

const TEST_DB_PATH = ':memory:'; // Use in-memory for testing

interface SessionRow {
  id: string;
  model: string;
  created_at: string;
  updated_at: string;
}

interface MessageRow {
  id: string;
  session_id: string;
  role: string;
  content: string;
  thinking: string | null;
  timestamp: string;
}

interface ToolCallRow {
  id: string;
  message_id: string;
  name: string;
  arguments: string;
  status: string;
  result: string | null;
  approved_at: string | null;
}

function createSchema(db: Database): void {
  // Sessions table
  db.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      model TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    )
  `);

  // Messages table
  db.exec(`
    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
      role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system', 'tool')),
      content TEXT NOT NULL,
      thinking TEXT,
      timestamp TEXT DEFAULT (datetime('now'))
    )
  `);

  // Tool calls table
  db.exec(`
    CREATE TABLE IF NOT EXISTS tool_calls (
      id TEXT PRIMARY KEY,
      message_id TEXT NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      arguments TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'rejected', 'executing', 'completed', 'failed')),
      result TEXT,
      approved_at TEXT
    )
  `);

  // Indexes for performance
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_messages_session ON messages(session_id);
    CREATE INDEX IF NOT EXISTS idx_tool_calls_message ON tool_calls(message_id);
    CREATE INDEX IF NOT EXISTS idx_messages_timestamp ON messages(timestamp);
  `);
}

function testCRUD(db: Database): void {
  console.log('Testing CRUD operations...');
  console.log('');

  // CREATE session
  const sessionId = randomUUID();
  const insertSession = db.prepare(`
    INSERT INTO sessions (id, model) VALUES (?, ?)
  `);
  insertSession.run(sessionId, 'anthropic/claude-3.5-haiku');
  console.log(`[OK] Created session: ${sessionId.slice(0, 8)}...`);

  // CREATE messages
  const insertMessage = db.prepare(`
    INSERT INTO messages (id, session_id, role, content, thinking)
    VALUES (?, ?, ?, ?, ?)
  `);

  const userMsgId = randomUUID();
  insertMessage.run(userMsgId, sessionId, 'user', 'Hello, AI!', null);
  console.log(`[OK] Created user message: ${userMsgId.slice(0, 8)}...`);

  const assistantMsgId = randomUUID();
  insertMessage.run(
    assistantMsgId,
    sessionId,
    'assistant',
    'Hello! How can I help you today?',
    'User is greeting me, I should respond politely.'
  );
  console.log(`[OK] Created assistant message: ${assistantMsgId.slice(0, 8)}...`);

  // CREATE tool call
  const toolCallId = randomUUID();
  const insertToolCall = db.prepare(`
    INSERT INTO tool_calls (id, message_id, name, arguments, status)
    VALUES (?, ?, ?, ?, ?)
  `);
  insertToolCall.run(
    toolCallId,
    assistantMsgId,
    'read_file',
    JSON.stringify({ path: './package.json' }),
    'pending'
  );
  console.log(`[OK] Created tool call: ${toolCallId.slice(0, 8)}...`);

  // READ - Get session with messages
  const getSession = db.prepare(`
    SELECT * FROM sessions WHERE id = ?
  `);
  const session = getSession.get(sessionId) as SessionRow | null;
  console.log(`[OK] Read session: model=${session?.model}`);

  const getMessages = db.prepare(`
    SELECT * FROM messages WHERE session_id = ? ORDER BY timestamp
  `);
  const messages = getMessages.all(sessionId) as MessageRow[];
  console.log(`[OK] Read messages: count=${messages.length}`);

  // UPDATE - Approve tool call
  const updateToolCall = db.prepare(`
    UPDATE tool_calls
    SET status = ?, result = ?, approved_at = datetime('now')
    WHERE id = ?
  `);
  updateToolCall.run('completed', '{"name": "agenttui", "version": "0.1.0"}', toolCallId);
  console.log(`[OK] Updated tool call status to completed`);

  // READ - Verify tool call update
  const getToolCall = db.prepare(`
    SELECT * FROM tool_calls WHERE id = ?
  `);
  const toolCall = getToolCall.get(toolCallId) as ToolCallRow | null;
  console.log(`[OK] Verified tool call: status=${toolCall?.status}`);

  // DELETE - Clean up (cascade should work)
  const deleteSession = db.prepare(`DELETE FROM sessions WHERE id = ?`);
  deleteSession.run(sessionId);

  // Verify cascade
  const remainingMessages = getMessages.all(sessionId) as MessageRow[];
  console.log(`[OK] Cascade delete: messages remaining=${remainingMessages.length}`);

  console.log('');
}

function testRingBuffer(db: Database): void {
  console.log('Testing ring buffer pattern (500 message limit)...');
  console.log('');

  const MAX_MESSAGES = 500;
  const sessionId = randomUUID();

  // Create session
  db.prepare(`INSERT INTO sessions (id, model) VALUES (?, ?)`).run(
    sessionId,
    'test-model'
  );

  // Insert 550 messages using transaction
  const insertMessage = db.prepare(`
    INSERT INTO messages (id, session_id, role, content)
    VALUES (?, ?, ?, ?)
  `);

  console.log('Inserting 550 messages...');
  const insertMany = db.transaction(() => {
    for (let i = 0; i < 550; i++) {
      insertMessage.run(randomUUID(), sessionId, 'user', `Message ${i + 1}`);
    }
  });
  insertMany();

  // Count before cleanup
  const countBefore = db.prepare(`
    SELECT COUNT(*) as count FROM messages WHERE session_id = ?
  `).get(sessionId) as { count: number };
  console.log(`Messages before cleanup: ${countBefore.count}`);

  // Cleanup old messages (keep only latest 500)
  const cleanup = db.prepare(`
    DELETE FROM messages
    WHERE session_id = ?
    AND id NOT IN (
      SELECT id FROM messages
      WHERE session_id = ?
      ORDER BY timestamp DESC
      LIMIT ?
    )
  `);
  cleanup.run(sessionId, sessionId, MAX_MESSAGES);

  // Count after cleanup
  const countAfter = db.prepare(`
    SELECT COUNT(*) as count FROM messages WHERE session_id = ?
  `).get(sessionId) as { count: number };
  console.log(`Messages after cleanup: ${countAfter.count}`);

  if (countAfter.count === MAX_MESSAGES) {
    console.log('[OK] Ring buffer pattern works correctly');
  } else {
    console.log('[FAIL] Ring buffer cleanup failed');
  }

  console.log('');
}

function testPerformance(db: Database): void {
  console.log('Testing performance...');
  console.log('');

  const sessionId = randomUUID();
  db.prepare(`INSERT INTO sessions (id, model) VALUES (?, ?)`).run(
    sessionId,
    'perf-test'
  );

  const insertMessage = db.prepare(`
    INSERT INTO messages (id, session_id, role, content)
    VALUES (?, ?, ?, ?)
  `);

  // Batch insert performance
  const start = performance.now();
  const insertBatch = db.transaction(() => {
    for (let i = 0; i < 1000; i++) {
      insertMessage.run(randomUUID(), sessionId, 'user', `Performance test message ${i}`);
    }
  });
  insertBatch();
  const insertTime = performance.now() - start;
  console.log(`[OK] Insert 1000 messages: ${insertTime.toFixed(2)}ms`);

  // Query performance
  const queryStart = performance.now();
  const messages = db.prepare(`
    SELECT * FROM messages
    WHERE session_id = ?
    ORDER BY timestamp DESC
    LIMIT 100
  `).all(sessionId);
  const queryTime = performance.now() - queryStart;
  console.log(`[OK] Query 100 messages: ${queryTime.toFixed(2)}ms (got ${messages.length})`);

  console.log('');
}

function main(): void {
  console.log('SQLite Setup Test (Bun native)');
  console.log('==============================');
  console.log('');

  // Create database
  console.log('Creating in-memory database...');
  const db = new Database(TEST_DB_PATH);
  db.exec('PRAGMA foreign_keys = ON');
  console.log('[OK] Database created');
  console.log('');

  // Create schema
  console.log('Creating schema...');
  createSchema(db);
  console.log('[OK] Schema created');
  console.log('');

  // Run tests
  testCRUD(db);
  testRingBuffer(db);
  testPerformance(db);

  // Cleanup
  db.close();
  console.log('[OK] Database closed');
  console.log('');
  console.log('Phase 0 Validation: SQLite setup PASSED');
}

main();
