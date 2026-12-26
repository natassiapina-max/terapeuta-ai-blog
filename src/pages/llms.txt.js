import { getCollection } from 'astro:content';

// Derived from the same public article collection used by the site and sitemap.
const md = (value) => String(value ?? '').replace(/\s+/g, ' ').trim().replace(/([\\\[\]])/g, '\\$1');

export async function GET({ site }) {
  const origin = (site ?? 'https://blog.terapeutaai.com.br').toString().replace(/\/$/, '');
  const articles = (await getCollection('articles'))
    .filter(({ data }) => data.draft !== true)
    .sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime() || a.id.localeCompare(b.id));
  const groups = new Map();
  for (const article of articles) {
    const category = article.data.category;
    if (!groups.has(category)) groups.set(category, []);
    groups.get(category).push(article);
  }
  const lines = [
    '# Blog TerapeutaAI',
    '',
    '> Conteúdo editorial em português sobre gestão clínica, saúde, desenvolvimento infantil, ética, carreira e tecnologia para profissionais da saúde no Brasil.',
    '',
    'O Blog TerapeutaAI integra o ecossistema TerapeutaAI HUB. Os artigos são informativos; não substituem avaliação ou orientação individualizada. A autoria, as referências e a transparência editorial estão identificadas nas páginas.',
    '',
    '## Sobre o blog',
    '',
    `- [Página inicial](${origin}/)`,
    `- [Todos os artigos](${origin}/artigos/)`,
    `- [Perguntas frequentes](${origin}/perguntas-frequentes/): respostas por tema com links aos artigos de origem.`,
    `- [Observatório TerapeutaAI](${origin}/observatorio/): simulador de faltas e aproveitamento; metodologia explícita, sem resultados de pesquisa de campo.`,
    `- [Política editorial](${origin}/politica-editorial/)`,
    `- [Sobre o blog](${origin}/sobre/)`,
    `- [Fontes e referências](${origin}/fontes/)`,
    '- [TerapeutaAI HUB](https://terapeutaai.com.br/): sistema de gestão para profissionais e clínicas.',
    '',
    '## Autores',
    '',
    `- [Juliano Lima](${origin}/autores/juliano-lima/)`,
    `- [Natassia Pina](${origin}/autores/natassia-pina/)`,
    `- [Suely Rodrigues](${origin}/autores/suely-rodrigues/)`,
    ''
  ];
  for (const [category, entries] of [...groups.entries()].sort(([a], [b]) => a.localeCompare(b, 'pt-BR'))) {
    lines.push(`## ${md(category)}`, '');
    for (const article of entries) {
      const url = new URL(`/artigos/${article.id}/`, origin).href;
      lines.push(`- [${md(article.data.title)}](${url}): ${md(article.data.description)} — ${md(article.data.author)}`);
    }
    lines.push('');
  }
  // UTF-8 signature also protects readers that do not receive the charset header.
  return new Response('\uFEFF' + lines.join('\n') + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' }
  });
}
