import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';

const root = resolve('dist');
const origin = 'https://blog.terapeutaai.com.br';
const articlePath = /^\/artigos\/([a-z0-9-]+)\/$/;
const files = readdirSync(root).filter(name => /^sitemap-\d+\.xml$/.test(name));
if (!files.length) throw new Error('Sitemap XML ausente');
let enriched = 0;
for (const file of files) {
  const path = join(root, file);
  const xml = readFileSync(path, 'utf8');
  const output = xml.replace(/<url>([\s\S]*?)<\/url>/g, (entry, body) => {
    const loc = body.match(/<loc>([^<]+)<\/loc>/)?.[1];
    if (!loc) throw new Error('Entrada sem loc no sitemap');
    const url = new URL(loc);
    const match = url.origin === origin && url.pathname.match(articlePath);
    if (!match) return entry;
    const html = readFileSync(join(root, 'artigos', match[1], 'index.html'), 'utf8');
    const articles = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
      .map(item => JSON.parse(item[1]))
      .flatMap(schema => schema['@graph'] ?? [schema])
      .filter(schema => ['BlogPosting', 'Article'].includes(schema['@type']));
    if (articles.length !== 1 || articles[0].mainEntityOfPage !== loc) throw new Error('Schema/canonical inválido: ' + loc);
    const { datePublished, dateModified } = articles[0];
    const date = dateModified ?? datePublished;
    const instant = Date.parse(date);
    const published = Date.parse(datePublished);
    if (!Number.isFinite(instant) || !Number.isFinite(published) || instant < published) {
      throw new Error('Data editorial inválida: ' + loc);
    }
    const lastmod = new Date(instant).toISOString().slice(0, 10);
    enriched++;
    return '<url>' + body.replace(/<lastmod>[^<]*<\/lastmod>/g, '') + '<lastmod>' + lastmod + '</lastmod></url>';
  });
  writeFileSync(path, output);
}
if (!enriched) throw new Error('Nenhum artigo encontrado no sitemap');
console.log('Sitemap: lastmod editorial registrado em ' + enriched + ' artigos.');
