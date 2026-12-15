/**
 * Application frame: sidebar, top bar and the page area.
 * Their contents are rendered by src/layout/shell.js and the page modules.
 */
export default function AppLayout() {
  return (
    <>
      <div className="app" id="app">
        <aside className="sidebar" id="sidebar" aria-label="Primary navigation" />
        <div className="main">
          <header className="topbar" id="topbar" />
          <main className="view" id="view" tabIndex={-1} />
        </div>
      </div>
      <div id="toasts" aria-live="polite" />
      <div className="tip" id="tip" role="tooltip" />
    </>
  );
}
