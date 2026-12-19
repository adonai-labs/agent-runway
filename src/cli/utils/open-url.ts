import { spawn } from 'child_process';

// Opens a URL in the default browser without going through a shell, so characters such as
// "&" in a long query string are passed through untouched. Resolves false when no browser
// launcher is available, so callers can print the link instead.
export function openUrl(url: string): Promise<boolean> {
  const [command, args] =
    process.platform === 'win32'
      ? ['rundll32', ['url.dll,FileProtocolHandler', url]]
      : process.platform === 'darwin'
        ? ['open', [url]]
        : ['xdg-open', [url]];

  return new Promise((resolve) => {
    try {
      const child = spawn(command as string, args as string[], { stdio: 'ignore', detached: true });
      child.once('error', () => resolve(false));
      child.once('spawn', () => {
        child.unref();
        resolve(true);
      });
    } catch {
      resolve(false);
    }
  });
}
