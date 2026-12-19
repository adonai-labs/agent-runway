import path from 'path';
import fs from 'fs-extra';
import { type InstallTarget } from './config';

// Checks the installed output of Agent Runway the way an agent reads it: every relative
// markdown link and every framework path in backticks must resolve, and no {{placeholder}}
// may survive. Used by the installed-links release check and by `agent-runway doctor`.

// Paths in backticks are checked when they start with one of these prefixes.
const CHECKED_PREFIXES = [
  '.cursor/',
  '~/.cursor/',
  '.claude/',
  '.github/skills',
  '.github/prompts',
  '.github/agents',
  '.github/instructions',
  '.agent-runway/skills',
  '.agent-runway/rules',
  '.agent-runway/config',
  '.agent-runway/memory/',
  '../',
  './',
];

export const SCANNED_ROOTS: Record<InstallTarget, string[]> = {
  cursor: ['.cursor/commands', '.cursor/agents', '.cursor/skills', '.cursor/rules'],
  claude: ['.claude/commands', '.claude/agents', '.claude/skills', '.agent-runway/rules', 'CLAUDE.md'],
  vscode: ['.github/prompts', '.github/agents', '.github/skills', '.github/instructions', '.github/copilot-instructions.md'],
};

export async function listMarkdownFiles(target: string): Promise<string[]> {
  if (!(await fs.pathExists(target))) return [];
  const stat = await fs.stat(target);
  if (stat.isFile()) return target.endsWith('.md') || target.endsWith('.mdc') ? [target] : [];
  const out: string[] = [];
  for (const entry of await fs.readdir(target)) out.push(...(await listMarkdownFiles(path.join(target, entry))));
  return out;
}

// Removes fenced code blocks: examples inside them are illustrative, not references.
function stripCodeFences(content: string): string {
  return content.replace(/```[\s\S]*?```/g, '').replace(/~~~[\s\S]*?~~~/g, '');
}

function isPlaceholderPath(ref: string): boolean {
  return /[<>*{}[\]$|]/.test(ref) || /\s/.test(ref);
}

function resolveRef(ref: string, file: string, projectRoot: string, homeDir: string): string {
  if (ref.startsWith('~/')) return path.join(homeDir, ref.slice(2));
  if (ref.startsWith('../') || ref.startsWith('./')) return path.resolve(path.dirname(file), ref);
  if (ref.startsWith('.') && !ref.startsWith('..')) return path.join(projectRoot, ref);
  return path.resolve(path.dirname(file), ref);
}

export async function checkInstalledFile(file: string, projectRoot: string, homeDir: string): Promise<string[]> {
  const problems: string[] = [];
  const raw = await fs.readFile(file, 'utf-8');
  const rel = path.relative(file.startsWith(homeDir) && !file.startsWith(projectRoot) ? homeDir : projectRoot, file);

  const placeholder = raw.match(/\{\{(skills|rules|config)\}\}/);
  if (placeholder) problems.push(`${rel}: unresolved ${placeholder[0]}`);

  const content = stripCodeFences(raw);

  for (const match of content.matchAll(/\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
    const target = match[1].split('#')[0];
    if (!target || /^[a-z]+:/i.test(target) || isPlaceholderPath(target)) continue;
    if (!(await fs.pathExists(resolveRef(target, file, projectRoot, homeDir)))) {
      problems.push(`${rel}: broken link (${match[1]})`);
    }
  }

  for (const match of content.matchAll(/`([^`\n]+)`/g)) {
    const ref = match[1].trim().replace(/[.,:;)]+$/, '');
    if (isPlaceholderPath(ref) || !CHECKED_PREFIXES.some((p) => ref.startsWith(p))) continue;
    // Bare relative names like `./foo` in prose are only checked when they look like files.
    if ((ref.startsWith('./') || ref.startsWith('../')) && !/\.(md|mdc)$/.test(ref)) continue;
    if (!(await fs.pathExists(resolveRef(ref, file, projectRoot, homeDir)))) {
      problems.push(`${rel}: missing path \`${ref}\``);
    }
  }

  return problems;
}

