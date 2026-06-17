"use client";

import { useDraggable } from "@dnd-kit/core";
import { LayoutElement } from "./layout-studio";

export function DraggableElement({ element }: { element: LayoutElement }) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: element.id,
    data: {
      type: element.type,
      isNew: false,
      content: element.content
    }
  });

  const style = {
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
    left: `${element.x}px`,
    top: `${element.y}px`,
    width: `${element.width}px`,
    height: `${element.height}px`,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className="absolute bg-white border border-outline-variant hover:border-secondary transition-colors cursor-grab active:cursor-grabbing group p-3 overflow-hidden shadow-sm"
    >
      <div className="w-full h-full flex flex-col pointer-events-none">
        {element.type === 'article' && (
          <>
            <h2 className="font-headline-lg text-[18px] leading-tight text-on-surface mb-2 font-bold group-hover:text-secondary transition-colors line-clamp-2">
              {element.content.title}
            </h2>
            <div className="text-on-surface text-xs text-justify font-body-main flex-1 overflow-hidden opacity-80 line-clamp-6">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam.
            </div>
          </>
        )}
        {element.type === 'ad' && (
          <div className="flex-1 bg-surface-container-highest flex items-center justify-center font-mono-technical text-mono-technical text-on-surface-variant uppercase tracking-widest border border-dashed border-outline p-2 text-center">
            {element.content.title}
          </div>
        )}
        {element.type === 'image' && (
          <div className="flex-1 bg-surface-variant flex items-center justify-center border border-outline-variant relative overflow-hidden">
             <span className="material-symbols-outlined text-[32px] text-on-surface-variant">image</span>
          </div>
        )}
      </div>
    </div>
  );
}
