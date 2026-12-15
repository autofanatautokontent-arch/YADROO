import { useEffect } from 'react';
import Loader from './components/Loader.jsx';
import AppLayout from './components/AppLayout.jsx';
import { startApp } from './app/start.js';

/**
 * Root component.
 * React renders the static frame (loading screen + app layout). Once it is in
 * the DOM, startApp() loads the page modules and boots the router, which fills
 * the sidebar, top bar and the current page.
 */
export default function App() {
  useEffect(() => { startApp(); }, []);
  return (
    <>
      <Loader />
      <AppLayout />
    </>
  );
}
