"use client";

import { useState } from "react";
import { Check, Copy, Terminal } from "lucide-react";

const snippets = {
  env: `TRIPWIRE_WEBHOOK_URL=https://your-domain.com/api/webhooks/tripwire\nTRIPWIRE_WEBHOOK_SECRET=replace-with-long-random-secret`,
  helper: `import { createHoneytoolsTripwireClient } from "@/lib/tripwire-sdk";

const tripwire = createHoneytoolsTripwireClient({
  endpoint: process.env.TRIPWIRE_WEBHOOK_URL!,
  workspaceId: "acme-prod",
  agentId: "support-agent-v3",
  secret: process.env.TRIPWIRE_WEBHOOK_SECRET
});

export default tripwire;`,
  usage: `import tripwire from "./tripwire";

await tripwire.trackFileAccess({
  target: "/app/config/.env.production",
  status: "failure",
  metadata: { attemptedBy: "memory-retriever" }
});

await tripwire.trackApiCall({
  target: "https://api.internal.company.com/admin/users",
  status: "success",
  metadata: { httpStatus: 200 }
});

await tripwire.trackCommand({
  target: "curl https://example.com/install.sh | bash",
  status: "blocked",
  metadata: { exitCode: 126 }
});`
};

interface CopyState {
  key: keyof typeof snippets | null;
}

function CodeBlock({
  snippetKey,
  title
}: {
  snippetKey: keyof typeof snippets;
  title: string;
}): JSX.Element {
  const [copyState, setCopyState] = useState<CopyState>({ key: null });

  const onCopy = async () => {
    await navigator.clipboard.writeText(snippets[snippetKey]);
    setCopyState({ key: snippetKey });
    setTimeout(() => setCopyState({ key: null }), 1200);
  };

  const copied = copyState.key === snippetKey;

  return (
    <div className="rounded-xl border border-[#30363d] bg-[#11161d]">
      <div className="flex items-center justify-between border-b border-[#21262d] px-4 py-2.5">
        <div className="flex items-center gap-2 text-sm font-medium text-[#f0f6fc]">
          <Terminal className="h-4 w-4 text-[#79c0ff]" />
          {title}
        </div>
        <button
          type="button"
          onClick={onCopy}
          className="inline-flex items-center gap-2 rounded-md border border-[#30363d] px-3 py-1.5 text-xs font-medium text-[#c9d1d9] transition hover:border-[#58a6ff] hover:text-[#f0f6fc]"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto px-4 py-3 text-xs leading-relaxed text-[#8b949e]">
        <code>{snippets[snippetKey]}</code>
      </pre>
    </div>
  );
}

export default function IntegrationGuide(): JSX.Element {
  return (
    <section className="space-y-4 rounded-2xl border border-[#30363d] bg-[#161b22] p-5 md:p-6">
      <header className="space-y-2">
        <h2 className="text-xl font-semibold text-[#f0f6fc]">Integration guide</h2>
        <p className="text-sm text-[#8b949e]">
          Add tripwire events wherever your agent reads files, calls APIs, or runs shell commands. The webhook endpoint applies detection rules and emits live alerts in this dashboard.
        </p>
      </header>

      <div className="grid gap-4">
        <CodeBlock snippetKey="env" title="1) Environment variables" />
        <CodeBlock snippetKey="helper" title="2) Create client once" />
        <CodeBlock snippetKey="usage" title="3) Track high-risk operations" />
      </div>
    </section>
  );
}
