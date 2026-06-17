'use client';

import { useState, useTransition } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { createSection, updateEditionSlots, lockEdition } from '@/app/actions/editions';
import { DndContext, useDraggable, useDroppable, DragEndEvent, DragOverlay } from '@dnd-kit/core';
import { LayoutStudio } from '@/components/studio/layout-studio';

// Helper Components for DnD
function DraggableArticle({ article, slotId }: { article: any, slotId?: string }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `article-${article.id}${slotId ? `-slot-${slotId}` : ''}`,
    data: { article, slotId }
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
  } : undefined;

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      {...listeners} 
      {...attributes}
      className={`p-3 bg-surface border border-outline-variant rounded mb-2 cursor-grab active:cursor-grabbing hover:border-secondary transition-colors ${isDragging ? 'opacity-50' : ''}`}
    >
      <div className="font-ui-label-bold text-sm mb-1 line-clamp-2">{article.title}</div>
      <div className="flex justify-between items-center text-xs text-on-surface-variant">
        <span>{new Date(article.createdAt).toLocaleDateString()}</span>
        <Badge variant="secondary" className="text-[10px] scale-90">{article.status}</Badge>
      </div>
    </div>
  );
}

function DroppableSection({ section, slots, onRemove }: { section: any, slots: any[], onRemove: (slotId: string) => void }) {
  const { isOver, setNodeRef } = useDroppable({
    id: `section-${section.id}`,
    data: { sectionId: section.id }
  });

  return (
    <div 
      ref={setNodeRef}
      className={`bg-surface-container-lowest border rounded-lg p-4 flex flex-col transition-colors ${isOver ? 'border-primary bg-primary/5' : 'border-outline-variant'}`}
    >
      <div className="flex justify-between items-center mb-4 border-b border-outline-variant pb-2">
        <h3 className="font-ui-label-bold text-primary">{section.name}</h3>
        <span className="text-xs text-on-surface-variant">{slots.length} articles</span>
      </div>
      <div className="flex-1 min-h-[150px] flex flex-col">
        {slots.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-sm text-on-surface-variant italic border-2 border-dashed border-outline-variant rounded bg-surface-container-low/50">
            Drag articles here
          </div>
        ) : (
          slots.map((slot) => (
            <div key={slot.id} className="relative group">
              <DraggableArticle article={slot.article} slotId={slot.id} />
              <button 
                onClick={() => onRemove(slot.id)}
                className="absolute top-2 right-2 w-6 h-6 bg-error text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-xs shadow-sm z-10"
              >
                ×
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function EditionBuilder({ edition, availableArticles }: { edition: any, availableArticles: any[] }) {
  const [isPending, startTransition] = useTransition();
  const [newSectionName, setNewSectionName] = useState('');
  const [activeTab, setActiveTab] = useState<'digital' | 'print'>('digital');
  
  // Local state for UI responsiveness before DB sync
  const [slots, setSlots] = useState<any[]>(edition.articles || []);
  const [activeDragItem, setActiveDragItem] = useState<any>(null);

  const assignedArticleIds = new Set(slots.map(s => s.articleId));
  const unassignedArticles = availableArticles.filter(a => !assignedArticleIds.has(a.id));

  const handleDragStart = (event: any) => {
    setActiveDragItem(event.active.data.current);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveDragItem(null);
    const { active, over } = event;
    
    if (!over) return; // Dropped nowhere

    const activeData = active.data.current;
    const overId = over.id as string;

    if (overId.startsWith('section-')) {
      const sectionId = overId.replace('section-', '');
      
      // Moving from unassigned to section OR from section to another section
      if (activeData?.article) {
        let newSlots = [...slots];
        
        if (activeData.slotId) {
          // It was already in a slot, update its section
          newSlots = newSlots.map(s => 
            s.id === activeData.slotId ? { ...s, sectionId } : s
          );
        } else {
          // New assignment from unassigned
          newSlots.push({
            id: `temp-${Date.now()}`,
            articleId: activeData.article.id,
            sectionId,
            sortOrder: newSlots.length,
            article: activeData.article
          });
        }
        
        setSlots(newSlots);
      }
    } else if (overId === 'unassigned-zone') {
      // Dropping back to unassigned
      if (activeData?.slotId) {
        setSlots(slots.filter(s => s.id !== activeData.slotId));
      }
    }
  };

  const handleRemoveSlot = (slotId: string) => {
    setSlots(slots.filter(s => s.id !== slotId));
  };

  const handleSave = () => {
    startTransition(async () => {
      const payload = slots.map((s, index) => ({
        articleId: s.articleId,
        sectionId: s.sectionId,
        sortOrder: index
      }));
      await updateEditionSlots(edition.id, payload);
    });
  };

  const handleCreateSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSectionName.trim()) return;
    startTransition(async () => {
      await createSection(edition.id, newSectionName);
      setNewSectionName('');
    });
  };

  const handleLock = () => {
    if (confirm('Are you sure you want to lock this edition? This allows articles to be published.')) {
      startTransition(async () => {
        await handleSave(); // save first
        await lockEdition(edition.id);
      });
    }
  };

  const { isOver: isOverUnassigned, setNodeRef: setUnassignedRef } = useDroppable({
    id: 'unassigned-zone'
  });

  return (
    <div className="flex flex-col gap-6 h-full">
      <div className="flex justify-between items-center shrink-0 bg-surface p-4 rounded-lg border border-outline-variant shadow-sm">
        <div>
          <h2 className="text-2xl font-bold font-serif text-primary">{edition.name}</h2>
          <div className="flex gap-2 items-center mt-1">
            <span className="text-sm text-on-surface-variant">{new Date(edition.date).toLocaleDateString()}</span>
            <Badge variant={edition.status === 'LOCKED' ? 'outline' : 'secondary'} className={edition.status === 'LOCKED' ? 'border-amber-500 text-amber-700' : ''}>
              {edition.status}
            </Badge>
          </div>
        </div>
        <div className="flex gap-2">
          {edition.adBookings && edition.adBookings.length > edition.sections.length * 2 && edition.sections.length > 0 && (
             <div className="flex items-center gap-2 bg-error/10 text-error px-3 py-1 rounded font-ui-label-bold text-sm">
                <span className="material-symbols-outlined text-[18px]">warning</span>
                Ad Conflict: High ad density detected ({edition.adBookings.length} ads for {edition.sections.length} sections)
             </div>
          )}
          {edition.adBookings && edition.adBookings.length > 6 && (
             <div className="flex items-center gap-2 bg-error/10 text-error px-3 py-1 rounded font-ui-label-bold text-sm">
                <span className="material-symbols-outlined text-[18px]">warning</span>
                Ad Conflict: Too many total ads ({edition.adBookings.length})
             </div>
          )}
          
          {edition.status === 'DRAFT' && (
            <>
              <Button variant="outline" onClick={handleSave} disabled={isPending}>
                Save Layout
              </Button>
              <Button onClick={handleLock} disabled={isPending} className="bg-amber-600 hover:bg-amber-700 text-white">
                Lock Edition
              </Button>
            </>
          )}
          {(edition.status === 'LOCKED' || edition.status === 'PUBLISHED') && (
            <Button variant="secondary" onClick={() => window.open(`/editions/${edition.id}/read`, '_blank')}>
              View Digital
            </Button>
          )}
        </div>
      </div>

      <div className="flex border-b border-outline-variant bg-surface px-4 rounded-t-lg">
        <button 
          className={`py-3 px-6 font-ui-label-bold border-b-2 transition-colors ${activeTab === 'digital' ? 'border-primary text-primary' : 'border-transparent text-on-surface-variant hover:text-on-surface'}`}
          onClick={() => setActiveTab('digital')}
        >
          Digital Assignment (Sections)
        </button>
        <button 
          className={`py-3 px-6 font-ui-label-bold border-b-2 transition-colors ${activeTab === 'print' ? 'border-primary text-primary' : 'border-transparent text-on-surface-variant hover:text-on-surface'}`}
          onClick={() => setActiveTab('print')}
        >
          Print Layout (Canvas)
        </button>
      </div>

      {activeTab === 'digital' ? (
      <DndContext onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className="flex flex-1 gap-6 min-h-[600px] overflow-hidden">
          
          {/* Left Panel: Unassigned Articles & Ads */}
          <div className="w-[350px] shrink-0 flex flex-col bg-surface border border-outline-variant rounded-lg overflow-hidden">
            <div className="p-4 border-b border-outline-variant bg-surface-container-low">
              <h3 className="font-ui-label-bold">Available Content</h3>
              <p className="text-xs text-on-surface-variant">Articles & Ads</p>
            </div>
            
            <div 
              ref={setUnassignedRef} 
              className={`flex-1 overflow-y-auto p-4 transition-colors ${isOverUnassigned ? 'bg-error/5' : ''}`}
            >
              <h4 className="text-xs font-bold text-on-surface-variant uppercase tracking-wide mb-3">Articles</h4>
              {unassignedArticles.length === 0 ? (
                <div className="text-center text-sm text-on-surface-variant italic">No available articles.</div>
              ) : (
                unassignedArticles.map(article => (
                  <DraggableArticle key={article.id} article={article} />
                ))
              )}
            </div>
          </div>

          {/* Right Panel: Sections */}
          <div className="flex-1 flex flex-col bg-surface-container-lowest border border-outline-variant rounded-lg overflow-hidden">
             <div className="p-4 border-b border-outline-variant bg-surface flex justify-between items-center">
              <h3 className="font-ui-label-bold">Edition Sections</h3>
              
              {edition.status === 'DRAFT' && (
                <form onSubmit={handleCreateSection} className="flex gap-2">
                  <input 
                    type="text" 
                    value={newSectionName}
                    onChange={(e) => setNewSectionName(e.target.value)}
                    placeholder="New Section Name" 
                    className="text-sm px-2 py-1 border border-outline-variant rounded bg-surface" 
                  />
                  <Button type="submit" size="sm" variant="secondary" disabled={isPending || !newSectionName}>Add</Button>
                </form>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {edition.sections.length === 0 ? (
                <div className="h-full flex items-center justify-center text-on-surface-variant">
                  Create a section to start assigning articles.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {edition.sections.map((section: any) => (
                    <DroppableSection 
                      key={section.id} 
                      section={section} 
                      slots={slots.filter(s => s.sectionId === section.id)}
                      onRemove={handleRemoveSlot}
                    />
                  ))}
                </div>
              )}
              
              {edition.adBookings && edition.adBookings.length > 0 && (
                <div className="mt-8 border-t border-outline-variant pt-6">
                  <h3 className="font-ui-label-bold mb-4">Edition Advertisements</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {edition.adBookings.map((booking: any) => (
                      <div key={booking.id} className="p-4 bg-surface border border-outline-variant rounded flex flex-col gap-2">
                        <div className="flex justify-between items-center border-b border-outline-variant pb-2">
                           <span className="font-ui-label-bold text-primary">{booking.advertisement?.title}</span>
                           <Badge variant="outline" className="border-primary text-primary">{booking.slotSize.replace('_', ' ')}</Badge>
                        </div>
                        <div className="flex justify-between items-center mt-1">
                          <span className="text-sm text-on-surface-variant">{booking.advertiser?.name}</span>
                          <span className="text-xs font-mono-technical">₹{booking.totalAmount}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <DragOverlay>
          {activeDragItem ? (
            <div className="p-3 bg-surface border-2 border-secondary rounded shadow-xl opacity-90 scale-105 pointer-events-none">
              <div className="font-ui-label-bold text-sm line-clamp-2">{activeDragItem.article?.title}</div>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
      ) : (
        <div className="flex-1 border border-outline-variant rounded-b-lg overflow-hidden flex relative min-h-[600px] bg-surface">
          <LayoutStudio 
            editionId={edition.id} 
            initialArticles={availableArticles} 
            initialAds={edition.adBookings?.map((b: any) => b.advertisement) || []} 
          />
        </div>
      )}
    </div>
  );
}
