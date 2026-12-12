/**
 * Frequently asked questions: which ones exist, their category, and which show on the home page.
 * The questions and answers themselves are in src/i18n/locales/*.json under "faq.items.<id>".
 *
 * To add a question: add an entry here, then add its "question" and "answer" to every locale
 * file. They appear on /faq/, in FAQ structured data and in llms-full.txt automatically.
 */
import type { T } from '@/i18n';

type Category = 'product' | 'pricing' | 'selfHosting' | 'developers';

const faqs: { id: string; category: Category; featured?: boolean }[] = [
  { id: 'what-is-pikslots', category: 'product', featured: true },
  { id: 'who-is-it-for', category: 'product', featured: true },
  { id: 'is-it-free', category: 'pricing', featured: true },
  { id: 'customer-accounts', category: 'product', featured: true },
  { id: 'services-and-classes', category: 'product' },
  { id: 'double-booking', category: 'product' },
  { id: 'own-branding', category: 'product', featured: true },
  { id: 'many-businesses', category: 'product', featured: true },
  { id: 'self-hosting', category: 'selfHosting', featured: true },
  { id: 'requirements', category: 'selfHosting' },
  { id: 'tech-stack', category: 'developers' },
  { id: 'api', category: 'developers' },
  { id: 'contribute', category: 'developers' },
];

export interface Faq {
  id: string;
  question: string;
  answer: string;
  /** Category name, in the page's language. */
  category: string;
  featured: boolean;
}

/** All questions, in order, with their texts in the language of `t`. */
export const getFaqs = (t: T): Faq[] =>
  faqs.map((faq) => ({
    id: faq.id,
    question: t(`faq.items.${faq.id}.question`),
    answer: t(`faq.items.${faq.id}.answer`),
    category: t(`faq.categories.${faq.category}`),
    featured: faq.featured ?? false,
  }));
