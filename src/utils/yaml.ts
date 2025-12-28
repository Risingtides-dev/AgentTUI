import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs/promises';
import yaml from 'js-yaml';
import type { AgentConfig, AgentPermissionLevel, AgentToolName } from '../types.js';

const ALL_TOOLS: readonly AgentToolName[] = ['read', 'glob', 'grep', 'edit', 'bash', 'write', 'task'] as const;

export function agentsDirPath(): string {
  return path.join(os.homedir(), '.agents');
}

async function ensureDirExists(dir: string): Promise<void> {
  await fs.mkdir(dir, { recursive: true });
}

function normalizeTools(tools: unknown): AgentToolName[] {
  if (Array.isArray(tools)) {
    return tools.filter((t): t is AgentToolName => typeof t === 'string' && (ALL_TOOLS as readonly string[]).includes(t));
  }
  if (tools && typeof tools === 'object') {
    const obj = tools as Record<string, unknown>;
    return ALL_TOOLS.filter((t) => obj[t] === true);
  }
  return [];
}

function normalizePermissions(permissions: unknown): Partial<Record<'edit' | 'bash', AgentPermissionLevel>> {
  const out: Partial<Record<'edit' | 'bash', AgentPermissionLevel>> = {};
  if (!permissions || typeof permissions !== 'object') return out;
  const p = permissions as Record<string, unknown>;
  for (const key of ['edit', 'bash'] as const) {
    const v = p[key];
    if (v === 'allow' || v === 'ask' || v === 'deny') out[key] = v;
  }
  return out;
}

export function agentNameIsValid(name: string): boolean {
  // required, lowercase, no spaces
  if (!name.trim()) return false;
  if (/\s/.test(name)) return false;
  return /^[a-z0-9][a-z0-9_-]*$/.test(name);
}

export function parseAgentYaml(contents: string, sourcePath?: string): AgentConfig | null {
  const doc = yaml.load(contents);
  if (!doc || typeof doc !== 'object') return null;
  const o = doc as Record<string, unknown>;

  const name = typeof o['name'] === 'string' ? o['name'] : '';
  const description = typeof o['description'] === 'string' ? o['description'] : '';
  const model = typeof o['model'] === 'string' ? o['model'] : '';
  const mode = o['mode'] === 'subagent' ? 'subagent' : 'subagent';
  const maxSteps = typeof o['maxSteps'] === 'number' && Number.isFinite(o['maxSteps']) ? o['maxSteps'] : 25;
  const tools = normalizeTools(o['tools']);
  const permissions = normalizePermissions(o['permissions']);
  const systemPrompt = typeof o['systemPrompt'] === 'string' ? o['systemPrompt'] : undefined;

  if (!agentNameIsValid(name)) return null;

  const base: AgentConfig = {
    name,
    description,
    model,
    mode,
    maxSteps: Math.max(1, Math.floor(maxSteps)),
    tools,
    permissions,
  };

  return {
    ...base,
    ...(systemPrompt !== undefined ? { systemPrompt } : {}),
    ...(sourcePath !== undefined ? { sourcePath } : {}),
  };
}

export function toAgentYaml(agent: AgentConfig): string {
  const toolsObj: Record<AgentToolName, boolean> = {
    read: agent.tools.includes('read'),
    glob: agent.tools.includes('glob'),
    grep: agent.tools.includes('grep'),
    edit: agent.tools.includes('edit'),
    bash: agent.tools.includes('bash'),
    write: agent.tools.includes('write'),
    task: agent.tools.includes('task'),
  };

  const payload = {
    name: agent.name,
    description: agent.description,
    mode: 'subagent',
    model: agent.model,
    maxSteps: agent.maxSteps,
    tools: toolsObj,
    permissions: {
      edit: agent.permissions.edit ?? 'ask',
      bash: agent.permissions.bash ?? 'ask',
    },
    systemPrompt: agent.systemPrompt ?? '',
  };

  return yaml.dump(payload, { lineWidth: 120, quotingType: '"', noRefs: true });
}

export async function loadAgentsFromDisk(): Promise<AgentConfig[]> {
  const dir = agentsDirPath();
  try {
    await ensureDirExists(dir);
  } catch {
    return [];
  }

  const entries = await fs.readdir(dir, { withFileTypes: true });
  const yamlFiles = entries
    .filter((e) => e.isFile() && (e.name.endsWith('.yaml') || e.name.endsWith('.yml')))
    .map((e) => path.join(dir, e.name));

  const agents: AgentConfig[] = [];
  for (const file of yamlFiles) {
    try {
      const contents = await fs.readFile(file, 'utf8');
      const parsed = parseAgentYaml(contents, file);
      if (parsed) agents.push(parsed);
    } catch {
      // ignore unreadable/invalid files
    }
  }

  agents.sort((a, b) => a.name.localeCompare(b.name));
  return agents;
}

export async function saveAgentToDisk(agent: AgentConfig): Promise<AgentConfig> {
  const dir = agentsDirPath();
  await ensureDirExists(dir);

  const filename = `${agent.name}.yaml`;
  const filePath = path.join(dir, filename);

  const yamlText = toAgentYaml(agent);
  await fs.writeFile(filePath, yamlText, 'utf8');

  return { ...agent, sourcePath: filePath };
}


