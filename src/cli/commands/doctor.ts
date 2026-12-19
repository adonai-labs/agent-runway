import chalk from 'chalk';
import os from 'os';
import path from 'path';
import fs from 'fs-extra';
import {
  type InstallTarget,
  compareVersions,
  findProjectConfig,
  getAvailableStacks,
  getPackageVersion,
  installedSkillNames,
  normalizeWorkflowMode,
} from '../utils';
import { SCANNED_ROOTS, checkInstalledFile, listMarkdownFiles } from '../utils/link-check';

const MIN_NODE = '22.12.0';
const MANIFEST_FILE = '.agent-runway-managed.json';

export type CheckStatus = 'ok' | 'warn' | 'fail';

export interface DoctorCheck {
  id: string;
  status: CheckStatus;
  message: string;
  fix?: string;
  details?: string[];
}

export interface DoctorReport {
  checks: DoctorCheck[];
  counts: Record<CheckStatus, number>;
  ok: boolean;
}

interface TargetLayout {
  label: string;
  skills: string;
  required: string[];
  structuredOnly: string[];
  managed: string[];
  marker?: { file: string; text: string };
}

// Where each target keeps its files; mirrors what utils/install/* writes.
const LAYOUTS: Record<InstallTarget, TargetLayout> = {
  cursor: {
    label: 'Cursor',
    skills: '.cursor/skills',
    required: ['.cursor/skills', '.cursor/rules'],
    structuredOnly: ['.cursor/commands', '.cursor/agents'],
    managed: ['.cursor/skills', '.cursor/rules'],
  },
  claude: {
    label: 'Claude Code',
    skills: '.claude/skills',
    required: ['.claude/skills', '.agent-runway/rules'],
    structuredOnly: ['.claude/agents'],
    managed: ['.claude/skills', '.agent-runway/rules'],
    marker: { file: 'CLAUDE.md', text: '<!-- agent-runway:claude:start -->' },
  },
  vscode: {
    label: 'VS Code Copilot',
    skills: '.github/skills',
    required: ['.github/skills', '.github/instructions/agent-runway'],
    structuredOnly: ['.github/prompts', '.github/agents'],
    managed: ['.github/skills'],
    marker: { file: '.github/copilot-instructions.md', text: '<!-- agent-runway:copilot:start -->' },
  },
};

const SCAFFOLD_DIRS = ['memory', 'specs', 'config', 'logs', 'docs'];

// Files and folders left behind by layouts that `agent-runway update` migrates.
const LEGACY_PATHS = ['.cursor/agent-runway.json', '.cursor/config', '.agent-runway/skills'];

function summarize(items: string[], limit = 8): string[] {
  return items.length > limit ? [...items.slice(0, limit), `...and ${items.length - limit} more`] : items;
}

