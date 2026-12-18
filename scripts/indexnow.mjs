import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';

const origin = 'https://blog.terapeutaai.com.br';
const host = new URL(origin).hostname;
const key = '32842cb8e2730eeae38e754edc53a0f2';
const keyPath = 'public/' + key + '.txt';
const keyLocation = origin + '/' + key + '.txt';
const prefix = 'src/content/articles/';
const endpoint = 'https://api.indexnow.org/indexnow';
const bootstrap = [
  origin + '/artigos/primeiro-atendimento-acolhimento-clinicas-multiprofissionais/',
  origin + '/artigos/repasse-terapeutas-clinicas-multiprofissionais/'
];

function articleUrl(path) {
  if (!path.startsWith(prefix) || !path.endsWith('.md')) return null;
  const slug = path.slice(prefix.length, -3);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return null;
  return origin + '/artigos/' + slug + '/';
}
function locations(xml) {
  return [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map(m => m[1]);
}
function selectPublic(candidates, urls) {
  const allowed = new Set(urls);
  return [...new Set(candidates)].filter(url => {
    if (!url || !allowed.has(url)) return false;
    const u = new URL(url);
    return u.origin === origin && /^\/artigos\/[a-z0-9]+(?:-[a-z0-9]+)*\/$/.test(u.pathname) && !u.search && !u.hash;
  });
}
async function getText(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(20000), redirect: 'error', cache: 'no-store' });
  if (!r.ok) throw new Error(url + ': HTTP ' + r.status);
  return r.text();
}
async function publicUrls() {
  const sitemap = await getText(origin + '/sitemap-index.xml');
  const children = locations(sitemap).filter(url => url.startsWith(origin + '/sitemap-') && /^\/sitemap-\d+\.xml$/.test(new URL(url).pathname));
  if (!children.length) throw new Error('No production sitemaps found');
  const urls = (await Promise.all(children.map(getText))).flatMap(locations);
  if (!urls.length) throw new Error('No production sitemap URLs found');
  return urls;
}
async function waitForProduction(sha, repository, token) {
  const url = 'https://api.github.com/repos/' + repository + '/commits/' + sha + '/check-runs?per_page=100';
  for (let i = 0; i < 30; i++) {
    const r = await fetch(url, {
      headers: {
        'Authorization': 'Bearer ' + token,
        'Accept': 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28'
      },
      signal: AbortSignal.timeout(20000)
    });
    if (!r.ok) throw new Error('Error checking deployment: HTTP ' + r.status);
    const { check_runs } = await r.json();
    const deployment = check_runs.filter(c =>
      c.name === 'Workers Builds: terapeuta-ai-blog' &&
      c.app?.slug === 'cloudflare-workers-and-pages' &&
      c.details_url?.includes('/production/builds/')
    ).sort((a, b) => b.id - a.id)[0];
    if (deployment?.status === 'completed') {
      if (deployment.conclusion !== 'success') throw new Error('Cloudflare production deployment: ' + deployment.conclusion);
      console.log('Cloudflare production deployment confirmed for ' + sha);
      return;
    }
    await sleep(10000);
  }
  throw new Error('Cloudflare production deployment not confirmed within 5 minutes; no URLs sent.');
}
function changedFiles(before, sha) {
  if (!/^[a-f0-9]{40}$/.test(before) || /^0+$/.test(before)) throw new Error('Invalid previous commit; use the manual retry with a public article URL.');
  return execFileSync('git', ['diff', '--name-only', '-z', '--no-renames', '--diff-filter=ACMT', before, sha, '--', prefix, keyPath], { encoding: 'utf8' }).split('\0').filter(Boolean);
}
function selfTest() {
  const url = origin + '/artigos/exemplo-teste/';
  assert.equal(articleUrl(prefix + 'exemplo-teste.md'), url);
  assert.equal(articleUrl(prefix + '../private.md'), null);
  assert.equal(articleUrl('pages/private.md'), null);
  assert.deepEqual(locations('<urlset><url><loc>' + url + '</loc></url></urlset>'), [url]);
  assert.deepEqual(selectPublic([url, url, origin + '/artigos/rascunho/', origin + '/admin/', url + '?utm_source=x'], [url, origin + '/admin/', url + '?utm_source=x']), [url]);
  console.log('IndexNow selection self-test passed.');
}
async function main() {
  selfTest();
  if (process.argv.includes('--self-test')) return;
  const { GITHUB_SHA: sha, GITHUB_REPOSITORY: repository, GH_TOKEN: token, GITHUB_REF: ref, BEFORE_SHA: before, MANUAL_URL: manual } = process.env;
  if (ref !== 'refs/heads/main' || !/^[a-f0-9]{40}$/.test(sha ?? '') || !token || !repository) throw new Error('Run only for the main production branch in GitHub Actions.');
  let candidates;
  if (manual?.trim()) {
    candidates = manual.trim().split(/\s+/);
  } else {
    const changed = changedFiles(before ?? '', sha);
    candidates = changed.map(articleUrl).filter(Boolean);
    if (changed.includes(keyPath)) candidates.push(...bootstrap);
  }
  if (!candidates.length) {
    console.log('No changed article URLs to notify.');
    return;
  }
  await waitForProduction(sha, repository, token);
  if ((await getText(keyLocation)).trim() !== key) throw new Error('IndexNow verification file does not match production key.');
  const urls = selectPublic(candidates, await publicUrls());
  if (!urls.length) {
    if (manual?.trim()) throw new Error('Manual URL must be a canonical published article listed in the production sitemap.');
    console.log('No public article URLs to notify (drafts are excluded).');
    return;
  }
  const body = JSON.stringify({ host, key, keyLocation, urlList: urls });
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body,
    signal: AbortSignal.timeout(30000)
  });
  console.log('IndexNow response: HTTP ' + response.status);
  if (![200, 202].includes(response.status)) throw new Error('Notification was not accepted: HTTP ' + response.status);
  console.log(response.status === 202 ? 'Accepted, ownership verification pending.' : 'Accepted by IndexNow.');
  for (const url of urls) console.log(url);
}
main().catch(e => { console.error(e.message); process.exitCode = 1; });
