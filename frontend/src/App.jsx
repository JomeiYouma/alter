import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { APP_ROUTES } from './config/routes';

function App() {
  return (
    <HelmetProvider>
      <Router>
        <Routes>
          {APP_ROUTES.map(({ path, component: Component }) => (
            <Route key={path} path={path} element={<Component />} />
          ))}
        </Routes>
      </Router>
    </HelmetProvider>
  );
}

export default App;