export async function runDoctor(projectRoot: string): Promise<DoctorReport> {
  const checks: DoctorCheck[] = [];
  const add = (check: DoctorCheck) => checks.push(check);
  const exists = (rel: string) => fs.pathExists(path.join(projectRoot, rel));

  if (compareVersions(process.versions.node, MIN_NODE) < 0) {
    add({
      id: 'node',
      status: 'fail',
      message: `Node.js ${process.versions.node} is older than the required ${MIN_NODE}`,
      fix: `Install Node.js ${MIN_NODE} or newer`,
    });
  } else {
    add({ id: 'node', status: 'ok', message: `Node.js ${process.versions.node}` });
  }

  const found = await findProjectConfig(projectRoot);
  if (!found) {
    add({
      id: 'installation',
      status: 'fail',
      message: 'No Agent Runway installation found in this project',
      fix: 'Run `npx @adonai-labs/agent-runway init`',
    });
    return finish(checks);
  }

  const { config } = found;
  const mode = normalizeWorkflowMode(config.mode);
  add({
    id: 'installation',
    status: 'ok',
    message: `${mode} mode, targets: ${config.targets.join(', ')}, stacks: ${config.stacks.join(', ') || 'none'}`,
  });

  const cliVersion = getPackageVersion();
  const versionOrder = config.version ? compareVersions(config.version, cliVersion) : -1;
  if (versionOrder < 0) {
    add({
      id: 'version',
      status: 'warn',
      message: `Installed files are from ${config.version ? `v${config.version}` : 'an unknown version'}, this CLI is v${cliVersion}`,
      fix: 'Run `agent-runway update`',
    });
  } else if (versionOrder > 0) {
    add({
      id: 'version',
      status: 'warn',
      message: `Installed files are from v${config.version}, newer than this CLI (v${cliVersion})`,
      fix: 'Run `npm install -D @adonai-labs/agent-runway@latest`',
    });
  } else {
    add({ id: 'version', status: 'ok', message: `Installed files match CLI v${cliVersion}` });
  }

  const knownStacks = new Set(getAvailableStacks().map((s) => s.id));
  const unknownStacks = config.stacks.filter((s) => !knownStacks.has(s));
  add(
    unknownStacks.length > 0
      ? {
          id: 'stacks',
          status: 'fail',
          message: `Configured stacks this version does not ship: ${unknownStacks.join(', ')}`,
          fix: 'Remove them from .agent-runway/agent-runway.json or run `agent-runway remove <stack>`',
        }
      : { id: 'stacks', status: 'ok', message: 'All configured stacks are available' }
  );

  const expectedSkills = [...(await installedSkillNames(config.stacks.filter((s) => knownStacks.has(s)), mode))].sort();

  for (const target of config.targets) {
    const layout = LAYOUTS[target];
    const missing: string[] = [];

    for (const dir of [...layout.required, ...(mode === 'structured' ? layout.structuredOnly : [])]) {
      if (!(await exists(dir))) missing.push(dir);
    }
    if (layout.marker) {
      const file = path.join(projectRoot, layout.marker.file);
      const hasBlock = (await fs.pathExists(file)) && (await fs.readFile(file, 'utf-8')).includes(layout.marker.text);
      if (!hasBlock) missing.push(`${layout.marker.file} (Agent Runway block)`);
    }
    for (const skill of expectedSkills) {
      if (!(await exists(`${layout.skills}/${skill}`))) missing.push(`${layout.skills}/${skill}`);
    }

    add(
      missing.length > 0
        ? {
            id: `target:${target}`,
            status: 'fail',
            message: `${layout.label}: ${missing.length} expected file(s) or folder(s) missing`,
            fix: 'Run `agent-runway update`',
            details: summarize(missing),
          }
        : { id: `target:${target}`, status: 'ok', message: `${layout.label}: ${expectedSkills.length} skills and rules in place` }
    );

    const noManifest: string[] = [];
    for (const dir of layout.managed) {
      if ((await exists(dir)) && !(await exists(`${dir}/${MANIFEST_FILE}`))) noManifest.push(dir);
    }
    if (noManifest.length > 0) {
      add({
        id: `manifest:${target}`,
        status: 'warn',
        message: `${layout.label}: no ${MANIFEST_FILE} in ${noManifest.join(', ')}`,
        fix: 'Run `agent-runway update` so only Agent Runway files are replaced in future updates',
      });
    }
  }

  const missingScaffold: string[] = [];
  for (const dir of SCAFFOLD_DIRS) {
    if (!(await exists(`.agent-runway/${dir}`))) missingScaffold.push(`.agent-runway/${dir}`);
  }
  add(
    missingScaffold.length > 0
      ? { id: 'scaffold', status: 'warn', message: `Missing project folders: ${missingScaffold.join(', ')}`, fix: 'Run `agent-runway update`' }
      : { id: 'scaffold', status: 'ok', message: 'Project folders (.agent-runway/) in place' }
  );

  const legacy: string[] = [];
  for (const rel of LEGACY_PATHS) {
    if (await exists(rel)) legacy.push(rel);
  }
  if (legacy.length > 0) {
    add({
      id: 'legacy',
      status: 'warn',
      message: `Files from a pre-1.7 layout are still present: ${legacy.join(', ')}`,
      fix: 'Run `agent-runway update` to migrate them',
    });
  }

  const problems: string[] = [];
  const scanned = new Set<string>();
  for (const target of config.targets) {
    for (const root of SCANNED_ROOTS[target]) {
      for (const file of await listMarkdownFiles(path.join(projectRoot, root))) {
        if (scanned.has(file)) continue;
        scanned.add(file);
        problems.push(...(await checkInstalledFile(file, projectRoot, os.homedir())));
      }
    }
  }
  const unresolved = problems.filter((p) => p.includes('unresolved {{'));
  const broken = problems.filter((p) => !p.includes('unresolved {{'));
  if (unresolved.length > 0) {
    add({
      id: 'placeholders',
      status: 'fail',
      message: `${unresolved.length} installed file(s) still contain {{placeholders}}`,
      fix: 'Run `agent-runway update`',
      details: summarize(unresolved),
    });
  }
  if (broken.length > 0) {
    add({
      id: 'references',
      status: 'warn',
      message: `${broken.length} broken link(s) or path(s) in installed files (this can include files you wrote)`,
      fix: 'Run `agent-runway update` to refresh Agent Runway files, then fix any that remain in your own files',
      details: summarize(broken),
    });
  }
  if (problems.length === 0) {
    add({ id: 'references', status: 'ok', message: `${scanned.size} installed files checked: no broken links or paths` });
  }

  return finish(checks);
}

function finish(checks: DoctorCheck[]): DoctorReport {
  const counts: Record<CheckStatus, number> = { ok: 0, warn: 0, fail: 0 };
  for (const check of checks) counts[check.status]++;
  return { checks, counts, ok: counts.fail === 0 };
}

export async function doctorCommand(options: { json?: boolean } = {}): Promise<void> {
  const report = await runDoctor(process.cwd());

  if (options.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(chalk.blue.bold('\nAgent Runway Doctor\n'));
    for (const check of report.checks) {
      const icon = check.status === 'ok' ? chalk.green('ok') : check.status === 'warn' ? chalk.yellow(' !') : chalk.red(' x');
      console.log(`  ${icon}  ${check.message}`);
      for (const detail of check.details ?? []) console.log(chalk.gray(`        ${detail}`));
      if (check.fix && check.status !== 'ok') console.log(chalk.gray(`        Fix: ${check.fix}`));
    }
    const { ok, warn, fail } = report.counts;
    console.log(`\n  ${ok} ok, ${warn} warning(s), ${fail} failure(s)\n`);
    if (!report.ok) console.log(chalk.gray('  Still stuck? Run `agent-runway feedback --type bug` to report it.\n'));
  }

  if (!report.ok) process.exitCode = 1;
}
