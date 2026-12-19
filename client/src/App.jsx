import { lazy, Suspense } from 'react';
import BlogPage from './pages/BlogPage.jsx';
import LandingPage from './pages/LandingPage.jsx';

// Visitors don't download the admin page
const AdminPage = lazy(() => import('./pages/AdminPage.jsx'));

// A new page address must also be added to PAGES in server/src/index.js
export default function App() {
  const [, page, id] = window.location.pathname.split('/');
  if (page === 'admin') return <Suspense fallback={null}><AdminPage /></Suspense>;
  if (page === 'blog') return <BlogPage id={id ? Number(id) : null} />;
  return <LandingPage />;
}
