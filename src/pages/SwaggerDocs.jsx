import { useState, useMemo } from 'react';
import {
  ChevronDown,
  Lock,
  Search,
  ExternalLink,
  Copy,
  Check,
  Server,
} from 'lucide-react';
import openapiSpec from '../../backend/swagger/openapi.json';
import { SectionHeading } from '../components/ui/SectionHeading.jsx';
import { Card } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';

const METHOD_STYLES = {
  get: 'bg-sky-600 text-white',
  post: 'bg-emerald-600 text-white',
  patch: 'bg-amber-600 text-white',
  delete: 'bg-rose-600 text-white',
};

export function SwaggerDocs() {
  const [search, setSearch] = useState('');
  const [selectedTag, setSelectedTag] = useState('الكل');
  const [openKey, setOpenKey] = useState('post:/api/auth/login');
  const [copiedId, setCopiedId] = useState(null);

  const endpoints = useMemo(() => {
    const list = [];
    Object.entries(openapiSpec.paths || {}).forEach(([path, methods]) => {
      Object.entries(methods).forEach(([method, op]) => {
        list.push({
          key: `${method}:${path}`,
          method,
          path,
          tag: op.tags?.[0] || 'General',
          summary: op.summary || '',
          security: Boolean(op.security?.length),
          parameters: op.parameters || [],
          requestBody: op.requestBody || null,
          responses: op.responses || {},
        });
      });
    });
    return list;
  }, []);

  const tags = useMemo(
    () => ['الكل', ...Array.from(new Set(endpoints.map((e) => e.tag)))],
    [endpoints]
  );

  const filtered = endpoints.filter((ep) => {
    const matchesTag = selectedTag === 'الكل' || ep.tag === selectedTag;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      ep.path.toLowerCase().includes(q) ||
      ep.summary.toLowerCase().includes(q) ||
      ep.method.toLowerCase().includes(q);
    return matchesTag && matchesSearch;
  });

  const resolveSchema = (schema) => {
    if (!schema) return null;
    if (schema.$ref) {
      const refName = schema.$ref.split('/').pop();
      return openapiSpec.components?.schemas?.[refName] || schema;
    }
    return schema;
  };

  const handleCopy = (text, id) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <section className="py-10 sm:py-14 bg-brand-cream min-h-screen">
      <div className="container-app space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            eyebrow="OpenAPI 3.0.3"
            title={openapiSpec.info.title}
            subtitle={openapiSpec.info.description}
            className="mb-0"
          />

          <a
            href="http://localhost:5000/api-docs"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-brand-primary px-4 py-2.5 text-xs font-extrabold text-brand-textLight hover:bg-brand-primaryHover transition-colors"
          >
            <Server className="w-4 h-4" />
            <span>فتح Swagger UI على الباك اند (5000)</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Search & Tags */}
        <Card className="p-4 space-y-3">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-brand-muted absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث بالمسار (مثال: /api/orders) أو الوصف..."
              className="w-full h-10 pr-9 pl-3 rounded-lg border border-brand-border bg-brand-cream/40 text-sm text-brand-dark focus:outline-none focus:border-brand-primary"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag)}
                className={`px-3 py-1.5 rounded-pill text-xs font-bold border transition-colors cursor-pointer ${
                  selectedTag === tag
                    ? 'bg-brand-dark text-brand-textLight border-brand-dark'
                    : 'bg-brand-surface text-brand-dark border-brand-border hover:border-brand-primary'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </Card>

        {/* Endpoints List */}
        <div className="space-y-3">
          {filtered.map((ep) => {
            const isOpen = openKey === ep.key;
            const reqContent =
              ep.requestBody?.content?.['application/json'] ||
              ep.requestBody?.content?.['multipart/form-data'];
            const reqExample =
              reqContent?.example || resolveSchema(reqContent?.schema);

            return (
              <Card key={ep.key} className="overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenKey(isOpen ? null : ep.key)}
                  className="w-full p-4 flex flex-wrap items-center justify-between gap-3 text-right hover:bg-brand-cream/40 transition-colors cursor-pointer"
                >
                  <div className="flex flex-wrap items-center gap-3 min-w-0">
                    <span
                      className={`px-2.5 py-1 rounded-md text-xs font-extrabold uppercase min-w-[68px] text-center ${
                        METHOD_STYLES[ep.method] || 'bg-brand-dark text-white'
                      }`}
                    >
                      {ep.method}
                    </span>
                    <code
                      dir="ltr"
                      className="text-sm font-extrabold text-brand-dark"
                    >
                      {ep.path}
                    </code>
                    <span className="text-xs font-bold text-brand-muted">
                      {ep.summary}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge variant="neutral">{ep.tag}</Badge>
                    {ep.security && (
                      <span
                        title="يتطلب JWT Bearer Token"
                        className="p-1.5 rounded-md bg-brand-cream text-brand-primary"
                      >
                        <Lock className="w-3.5 h-3.5" />
                      </span>
                    )}
                    <ChevronDown
                      className={`w-4 h-4 text-brand-muted transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </div>
                </button>

                {isOpen && (
                  <div className="p-4 sm:p-5 border-t border-brand-border bg-brand-cream/30 space-y-4 text-xs">
                    {ep.parameters.length > 0 && (
                      <div>
                        <h4 className="font-extrabold text-brand-dark mb-2">
                          Parameters (المعاملات)
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {ep.parameters.map((p, i) => (
                            <div
                              key={i}
                              className="p-2.5 rounded-lg bg-brand-surface border border-brand-border flex items-center justify-between"
                            >
                              <code dir="ltr" className="font-bold text-brand-primary">
                                {p.name}
                              </code>
                              <span className="text-brand-muted">
                                {p.in} · {p.schema?.type || 'string'}
                                {p.required ? ' (مطلوب)' : ''}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {reqExample && (
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <h4 className="font-extrabold text-brand-dark">
                            Request Body (الطلب)
                          </h4>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(
                                JSON.stringify(reqExample, null, 2),
                                `${ep.key}-req`
                              )
                            }
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-primary cursor-pointer"
                          >
                            {copiedId === `${ep.key}-req` ? (
                              <>
                                <Check className="w-3 h-3" />
                                <span>تم النسخ</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>نسخ JSON</span>
                              </>
                            )}
                          </button>
                        </div>
                        <pre
                          dir="ltr"
                          className="p-3 rounded-lg bg-brand-dark text-brand-textLight overflow-x-auto text-[11px] leading-relaxed"
                        >
                          {JSON.stringify(reqExample, null, 2)}
                        </pre>
                      </div>
                    )}

                    <div>
                      <h4 className="font-extrabold text-brand-dark mb-2">
                        Responses (الردود)
                      </h4>
                      <div className="space-y-2">
                        {Object.entries(ep.responses).map(([code, resp]) => {
                          const example = resp.content?.['application/json']?.example;
                          return (
                            <div
                              key={code}
                              className="p-3 rounded-lg bg-brand-surface border border-brand-border space-y-2"
                            >
                              <div className="flex items-center gap-2">
                                <Badge
                                  variant={
                                    code.startsWith('2')
                                      ? 'success'
                                      : code.startsWith('4')
                                      ? 'danger'
                                      : 'neutral'
                                  }
                                >
                                  {code}
                                </Badge>
                                <span className="font-bold text-brand-dark">
                                  {resp.description}
                                </span>
                              </div>
                              {example && (
                                <pre
                                  dir="ltr"
                                  className="p-2.5 rounded-md bg-brand-dark text-brand-textLight overflow-x-auto text-[11px]"
                                >
                                  {JSON.stringify(example, null, 2)}
                                </pre>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default SwaggerDocs;
