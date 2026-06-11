import { useState, useMemo, useCallback } from 'react';
import { Header } from './components/Header';
import { extractLinks, groupByDomain } from './lib/extractor';

const sampleText = [
  "# 项目资源",
  "",
  "## 官方文档",
  "- React 官网: https://react.dev",
  "- TypeScript 文档: https://www.typescriptlang.org",
  "- Vite 文档: https://vitejs.dev",
  "",
  "## GitHub 仓库",
  "- [React](https://github.com/facebook/react)",
  "- [TypeScript](https://github.com/microsoft/TypeScript)",
  "- [Vite](https://github.com/vitejs/vite)",
  "",
  "## 联系方式",
  "- 邮箱: developer@example.com",
  "- 技术支持: support@company.org",
  "",
  "## 参考链接",
  '<a href="https://tailwindcss.com">Tailwind CSS</a>',
  '<a href="https://github.com">GitHub</a>',
  "",
  "更多信息请访问 https://docs.example.com/api/v2 或联系 admin@test.io"
].join("\n");

function App() {
  const [text, setText] = useState(sampleText);
  const [filter, setFilter] = useState('');
  const [groupBy, setGroupBy] = useState(false);

  const links = useMemo(() => extractLinks(text), [text]);

  const filteredLinks = useMemo(() => {
    if (!filter.trim()) return links;
    const q = filter.toLowerCase();
    return links.filter(l =>
      l.url.toLowerCase().includes(q) ||
      l.text.toLowerCase().includes(q) ||
      (l.domain && l.domain.toLowerCase().includes(q))
    );
  }, [links, filter]);

  const grouped = useMemo(() => {
    if (!groupBy) return null;
    return groupByDomain(filteredLinks);
  }, [filteredLinks, groupBy]);

  const stats = useMemo(() => {
    const domains = new Set(links.filter(l => l.domain).map(l => l.domain));
    const types = { url: 0, email: 0, markdown: 0, html: 0 };
    links.forEach(l => types[l.type]++);
    return { total: links.length, domains: domains.size, types };
  }, [links]);

  const handleCopyAll = useCallback(async () => {
    const urls = filteredLinks.map(l => l.url).join(String.fromCharCode(10));
    try { await navigator.clipboard.writeText(urls); } catch {}
  }, [filteredLinks]);

  const handleCopyOne = useCallback(async (url: string) => {
    try { await navigator.clipboard.writeText(url); } catch {}
  }, []);

  return (
    <div className="min-h-screen bg-dark-50 dark:bg-dark-950">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-primary-400 via-accent-400 to-primary-400 bg-clip-text text-transparent mb-3">链接提取器</h2>
          <p className="text-dark-500 dark:text-dark-400 max-w-xl mx-auto">从任意文本中提取 URL、邮箱、Markdown 链接</p>
        </div>

        {/* Stats */}
        <div className="glass-card p-4 sm:p-6 mb-6 animate-fade-in">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: '链接总数', value: stats.total },
              { label: '域名数', value: stats.domains },
              { label: 'URL', value: stats.types.url },
              { label: '邮箱', value: stats.types.email },
            ].map(s => (
              <div key={s.label} className="text-center">
                <p className="text-xs text-dark-400">{s.label}</p>
                <p className="text-2xl font-bold font-mono text-dark-800 dark:text-dark-200">{s.value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Input */}
          <div className="glass-card p-4 sm:p-6 animate-fade-in">
            <h3 className="text-sm font-medium text-dark-600 dark:text-dark-300 mb-3">输入文本</h3>
            <textarea value={text} onChange={(e) => setText(e.target.value)}
              placeholder="粘贴包含链接的文本..."
              className="w-full min-h-[300px] p-4 rounded-lg bg-dark-50 dark:bg-dark-900 border border-dark-200 dark:border-dark-700 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none resize-y font-mono text-sm leading-relaxed text-dark-800 dark:text-dark-200 placeholder-dark-400 transition-all"
              spellCheck={false} />
          </div>

          {/* Results */}
          <div className="glass-card p-4 sm:p-6 animate-fade-in">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium text-dark-600 dark:text-dark-300">提取结果</h3>
              <div className="flex items-center gap-2">
                <button onClick={() => setGroupBy(!groupBy)}
                  className={`px-2 py-1 text-xs rounded ${groupBy ? 'bg-primary-500 text-white' : 'bg-dark-100 dark:bg-dark-800 text-dark-600 dark:text-dark-300'}`}>
                  按域名分组
                </button>
                {filteredLinks.length > 0 && (
                  <button onClick={handleCopyAll} className="px-2 py-1 text-xs rounded bg-primary-500 text-white">复制全部</button>
                )}
              </div>
            </div>

            {/* Filter */}
            <div className="mb-3">
              <input type="text" value={filter} onChange={(e) => setFilter(e.target.value)}
                placeholder="筛选链接..."
                className="w-full px-3 py-2 rounded-lg bg-dark-50 dark:bg-dark-900 border border-dark-200 dark:border-dark-700 focus:border-primary-500 outline-none text-xs text-dark-800 dark:text-dark-200 transition-all" />
            </div>

            {/* Links list */}
            <div className="space-y-2 max-h-[350px] overflow-y-auto">
              {filteredLinks.length === 0 ? (
                <div className="flex items-center justify-center h-24 text-dark-400">
                  <p className="text-sm">未找到链接</p>
                </div>
              ) : grouped ? (
                Array.from(grouped.entries()).map(([domain, domainLinks]) => (
                  <div key={domain}>
                    <p className="text-xs font-medium text-primary-500 mb-1">{domain}</p>
                    {domainLinks.map((link, i) => (
                      <div key={i} className="flex items-center gap-2 p-2 rounded-lg bg-dark-50 dark:bg-dark-900 mb-1">
                        <span className="px-1.5 py-0.5 text-[10px] rounded bg-dark-200 dark:bg-dark-700 text-dark-500">{link.type}</span>
                        <a href={link.url} target="_blank" rel="noopener noreferrer"
                          className="flex-1 text-xs text-primary-600 dark:text-primary-400 hover:underline truncate">{link.text}</a>
                        <button onClick={() => handleCopyOne(link.url)} className="text-dark-400 hover:text-primary-500 text-xs">复制</button>
                      </div>
                    ))}
                  </div>
                ))
              ) : (
                filteredLinks.map((link, i) => (
                  <div key={i} className="flex items-center gap-2 p-2 rounded-lg bg-dark-50 dark:bg-dark-900">
                    <span className="px-1.5 py-0.5 text-[10px] rounded bg-dark-200 dark:bg-dark-700 text-dark-500">{link.type}</span>
                    <div className="flex-1 min-w-0">
                      <a href={link.url} target="_blank" rel="noopener noreferrer"
                        className="text-xs text-primary-600 dark:text-primary-400 hover:underline truncate block">{link.text}</a>
                      {link.domain && <p className="text-[10px] text-dark-400">{link.domain}</p>}
                    </div>
                    <button onClick={() => handleCopyOne(link.url)} className="text-dark-400 hover:text-primary-500 text-xs">复制</button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <footer className="text-center py-8 border-t border-dark-200 dark:border-dark-800">
          <p className="text-xs text-dark-400 dark:text-dark-500">
            LinkExtract — 链接提取器 · 数据在浏览器本地处理 ·{' '}
            <a href="https://github.com/watermelontip/link-extract" target="_blank" rel="noopener noreferrer" className="text-primary-500 hover:text-primary-400 transition-colors">GitHub</a>
          </p>
        </footer>
      </main>
    </div>
  );
}
export default App;