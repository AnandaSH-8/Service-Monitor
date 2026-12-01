import { createRoot } from 'react-dom/client';
import { useEffect, useState } from 'react';
import Dashboard from './Dashboard.jsx';
import './styles.css';

function App() {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch('/api/usage');
        if (!response.ok) throw Error('Usage request failed');
        setData(await response.json());
      } catch {
        setFailed(true);
      }
    }
    load();
  }, []);

  if (failed)
    return (
      <main role="alert">
        Service usage could not be loaded. <a href="/">Try again</a>
      </main>
    );
  if (!data) return <main role="status">Loading service usage…</main>;
  return <Dashboard data={data} />;
}

createRoot(document.getElementById('root')).render(<App />);
