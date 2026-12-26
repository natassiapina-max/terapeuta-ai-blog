# GEO — baseline de rastreamento do blog

Data da consulta: 26/12/2026. Janela: 19/12/2026 00:00 UTC a 26/12/2026 00:00 UTC. Host exclusivo: blog.terapeutaai.com.br.

Fonte: Cloudflare GraphQL Analytics, dataset httpRequestsAdaptiveGroups, filtro requestSource=eyeball e userAgent_like. Contagens agregadas (podem ser amostradas); o user-agent identifica a classe declarada do robô, não autentica a identidade criptograficamente.

| User agent | HTTP 200 | HTTP 301 | HTTP 304 | HTTP 403 |
| --- | ---: | ---: | ---: | ---: |
| OAI-SearchBot | 47 | 0 | 0 | 0 |
| ChatGPT-User | 4 | 1 | 0 | 0 |
| GPTBot | 0 | 0 | 0 | 1 |
| Googlebot | 324 | 0 | 0 | 0 |
| bingbot | 88 | 0 | 9 | 0 |
| PerplexityBot | 0 | 0 | 0 | 0 |
| Claude-SearchBot | 0 | 0 | 0 | 0 |

OAI-SearchBot retornou 200 para 3 artigos únicos (4 solicitações de HTML), 20 solicitações a robots.txt e 23 a recursos/RSS. Artigos:
- /artigos/recesso-fim-de-ano-clinica-gestao-2026/ — 2
- /artigos/lista-espera-clinicas-organizar-encaixes/ — 1
- /artigos/recesso-terapeutico-fim-de-ano-planejar-pausa-familia/ — 1

ChatGPT-User obteve 200 para a página inicial e dois artigos. Um 301 encaminhou uma URL sem barra final. GPTBot, destinado a treinamento, recebeu 403 conforme a política vigente; preservar separação entre busca e treinamento.

## Repetir semanalmente
- Consultar Cloudflare AI Crawl Control / Metrics ou API GraphQL (documentação: https://developers.cloudflare.com/ai-crawl-control/reference/graphql-api/).
- Filtrar apenas o hostname do blog, janela de 7 dias e requestSource=eyeball. Para cada robô, agrupar por edgeResponseStatus e clientRequestPath.
- Medir artigos únicos rastreados, erros 4xx/5xx e tendências, separando páginas HTML de robots, CSS, JS, imagens e RSS.
- Conferir Google Search Console (Páginas, Sitemaps, Desempenho) e Bing Webmaster Tools (Desempenho de IA), sem inferir indexação só a partir de rastreamento.
- Conferir GA4, Aquisição de tráfego, Origem/mídia da sessão: chatgpt.com, perplexity.ai, copilot.microsoft.com e afins. A consulta de referrer da Cloudflare retornou falta de acesso ao campo na zona; não adquirir plano adicional por esse motivo.
- Registrar citações observadas nas respostas da IA como métricas distintas de rastreamento e cliques. Excluir testes próprios quando identificáveis e evitar inventar números.

Não interpretar tráfego automatizado ou status HTTP 200 como prova de citação, posicionamento, visitantes humanos ou indexação.
