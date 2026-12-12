import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { AuthProvider } from './context/AuthContext';

function HomePreview() {
  return (
    <div className="min-h-screen bg-[#09090B] vibora-glow flex flex-col items-center justify-center px-4 text-center">
      <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm text-zinc-200 mb-6">
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-r from-rose-500 to-pink-600">
          <Sparkles className="h-3 w-3 text-white" />
        </span>
        Vibora Setup Ready
      </div>
      <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white">
        Your Next Experience Awaits
      </h1>
      <p className="mt-3 max-w-md text-zinc-400">
        Discover events you&apos;ll love, all in one place. Auth &amp; Events pages coming in Commit 2 &amp; 3.
      </p>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="*" element={<HomePreview />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
