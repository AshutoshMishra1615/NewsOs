import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import Image from "next/image";
import { ClientTracker } from "@/components/client-tracker";

export default async function DigitalEditionPage({ params }: { params: { id: string } }) {
  const { id } = await params;

  const edition = await prisma.edition.findUnique({
    where: { id },
    include: {
      sections: true,
      articles: {
        include: {
          article: true
        },
        orderBy: {
          sortOrder: 'asc'
        }
      }
    }
  });

  if (!edition) {
    return notFound();
  }

  // Group slots by section
  const sectionsWithArticles = edition.sections.map(section => {
    return {
      ...section,
      articles: edition.articles
        .filter(slot => slot.sectionId === section.id)
        .map(slot => slot.article)
    };
  });

  return (
    <div className="min-h-screen bg-surface font-body-main text-on-surface">
      <ClientTracker editionId={edition.id} />
      {/* Header */}
      <header className="bg-primary text-on-primary p-4 sticky top-0 z-10 shadow-md">
        <div className="max-w-3xl mx-auto flex flex-col items-center">
          <h1 className="font-headline-lg text-3xl font-black mb-1 drop-shadow-sm">रीजनल रिपोर्टर</h1>
          <div className="flex items-center gap-4 text-xs font-ui-label-bold opacity-90">
            <span>{edition.name}</span>
            <div className="w-1 h-1 bg-white rounded-full"></div>
            <span>{new Date(edition.date).toLocaleDateString('hi-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </div>
        </div>
      </header>

      {/* Main Content (Mobile First) */}
      <main className="max-w-3xl mx-auto p-4 flex flex-col gap-8">
        {sectionsWithArticles.length === 0 ? (
          <div className="text-center p-12 text-on-surface-variant italic">
            This edition has no sections or articles yet.
          </div>
        ) : (
          sectionsWithArticles.map(section => (
            <section key={section.id} className="flex flex-col gap-4">
              <h2 className="font-headline-md text-xl font-bold border-b-2 border-secondary pb-1 text-secondary uppercase tracking-wide">
                {section.name}
              </h2>
              
              <div className="flex flex-col gap-6">
                {section.articles.length === 0 ? (
                  <p className="text-sm text-on-surface-variant italic">No articles in this section.</p>
                ) : (
                  section.articles.map((article, index) => (
                    <article key={article.id} className={`flex flex-col gap-2 ${index !== section.articles.length - 1 ? 'border-b border-outline-variant pb-6' : ''}`}>
                      <h3 className="font-headline-sm text-2xl font-bold leading-tight text-primary">
                        {article.title}
                      </h3>
                      {article.subheadline && (
                        <h4 className="font-body-main text-lg text-on-surface-variant leading-snug">
                          {article.subheadline}
                        </h4>
                      )}
                      
                      {/* Only render content if the edition is published or if we are previewing */}
                      {edition.status === 'DRAFT' && (
                        <div className="bg-amber-100 text-amber-900 px-2 py-1 text-xs inline-block rounded font-bold w-max mb-2">
                          PREVIEW MODE
                        </div>
                      )}
                      
                      <div 
                        className="prose prose-sm md:prose-base mt-2 font-body-main leading-relaxed text-on-surface"
                        dangerouslySetInnerHTML={{ __html: article.body || article.content || '' }}
                      />
                    </article>
                  ))
                )}
              </div>
            </section>
          ))
        )}
      </main>

      {/* Footer */}
      <footer className="bg-surface-container-high border-t border-outline-variant mt-12 py-8 text-center text-sm text-on-surface-variant">
        <p className="font-ui-label-bold mb-2">रीजनल रिपोर्टर - Regional Reporter</p>
        <p>&copy; {new Date().getFullYear()} NewsPress OS. All rights reserved.</p>
      </footer>
    </div>
  );
}
