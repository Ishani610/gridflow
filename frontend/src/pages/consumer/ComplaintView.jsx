import { Link, useParams } from 'react-router-dom';
import { ErrorNote, Loading } from '../../components/Feedback.jsx';
import PageHead from '../../components/PageHead.jsx';
import { ComplaintFacts, StatusTag, Timeline } from '../../components/Status.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { api } from '../../services/api.js';
import { CATEGORY } from '../../utils/labels.js';

export default function ComplaintView() {
  const { reference } = useParams();
  const { data, error, loading, reload } = useFetch(() => api.myComplaint(reference), reference);
  const complaint = data?.complaint;
  return (
    <>
      <Link className="back" to="/portal/complaints">All complaints</Link>
      <PageHead title={complaint?.reference ?? reference} action={complaint && <button type="button" className="btn btn-line" onClick={reload} disabled={loading}>{loading ? 'Checking' : 'Refresh status'}</button>}>
        {complaint && <>{CATEGORY[complaint.category]} <StatusTag status={complaint.status} /></>}
      </PageHead>
      {error && <ErrorNote message={error.message} onRetry={error.status === 404 ? undefined : reload} />}
      {!data && !error && <Loading />}
      {complaint && (
        <div className="detail">
          <section><ComplaintFacts complaint={complaint} /></section>
          <section><h2>Progress</h2><Timeline history={complaint.history} /></section>
        </div>
      )}
    </>
  );
}
