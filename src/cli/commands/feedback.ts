import chalk from 'chalk';
import inquirer from 'inquirer';
import os from 'os';
import { findProjectConfig, getPackageVersion, getRepositoryUrl, normalizeWorkflowMode } from '../utils';
import { openUrl } from '../utils/open-url';
import { runDoctor } from './doctor';

export type FeedbackType = 'bug' | 'idea' | 'experience';

// Issue form files in .github/ISSUE_TEMPLATE/ and the id of their prefilled field.
export const FEEDBACK_FORMS: Record<FeedbackType, { template: string; titlePrefix: string; label: string }> = {
  bug: { template: 'bug.yml', titlePrefix: '[Bug] ', label: 'Something did not work' },
  idea: { template: 'idea.yml', titlePrefix: '[Idea] ', label: 'I have an idea or a request' },
  experience: { template: 'experience.yml', titlePrefix: '[Feedback] ', label: 'I tried it: what worked and what did not' },
};
export const DIAGNOSTICS_FIELD_ID = 'diagnostics';

// GitHub rejects very long URLs; the diagnostics are short, but cap them regardless.
const MAX_DIAGNOSTICS_CHARS = 1800;

// Environment summary included in the issue. Deliberately limited to versions, installed
// targets/mode/stacks, and the ids of doctor checks: no paths, file names, code, or project name.
export async function buildDiagnostics(projectRoot: string): Promise<string> {
  const lines = [
    `agent-runway: ${getPackageVersion()}`,
    `node: ${process.version}`,
    `os: ${os.platform()} ${os.arch()}`,
  ];

  const found = await findProjectConfig(projectRoot);
  if (!found) {
    lines.push('installation: none found in this project');
  } else {
    const { config } = found;
    lines.push(
      `installed version: ${config.version ?? 'unknown'}`,
      `mode: ${normalizeWorkflowMode(config.mode)}`,
      `targets: ${config.targets.join(', ')}`,
      `stacks: ${config.stacks.join(', ') || 'none'}`
    );
  }

  const report = await runDoctor(projectRoot);
  const idsWith = (status: 'fail' | 'warn') => report.checks.filter((c) => c.status === status).map((c) => c.id);
  lines.push(`doctor: ${report.counts.fail} failed (${idsWith('fail').join(', ') || '-'}), ${report.counts.warn} warning(s) (${idsWith('warn').join(', ') || '-'})`);

  return lines.join('\n');
}

export function buildFeedbackUrl(type: FeedbackType, diagnostics: string, repositoryUrl = getRepositoryUrl()): string {
  const form = FEEDBACK_FORMS[type];
  const text =
    diagnostics.length > MAX_DIAGNOSTICS_CHARS ? `${diagnostics.slice(0, MAX_DIAGNOSTICS_CHARS)}\n[truncated]` : diagnostics;
  const params = [
    `template=${encodeURIComponent(form.template)}`,
    `title=${encodeURIComponent(form.titlePrefix)}`,
    `${DIAGNOSTICS_FIELD_ID}=${encodeURIComponent(text)}`,
  ];
  return `${repositoryUrlWithoutSlash(repositoryUrl)}/issues/new?${params.join('&')}`;
}

function repositoryUrlWithoutSlash(url: string): string {
  return url.replace(/\/+$/, '');
}

function isFeedbackType(value: string): value is FeedbackType {
  return value in FEEDBACK_FORMS;
}

export async function feedbackCommand(options: { type?: string; print?: boolean } = {}): Promise<void> {
  let type: FeedbackType;

  if (options.type) {
    if (!isFeedbackType(options.type)) {
      console.log(chalk.red(`Unknown type "${options.type}".`));
      console.log(chalk.gray(`Use one of: ${Object.keys(FEEDBACK_FORMS).join(', ')}`));
      process.exit(1);
    }
    type = options.type;
  } else if (process.stdin.isTTY && process.stdout.isTTY) {
    const answer = await inquirer.prompt([
      {
        type: 'list',
        name: 'type',
        message: 'What would you like to share?',
        choices: (Object.keys(FEEDBACK_FORMS) as FeedbackType[]).map((key) => ({ name: FEEDBACK_FORMS[key].label, value: key })),
      },
    ]);
    type = answer.type;
  } else {
    console.log(chalk.red('Pass --type bug, idea, or experience when running without a terminal.'));
    process.exit(1);
  }

  const diagnostics = await buildDiagnostics(process.cwd());
  const url = buildFeedbackUrl(type, diagnostics);

  console.log(chalk.blue.bold('\nAgent Runway feedback\n'));
  console.log('This opens a pre-filled GitHub issue form. Nothing is sent until you review it and press Submit on GitHub.');
  console.log(chalk.gray('\nIncluded in the form:'));
  for (const line of diagnostics.split('\n')) console.log(chalk.gray(`  ${line}`));
  console.log(chalk.gray('\nNo file paths, code, or project names are included.\n'));

  if (options.print) {
    console.log(url);
    return;
  }

  if (await openUrl(url)) {
    console.log(chalk.green('Opened your browser. If it did not open, run again with --print to get the link.\n'));
  } else {
    console.log(chalk.yellow('Could not open a browser. Open this link instead:\n'));
    console.log(url);
  }
}
