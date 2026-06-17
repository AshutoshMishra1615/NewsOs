import { prisma } from '@/lib/db';
import Link from 'next/link';
import { getDashboardStats } from '@/app/actions/analytics';

export default async function DashboardPage() {
  // Fetch real data from Prisma
  const stats = await getDashboardStats();

  const latestArticles = await prisma.article.findMany({
    orderBy: { createdAt: 'desc' },
    take: 4,
    include: { category: true }
  });

  const upcomingEditions = await prisma.edition.findMany({
    where: { status: 'DRAFT' },
    orderBy: { date: 'asc' },
    take: 2,
    include: { sections: true }
  });

  return (
    <main className="pt-[calc(theme(spacing.toolbar-height)+theme(spacing.canvas-margin))] md:pl-[calc(theme(spacing.sidebar-width)+theme(spacing.canvas-margin))] pr-canvas-margin pb-[calc(32px+theme(spacing.canvas-margin))] min-h-screen">
      <div className="mb-8">
        <h2 className="font-display-editorial text-[32px] text-primary">Overview</h2>
        <p className="font-body-main text-on-surface-variant">Your newsroom at a glance</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {/* Card 1 */}
        <div className="bg-surface p-4 rounded-lg border border-outline-variant shadow-sm flex flex-col">
          <div className="flex justify-between items-start mb-2">
            <span className="font-ui-label-bold text-ui-label-bold text-on-surface-variant uppercase tracking-wider">Total Articles</span>
            <span className="material-symbols-outlined text-secondary text-[20px]">edit_document</span>
          </div>
          <div className="flex items-end gap-2 mt-auto">
            <span className="font-headline-lg text-[32px] text-on-surface leading-none">{stats.totalArticles}</span>
            <span className="font-ui-label-sm text-ui-label-sm text-secondary bg-surface-container-low px-1 rounded mb-1">Lifetime</span>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-surface p-4 rounded-lg border border-outline-variant shadow-sm flex flex-col">
          <div className="flex justify-between items-start mb-2">
            <span className="font-ui-label-bold text-ui-label-bold text-on-surface-variant uppercase tracking-wider">Total Ad Revenue</span>
            <span className="material-symbols-outlined text-teal-600 text-[20px]">payments</span>
          </div>
          <div className="flex items-end gap-2 mt-auto">
            <span className="font-headline-lg text-[32px] text-teal-700 leading-none">₹{stats.totalAdRevenue.toLocaleString()}</span>
            <span className="font-ui-label-sm text-ui-label-sm text-teal-700 bg-teal-100 px-1 rounded mb-1">Booked</span>
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-surface p-4 rounded-lg border border-outline-variant shadow-sm flex flex-col">
          <div className="flex justify-between items-start mb-2">
            <span className="font-ui-label-bold text-ui-label-bold text-on-surface-variant uppercase tracking-wider">Draft Editions</span>
            <span className="material-symbols-outlined text-secondary text-[20px]">layers</span>
          </div>
          <div className="flex items-end gap-2 mt-auto">
            <span className="font-headline-lg text-[32px] text-on-surface leading-none">{stats.draftEditions}</span>
            <span className="font-ui-label-sm text-ui-label-sm text-on-surface-variant bg-surface-container-low px-1 rounded mb-1">In progress</span>
          </div>
        </div>

        {/* Card 4 */}
        <div className="bg-surface p-4 rounded-lg border border-outline-variant shadow-sm flex flex-col">
          <div className="flex justify-between items-start mb-2">
            <span className="font-ui-label-bold text-ui-label-bold text-on-surface-variant uppercase tracking-wider">Total Reads</span>
            <span className="material-symbols-outlined text-secondary text-[20px]">visibility</span>
          </div>
          <div className="flex items-end gap-2 mt-auto">
            <span className="font-headline-lg text-[32px] text-on-surface leading-none">{stats.pageViews}</span>
            <span className="font-ui-label-sm text-ui-label-sm text-secondary bg-surface-container-low px-1 rounded mb-1">All Editions</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Main Content Area: Latest Articles */}
        <div className="xl:col-span-2 bg-surface rounded-lg border border-outline-variant shadow-sm overflow-hidden flex flex-col">
          <div className="p-4 border-b border-outline-variant flex justify-between items-center bg-surface-bright">
            <h3 className="font-headline-lg text-[20px] text-primary">Latest Articles</h3>
            <Link href="/articles" className="font-ui-label-bold text-ui-label-bold text-secondary hover:underline">View All</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant bg-surface-container-lowest">
                  <th className="p-4 font-ui-label-bold text-ui-label-bold text-on-surface-variant uppercase tracking-wider">Headline</th>
                  <th className="p-4 font-ui-label-bold text-ui-label-bold text-on-surface-variant uppercase tracking-wider hidden md:table-cell">Category</th>
                  <th className="p-4 font-ui-label-bold text-ui-label-bold text-on-surface-variant uppercase tracking-wider">Status</th>
                  <th className="p-4 font-ui-label-bold text-ui-label-bold text-on-surface-variant uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {latestArticles.map(article => (
                  <tr key={article.id} className="hover:bg-surface-container-lowest transition-colors">
                    <td className="p-4 font-ui-label-bold text-on-surface text-[15px] truncate max-w-[200px]">{article.title}</td>
                    <td className="p-4 font-mono-technical text-mono-technical text-on-surface-variant uppercase hidden md:table-cell">
                      {article.category?.name || 'Uncategorized'}
                    </td>
                    <td className="p-4">
                      {article.status === 'REVIEW' && <span className="inline-block bg-surface-variant text-on-surface-variant px-2 py-1 rounded text-xs font-bold uppercase tracking-wider border border-outline-variant">Review</span>}
                      {article.status === 'APPROVED' && <span className="inline-block bg-secondary-fixed text-on-secondary-fixed px-2 py-1 rounded text-xs font-bold uppercase tracking-wider border border-secondary/20">Approved</span>}
                      {article.status === 'DRAFT' && <span className="inline-block bg-surface-container text-on-surface px-2 py-1 rounded text-xs font-bold uppercase tracking-wider border border-outline-variant">Draft</span>}
                    </td>
                    <td className="p-4 text-right">
                      <Link href={`/articles/${article.id}`} className="text-secondary hover:bg-secondary-fixed p-1 rounded transition-colors inline-block">
                        <span className="material-symbols-outlined text-[20px]">edit</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {latestArticles.length === 0 && (
              <div className="p-8 text-center text-on-surface-variant">No articles found.</div>
            )}
          </div>
        </div>

        {/* Right Column: Upcoming Editions */}
        <div className="bg-surface rounded-lg border border-outline-variant shadow-sm overflow-hidden flex flex-col">
          <div className="p-4 border-b border-outline-variant bg-surface-bright">
            <h3 className="font-headline-lg text-[20px] text-primary">Upcoming Editions</h3>
          </div>
          <div className="p-4 flex flex-col gap-4">
            {upcomingEditions.map(edition => (
              <div key={edition.id} className="flex items-start gap-4 p-3 rounded border border-outline-variant hover:border-secondary hover:bg-surface-container-lowest transition-all cursor-pointer group">
                <div className="w-12 h-16 bg-surface-variant border border-outline-variant flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-on-surface-variant group-hover:text-secondary">article</span>
                </div>
                <div className="flex-1">
                  <h4 className="font-ui-label-bold text-[15px] text-on-surface group-hover:text-secondary transition-colors truncate max-w-[150px]">{edition.name}</h4>
                  <p className="font-mono-technical text-mono-technical text-on-surface-variant uppercase mt-1">
                    {edition.sections?.length || 0} Sections
                  </p>
                </div>
                <span className="font-ui-label-sm text-ui-label-sm text-secondary bg-surface-container-low px-2 py-1 rounded uppercase tracking-wider">
                  {edition.status}
                </span>
              </div>
            ))}
            {upcomingEditions.length === 0 && (
              <div className="p-4 text-center text-on-surface-variant">No upcoming editions.</div>
            )}
          </div>
          
          <div className="mt-auto p-4 border-t border-outline-variant">
            <Link href="/editions" className="w-full py-2 bg-secondary text-on-secondary rounded font-ui-label-bold text-ui-label-bold hover:bg-secondary/90 transition-colors flex items-center justify-center gap-2">
              <span className="material-symbols-outlined text-[18px]">add</span> Manage Editions
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
