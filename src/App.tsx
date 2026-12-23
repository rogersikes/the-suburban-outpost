/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { Header } from './components/Header';
import { BlogHome } from './components/BlogHome';
import { initAnalytics, trackPageView } from './analytics';
import {
  Article,
  KeywordOpportunity,
  GSCData,
  GA4Data,
  AutomationConfig,
  AutomationLog,
  PipelineMetrics
} from './types';
import { parsePath, updatePageMeta, REVERSE_CATEGORY_MAP, POLICY_META, PolicySlug } from './routing';

// Code-split route views, modals, and admin console out of the initial homepage bundle
const ArticleView = React.lazy(() =>
  import('./components/ArticleView').then((m) => ({ default: m.ArticleView }))
);
const CalculatorsPage = React.lazy(() =>
  import('./components/CalculatorsPage').then((m) => ({ default: m.CalculatorsPage }))
);
const PolicyPage = React.lazy(() =>
  import('./components/PolicyPage').then((m) => ({ default: m.PolicyPage }))
);
const RebateCalculatorModal = React.lazy(() =>
  import('./components/RebateCalculatorModal').then((m) => ({ default: m.RebateCalculatorModal }))
);
const EngineConsole = React.lazy(() =>
  import('./components/EngineConsole').then((m) => ({ default: m.EngineConsole }))
);
const AdminLogin = React.lazy(() =>
  import('./components/AdminLogin').then((m) => ({ default: m.AdminLogin }))
);
const AnalyticsModal = React.lazy(() =>
  import('./components/AnalyticsModal').then((m) => ({ default: m.AnalyticsModal }))
);

function dedupeArticlesBySlug(list: Article[]): Article[] {
  const seen = new Set<string>();
  const unique: Article[] = [];
  for (const item of list) {
    if (item && item.slug && !seen.has(item.slug)) {
      seen.add(item.slug);
      unique.push(item);
    }
  }
  return unique;
}

function getInitialArticles(preloadedArticle: Article | null): Article[] {
  if (typeof window !== 'undefined' && Array.isArray((window as any).__INITIAL_ARTICLES__)) {
    const initialList = dedupeArticlesBySlug((window as any).__INITIAL_ARTICLES__ as Article[]);
    if (preloadedArticle && !initialList.some((a) => a.slug === preloadedArticle.slug)) {
      return [preloadedArticle, ...initialList];
    }
    return initialList;
  }
  return preloadedArticle ? [preloadedArticle] : [];
}

