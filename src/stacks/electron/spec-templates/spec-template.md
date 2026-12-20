# Electron Spec Template (Process Boundaries + IPC Contract)

Use this template when the active stack is Electron.

## Stack Scaffold Proposal

```text
src/
  main/          app lifecycle, windows, menus, native APIs
  preload/       contextBridge surface (the only renderer bridge)
  renderer/      UI; no Node or Electron imports
  shared/        IPC channel names and payload types
  utility/       utility processes for heavy or crash-prone work
```

## Process Boundary Guidance

- State which process owns each responsibility: main, preload, renderer,
  or a utility process. The renderer never touches Node directly.
- Keep `contextIsolation: true`, `nodeIntegration: false`, and
  `sandbox: true` unless the spec justifies an exception.
- Long-running or crash-prone work belongs in a utility process, with a
  restart and error-reporting plan.

## IPC Contract

- List every channel the feature adds: name, direction, request and
  response types, and who may call it.
- Type channels in `shared/` so main, preload, and renderer agree.
- Validate IPC arguments and the sender in the main process; treat the
  renderer as untrusted input.
- Prefer `invoke`/`handle` for request-response; reserve `send`/`on` for
  fire-and-forget events, and clean up listeners.

## Security Impact

- Note any `webPreferences` change and why it is safe.
- Set a Content Security Policy; no remote code in the renderer.
- Handle navigation (`will-navigate`, `setWindowOpenHandler`) and
  permission requests explicitly; deny by default.
- Open external links in the system browser, not in a `BrowserWindow`.

## Packaging and Auto-Update

- Name the packaging target and signing/notarization impact.
- Describe the auto-update path and how a failed update rolls back.
- Call out new native dependencies and their rebuild requirements.

## Test Approach

- Unit test main-process and shared logic with Vitest, mocking Electron.
- Cover the IPC contract and window flows with Playwright (Electron).
- Add a security regression check for any `webPreferences` change.
