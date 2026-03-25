import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { APP_ROUTES } from './config/routes';

function App() {
  return (
    <Router>
      <Routes>
        {APP_ROUTES.map(({ path, component: Component }) => (
          <Route key={path} path={path} element={<Component />} />
        ))}
      </Routes>
    </Router>
  );
}

export default App;