export default function App() {
  const initialRoute =
    typeof window !== 'undefined'
      ? parsePath(window.location.pathname)
      : { view: 'reader' as const, articleSlug: null, category: 'All Dispatches', modal: null };

  const preloadedArticle =
    typeof window !== 'undefined' && (window as any).__INITIAL_ARTICLE__
      ? ((window as any).__INITIAL_ARTICLE__ as Article)
      : null;

  const [currentView, setCurrentView] = useState<'reader' | 'calculators' | 'console'>(initialRoute.view);
  const [activeCategory, setActiveCategory] = useState<string>(initialRoute.category);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(preloadedArticle);
  const [pendingSlug, setPendingSlug] = useState<string | null>(
    preloadedArticle && initialRoute.articleSlug && preloadedArticle.slug === initialRoute.articleSlug
      ? null
      : initialRoute.articleSlug
  );
  const [activePolicy, setActivePolicy] = useState<PolicySlug | null>(initialRoute.modal);
  const [showAnalyticsModal, setShowAnalyticsModal] = useState<boolean>(false);
  const [showRebateModal, setShowRebateModal] = useState<boolean>(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    try {
      return typeof window !== 'undefined' && !!sessionStorage.getItem('outpost_admin_token');
    } catch {
      return false;
    }
  });
  const [adminUser, setAdminUser] = useState<string>(() => {
    try {
      return (typeof window !== 'undefined' && sessionStorage.getItem('outpost_admin_user')) || 'admin';
    } catch {
      return 'admin';
    }
  });

  const [articles, setArticles] = useState<Article[]>(() => getInitialArticles(preloadedArticle));
  const [keywords, setKeywords] = useState<KeywordOpportunity[]>([]);
  const [pipelineMetrics, setPipelineMetrics] = useState<PipelineMetrics>({
    totalKeywordClusters: 6,
    totalKeywordsDiscovered: 84,
    briefsPendingApproval: 54,
    briefsApproved: 30,
    totalPublishedArticles: 25,
    internalOutboundLinkClicks: 0
  });
  const [gscData, setGscData] = useState<GSCData | null>(null);
  const [ga4Data, setGa4Data] = useState<GA4Data | null>(null);
  const [automationConfig, setAutomationConfig] = useState<AutomationConfig>({
    autopilotEnabled: true,
    publishFrequency: '2 articles / week',
    targetWordCount: 2200,
    amazonTag: 'thesuburban0b-20',
    minSearchVolume: 2000,
    maxKeywordDifficulty: 45,
    includeAffiliateModules: true,
    includeFaqSchema: true,
    includeVisualDiagrams: true,
    adPlacements: {
      topBanner: true,
      inArticle: true,
      sidebar: true,
      stickyFooter: false
    }
  });
  const [automationLogs, setAutomationLogs] = useState<AutomationLog[]>([]);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generatingProgress, setGeneratingProgress] = useState<string>('');

  // Public-only article catalog refresh (only called when SSR feed wasn't hydrated)
  const loadPublicArticles = useCallback(async () => {
    try {
      const artRes = await fetch('/api/articles');
      if (artRes.ok) {
        const artData = await artRes.json();
        if (Array.isArray(artData.articles) && artData.articles.length > 0) {
          setArticles(dedupeArticlesBySlug(artData.articles));
        }
      }
    } catch (err) {
      console.warn('Public article refresh skipped, retaining SSR state', err);
    }
  }, []);

  // On-demand single article loader (~8 KB instead of 250 KB full vault)
  const fetchArticleBySlug = useCallback(async (slugToFetch: string): Promise<Article | null> => {
    try {
      const res = await fetch(`/api/articles/${encodeURIComponent(slugToFetch)}`);
      if (res.ok) {
        const fullArticle = (await res.json()) as Article;
        if (fullArticle && fullArticle.slug) {
          setArticles((prev) => {
            const exists = prev.some((a) => a.slug === fullArticle.slug);
            return exists
              ? prev.map((a) => (a.slug === fullArticle.slug ? fullArticle : a))
              : [fullArticle, ...prev];
          });
          return fullArticle;
        }
      }
    } catch (err) {
      console.warn('Single article fetch failed', err);
    }
    return null;
  }, []);

  // Admin-only telemetry, keyword, GSC, GA4, and automation data fetch (P0.2)
  const loadAdminData = useCallback(async () => {
    try {
      const [artRes, kwRes, gscRes, ga4Res, autoRes, pipeRes] = await Promise.all([
        fetch('/api/articles'),
        fetch('/api/dataforseo/keywords'),
        fetch('/api/analytics/gsc'),
        fetch('/api/analytics/ga4'),
        fetch('/api/automation/status'),
        fetch('/api/analytics/pipeline')
      ]);

      if (artRes.ok) {
        const artData = await artRes.json();
        if (Array.isArray(artData.articles) && artData.articles.length > 0) {
          setArticles(dedupeArticlesBySlug(artData.articles));
        }
      }
      if (kwRes.ok) {
        const kwData = await kwRes.json();
        setKeywords(kwData.keywords || []);
      }
      if (gscRes.ok) {
        const gsc = await gscRes.json();
        setGscData(gsc);
      }
      if (ga4Res.ok) {
        const ga4 = await ga4Res.json();
        setGa4Data(ga4);
      }
      if (autoRes.ok) {
        const auto = await autoRes.json();
        if (auto.config) setAutomationConfig(auto.config);
        if (auto.logs) setAutomationLogs(auto.logs);
      }
      if (pipeRes.ok) {
        const pipe = await pipeRes.json();
        if (pipe.metrics) setPipelineMetrics(pipe.metrics);
      }
    } catch (err) {
      console.warn('Admin API load fallback', err);
    }
  }, []);

  // Public mount effect: skip redundant /api/articles fetch when SSR already hydrated the feed
  useEffect(() => {
    const hasHydratedFeed =
      typeof window !== 'undefined' && Array.isArray((window as any).__INITIAL_ARTICLES__) && (window as any).__INITIAL_ARTICLES__.length > 0;
    const hasHydratedSingle =
      typeof window !== 'undefined' && Boolean((window as any).__INITIAL_ARTICLE__);
    if (!hasHydratedFeed && !hasHydratedSingle) {
      loadPublicArticles();
    }
    initAnalytics();
    trackPageView(document.title || 'The Suburban Outpost | Suburban Off-Grid Living & Self-Reliance Guides', window.location.pathname || '/');

    const handleOpenRebate = () => setShowRebateModal(true);
    window.addEventListener('open-rebate-calculator', handleOpenRebate);

    return () => {
      window.removeEventListener('open-rebate-calculator', handleOpenRebate);
    };
  }, [loadPublicArticles]);

  // Admin-only data fetch and 20-second status polling (strictly gated behind console + admin auth)
  useEffect(() => {
    if (currentView !== 'console' || !isAdminAuthenticated) return;

    loadAdminData();

    const syncInterval = setInterval(() => {
      fetch('/api/automation/status')
        .then((res) => (res.ok ? res.json() : null))
        .then((auto) => {
          if (auto) {
            if (auto.config) setAutomationConfig(auto.config);
            if (auto.logs) setAutomationLogs(auto.logs);
          }
        })
        .catch(() => {});
    }, 20000);

    return () => {
      clearInterval(syncInterval);
    };
  }, [currentView, isAdminAuthenticated, loadAdminData]);

  // Handle Autopilot Toggle
  const handleToggleAutopilot = async () => {
    try {
      const res = await fetch('/api/automation/toggle-autopilot', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setAutomationConfig((prev) => ({ ...prev, autopilotEnabled: data.autopilotEnabled }));
        loadAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Article Generation via Gemini
  const handleGenerateArticle = async (
    keyword: string,
    category: string,
    intent: string,
    amazonProducts?: any[]
  ) => {
    setIsGenerating(true);
    setGeneratingProgress(`1/4: Analyzing SERP intent & competitors for "${keyword}"...`);

    const timer1 = setTimeout(() => {
      setGeneratingProgress(`2/4: Gemini synthesizing 2,200+ word technical guide & equations...`);
    }, 1200);

    const timer2 = setTimeout(() => {
      setGeneratingProgress(`3/4: Embedding Amazon affiliate ASIN cards, specs & technical schematics...`);
    }, 2400);

    const timer3 = setTimeout(() => {
      setGeneratingProgress(`4/4: Weaving internal link graph & compiling Schema.org JSON-LD...`);
    }, 3600);

    try {
      const res = await fetch('/api/gemini/generate-article', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          keyword,
          category,
          targetIntent: intent,
          amazonProducts
        })
      });

      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);

      if (res.ok) {
        const data = await res.json();
        if (data.article) {
          setArticles((prev) => [data.article, ...prev]);
          setSelectedArticle(data.article);
          setCurrentView('reader');
        }
        await loadAdminData();
      }
    } catch (err) {
      console.error('Generation failed:', err);
    } finally {
      setIsGenerating(false);
      setGeneratingProgress('');
    }
  };

  // Handle Ingest Keywords
  const handleIngestKeywords = async (newKeywords: any[]) => {
    try {
      const res = await fetch('/api/ingest/keywords', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keywords: newKeywords })
      });
      if (res.ok) {
        await loadAdminData();
      }
    } catch (err) {
      console.error('Keyword ingestion failed', err);
    }
  };

  // Handle Ingest GSC queries
  const handleIngestGsc = async (queries: any[]) => {
    try {
      const res = await fetch('/api/ingest/gsc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ queries })
      });
      if (res.ok) {
        await loadAdminData();
      }
    } catch (err) {
      console.error('GSC ingestion failed', err);
    }
  };

  // Handle High-Rate Batch Generation
  const handleBatchGenerate = async (count: number) => {
    setIsGenerating(true);
    setGeneratingProgress(`Running High-Rate Autonomous Batch: Generating ${count} guides from DataForSEO & GSC keyword gaps...`);
    try {
      const res = await fetch('/api/automation/batch-generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ count })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.articles && data.articles.length > 0) {
          setArticles((prev) => {
            const seen = new Set<string>();
            const merged: Article[] = [];
            for (const item of [...data.articles, ...prev]) {
              if (item && item.slug && !seen.has(item.slug)) {
                seen.add(item.slug);
                merged.push(item);
              }
            }
            return merged;
          });
        }
        await loadAdminData();
      }
    } catch (err) {
      console.error('Batch generate failed', err);
    } finally {
      setIsGenerating(false);
      setGeneratingProgress('');
    }
  };

  // Handle Trigger Single Auto-Write
  const handleTriggerSingle = async () => {
    setIsGenerating(true);
    setGeneratingProgress('Auto-Writer Active: Picking next high-opportunity keyword from vault and publishing complete guide...');
    try {
      const res = await fetch('/api/automation/trigger-single', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      if (res.ok) {
        const data = await res.json();
        if (data.article) {
          setArticles((prev) => [data.article, ...prev.filter((a) => a.slug !== data.article.slug)]);
        }
        await loadAdminData();
      }
    } catch (err) {
      console.error('Trigger single failed:', err);
    } finally {
      setIsGenerating(false);
      setGeneratingProgress('');
    }
  };

  // Resolve pending article slug via lightweight single-article endpoint, honoring any 301 redirects (P1.5)
  useEffect(() => {
    if (!pendingSlug) return;
    let cancelled = false;

    const directMatch = articles.find((a) => a.slug === pendingSlug && a.contentMarkdown);
    if (directMatch) {
      setSelectedArticle(directMatch);
      setPendingSlug(null);
      return;
    }

    (async () => {
      const fetched = await fetchArticleBySlug(pendingSlug);
      if (cancelled) return;
      if (fetched) {
        setSelectedArticle(fetched);
        setPendingSlug(null);
        return;
      }

      try {
        const res = await fetch('/api/redirects');
        if (!res.ok) return;
        const data = await res.json();
        const rule = (data.redirects || []).find((r: any) => r.sourceSlug === pendingSlug);
        if (rule && rule.targetSlug) {
          if (typeof window !== 'undefined') {
            window.history.replaceState(null, '', `/articles/${rule.targetSlug}`);
          }
          const redirected = await fetchArticleBySlug(rule.targetSlug);
          if (!cancelled && redirected) {
            setSelectedArticle(redirected);
            setPendingSlug(null);
          }
        }
      } catch {
        // Ignore redirect lookup errors
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [articles, pendingSlug, fetchArticleBySlug]);

  // Handle URL change & navigation
  const navigateTo = (path: string, options: { replace?: boolean } = {}) => {
    if (typeof window !== 'undefined') {
      if (window.location.pathname !== path) {
        if (options.replace) {
          window.history.replaceState(null, '', path);
        } else {
          window.history.pushState(null, '', path);
        }
      }
      const route = parsePath(path);
      setCurrentView(route.view);
      setActivePolicy(route.modal);
      if (route.articleSlug) {
        const slugToCheck = route.articleSlug;
        const localArt = articles.find((a) => a.slug === slugToCheck && a.contentMarkdown);
        if (localArt) {
          setSelectedArticle(localArt);
          setPendingSlug(null);
        } else {
          setPendingSlug(slugToCheck);
        }
      } else {
        setSelectedArticle(null);
        setPendingSlug(null);
        setActiveCategory(route.category);
        if (route.view === 'reader' && !route.modal && articles.length <= 1) {
          loadPublicArticles();
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const navigateToArticle = (art: Article) => {
    navigateTo(`/articles/${art.slug}`);
    trackPageView(art.title, `/articles/${art.slug}`);
  };

  const navigateToCategory = (catName: string) => {
    const path = REVERSE_CATEGORY_MAP[catName] || '/';
    navigateTo(path);
    trackPageView(`${catName} Field Guides | The Suburban Outpost`, path);
  };

  const navigateToHome = () => {
    navigateTo('/');
    trackPageView('The Suburban Outpost | Suburban Off-Grid Living & Self-Reliance Guides', '/');
  };

  const navigateToCalculators = () => {
    navigateTo('/calculators');
    trackPageView('Off-Grid Solar, Battery & Rainwater Calculators | The Suburban Outpost', '/calculators');
  };

  const navigateToAdmin = () => {
    navigateTo('/admin');
    trackPageView('Restricted Administration | The Suburban Outpost', '/admin');
  };

  const navigateToPolicy = (policy: PolicySlug | null) => {
    if (policy) {
      navigateTo(`/${policy}`);
      trackPageView(POLICY_META[policy].title, `/${policy}`);
    } else {
      navigateToHome();
    }
  };

  // Browser Back/Forward history navigation listener
  useEffect(() => {
    const onPopState = () => {
      const route = parsePath(window.location.pathname);
      setCurrentView(route.view);
      setActivePolicy(route.modal);
      if (route.articleSlug) {
        const art = articles.find((a) => a.slug === route.articleSlug && a.contentMarkdown);
        if (art) {
          setSelectedArticle(art);
          setPendingSlug(null);
        } else {
          setPendingSlug(route.articleSlug);
        }
      } else {
        setSelectedArticle(null);
        setPendingSlug(null);
        setActiveCategory(route.category);
        if (route.view === 'reader' && !route.modal && articles.length <= 1) {
          loadPublicArticles();
        }
      }
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [articles, loadPublicArticles]);

  // Synchronize document title, meta tags, and canonical links (verbatim parity with Express SSR)
  useEffect(() => {
    if (currentView === 'console') {
      updatePageMeta({
        title: 'Restricted Administration | The Suburban Outpost',
        description: 'Restricted administrative terminal.',
        urlPath: '/admin',
        noindex: true
      });
    } else if (currentView === 'calculators') {
      updatePageMeta({
        title: 'Off-Grid Solar, Battery & Rainwater Calculators | The Suburban Outpost',
        description:
          'Interactive sizing calculators for residential 48V LiFePO4 battery storage, rooftop rainwater harvesting & first-flush diverters, and NEC 702 transfer switches.',
        urlPath: '/calculators'
      });
    } else if (activePolicy) {
      const meta = POLICY_META[activePolicy];
      updatePageMeta({
        title: meta.title,
        description: meta.description,
        urlPath: `/${activePolicy}`
      });
    } else if (selectedArticle) {
      updatePageMeta({
        title: `${selectedArticle.title} | The Suburban Outpost`,
        description: selectedArticle.metaDescription || selectedArticle.summary || selectedArticle.subtitle,
        urlPath: `/articles/${selectedArticle.slug}`,
        image: selectedArticle.featuredImage,
        type: 'article'
      });
    } else if (activeCategory && activeCategory !== 'All Dispatches') {
      const catPath = REVERSE_CATEGORY_MAP[activeCategory] || '/';
      updatePageMeta({
        title: `${activeCategory} Field Guides | The Suburban Outpost`,
        description: `Practical guides and residential blueprints for ${activeCategory} in suburban lots and urban fringe homesteads.`,
        urlPath: catPath
      });
    } else {
      updatePageMeta({
        title: 'The Suburban Outpost | Suburban Off-Grid Living & Self-Reliance Guides',
        description:
          'Practical residential self-reliance guides: quiet solar power storage, stealth rainwater catchment, clean-burn wood heat, and off-grid engineering calculators for suburban homes.',
        urlPath: '/'
      });
    }
  }, [currentView, selectedArticle, activeCategory, activePolicy]);

  // Keyboard shortcut for site owner: Ctrl + Shift + A (or Cmd + Shift + A)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        if (currentView === 'console') {
          navigateToHome();
        } else {
          navigateToAdmin();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentView]);

  // Navigate to article by slug from internal link
  const handleNavigateSlug = (slug: string) => {
    navigateTo(`/articles/${slug}`);
  };

  return (
    <div className="min-h-screen bg-stone-950 font-sans selection:bg-amber-600 selection:text-white">
      {/* Top Header */}
      <Header
        currentView={currentView}
        setCurrentView={(view) => {
          if (view === 'console') {
            navigateToAdmin();
          } else if (view === 'calculators') {
            navigateToCalculators();
          } else {
            navigateToHome();
          }
        }}
        activeCategory={activeCategory}
        setActiveCategory={(cat) => {
          navigateToCategory(cat);
        }}
        onSearch={setSearchQuery}
        searchQuery={searchQuery}
        autopilotActive={automationConfig.autopilotEnabled}
        totalArticles={articles.length}
      />

      {/* Main View Router */}
      <main>
        {currentView === 'calculators' ? (
          <Suspense
            fallback={
              <div className="min-h-[60vh] flex items-center justify-center text-stone-400 font-mono text-sm">
                Loading engineering calculators...
              </div>
            }
          >
            <CalculatorsPage
              onNavigateSlug={handleNavigateSlug}
              onOpenRebateModal={() => setShowRebateModal(true)}
            />
          </Suspense>
        ) : currentView === 'console' ? (
          <Suspense
            fallback={
              <div className="min-h-[60vh] flex items-center justify-center text-stone-400 font-mono text-sm">
                Loading administration module...
              </div>
            }
          >
            {!isAdminAuthenticated ? (
              <AdminLogin
                onSuccess={(_token, user) => {
                  setIsAdminAuthenticated(true);
                  setAdminUser(user);
                }}
                onCancel={navigateToHome}
              />
            ) : (
              <EngineConsole
                keywords={keywords}
                pipelineMetrics={pipelineMetrics}
                gscData={
                  gscData || {
                    domain: 'thesuburbanoutpost.com',
                    dateRange: 'Internal Pipeline Mode',
                    metrics: { totalClicks: 0, totalImpressions: 0, avgCtr: 0, avgPosition: 0 },
                    topQueries: [],
                    pageOpportunities: []
                  }
                }
                ga4Data={
                  ga4Data || {
                    activeUsers28d: 0,
                    sessions: 0,
                    engagedSessions: 0,
                    avgEngagementTime: '0s',
                    bounceRate: '0%',
                    affiliateClicks: pipelineMetrics.internalOutboundLinkClicks,
                    estimatedAffiliateRev: '$0.00',
                    estimatedAdSenseRev: '$0.00',
                    topCategories: []
                  }
                }
                automationConfig={automationConfig}
                automationLogs={automationLogs}
                articles={articles}
                onToggleAutopilot={handleToggleAutopilot}
                onGenerateArticle={handleGenerateArticle}
                onSelectArticle={(art) => {
                  navigateToArticle(art);
                }}
                onIngestKeywords={handleIngestKeywords}
                onIngestGsc={handleIngestGsc}
                onBatchGenerate={handleBatchGenerate}
                onTriggerSingle={handleTriggerSingle}
                onOpenAnalyticsSetup={() => setShowAnalyticsModal(true)}
                adminUser={adminUser}
                onRefreshData={loadAdminData}
                onLogout={() => {
                  sessionStorage.removeItem('outpost_admin_token');
                  sessionStorage.removeItem('outpost_admin_user');
                  setIsAdminAuthenticated(false);
                  navigateToHome();
                }}
                isGenerating={isGenerating}
                generatingProgress={generatingProgress}
              />
            )}
          </Suspense>
        ) : activePolicy ? (
          <Suspense
            fallback={
              <div className="min-h-[60vh] flex items-center justify-center text-stone-400 font-mono text-sm">
                Loading publication policy...
              </div>
            }
          >
            <PolicyPage
              page={activePolicy}
              onNavigateHome={navigateToHome}
              onNavigateCalculators={navigateToCalculators}
              onNavigatePolicy={(slug) => navigateToPolicy(slug)}
            />
          </Suspense>
        ) : selectedArticle ? (
          <Suspense
            fallback={
              <div className="min-h-[60vh] flex items-center justify-center text-stone-400 font-mono text-sm">
                Loading field dispatch...
              </div>
            }
          >
            <ArticleView
              article={selectedArticle}
              onBack={navigateToHome}
              onNavigateSlug={handleNavigateSlug}
              onSelectCategory={(cat) => navigateToCategory(cat)}
            />
          </Suspense>
        ) : (
          <BlogHome
            articles={articles}
            onSelectArticle={navigateToArticle}
            selectedCategory={activeCategory}
            searchQuery={searchQuery}
            onResetCategory={() => navigateToCategory('All Dispatches')}
            onNavigatePolicy={(slug) => navigateToPolicy(slug)}
            amazonTag={automationConfig.amazonTag}
          />
        )}
      </main>

      {/* Public Editorial Footer (All 6 Categories + Calculators + Policy Pages) */}
      <footer className="bg-stone-900 border-t border-stone-800 text-stone-300 text-xs sm:text-base py-8 sm:py-12 px-3.5 sm:px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6 sm:gap-8">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  navigateToHome();
                }}
                className="font-serif font-extrabold text-stone-100 hover:text-amber-400 transition-colors text-lg sm:text-2xl tracking-tight"
              >
                THE SUBURBAN OUTPOST
              </a>
              <span className="text-[11px] sm:text-xs font-mono text-amber-500 font-semibold px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30">
                thesuburbanoutpost.com
              </span>
            </div>
            <p className="text-stone-300 mt-2 max-w-lg text-xs sm:text-base leading-relaxed">
              Engineering residential self-reliance: quiet solar power storage, stealth rainwater catchment, clean-burn wood heat, and practical off-grid solutions for suburban and urban fringe homes.
            </p>
          </div>

          <nav aria-label="Footer Category Links" className="flex flex-wrap items-center gap-3 sm:gap-5 text-xs sm:text-sm text-stone-200">
            <a
              href="/category/urban-and-fringe"
              onClick={(e) => {
                e.preventDefault();
                navigateToCategory('Urban & Fringe');
              }}
              className="hover:text-amber-400 transition-colors py-1"
            >
              Urban &amp; Fringe
            </a>
            <a
              href="/category/solar-and-power"
              onClick={(e) => {
                e.preventDefault();
                navigateToCategory('Solar & Power');
              }}
              className="hover:text-amber-400 transition-colors py-1"
            >
              Solar &amp; Power
            </a>
            <a
              href="/category/water-systems"
              onClick={(e) => {
                e.preventDefault();
                navigateToCategory('Water Systems');
              }}
              className="hover:text-amber-400 transition-colors py-1"
            >
              Water Systems
            </a>
            <a
              href="/category/heating-and-stoves"
              onClick={(e) => {
                e.preventDefault();
                navigateToCategory('Heating & Stoves');
              }}
              className="hover:text-amber-400 transition-colors py-1"
            >
              Heating &amp; Stoves
            </a>
            <a
              href="/category/sanitation"
              onClick={(e) => {
                e.preventDefault();
                navigateToCategory('Sanitation');
              }}
              className="hover:text-amber-400 transition-colors py-1"
            >
              Sanitation
            </a>
            <a
              href="/category/legal-and-codes"
              onClick={(e) => {
                e.preventDefault();
                navigateToCategory('Legal & Codes');
              }}
              className="hover:text-amber-400 transition-colors py-1"
            >
              Legal &amp; Codes
            </a>
            <a
              href="/calculators"
              onClick={(e) => {
                e.preventDefault();
                navigateToCalculators();
              }}
              className="text-amber-400 hover:text-amber-300 font-semibold transition-colors py-1"
            >
              Calculators
            </a>
          </nav>
        </div>

        {/* Amazon & Institutional Trust Links */}
        <div className="max-w-7xl mx-auto mt-6 pt-5 sm:pt-6 border-t border-stone-800/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 text-[11px] sm:text-xs font-mono text-stone-400">
          <nav aria-label="Institutional & Policy Links" className="flex flex-wrap items-center gap-2.5 sm:gap-4">
            <a
              href="/about"
              onClick={(e) => {
                e.preventDefault();
                navigateToPolicy('about');
              }}
              className="hover:text-amber-400 transition-colors underline"
            >
              About The Outpost
            </a>
            <span>&bull;</span>
            <a
              href="/editorial"
              onClick={(e) => {
                e.preventDefault();
                navigateToPolicy('editorial');
              }}
              className="hover:text-amber-400 transition-colors underline"
            >
              Editorial Standards
            </a>
            <span>&bull;</span>
            <a
              href="/affiliate"
              onClick={(e) => {
                e.preventDefault();
                navigateToPolicy('affiliate');
              }}
              className="hover:text-amber-400 transition-colors underline"
            >
              Affiliate Disclosure
            </a>
            <span>&bull;</span>
            <a
              href="/privacy"
              onClick={(e) => {
                e.preventDefault();
                navigateToPolicy('privacy');
              }}
              className="hover:text-amber-400 transition-colors underline"
            >
              Privacy Policy
            </a>
            <span>&bull;</span>
            <a
              href="/terms"
              onClick={(e) => {
                e.preventDefault();
                navigateToPolicy('terms');
              }}
              className="hover:text-amber-400 transition-colors underline"
            >
              Terms &amp; Disclaimers
            </a>
            <span>&bull;</span>
            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                navigateToPolicy('contact');
              }}
              className="hover:text-amber-400 transition-colors underline"
            >
              Contact Us
            </a>
          </nav>
          <span className="text-[11px] text-stone-300">
            Publisher: The Suburban Outpost Field Media Group
          </span>
        </div>

        <div className="max-w-7xl mx-auto mt-4 sm:mt-6 pt-3 sm:pt-4 border-t border-stone-800/80 text-[11px] sm:text-xs text-stone-300 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 sm:gap-3">
          <span>&copy; {new Date().getFullYear()} The Suburban Outpost. All rights reserved.</span>
          <span className="text-stone-300 text-left sm:text-right text-[11px]">
            The Suburban Outpost participates in the Amazon Services LLC Associates Program.
          </span>
        </div>
      </footer>

      {/* Lazy-loaded Analytics & Search Console Setup Modal (Admin-only) */}
      {showAnalyticsModal && (
        <Suspense fallback={null}>
          <AnalyticsModal isOpen={showAnalyticsModal} onClose={() => setShowAnalyticsModal(false)} />
        </Suspense>
      )}

      {/* Lazy-loaded 30% Clean Energy Credit & Rebate Calculator Modal */}
      {showRebateModal && (
        <Suspense fallback={null}>
          <RebateCalculatorModal
            isOpen={showRebateModal}
            onClose={() => setShowRebateModal(false)}
            amazonTag={automationConfig.amazonTag}
          />
        </Suspense>
      )}
    </div>
  );
}
