import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Circle, AudioLines, LoaderCircle, AlertCircle } from 'lucide-react';
import { get, post, errorMessage } from '../api/client';
import { PageHeader, QueryState, Button, useToast } from '../components/UI';
const stages = [['extracting_audio', 'Preparing your recording'], ['transcribing', 'Finding every spoken word'], ['generating_summary', 'Connecting ideas into notes'], ['extracting_topics', 'Organizing the topics'], ['generating_quiz', 'Creating your practice quiz'], ['generating_flashcards', 'Making revision flashcards'], ['finalizing', 'Putting everything together']];
export default function Processing() {
  const {
    id
  } = useParams();
  const navigate = useNavigate();
  const cache = useQueryClient();
  const toast = useToast();
  const query = useQuery({
    queryKey: ['status', id],
    queryFn: () => get(`/lectures/${id}/status`),
    refetchInterval: q => ['completed', 'failed', 'cancelled'].includes(q.state.data?.status) ? false : 2000
  });
  useEffect(() => {
    if (query.data?.status === 'completed') {
      cache.invalidateQueries({
        queryKey: ['lecture', id]
      });
      cache.invalidateQueries({
        queryKey: ['lectures']
      });
      navigate(`/lectures/${id}`, {
        replace: true
      });
    }
  }, [query.data?.status, id, navigate, cache]);
  async function action(name) {
    try {
      await post(`/lectures/${id}/${name}`);
      query.refetch();
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
  }
  return <><PageHeader title="A little processing. A lot of possibility." text="You can leave this page. Your lecture will keep processing." /><QueryState query={query}>{job => <div className="processing-panel panel"><span className="processing-emblem"><AudioLines size={38} /></span><span className="eyebrow">YOUR STUDY SPACE IS TAKING SHAPE</span><h2>{job.status === 'failed' ? 'This lecture needs another try.' : job.status === 'cancelled' ? 'Processing cancelled.' : 'Turning words into understanding.'}</h2><p>{job.status === 'queued' ? 'Your recording is safely uploaded and waiting for the worker.' : 'Stages update when real work completes. AI generation can take several minutes.'}</p>{job.error && <div className="error-box"><AlertCircle size={20} />{job.error}</div>}<ol className="stage-list">{stages.filter(([s]) => job.kind === 'all' || (job.kind === 'notes' ? ['generating_summary', 'finalizing'].includes(s) : ['generating_quiz', 'finalizing'].includes(s))).map(([key, label]) => {
            const done = job.completedStages.includes(key),
              active = job.stage === key && job.status === 'running';
            return <li className={done ? 'done' : active ? 'active' : ''} key={key}>{done ? <CheckCircle2 size={21} /> : active ? <LoaderCircle className="spin" size={21} /> : <Circle size={21} />}<span>{label}</span><small>{done ? 'Complete' : active ? 'In progress' : 'Waiting'}</small></li>;
          })}</ol><div className="form-actions"><Link className="btn secondary" to="/dashboard">Back to dashboard</Link>{['failed', 'cancelled'].includes(job.status) ? <Button onClick={() => action('retry')}>Retry processing</Button> : <Button variant="ghost" onClick={() => {
            if (confirm('Cancel processing this lecture?')) action('cancel');
          }}>Cancel processing</Button>}</div></div>}</QueryState></>;
}
