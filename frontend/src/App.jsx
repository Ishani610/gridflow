import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import RequireRole from './components/RequireRole.jsx';
import ScrollManager from './components/ScrollManager.jsx';
import { Loading } from './components/Feedback.jsx';
import Landing from './pages/public/Landing.jsx';

const About = lazy(() => import('./pages/public/About.jsx'));
const Services = lazy(() => import('./pages/public/Services.jsx'));
const Contact = lazy(() => import('./pages/public/Contact.jsx'));
const Login = lazy(() => import('./pages/public/Login.jsx'));
const Register = lazy(() => import('./pages/public/Register.jsx'));
const NotFound = lazy(() => import('./pages/public/NotFound.jsx'));
const PortalLayout = lazy(() => import('./layouts/PortalLayout.jsx'));
const Dashboard = lazy(() => import('./pages/consumer/Dashboard.jsx'));
const Report = lazy(() => import('./pages/consumer/Report.jsx'));
const Track = lazy(() => import('./pages/consumer/Track.jsx'));
const History = lazy(() => import('./pages/consumer/History.jsx'));
const ComplaintView = lazy(() => import('./pages/consumer/ComplaintView.jsx'));
const Profile = lazy(() => import('./pages/consumer/Profile.jsx'));
const Overview = lazy(() => import('./pages/admin/Overview.jsx'));
const Complaints = lazy(() => import('./pages/admin/Complaints.jsx'));
const ComplaintDetail = lazy(() => import('./pages/admin/ComplaintDetail.jsx'));
const Teams = lazy(() => import('./pages/admin/Teams.jsx'));
const Analytics = lazy(() => import('./pages/admin/Analytics.jsx'));
const Messages = lazy(() => import('./pages/admin/Messages.jsx'));
const Account = lazy(() => import('./pages/admin/Account.jsx'));

export default function App() {
  return (
    <Suspense fallback={<Loading page />}>
      <ScrollManager />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/about" element={<About />} />
        <Route path="/services" element={<Services />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/admin/login" element={<Login admin />} />

        <Route path="/portal" element={<RequireRole role="consumer"><PortalLayout /></RequireRole>}>
          <Route index element={<Dashboard />} />
          <Route path="report" element={<Report />} />
          <Route path="track" element={<Track />} />
          <Route path="complaints" element={<History />} />
          <Route path="complaints/:reference" element={<ComplaintView />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        <Route path="/admin" element={<RequireRole role="admin"><PortalLayout admin /></RequireRole>}>
          <Route index element={<Overview />} />
          <Route path="complaints" element={<Complaints />} />
          <Route path="complaints/:id" element={<ComplaintDetail />} />
          <Route path="teams" element={<Teams />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="messages" element={<Messages />} />
          <Route path="account" element={<Account />} />
        </Route>

        <Route path="/track" element={<Navigate to="/portal/track" replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
