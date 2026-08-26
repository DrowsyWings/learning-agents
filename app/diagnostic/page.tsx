import { diagnostic, stages } from "@/content";
import { DiagnosticClient } from "@/components/diagnostic-client";
import { SectionHeading } from "@/components/ui";

export default function DiagnosticPage() {
  // Strip the answer keys before sending to the client — scoring happens
  // server-side in submitDiagnosticAction.
  const questions = diagnostic.map((q) => ({
    id: q.id,
    prompt: q.prompt,
    options: q.options,
    concept: q.concept,
  }));

  const stageTitles: Record<string, string> = {};
  for (const s of stages) stageTitles[s.id] = s.title;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <SectionHeading
        eyebrow="Placement"
        title="Diagnostic assessment"
        description="A short check across the curriculum. Your answers map to a recommended starting stage so you can skip what you already know — nothing here is graded toward completion."
      />
      <DiagnosticClient questions={questions} stageTitles={stageTitles} />
    </div>
  );
}
