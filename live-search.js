function validWebUrl(value) {
  try {
    const url = new URL(value);
    return /^https?:$/.test(url.protocol) && !url.username && !url.password && url.href.length <= 500 ? url.href : null;
  } catch {
    return null;
  }
}

function resultsWithLinks(results) {
  return (results ?? []).flatMap((result) => {
    const url = validWebUrl(result.url);
    const snippet = result.summary || result.snippet || result.content;
    if (!url || typeof snippet !== 'string' || !snippet.trim()) return [];
    return [{ title: String(result.title ?? '').slice(0, 180), url, snippet: snippet.slice(0, 600), date: result.date ?? null }];
  });
}

async function searchWithProvider(provider, token, body) {
  try {
    const response = await fetch(provider, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(6_000),
    });
    if (!response.ok) {
      console.warn('Web search failed:', new URL(provider).hostname, response.status);
      return [];
    }
    return resultsWithLinks((await response.json()).results);
  } catch (error) {
    console.warn('Web search unavailable:', new URL(provider).hostname, error.name);
    return [];
  }
}

async function searchWeb(query, { deepSeekKey, tavilyKey, domain } = {}) {
  const clean = query.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  if (tavilyKey) {
    const results = await searchWithProvider('https://api.tavily.com/search', tavilyKey, {
      query: clean.slice(0, 350),
      search_depth: 'basic',
      max_results: 5,
      ...(domain ? { include_domains: [domain] } : {}),
    });
    if (results.length) return results;
  }
  if (!deepSeekKey) return [];
  const scoped = domain ? `site:${domain} ${clean}` : clean;
  return searchWithProvider('https://api.deepseek.com/v1/tools/search', deepSeekKey, {
    query: Array.from(scoped).slice(0, 128).join(''),
    count: 5,
  });
}

function toolSources(message) {
  const calls = (message?.server_tool_calls ?? []).flatMap(({ calls: stepCalls }) => stepCalls ?? []);
  const pages = calls.filter(({ status }) => status === 'completed').map(({ page }) => page?.url);
  const citations = (message?.annotations ?? []).map(({ url_citation: citation }) => citation?.url);
  const results = calls.flatMap(({ sources }) => (sources ?? []).map(({ url }) => url));
  return { pages, citations, results };
}

module.exports = { searchWeb, toolSources, validWebUrl };
