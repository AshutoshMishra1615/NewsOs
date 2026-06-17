"use client";

import { useDraggable } from "@dnd-kit/core";

function PaletteItem({ id, type, title, metadata, content }: any) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id,
    data: {
      type,
      isNew: true,
      content: { title, ...content }
    }
  });

  return (
    <div 
      ref={setNodeRef} 
      {...listeners} 
      {...attributes}
      className="p-3 bg-surface border border-outline-variant rounded shadow-sm hover:border-secondary transition-colors cursor-grab active:cursor-grabbing mb-3"
      style={transform ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      } : undefined}
    >
      <div className="flex justify-between items-start mb-2">
        <span className="font-ui-label-bold text-ui-label-bold text-on-surface line-clamp-2 pr-2">{title}</span>
        <span className="material-symbols-outlined text-[16px] text-on-surface-variant hover:text-secondary">drag_indicator</span>
      </div>
      <div className="flex gap-2 text-on-surface-variant">
        <span className="bg-surface-container py-0.5 px-1.5 rounded text-[10px] uppercase font-mono-technical tracking-wider">{metadata.category}</span>
        <span className="bg-surface-container py-0.5 px-1.5 rounded text-[10px] uppercase font-mono-technical tracking-wider">{metadata.words}w</span>
      </div>
    </div>
  );
}

export function SidebarPalette({ articles = [], ads = [] }: { articles?: any[], ads?: any[] }) {
  return (
    <div className="w-[300px] border-r border-outline-variant bg-surface-bright flex flex-col h-full z-10 shrink-0 hidden md:flex">
      <div className="px-4 py-3 border-b border-outline-variant bg-surface flex justify-between items-center">
        <h2 className="font-ui-label-bold text-ui-label-bold text-on-surface">Article Bin</h2>
        <span className="material-symbols-outlined text-[18px] text-on-surface-variant cursor-pointer hover:text-secondary">filter_list</span>
      </div>
      <div className="flex border-b border-outline-variant">
        <button className="flex-1 py-2 text-center font-ui-label-sm text-ui-label-sm text-secondary border-b-2 border-secondary font-bold">Unplaced (3)</button>
        <button className="flex-1 py-2 text-center font-ui-label-sm text-ui-label-sm text-on-surface-variant hover:bg-surface-container-low transition-colors">Placed</button>
      </div>
      <div className="flex-1 overflow-y-auto p-3">
        {articles.map((article: any) => (
          <PaletteItem 
            key={`article-${article.id}`}
            id={`article-${article.id}`} 
            type="article" 
            title={article.title} 
            metadata={{ category: article.category?.name || 'News', words: article.wordCount || 0 }} 
            content={article}
          />
        ))}
        {ads.map((ad: any) => (
          <PaletteItem 
            key={`ad-${ad.id}`}
            id={`ad-${ad.id}`} 
            type="ad" 
            title={ad.title} 
            metadata={{ category: 'Ad', size: ad.size }} 
            content={ad}
          />
        ))}
        {articles.length === 0 && ads.length === 0 && (
          <div className="text-center text-on-surface-variant font-ui-label-sm p-4">
            No approved articles or active ads found.
          </div>
        )}
      </div>
    </div>
  );
}
