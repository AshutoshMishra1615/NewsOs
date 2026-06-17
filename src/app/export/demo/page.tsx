// This page is meant to be rendered by Puppeteer for PDF export
import { LayoutStudio } from "@/components/studio/layout-studio";

export default function ExportDemoPage() {
  return (
    <div className="w-[297mm] h-[420mm] bg-white text-black p-10 font-serif mx-auto">
      <div className="w-full border-b-4 border-black pb-4 mb-8 text-center">
        <h1 className="text-7xl font-black uppercase tracking-tighter">NewsPress</h1>
        <div className="flex justify-between mt-4 text-sm font-sans font-bold uppercase border-t-2 border-black pt-2">
          <span>Vol. 1, No. 1</span>
          <span>Wednesday, Oct 25, 2026</span>
          <span>$1.50</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-8">
        <div className="col-span-2">
          <h2 className="text-5xl font-bold leading-tight mb-4">शहर में नई मेट्रो लाइन का उद्घाटन</h2>
          <div className="text-sm font-sans font-bold mb-4 uppercase text-gray-600">By Rajesh Kumar • Local News</div>
          <p className="text-lg leading-relaxed mb-4 text-justify">
            आज सुबह मुख्यमंत्री ने शहर की बहुप्रतीक्षित नई मेट्रो लाइन का उद्घाटन किया। इससे लाखों यात्रियों को रोज़ाना के ट्रैफ़िक से राहत मिलेगी...
          </p>
          <div className="w-full h-64 bg-gray-200 mb-4 flex items-center justify-center text-gray-500 font-sans">
            [Metro Inauguration Photo]
          </div>
          <p className="text-lg leading-relaxed text-justify">
            यह परियोजना पिछले ५ वर्षों से चल रही थी और इसके पूरा होने से शहर के दोनों छोर जुड़ गए हैं। अधिकारीयों का कहना है कि अगले महीने से इसका कमर्शियल रन शुरू हो जाएगा।
          </p>
        </div>
        
        <div className="col-span-1 border-l border-gray-300 pl-8">
          <h3 className="text-2xl font-bold mb-2">State Elections Update</h3>
          <p className="text-md leading-relaxed mb-8">
            The final week of campaigning has seen a massive surge in rallies across the state...
          </p>
          
          <div className="w-full h-64 bg-gray-100 border-2 border-dashed border-gray-400 flex flex-col items-center justify-center text-center p-4">
            <span className="font-sans font-bold text-gray-400 uppercase text-xs mb-2">Advertisement</span>
            <h4 className="text-xl font-bold">Local Bakery</h4>
            <p className="text-sm text-gray-500">Fresh bread daily!</p>
          </div>
        </div>
      </div>
    </div>
  );
}
