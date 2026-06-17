"use client";

import { useState, useEffect, useTransition } from "react";
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, useSensor, useSensors, PointerSensor } from "@dnd-kit/core";
import { SidebarPalette } from "./sidebar-palette";
import { Canvas } from "./canvas";
import { saveLayout, loadLayout } from "@/app/actions/studio";

export type LayoutElement = {
  id: string;
  type: 'article' | 'ad' | 'image';
  x: number;
  y: number;
  width: number;
  height: number;
  content: any;
};

export function LayoutStudio({ editionId, initialArticles = [], initialAds = [] }: { editionId: string, initialArticles?: any[], initialAds?: any[] }) {
  const [elements, setElements] = useState<LayoutElement[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    loadLayout(editionId).then(data => {
      if (data && data.length > 0) setElements(data);
    });
  }, [editionId]);

  const handleSave = () => {
    startTransition(async () => {
      await saveLayout(editionId, elements);
      alert('Layout successfully saved to the database!');
    });
  };

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null);
    const { active, over, delta } = event;

    if (!over) return;

    if (over.id === 'canvas') {
      if (active.data.current?.isNew) {
        const canvasRect = over.rect;
        const itemRect = active.rect.current.translated;
        
        let dropX = 0;
        let dropY = 0;
        
        if (itemRect && canvasRect) {
           dropX = Math.max(0, itemRect.left - canvasRect.left - 24); // Account for canvas padding
           dropY = Math.max(0, itemRect.top - canvasRect.top - 175); // Account for header offset
        }

        const isAd = active.data.current.type === 'ad';
        const newElement: LayoutElement = {
          id: `el-${Date.now()}`,
          type: active.data.current.type,
          x: dropX,
          y: dropY,
          width: isAd ? 752 : 170, // Full width for ad, 1 col for article
          height: isAd ? 260 : 300,
          content: active.data.current.content
        };
        setElements([...elements, newElement]);
      } else {
        setElements(elements.map(el => {
          if (el.id === active.id) {
            return {
              ...el,
              x: Math.max(0, el.x + delta.x),
              y: Math.max(0, el.y + delta.y)
            };
          }
          return el;
        }));
      }
    }
  };

  return (
    <DndContext 
      id="dnd-context"
      sensors={sensors}
      onDragStart={handleDragStart} 
      onDragEnd={handleDragEnd}
    >
      <SidebarPalette articles={initialArticles} ads={initialAds} />
      
      <div className="flex-1 bg-surface-container-low relative overflow-auto pb-8 flex justify-center p-canvas-margin"
           style={{
             backgroundImage: "linear-gradient(to right, var(--color-surface-dim) 1px, transparent 1px), linear-gradient(to bottom, var(--color-surface-dim) 1px, transparent 1px)",
             backgroundSize: "20px 20px"
           }}
      >
        <Canvas elements={elements} />
      </div>
      
      <div className="w-[280px] border-l border-outline-variant bg-surface flex flex-col h-full z-10 shrink-0 hidden lg:flex">
        <div className="px-4 py-3 border-b border-outline-variant">
          <h2 className="font-ui-label-bold text-ui-label-bold text-on-surface">Properties</h2>
        </div>
        <div className="p-4 flex flex-col gap-6">
          <button 
            onClick={handleSave} 
            disabled={isPending}
            className="w-full py-2 bg-secondary text-on-secondary rounded font-ui-label-bold hover:bg-secondary/90 transition-colors shadow-sm disabled:opacity-50"
          >
            {isPending ? 'Saving...' : 'Save Layout'}
          </button>
          
          <button 
            onClick={() => {
              // Auto-Layout Logic
              const newElements: LayoutElement[] = [];
              let currentX = 0;
              let currentY = 0;
              const colWidth = 170;
              const colGap = 24;

              // Place up to 4 articles in the top row
              initialArticles.slice(0, 4).forEach((article, idx) => {
                newElements.push({
                  id: `el-auto-art-${idx}`,
                  type: 'article',
                  x: idx * (colWidth + colGap),
                  y: 0,
                  width: colWidth,
                  height: 300,
                  content: article
                });
              });

              // Place 1 ad at the bottom
              if (initialAds.length > 0) {
                newElements.push({
                  id: `el-auto-ad-0`,
                  type: 'ad',
                  x: 0,
                  y: 600, // Bottom slot
                  width: 752,
                  height: 260,
                  content: initialAds[0]
                });
              }
              
              setElements(newElements);
            }} 
            className="w-full py-2 bg-surface-container-highest text-on-surface rounded font-ui-label-bold hover:bg-surface-variant transition-colors shadow-sm flex items-center justify-center gap-2 border border-outline-variant"
          >
            <span className="material-symbols-outlined text-[18px] text-tertiary-fixed-dim">auto_awesome</span>
            Auto-Layout
          </button>
          <button 
            onClick={() => setElements([])} 
            className="w-full py-2 bg-error/10 text-error rounded font-ui-label-bold hover:bg-error/20 transition-colors shadow-sm flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">delete</span>
            Clear Canvas
          </button>
          <div className="text-center text-on-surface-variant font-ui-label-sm mt-4">
            Drag items from the left to place them, or use Auto-Layout to auto-fill the grid.
          </div>
        </div>
      </div>
      
      <DragOverlay>
        {activeId ? (
          <div className="w-64 p-4 bg-surface border-2 border-secondary border-dashed rounded opacity-80 shadow-xl cursor-grabbing flex items-center justify-center font-ui-label-bold text-on-surface">
            Moving...
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
