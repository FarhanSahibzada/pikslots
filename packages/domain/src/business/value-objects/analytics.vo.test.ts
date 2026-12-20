import { describe, it, expect } from 'vitest';
import {
  isUmamiWebsiteId,
  publicBusinessAnalytics,
  resolveUmamiScriptUrl,
  UMAMI_CLOUD_SCRIPT_URL,
} from './analytics.vo';

const WEBSITE_ID = '94db1cb1-74f4-4a40-ad6c-962362670409';
const HOSTS = ['cloud.umami.is', 'analytics.example.com'];

describe('isUmamiWebsiteId', () => {
  it('accepts a UUID in either case', () => {
    expect(isUmamiWebsiteId(WEBSITE_ID)).toBe(true);
    expect(isUmamiWebsiteId(WEBSITE_ID.toUpperCase())).toBe(true);
  });

  it.each(['', 'abc', `${WEBSITE_ID}x`, ` ${WEBSITE_ID}`])('rejects %j', (value) => {
    expect(isUmamiWebsiteId(value)).toBe(false);
  });
});

describe('resolveUmamiScriptUrl', () => {
  it('uses Umami Cloud when the script URL is empty', () => {
    expect(resolveUmamiScriptUrl('', HOSTS)).toBe(UMAMI_CLOUD_SCRIPT_URL);
    expect(resolveUmamiScriptUrl('   ', HOSTS)).toBe(UMAMI_CLOUD_SCRIPT_URL);
  });

  it('accepts an https script on an allowed host, whatever its file name', () => {
    expect(resolveUmamiScriptUrl('https://analytics.example.com/script.js', HOSTS)).toBe(
      'https://analytics.example.com/script.js',
    );
    expect(resolveUmamiScriptUrl('https://ANALYTICS.example.com/u/stats.js', HOSTS)).toBe(
      'https://analytics.example.com/u/stats.js',
    );
  });

  it('matches allowed hosts regardless of case and spacing', () => {
    expect(
      resolveUmamiScriptUrl('https://analytics.example.com/script.js', [' Analytics.Example.com ']),
    ).toBe('https://analytics.example.com/script.js');
  });

  it.each([
    ['a host that is not allowed', 'https://evil.example.net/script.js'],
    ['a subdomain of an allowed host', 'https://x.analytics.example.com/script.js'],
    ['an allowed host with another port', 'https://analytics.example.com:8443/script.js'],
    ['plain http', 'http://analytics.example.com/script.js'],
    ['a javascript: URL', 'javascript:alert(1)'],
    ['a data: URL', 'data:text/javascript,alert(1)'],
    ['credentials in the URL', 'https://user:pass@analytics.example.com/script.js'],
    ['a path that is not a script', 'https://analytics.example.com/'],
    ['something that is not a URL', 'not a url'],
  ])('rejects %s', (_, url) => {
    expect(resolveUmamiScriptUrl(url, HOSTS)).toBeNull();
  });

  it('rejects Umami Cloud when the platform does not allow it', () => {
    expect(resolveUmamiScriptUrl('', ['analytics.example.com'])).toBeNull();
  });

  it('rejects everything when no host is allowed', () => {
    expect(resolveUmamiScriptUrl('', [])).toBeNull();
  });
});

describe('publicBusinessAnalytics', () => {
  it('fills in the script to load', () => {
    expect(
      publicBusinessAnalytics({ umami: { websiteId: WEBSITE_ID, scriptUrl: '' } }, HOSTS),
    ).toEqual({ umami: { websiteId: WEBSITE_ID, scriptUrl: UMAMI_CLOUD_SCRIPT_URL } });
  });

  it('is off when there is no website ID', () => {
    expect(
      publicBusinessAnalytics(
        { umami: { websiteId: '', scriptUrl: 'https://analytics.example.com/script.js' } },
        HOSTS,
      ),
    ).toEqual({ umami: { websiteId: '', scriptUrl: '' } });
  });

  it('is off when a saved script is no longer allowed', () => {
    expect(
      publicBusinessAnalytics(
        {
          umami: { websiteId: WEBSITE_ID, scriptUrl: 'https://analytics.example.com/script.js' },
        },
        ['cloud.umami.is'],
      ),
    ).toEqual({ umami: { websiteId: '', scriptUrl: '' } });
  });
});
