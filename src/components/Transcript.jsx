import { useState, useEffect, useRef } from 'react';
import { Search, Copy, Download } from 'lucide-react';
import { time, useToast } from './UI';
export function activeSegment(segments, currentTime) {
  return segments.findIndex(s => currentTime >= s.start && currentTime < s.end);
}
export default function Transcript({
  segments,
  currentTime,
  seek,
  downloadUrl,
  defaultAutoScroll = true
}) {
  const [search, setSearch] = useState('');
  const [auto, setAuto] = useState(defaultAutoScroll);
  const [timestamps, setTimestamps] = useState(true);
  const active = activeSegment(segments, currentTime);
  const row = useRef();
  const toast = useToast();
  useEffect(() => {
    if (auto && !search && row.current) row.current.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest'
    });
  }, [active, auto, search]);
  return <section className="transcript-panel"><div className="transcript-header"><h2>Transcript <span>{segments.length} segments</span></h2><div className="transcript-actions">{downloadUrl && <a className="icon-button" title="Download transcript" aria-label="Download transcript" href={downloadUrl}><Download size={16} /></a>}<button className="icon-button" title="Copy transcript" aria-label="Copy transcript" onClick={async () => {
        try {
          await navigator.clipboard.writeText(segments.map(s => `${time(s.start)} ${s.text}`).join('\n'));
          toast('Transcript copied.');
        } catch {
          toast('Your browser could not copy the transcript.', 'error');
        }
      }}><Copy size={16} /></button></div></div><div className="search-field"><Search size={16} /><input aria-label="Search transcript" placeholder="Find a word or phrase…" value={search} onChange={e => setSearch(e.target.value)} /></div><div className="transcript-options"><label><input type="checkbox" checked={auto} onChange={e => setAuto(e.target.checked)} /> Auto-scroll</label><label><input type="checkbox" checked={timestamps} onChange={e => setTimestamps(e.target.checked)} /> Timestamps</label></div><div className="transcript-scroll">{segments.map((s, i) => ({
        ...s,
        index: i
      })).filter(s => s.text.toLowerCase().includes(search.toLowerCase())).map(s => <button key={s.index} ref={s.index === active ? row : undefined} className={`transcript-segment ${s.index === active ? 'active' : ''}`} onClick={() => seek(s.start)} aria-label={`Seek to ${time(s.start)}: ${s.text}`}>{timestamps && <time>{time(s.start)}</time>}<span>{s.text}</span></button>)}{!segments.some(s => s.text.toLowerCase().includes(search.toLowerCase())) && <p className="muted padded">No matching passages.</p>}</div></section>;
}
