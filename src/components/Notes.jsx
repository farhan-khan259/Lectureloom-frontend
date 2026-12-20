import { Copy, Download, Printer, RefreshCw } from 'lucide-react';
import { Button, time, useToast } from './UI';
export default function Notes({
  notes,
  seek,
  regenerate
}) {
  const toast = useToast();
  if (!notes) return <p>No notes have been generated yet.</p>;
  const markdown = `# Lecture notes\n\n${notes.summary}\n\n` + notes.sections.map(s => `## ${s.title}\n${s.explanation}\n${s.keyPoints.map(p => `- ${p}`).join('\n')}`).join('\n\n') + '\n\n## Definitions\n' + notes.definitions.map(d => `- **${d.term}:** ${d.definition}`).join('\n') + ['concepts', 'examples', 'revisionPoints', 'takeaways'].map(k => `\n\n## ${k}\n${notes[k].map(p => `- ${p}`).join('\n')}`).join('');
  function download() {
    const url = URL.createObjectURL(new Blob([markdown], {
      type: 'text/markdown'
    }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lecture-notes.md';
    a.click();
    URL.revokeObjectURL(url);
  }
  return <article className="notes-content">{notes.generationProvider === 'compact' && <div className="compact-notice">Compact study mode uses source-based notes and basic English recall questions. Advanced difficulty requires the full generation model.</div>}<div className="notes-toolbar"><span className="badge">AI study notes · verify with your lecture</span><div><Button variant="ghost" onClick={async () => {
          try {
            await navigator.clipboard.writeText(markdown);
            toast('Notes copied.');
          } catch {
            toast('Copy unavailable.', 'error');
          }
        }}><Copy size={15} /> Copy</Button><Button variant="ghost" onClick={download}><Download size={15} /> Download</Button><Button variant="ghost" onClick={() => window.print()}><Printer size={15} /> Print</Button><Button variant="ghost" onClick={regenerate}><RefreshCw size={15} /> Regenerate</Button></div></div><span className="eyebrow">THE BIG PICTURE</span><h2>Lecture summary</h2><p className="notes-summary">{notes.summary}</p>{notes.sections.map((s, i) => <section key={i}><h3><span>{String(i + 1).padStart(2, '0')}</span>{s.title}<button onClick={() => seek(s.sourceTimestamp)}>{time(s.sourceTimestamp)}</button></h3><p>{s.explanation}</p><ul>{s.keyPoints.map((p, j) => <li key={j}>{p}</li>)}</ul></section>)}{notes.definitions.length > 0 && <section><h3>Key definitions</h3><dl>{notes.definitions.map((d, i) => <div key={i}><dt>{d.term}</dt><dd>{d.definition}</dd></div>)}</dl></section>}{[['concepts', 'Important concepts'], ['examples', 'Examples from the lecture'], ['revisionPoints', 'Exam revision points'], ['takeaways', 'Key takeaways']].map(([k, title]) => notes[k]?.length > 0 && <section key={k}><h3>{title}</h3><ul>{notes[k].map((p, i) => <li key={i}>{p}</li>)}</ul></section>)}</article>;
}
