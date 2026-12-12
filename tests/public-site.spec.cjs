
const { test, expect } = require('@playwright/test');
const dns = require('node:dns/promises');
const net = require('node:net');
const fs = require('node:fs/promises');
const path = require('node:path');

const target = process.env.TARGET_URL;

function isPrivateIPv4(address) {
  const parts = address.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return true;
  const [a, b] = parts;
  return a === 0 || a === 10 || a === 127 ||
    (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
}

function isPrivateIPv6(address) {
  const value = address.toLowerCase();
  return value === '::' || value === '::1' || value.startsWith('fc') ||
    value.startsWith('fd') || value.startsWith('fe8') || value.startsWith('fe9') ||
    value.startsWith('fea') || value.startsWith('feb') || value.startsWith('::ffff:');
}

async function assertPublicHttpUrl(raw) {
  const url = new URL(raw);
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Only HTTP/HTTPS requests are allowed');
  if (url.username || url.password) throw new Error('URLs containing credentials are not allowed');

  const host = url.hostname.toLowerCase();
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local') || host.endsWith('.internal') || host === 'metadata.google.internal') {
    throw new Error(`Local/private hostname blocked: ${host}`);
  }

  const family = net.isIP(host);
  if (family === 4 && isPrivateIPv4(host)) throw new Error(`Private IPv4 address blocked: ${host}`);
  if (family === 6 && isPrivateIPv6(host)) throw new Error(`Private IPv6 address blocked: ${host}`);

  if (!family) {
    const records = await dns.lookup(host, { all: true });
    if (!records.length) throw new Error(`DNS returned no addresses for ${host}`);

    for (const record of records) {
      if ((record.family === 4 && isPrivateIPv4(record.address)) || (record.family === 6 && isPrivateIPv6(record.address))) {
        throw new Error(`Hostname ${host} resolves to a private address; request blocked`);
      }
    }
  }

  return url;
}

test('loads the requested public website and captures a screenshot', async ({ page }) => {
  expect(target, 'TARGET_URL input is required').toBeTruthy();
  await assertPublicHttpUrl(target);

  await page.route('**/*', async (route) => {
    const requestUrl = route.request().url();

    if (!requestUrl.startsWith('http://') && !requestUrl.startsWith('https://')) {
      return route.continue();
    }

    try {
      await assertPublicHttpUrl(requestUrl);
      await route.continue();
    } catch (error) {
      console.error(`Blocked browser request: ${requestUrl} (${error.message})`);
      await route.abort('blockedbyclient');
    }
  });

  const response = await page.goto(target, {
    waitUntil: 'domcontentloaded',
    timeout: 45_000
  });

  expect(response, 'Navigation did not return an HTTP response').not.toBeNull();
  expect(response.status(), `HTTP status was ${response.status()}`).toBeLessThan(400);

  const title = await page.title();

  console.log(`Loaded: ${page.url()}`);
  console.log(`HTTP status: ${response.status()}`);
  console.log(`Page title: ${title || '(empty)'}`);

  await fs.mkdir('artifacts', { recursive: true });

  await page.screenshot({
    path: path.join('artifacts', 'website.png'),
    fullPage: true
  });
});
