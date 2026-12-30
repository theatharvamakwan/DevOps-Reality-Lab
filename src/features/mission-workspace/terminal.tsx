"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Terminal } from "@xterm/xterm";

export interface TerminalLine { command: string; output: string }

export function SimulatedTerminal({ lines, onCommand, busy }: {
  lines: TerminalLine[]; onCommand: (command: string) => Promise<void>; busy: boolean;
}) {
  const container = useRef<HTMLDivElement>(null);
  const terminal = useRef<Terminal | null>(null);
  const [ready, setReady] = useState(false);
  const [command, setCommand] = useState("");

  useEffect(() => {
    let disposed = false;
    let observer: ResizeObserver | undefined;
    void Promise.all([import("@xterm/xterm"), import("@xterm/addon-fit")]).then(([xterm, fit]) => {
      if (disposed || !container.current) return;
      const instance = new xterm.Terminal({
        disableStdin: true, cursorBlink: false, convertEol: true, fontSize: 13,
        fontFamily: "Consolas, 'Liberation Mono', monospace", lineHeight: 1.5,
        theme: { background: "#101827", foreground: "#d4dcec", selectionBackground: "#42517a" },
        scrollback: 500,
      });
      const addon = new fit.FitAddon();
      instance.loadAddon(addon);
      instance.open(container.current);
      addon.fit();
      observer = new ResizeObserver(() => { if (container.current?.clientWidth) addon.fit(); });
      observer.observe(container.current);
      terminal.current = instance;
      setReady(true);
    });
    return () => {
      disposed = true;
      observer?.disconnect();
      terminal.current?.dispose();
      terminal.current = null;
    };
  }, []);

  useEffect(() => {
    if (!ready || !terminal.current) return;
    const instance = terminal.current;
    instance.reset();
    instance.writeln("\x1b[90mDevOps Reality Lab · simulated terminal\x1b[0m");
    instance.writeln("\x1b[90mEnter help to list available views.\x1b[0m");
    for (const line of lines) {
      instance.writeln("");
      instance.writeln(`\x1b[36mlab@shopping-api:~$\x1b[0m ${line.command}`);
      instance.writeln(line.output);
    }
  }, [lines, ready]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = command.trim();
    if (!value || busy) return;
    setCommand("");
    await onCommand(value);
  }

  return <div className="terminal-window">
    <div className="terminal-bar"><span className="traffic"><i /><i /><i /></span><span>Simulated terminal</span><span className="terminal-tag">LOCAL</span></div>
    <div className="terminal-body">
      <div ref={container} className="terminal-canvas" aria-hidden="true" />
      <div className="sr-only" role="log" aria-live="polite">
        {lines.map((line, index) => <p key={index}>{line.command}: {line.output}</p>)}
      </div>
      <form className="terminal-input" onSubmit={submit}>
        <label htmlFor="terminal-command">lab@shopping-api:~$</label>
        <input id="terminal-command" value={command} onChange={(event) => setCommand(event.target.value)}
          autoComplete="off" spellCheck={false} maxLength={80} placeholder="Enter a view…" disabled={busy} />
        <button type="submit" disabled={busy || !command.trim()}>Run</button>
      </form>
    </div>
  </div>;
}
