import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import Parse from './lib/parse'
import { ErrorBoundary } from './components/ErrorBoundary'

console.log('Parse SDK initialized:', Parse.serverURL)

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
)
