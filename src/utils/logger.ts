/**
 * Logging Utilities
 *
 * Centralized logging with levels and formatting.
 */

// ============================================================================
// Types
// ============================================================================

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface Logger {
  debug: (...args: unknown[]) => void;
  info: (...args: unknown[]) => void;
  warn: (...args: unknown[]) => void;
  error: (...args: unknown[]) => void;
}

// ============================================================================
// Logger Implementation
// ============================================================================

class LoggerImpl implements Logger {
  private level: LogLevel;
  private enabled: boolean;

  constructor(level: LogLevel = 'info', enabled = true) {
    this.level = level;
    this.enabled = enabled;
  }

  private shouldLog(level: LogLevel): boolean {
    if (!this.enabled) return false;

    const levels: LogLevel[] = ['debug', 'info', 'warn', 'error'];
    const currentIndex = levels.indexOf(this.level);
    const messageIndex = levels.indexOf(level);

    return messageIndex >= currentIndex;
  }

  debug(...args: unknown[]): void {
    if (this.shouldLog('debug')) {
      console.debug('[DEBUG]', ...args);
    }
  }

  info(...args: unknown[]): void {
    if (this.shouldLog('info')) {
      console.info('[INFO]', ...args);
    }
  }

  warn(...args: unknown[]): void {
    if (this.shouldLog('warn')) {
      console.warn('[WARN]', ...args);
    }
  }

  error(...args: unknown[]): void {
    if (this.shouldLog('error')) {
      console.error('[ERROR]', ...args);
    }
  }
}

// ============================================================================
// Default Logger
// ============================================================================

const logLevel = (process.env['AGENTTUI_LOG_LEVEL'] as LogLevel) ?? 'info';

export const logger = new LoggerImpl(logLevel, true);

// Export for testing
export { LoggerImpl };
