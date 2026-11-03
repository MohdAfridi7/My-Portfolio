'use client';

import dynamic from 'next/dynamic';
import { MotionConfig } from 'framer-motion';
import { PortfolioProvider } from '@/data/PortfolioContext';
import type { PortfolioData } from '@/data/portfolio';

// The original site is a purely client-side experience (sessionStorage, matchMedia,
// canvas, smooth scroll). Rendering it client-only keeps behaviour identical to the Vite build.
const App = dynamic(() => import('@/App'), { ssr: false });

export default function ClientApp({ data }: { data: PortfolioData }) {
  return (
    <PortfolioProvider data={data}>
      <MotionConfig reducedMotion="user">
        <App />
      </MotionConfig>
    </PortfolioProvider>
  );
}
