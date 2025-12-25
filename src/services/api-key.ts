/**
 * API Key Management Service
 *
 * Handles secure storage and retrieval of OpenRouter API key using OS Keychain.
 */

// ============================================================================
// Types
// ============================================================================

export interface APIKeyService {
  getKey(): Promise<string>;
  setKey(key: string): Promise<void>;
  hasKey(): Promise<boolean>;
  deleteKey(): Promise<void>;
}

// ============================================================================
// Implementation
// ============================================================================

const SERVICE_NAME = 'agenttui';
const ACCOUNT_NAME = 'openrouter';

/**
 * Get API key from OS Keychain
 *
 * Falls back to environment variable if keychain is not available.
 */
export async function getAPIKey(): Promise<string> {
  try {
    // Try to use keytar if available
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const keytar = await import('keytar');
    const key = await keytar.default.getPassword(SERVICE_NAME, ACCOUNT_NAME);
    if (key) {
      return key;
    }
  } catch {
    // keytar not available or failed, fall back to env var
  }

  // Fallback to environment variable
  const envKey = process.env['OPENROUTER_API_KEY'];
  if (envKey) {
    return envKey;
  }

  throw new Error(
    'API key not found. Set it with: agenttui config set-key <key> or OPENROUTER_API_KEY env var'
  );
}

/**
 * Set API key in OS Keychain
 */
export async function setAPIKey(key: string): Promise<void> {
  // Validate format
  if (!key.startsWith('sk-or-')) {
    throw new Error('Invalid OpenRouter API key format (must start with sk-or-)');
  }

  try {
    // Try to use keytar if available
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const keytar = await import('keytar');
    await keytar.default.setPassword(SERVICE_NAME, ACCOUNT_NAME, key);
  } catch {
    // keytar not available, fall back to env var warning
    console.warn(
      'keytar not available. Set OPENROUTER_API_KEY environment variable instead.'
    );
    throw new Error(
      'OS Keychain not available. Use OPENROUTER_API_KEY environment variable.'
    );
  }
}

/**
 * Check if API key exists
 */
export async function hasAPIKey(): Promise<boolean> {
  try {
    const keytar = await import('keytar').catch(() => null);
    if (keytar) {
      const key = await keytar.default.getPassword(SERVICE_NAME, ACCOUNT_NAME);
      return key !== null;
    }
  } catch {
    // Ignore
  }

  // Check environment variable
  return process.env['OPENROUTER_API_KEY'] !== undefined;
}

/**
 * Delete API key from OS Keychain
 */
export async function deleteAPIKey(): Promise<void> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const keytar = await import('keytar');
    await keytar.default.deletePassword(SERVICE_NAME, ACCOUNT_NAME);
  } catch {
    // Ignore if keytar not available
  }
}

/**
 * Mask API key for display
 */
export function maskAPIKey(key: string): string {
  if (key.length <= 12) {
    return '***';
  }
  return `${key.slice(0, 12)}...${key.slice(-4)}`;
}
