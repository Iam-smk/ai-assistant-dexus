import { ErrorBoundary } from './components/ErrorBoundary/ErrorBoundary';
import { Home } from './pages/Home';

export function App() {
  return (
    <ErrorBoundary>
      <Home />
    </ErrorBoundary>
  );
}

export default App;
