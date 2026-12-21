import { buildReviewPageUrl } from './review.link';

describe('buildReviewPageUrl', () => {
  it('puts the slug in front of a bare root domain and keeps the port', () => {
    expect(buildReviewPageUrl('http://localhost:5173', 'joes', 'abc')).toBe(
      'http://joes.localhost:5173/review?token=abc',
    );
  });

  it('swaps the app subdomain for the slug', () => {
    expect(
      buildReviewPageUrl('https://app.pikslots.com/', 'joes', 'a.b.c'),
    ).toBe('https://joes.pikslots.com/review?token=a.b.c');
  });

  it('drops any path on the frontend URL', () => {
    expect(buildReviewPageUrl('https://pikslots.com/home', 'joes', 'abc')).toBe(
      'https://joes.pikslots.com/review?token=abc',
    );
  });
});
