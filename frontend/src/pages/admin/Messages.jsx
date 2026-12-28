import { useState } from 'react';
import { Empty, ErrorNote, Loading } from '../../components/Feedback.jsx';
import PageHead from '../../components/PageHead.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { api } from '../../services/api.js';
import { formatDateTime } from '../../utils/labels.js';

export default function Messages() {
  const { data, error, reload } = useFetch(api.messages);
  const [failed, setFailed] = useState('');
  const mark = async (m) => { setFailed(''); try { await api.markMessage(m.id, !m.handledAt); reload(); } catch (e) { setFailed(e.message); } };
  return (
    <>
      <PageHead title="Messages">Sent from the public contact form.</PageHead>
      {failed && <ErrorNote message={failed} />}
      {error && <ErrorNote message={error.message} onRetry={reload} />}
      {!data && !error && <Loading />}
      {data && (data.messages.length === 0 ? <Empty title="No messages yet." /> : (
        <ul className="messages">{data.messages.map((m) => (
          <li key={m.id} className={m.handledAt ? 'handled' : ''}>
            <div><strong>{m.name}</strong> <a href={`mailto:${m.email}`}>{m.email}</a><time dateTime={m.createdAt}>{formatDateTime(m.createdAt)}</time></div>
            <p className="prose">{m.message}</p>
            <button type="button" className="link" onClick={() => mark(m)}>{m.handledAt ? 'Mark as not handled' : 'Mark as handled'}</button>
          </li>
        ))}</ul>
      ))}
    </>
  );
}
