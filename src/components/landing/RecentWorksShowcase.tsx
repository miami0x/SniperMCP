'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { ReadMoreCircleButton, RevealBlock } from './AdvancedPrimitives';

interface ShowcaseCard {
  name: string;
  subtitle: string;
  year: string;
  image: string;
  href: string;
}

/**
 * Exact 12 Recent Works cards preserved from reference-ui/advanced.team/index.html
 * with local images copied into /public/showcase/ for zero-404 rendering and easy future swap-in.
 */
const RECENT_WORKS: ShowcaseCard[] = [
  {
    name: 'Alef Estate',
    subtitle: 'Site Of The Day by Awwwards',
    year: '2021',
    image: '/showcase/01-alef-estate.jpg',
    href: '/terminal',
  },
  {
    name: 'Gapsy Studio',
    subtitle: 'FWA of The Day',
    year: '2023',
    image: '/showcase/02-gapsy-studio.jpg',
    href: '/terminal',
  },
  {
    name: 'RadaBank',
    subtitle: 'Top 10 Banks in Ukraine',
    year: '2023',
    image: '/showcase/03-radabank.jpg',
    href: '/terminal',
  },
  {
    name: 'Vendome Clinique',
    subtitle: 'Site Of The Day by Awwwards',
    year: '2021',
    image: '/showcase/04-vendome-clinique.jpg',
    href: '/terminal',
  },
  {
    name: 'MS Capital',
    subtitle: 'Honorable Mention by Awwwards',
    year: '2021',
    image: '/showcase/05-ms-capital.jpg',
    href: '/terminal',
  },
  {
    name: 'Prilutska Agrarian Company',
    subtitle: 'UI/UX Design, Corporate Website',
    year: '2020',
    image: '/showcase/06-prilutska.jpg',
    href: '/terminal',
  },
  {
    name: 'mr.Pops',
    subtitle: 'E-Commerce of The Year by Awwwards',
    year: '2022',
    image: '/showcase/07-mr-pops.jpg',
    href: '/terminal',
  },
  {
    name: 'Team Stefansky',
    subtitle: 'Website of The Day by CSS Design Awards',
    year: '2021',
    image: '/showcase/08-team-stefansky.jpg',
    href: '/terminal',
  },
  {
    name: 'Beheriv Granite Quarry',
    subtitle: 'Honorable Mention by Awwwards',
    year: '2021',
    image: '/showcase/09-beheriv.jpg',
    href: '/terminal',
  },
  {
    name: 'Depositphotos. Evolution',
    subtitle: 'Site Of The Day by Awwwards',
    year: '2023',
    image: '/showcase/10-depositphotos.jpg',
    href: '/terminal',
  },
  {
    name: 'Max Colt Portfolio',
    subtitle: 'Site Of The Day by Awwwards',
    year: '2019',
    image: '/showcase/11-max-colt.jpg',
    href: '/terminal',
  },
  {
    name: 'Newday Agency',
    subtitle: 'Site Of The Day by Awwwards',
    year: '2020',
    image: '/showcase/12-newday.jpg',
    href: '/terminal',
  },
];

/**
 * Mirrors reference-ui/advanced.team .project-previews-grid asymmetric 4-step cadence:
 * 4n+1 -> centered, 4n+2 -> left, 4n+3 -> right, 4n+4 -> left.
 */
function getCardAlignment(index: number): string {
  const mod = index % 4;
  if (mod === 0) return 'md:self-center';
  if (mod === 1) return 'md:self-start';
  if (mod === 2) return 'md:self-end md:-mt-28 lg:-mt-40';
  return 'md:self-start md:-mt-16 lg:-mt-24';
}

export function RecentWorksShowcase() {
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const [cursorActive, setCursorActive] = useState(false);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = cursorRef.current;
    if (!el) return;
    el.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
  };

  return (
    <section
      onPointerMove={handlePointerMove}
      className="relative bg-transparent pb-20 pt-28 text-white md:pb-28 md:pt-48"
    >
      {/* Floating Circular Arrow Cursor on Card Hover (zero-lag outer positioning + smooth inner scale) */}
      <div
        ref={cursorRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-50 hidden will-change-transform md:block"
      >
        <div
          className={`flex h-24 w-24 items-center justify-center rounded-full bg-[#c24040] text-white shadow-[0_14px_40px_rgba(194,64,64,0.35)] transition-[transform,opacity] duration-300 ease-out ${
            cursorActive ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
          }`}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 30 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-7 w-7 rotate-45"
          >
            <path
              d="M15 40C15 40 15 18.9683 15 0M15 0C15 13.7026 1 16.2319 1 16.2319M15 0C15 13.7026 29 16.2319 29 16.2319"
              stroke="#ffffff"
              strokeWidth="2.2"
            />
          </svg>
        </div>
      </div>

      <RevealBlock>
        {/* Massive centered 9.875rem heading (.home-last-works__header) */}
        <h2
          data-adv-reveal
          className="adv-wrap text-center text-[clamp(3.25rem,10.2vw,9.875rem)] font-normal leading-none tracking-[-0.03em] text-white"
        >
          Recent Works
        </h2>
      </RevealBlock>

      {/* Asymmetric Staggered Photo Cards (.project-previews-grid) */}
      <div className="adv-wrap mt-14 md:mt-20">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-16 md:gap-24">
          {RECENT_WORKS.map((item, idx) => (
            <article
              key={item.name}
              className={`w-full md:w-[45%] ${getCardAlignment(idx)}`}
            >
              <Link
                href={item.href}
                onPointerEnter={() => setCursorActive(true)}
                onPointerLeave={() => setCursorActive(false)}
                className="group block w-full"
              >
                {/* Full-bleed vertical editorial image frame (padding-top: 111%) */}
                <div className="relative w-full overflow-hidden bg-zinc-900 pt-[111%]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
                  />
                  {/* Subtle hover edge glow */}
                  <div className="pointer-events-none absolute inset-0 bg-black/0 transition-colors duration-500 group-hover:bg-black/15" />
                </div>

                {/* Crisp white title + muted subtitle left + year right (.project-preview__content) */}
                <div className="mt-5 grid grid-cols-1 gap-2.5">
                  <h3 className="text-[1.5rem] font-normal leading-none tracking-[-0.02em] text-white md:text-[2.25rem]">
                    {item.name}
                  </h3>
                  <div className="flex items-start justify-between gap-4 text-[0.95rem] font-light leading-[1.6] text-white">
                    <span className="opacity-60">{item.subtitle}</span>
                    <span className="flex-shrink-0 tabular-nums text-white/85">{item.year}</span>
                  </div>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </div>

      {/* Staggered Bottom Circular CTA (.home-last-works__more) */}
      <div className="adv-wrap mt-20 flex justify-start md:mt-28 md:justify-center">
        <ReadMoreCircleButton
          href="/terminal"
          label="Open Live Terminal"
          ringText="OPEN TERMINAL • LIVE ROBINHOOD RADAR • SNIPERMCP • "
        />
      </div>

      {/* Bottom architectural hairline (.home-last-works:after) */}
      <div className="adv-wrap mt-20 md:mt-28">
        <span aria-hidden="true" className="block h-px w-full bg-white/85" />
      </div>
    </section>
  );
}
