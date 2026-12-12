/**
 * Short, structured product facts used by home page sections and the open-source page.
 * Longer copy belongs in src/content. The texts themselves are in src/i18n/locales/*.json;
 * each list here is a function of `t`, the translate function for the page's language.
 */

import type { T } from '@/i18n';

export interface Capability {
  icon: string;
  title: string;
  text: string;
}

/** The "and everything else" grid on the home page. */
export const getCapabilities = (t: T): Capability[] => [
  {
    icon: 'layers',
    title: t('capabilities.items.services.title'),
    text: t('capabilities.items.services.text'),
  },
  {
    icon: 'list-checks',
    title: t('capabilities.items.multi.title'),
    text: t('capabilities.items.multi.text'),
  },
  {
    icon: 'contact',
    title: t('capabilities.items.customers.title'),
    text: t('capabilities.items.customers.text'),
  },
  {
    icon: 'layout-dashboard',
    title: t('capabilities.items.dashboard.title'),
    text: t('capabilities.items.dashboard.text'),
  },
  {
    icon: 'rocket',
    title: t('capabilities.items.onboarding.title'),
    text: t('capabilities.items.onboarding.text'),
  },
  {
    icon: 'languages',
    title: t('capabilities.items.localisation.title'),
    text: t('capabilities.items.localisation.text'),
  },
  {
    icon: 'search',
    title: t('capabilities.items.search.title'),
    text: t('capabilities.items.search.text'),
  },
  {
    icon: 'scroll-text',
    title: t('capabilities.items.audit.title'),
    text: t('capabilities.items.audit.text'),
  },
  {
    icon: 'key-round',
    title: t('capabilities.items.signIn.title'),
    text: t('capabilities.items.signIn.text'),
  },
  {
    icon: 'badge-check',
    title: t('capabilities.items.tiers.title'),
    text: t('capabilities.items.tiers.text'),
  },
  {
    icon: 'hard-drive',
    title: t('capabilities.items.storage.title'),
    text: t('capabilities.items.storage.text'),
  },
  {
    icon: 'book-open',
    title: t('capabilities.items.api.title'),
    text: t('capabilities.items.api.text'),
  },
];

export interface Step {
  title: string;
  text: string;
}

export const getSteps = (t: T): Step[] => [
  {
    title: t('howItWorks.steps.setup.title'),
    text: t('howItWorks.steps.setup.text'),
  },
  {
    title: t('howItWorks.steps.share.title'),
    text: t('howItWorks.steps.share.text'),
  },
  {
    title: t('howItWorks.steps.run.title'),
    text: t('howItWorks.steps.run.text'),
  },
];

export const stack = {
  Backend: ['NestJS 11', 'PostgreSQL + Kysely', 'Redis + BullMQ', 'Socket.IO', 'JWT + bcrypt'],
  Frontend: [
    'SvelteKit',
    'Tailwind CSS v4',
    'shadcn-svelte',
    'TanStack Query',
    'Superforms + Zod',
    'FullCalendar',
  ],
  Infrastructure: [
    'Nx monorepo',
    'Bun workspaces',
    'Docker Compose',
    'GitHub Actions',
    'Vitest · Jest · Playwright',
  ],
} as const;

export const getPackages = (t: T) => [
  {
    name: 'packages/api',
    text: t('openSource.packageList.api'),
  },
  {
    name: 'packages/ui',
    text: t('openSource.packageList.ui'),
  },
  {
    name: 'packages/domain',
    text: t('openSource.packageList.domain'),
  },
  {
    name: 'packages/shared',
    text: t('openSource.packageList.shared'),
  },
  {
    name: 'packages/datetime',
    text: t('openSource.packageList.datetime'),
  },
];

export const getPrinciples = (t: T): Capability[] => [
  {
    icon: 'workflow',
    title: t('openSource.principles.useCase.title'),
    text: t('openSource.principles.useCase.text'),
  },
  {
    icon: 'database',
    title: t('openSource.principles.repository.title'),
    text: t('openSource.principles.repository.text'),
  },
  {
    icon: 'shield-check',
    title: t('openSource.principles.validate.title'),
    text: t('openSource.principles.validate.text'),
  },
  {
    icon: 'building-2',
    title: t('openSource.principles.multiTenant.title'),
    text: t('openSource.principles.multiTenant.text'),
  },
];

/** Shown in the terminal block. Keep in sync with the repository README. */
export const getQuickStart = (t: T) => [
  {
    comment: t('quickStart.clone'),
    lines: ['git clone https://github.com/AfaqJaved/pikslots.git', 'cd pikslots', 'bun install'],
  },
  { comment: t('quickStart.configure'), lines: ['cp .env.example .env'] },
  { comment: t('quickStart.services'), lines: ['bun run docker:up'] },
  { comment: t('quickStart.migrate'), lines: ['bunx nx run api:migration:latest'] },
  { comment: t('quickStart.dev'), lines: ['bun run dev'] },
];
