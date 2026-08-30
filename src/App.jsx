import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Header, ParticleBackground } from './components';
import { Dashboard, InsightsPage, RecommendationsPage, HistoryPage } from './pages';
import { TripProvider } from './context/TripContext';

function App() {
  return (
    <BrowserRouter>
      <TripProvider>
        <ParticleBackground />
        <Header />
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/insights" element={<InsightsPage />} />
          <Route path="/recommendations" element={<RecommendationsPage />} />
          <Route path="/history" element={<HistoryPage />} />
        </Routes>
      </TripProvider>
    </BrowserRouter>
  );
}

export default App;
