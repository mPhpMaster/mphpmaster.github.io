// Refreshes _data/stats.json from GitHub and Packagist just before the site is built.
// Runs in GitHub Actions with the job's own temporary token, so no key is stored or
// sent to visitors. If anything fails, the committed file is left as it is.
import { writeFileSync } from 'node:fs';

const FILE = new URL('../_data/stats.json', import.meta.url);
const LOGIN = 'mPhpMaster';
const VENDORS = ['mphpmaster', 'hlack'];
const AGENT = 'mphpmaster.github.io stats (https://github.com/mPhpMaster/mphpmaster.github.io)';

async function json(url, options = {}) {
  const res = await fetch(url, { ...options, headers: { 'user-agent': AGENT, ...options.headers }, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`${res.status} from ${url}`);
  return res.json();
}

async function github() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error('GITHUB_TOKEN is not set');
  const query = `query($login:String!){user(login:$login){
    repositories(privacy:PUBLIC,ownerAffiliations:OWNER,isFork:false){totalCount}
    contributionsCollection{contributionCalendar{totalContributions}}}}`;
  const body = await json('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({ query, variables: { login: LOGIN } }),
  });
  if (body.errors) throw new Error(JSON.stringify(body.errors));
  return {
    repos: body.data.user.repositories.totalCount,
    contributions: body.data.user.contributionsCollection.contributionCalendar.totalContributions,
  };
}

async function packagist() {
  const lists = await Promise.all(VENDORS.map((v) => json(`https://packagist.org/packages/list.json?vendor=${v}`)));
  const names = lists.flatMap((l) => l.packageNames);
  const result = { packages: 0, installs: 0, zatca: 0 };
  for (let i = 0; i < names.length; i += 6) {
    await Promise.all(names.slice(i, i + 6).map(async (name) => {
      const { package: p } = await json(`https://packagist.org/packages/${name}.json`);
      if (p.abandoned) return; // replaced by another package in the list
      result.packages += 1;
      result.installs += p.downloads.total;
      if (name === 'mphpmaster/laravel-zatca') result.zatca = p.downloads.total;
    }));
  }
  return result;
}

const thousands = (n) => (Math.floor(n / 100) / 10).toFixed(1).replace(/\.0$/, '');

try {
  const [g, p] = await Promise.all([github(), packagist()]);
  const all = { ...g, ...p };
  for (const [key, value] of Object.entries(all)) {
    if (!Number.isInteger(value) || value <= 0) throw new Error(`Unexpected value for ${key}: ${value}`);
  }
  writeFileSync(FILE, `${JSON.stringify({
    updated: new Date().toISOString().slice(0, 10),
    repos: String(g.repos),
    packages: String(p.packages),
    installs_thousands: thousands(p.installs),
    zatca_thousands: thousands(p.zatca),
    contributions: g.contributions.toLocaleString('en-US'),
  }, null, 2)}\n`);
  console.log('Stats updated:', all);
} catch (error) {
  console.log(`::warning::Stats not refreshed, using the saved numbers. ${error.message}`);
}
