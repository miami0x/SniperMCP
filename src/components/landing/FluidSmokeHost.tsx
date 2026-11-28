'use client';

import dynamic from 'next/dynamic';

const FluidSmokeBackground = dynamic(() => import('./FluidSmokeBackground'), {
  ssr: false,
});

export function FluidSmokeHost() {
  return <FluidSmokeBackground />;
}
