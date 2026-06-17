"use client";

import { useDroppable } from "@dnd-kit/core";
import { LayoutElement } from "./layout-studio";
import { DraggableElement } from "./draggable-element";

export function Canvas({ elements }: { elements: LayoutElement[] }) {
  const { setNodeRef, isOver } = useDroppable({
    id: 'canvas',
  });

  return (
    <div 
      ref={setNodeRef}
      className={`bg-surface shadow-md border flex flex-col relative shrink-0 transition-colors ${
        isOver ? "border-secondary border-dashed" : "border-outline-variant"
      }`}
      style={{ width: '800px', height: '1131px' }}
    >
      {/* Regional Reporter Header Mock */}
      <div className="h-[140px] bg-[#dc2626] flex flex-col items-center justify-center relative pointer-events-none overflow-hidden shrink-0 shadow-sm border-b-4 border-[#991b1b]">
        <div className="absolute top-2 text-white text-[16px] font-bold tracking-wider opacity-90">
          सरोकारों से साक्षात्कार
        </div>
        <h1 className="text-white text-[80px] font-black tracking-tight leading-none mt-4 drop-shadow-md">
          रीजनल रिपोर्टर
        </h1>
        <div className="absolute left-6 top-6 text-white text-[12px] font-bold leading-tight drop-shadow-sm">
          पृष्ठ: 04<br/>
          स्थापित : 2008<br/>
          संस्थापक: वी. शंकर<br/>
          05 जून 2026, शुक्रवार<br/>
        </div>
      </div>
      <div className="bg-[#0891b2] text-white text-center py-1.5 text-[11px] font-bold w-full border-b border-[#164e63] shrink-0 tracking-wide pointer-events-none shadow-sm">
        श्रीनगर (गढ़वाल), उत्तराखण्ड से प्रकाशित, साप्ताहिक आर.एन.आई.नं: UTTHIN/2008/24749, वर्ष: 17, अंक: 51, मूल्य: 10
      </div>
      
      {/* Layout Columns Guide */}
      <div className="absolute inset-0 top-[175px] flex px-6 gap-6 pointer-events-none opacity-[0.15] z-0 pb-[300px]">
        <div className="flex-1 bg-primary border-x border-dashed border-primary"></div>
        <div className="flex-1 bg-primary border-x border-dashed border-primary"></div>
        <div className="flex-1 bg-primary border-x border-dashed border-primary"></div>
        <div className="flex-1 bg-primary border-x border-dashed border-primary"></div>
      </div>
      
      {/* Bottom Ad Placeholder Guide */}
      <div className="absolute bottom-6 left-6 right-6 h-[260px] bg-primary opacity-[0.15] border border-dashed border-primary pointer-events-none z-0 flex items-center justify-center">
        <span className="font-bold text-xl text-primary">BOTTOM AD SLOT</span>
      </div>

      {/* Render Dropped Elements */}
      <div className="absolute inset-0 top-[175px] z-10 px-6 pb-6">
        {elements.map((el) => (
          <DraggableElement key={el.id} element={el} />
        ))}
      </div>
    </div>
  );
}
