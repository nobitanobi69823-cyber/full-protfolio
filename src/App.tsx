import { useEffect, useState } from 'react';
import Portfolio from './pages/Portfolio';
import Projects from './pages/Projects';
import Birthday from './pages/Birthday';
import BestFriend from './pages/BestFriend';
import Anniversary from './pages/Anniversary';
import Proposal from './pages/Proposal';
import Apology from './pages/Apology';
import PhotoPuzzle from './pages/PhotoPuzzle';
import Girlfriend from './pages/Girlfriend';
import { ErrorBoundary } from './components/ErrorBoundary';
import type { PageRoute } from './types/routes';

const VALID_PAGES: PageRoute[] = [
  'projects',
  'portfolio',
  'birthday',
  'bestfriend',
  'anniversary',
  'proposal',
  'apology',
  'photopuzzle',
  'girlfriend',
];

function getPageFromHash(): PageRoute {
  const raw = window.location.hash.replace(/^#/, '') as PageRoute;
  return VALID_PAGES.includes(raw) ? raw : 'projects';
}

function AppContent() {
  const [currentPage, setCurrentPage] = useState<PageRoute>(getPageFromHash);
  const [selectedRecipient, setSelectedRecipient] = useState('Nusrat');

  const handleNavigate = (page: PageRoute) => {
    setCurrentPage(page);
    const targetHash = page === 'projects' ? '' : `#${page}`;
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash || window.location.pathname);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const onHashChange = () => {
      setCurrentPage(getPageFromHash());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  if (currentPage === 'birthday') {
    return <Birthday onNavigate={handleNavigate} initialName={selectedRecipient} />;
  }

  if (currentPage === 'girlfriend') {
    return <Girlfriend onNavigate={handleNavigate} initialName={selectedRecipient} />;
  }

  if (currentPage === 'bestfriend') {
    return <BestFriend onNavigate={handleNavigate} initialName={selectedRecipient} />;
  }

  if (currentPage === 'anniversary') {
    return <Anniversary onNavigate={handleNavigate} initialName={selectedRecipient} />;
  }

  if (currentPage === 'proposal') {
    return <Proposal onNavigate={handleNavigate} initialName={selectedRecipient} />;
  }

  if (currentPage === 'apology') {
    return <Apology onNavigate={handleNavigate} initialName={selectedRecipient} />;
  }

  if (currentPage === 'photopuzzle') {
    return <PhotoPuzzle onNavigate={handleNavigate} initialName={selectedRecipient} />;
  }

  if (currentPage === 'portfolio') {
    return <Portfolio onNavigate={handleNavigate} />;
  }

  return (
    <Projects
      onNavigate={handleNavigate}
      initialRecipientName={selectedRecipient}
      onRecipientNameChange={setSelectedRecipient}
    />
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
