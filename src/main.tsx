import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './app/App';
import { DemoStateProvider } from './app/store';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <HashRouter>
      <DemoStateProvider>
        <App />
      </DemoStateProvider>
    </HashRouter>
  </React.StrictMode>,
);
