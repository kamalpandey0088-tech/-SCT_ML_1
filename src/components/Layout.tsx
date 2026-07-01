import Sidebar from './Sidebar';
import MainContentRouter from './MainContentRouter';

/**
 * Root layout shell: sticky 260px sidebar on the left, fluid scrollable main pane on the right.
 * A subtle radial gradient emanates from the top-left to give depth to the canvas layer.
 */
export default function Layout() {
  return (
    <div
      className="flex w-full min-h-screen"
      style={{ background: 'radial-gradient(ellipse 80% 50% at 10% 5%, rgba(16,185,129,0.04) 0%, #0B0F19 60%)' }}
    >
      {/* Sticky sidebar — does not scroll with main content */}
      <div className="hidden lg:flex flex-col sticky top-0 h-screen w-[260px] flex-shrink-0 z-40">
        <Sidebar />
      </div>

      {/* Main scrollable content area */}
      <main className="flex-1 min-w-0 overflow-y-auto">
        <MainContentRouter />
      </main>
    </div>
  );
}
