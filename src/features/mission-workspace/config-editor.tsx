"use client";

import { useEffect, useState } from "react";
import Editor, { loader } from "@monaco-editor/react";

export function ConfigEditor({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [plainText, setPlainText] = useState(false);
  useEffect(() => {
    let active = true;
    const environment = globalThis as typeof globalThis & {
      MonacoEnvironment?: { getWorker: () => Worker };
    };
    environment.MonacoEnvironment = {
      getWorker: () => new Worker(
        new URL("monaco-editor/editor/editor.worker.js", import.meta.url),
        { type: "module" },
      ),
    };
    void import("monaco-editor").then((monaco) => {
      loader.config({ monaco });
      if (active) setLoaded(true);
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, []);
  const showEditor = loaded && !failed && !plainText;
  return <>
    {showEditor
    ? <Editor height="230px" language="plaintext" theme="vs-dark" value={value}
        onChange={(text) => onChange(text ?? "")}
        options={{ ariaLabel: "Application configuration editor", minimap: { enabled: false }, lineNumbers: "on", scrollBeyondLastLine: false, fontSize: 14, wordWrap: "on" }} />
    : <textarea aria-label="Application configuration" className="config-fallback" value={value}
        onChange={(event) => onChange(event.target.value)} spellCheck={false} />}
    {loaded && !failed && <button type="button" className="secondary-button"
      onClick={() => setPlainText(!plainText)}>{plainText ? "Use code editor" : "Use text field"}</button>}
  </>;
}
