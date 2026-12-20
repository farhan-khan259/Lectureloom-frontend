import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Plus, Search } from 'lucide-react';
import { get } from '../api/client';
import { PageHeader, QueryState, Pagination } from '../components/UI';
import LectureList from '../components/LectureList';
export default function Lectures() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const query = useQuery({
    queryKey: ['lectures'],
    queryFn: () => get('/lectures'),
    refetchInterval: 8000
  });
  return <><PageHeader eyebrow="YOUR RECORDINGS" title="Every lecture. A new possibility." text="Revisit, search and study at your own pace."><Link className="btn primary" to="/upload"><Plus size={18} /> Upload lecture</Link></PageHeader><div className="toolbar"><div className="search-field"><Search size={18} /><input aria-label="Search lectures" placeholder="Find a lecture…" value={search} onChange={e => {
          setSearch(e.target.value);
          setPage(1);
        }} /></div><select aria-label="Filter status" value={status} onChange={e => {
        setStatus(e.target.value);
        setPage(1);
      }}><option value="">All statuses</option>{['queued', 'running', 'completed', 'failed', 'cancelled'].map(s => <option key={s}>{s}</option>)}</select></div><QueryState query={query}>{items => {
        const filtered = items.filter(l => `${l.title} ${l.course?.name}`.toLowerCase().includes(search.toLowerCase()) && (!status || l.processingStatus === status));
        return <><div className="panel"><LectureList lectures={filtered.slice((page - 1) * 12, page * 12)} /></div><Pagination page={page} pages={Math.ceil(filtered.length / 12)} onChange={setPage} /></>;
      }}</QueryState></>;
}
