import { createRoot } from 'react-dom/client';
import App from './src/App';
import './src/style.css';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Expo web root element #root was not found.');
}

createRoot(rootElement).render(<App />);
