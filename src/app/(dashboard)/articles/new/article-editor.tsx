"use client";

import { useState } from "react";
import Link from "next/link";
import { generateHeadline, summarizeNotes, translateToHindi } from "@/app/actions/ai";
import { createArticle, addReviewComment } from "@/app/actions/articles";
import { RichTextEditor } from "@/components/editor/RichTextEditor";

interface Category {
  id: string;
  name: string;
}

export default function ArticleEditor({ categories, initialArticle }: { categories: Category[], initialArticle?: any }) {
  const [headline, setHeadline] = useState(initialArticle?.title || "शहर में नई मेट्रो लाइन का उद्घाटन");
  const [content, setContent] = useState(initialArticle?.content || "आज सुबह मुख्यमंत्री ने शहर की बहुप्रतीक्षित नई मेट्रो लाइन का उद्घाटन किया। इससे लाखों यात्रियों को रोज़ाना के ट्रैफ़िक से राहत मिलेगी...");
  const [rawNotes, setRawNotes] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRejectionDismissed, setIsRejectionDismissed] = useState(false);
  const [reviewMessage, setReviewMessage] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const handleAddReview = async () => {
    if (!reviewMessage.trim() || !initialArticle?.id) return;
    setIsSubmittingReview(true);
    try {
      await addReviewComment(initialArticle.id, reviewMessage);
      setReviewMessage("");
    } catch (e) {
      alert("Failed to add review comment");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleGenerateHeadline = async () => {
    if (!content) return;
    setIsGenerating(true);
    const res = await generateHeadline(content);
    if (res.success && res.text) {
      setHeadline(res.text);
    } else if (res.error) {
      alert(res.error);
    }
    setIsGenerating(false);
  };

  const handleSummarizeNotes = async () => {
    if (!rawNotes) return;
    setIsGenerating(true);
    const res = await summarizeNotes(rawNotes);
    if (res.success && res.text) {
      setContent(content + (content ? "\n\n" : "") + res.text);
    } else if (res.error) {
      alert(res.error);
    }
    setIsGenerating(false);
  };

  const handleTranslateNotes = async () => {
    if (!rawNotes) return;
    setIsGenerating(true);
    const res = await translateToHindi(rawNotes);
    if (res.success && res.text) {
      setContent(content + (content ? "\n\n" : "") + res.text);
    } else if (res.error) {
      alert(res.error);
    }
    setIsGenerating(false);
  };
  
  return (
    <main className="pt-[calc(theme(spacing.toolbar-height)+theme(spacing.canvas-margin))] md:pl-[calc(theme(spacing.sidebar-width)+theme(spacing.canvas-margin))] pr-canvas-margin pb-[calc(32px+theme(spacing.canvas-margin))] h-screen flex flex-col relative overflow-hidden">
      
      {/* Rejection Note */}
      {initialArticle?.status === 'DRAFT' && initialArticle?.rejectionNote && !isRejectionDismissed && (
        <div className="bg-amber-100 border-l-4 border-amber-500 text-amber-900 p-4 mb-4 flex justify-between items-start rounded shadow-sm">
          <div>
            <p className="font-ui-label-bold">Returned by {initialArticle.reviewedBy?.name || 'Editor'} on {new Date(initialArticle.updatedAt).toLocaleDateString()}</p>
            <p className="mt-1 italic">"{initialArticle.rejectionNote}"</p>
          </div>
          <button 
            onClick={() => setIsRejectionDismissed(true)}
            className="text-amber-500 hover:text-amber-700 transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>
      )}

      {/* Editor Header */}
      <div className="flex justify-between items-center mb-4 shrink-0">
        <div className="flex items-center gap-4">
          <Link href="/articles" className="w-10 h-10 bg-surface rounded border border-outline-variant flex items-center justify-center text-on-surface hover:text-secondary hover:border-secondary transition-colors group">
            <span className="material-symbols-outlined group-hover:-translate-x-1 transition-transform">arrow_back</span>
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h2 className="font-display-editorial text-[24px] text-primary leading-none">
                {initialArticle ? 'Edit Article' : 'New Article'}
              </h2>
              <span className="bg-surface-variant text-on-surface-variant font-ui-label-sm text-[11px] uppercase tracking-wider px-2 py-0.5 rounded border border-outline-variant">
                {initialArticle?.status || 'Draft'}
              </span>
            </div>
            <p className="font-mono-technical text-mono-technical text-on-surface-variant mt-1 uppercase tracking-widest">
              {initialArticle ? `Last edited ${new Date(initialArticle.updatedAt).toLocaleDateString()}` : 'Not saved yet'}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <button type="button" className="flex items-center gap-2 px-4 py-2 bg-surface text-on-surface border border-outline-variant rounded font-ui-label-bold text-ui-label-bold hover:bg-surface-container-low transition-colors">
            <span className="material-symbols-outlined text-[18px]">visibility</span> Preview
          </button>
          <button form="article-form" type="submit" className="flex items-center gap-2 px-4 py-2 bg-secondary text-on-secondary rounded font-ui-label-bold text-ui-label-bold hover:bg-secondary/90 transition-colors shadow-sm">
            <span className="material-symbols-outlined text-[18px]">save</span> Save Article
          </button>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="flex-1 flex gap-6 overflow-hidden min-h-0">
        
        {/* Left: Editorial Canvas */}
        <div className="flex-1 flex flex-col gap-4 overflow-y-auto pr-2 pb-8">
          {/* Headline */}
          <div className="bg-surface p-6 rounded-lg border border-outline-variant shadow-sm relative group">
            <span className="absolute top-2 right-2 text-[10px] font-mono-technical text-outline uppercase tracking-widest">H1 Devanagari</span>
            <textarea 
              className="font-headline-lg text-headline-lg text-on-surface w-full resize-none outline-none bg-transparent placeholder:text-on-surface-variant/50" 
              rows={2}
              placeholder="Headline (Devanagari)..."
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
            />
          </div>
          
          {/* Editor */}
          <div className="bg-surface p-6 rounded-lg border border-outline-variant shadow-sm flex-1 relative flex flex-col">
            <div className="flex justify-between items-center border-b border-outline-variant pb-2 mb-2">
              <div className="flex gap-2">
                <button className="p-1.5 text-on-surface-variant hover:text-secondary hover:bg-surface-container rounded transition-colors"><span className="material-symbols-outlined text-[18px]">format_bold</span></button>
                <button className="p-1.5 text-on-surface-variant hover:text-secondary hover:bg-surface-container rounded transition-colors"><span className="material-symbols-outlined text-[18px]">format_italic</span></button>
                <button className="p-1.5 text-on-surface-variant hover:text-secondary hover:bg-surface-container rounded transition-colors"><span className="material-symbols-outlined text-[18px]">format_underline</span></button>
                <div className="w-px h-6 bg-outline-variant mx-1 self-center"></div>
                <button className="p-1.5 text-on-surface-variant hover:text-secondary hover:bg-surface-container rounded transition-colors"><span className="material-symbols-outlined text-[18px]">format_quote</span></button>
                <button className="p-1.5 text-on-surface-variant hover:text-secondary hover:bg-surface-container rounded transition-colors"><span className="material-symbols-outlined text-[18px]">format_list_bulleted</span></button>
              </div>
              <span className="font-mono-technical text-[11px] text-outline uppercase tracking-widest">Body Text</span>
            </div>
            <div className="flex-1 min-h-[400px] mt-4 flex flex-col">
              <RichTextEditor 
                initialContent={content} 
                articleId={initialArticle?.id} 
                onChange={setContent} 
              />
            </div>
          </div>
          
          {/* Review Thread */}
          {initialArticle && (
            <div className="bg-surface p-6 rounded-lg border border-outline-variant shadow-sm relative flex flex-col gap-4">
              <div className="flex justify-between items-center border-b border-outline-variant pb-2">
                <span className="font-ui-label-bold text-[14px]">Review Thread</span>
                <span className="font-mono-technical text-[10px] text-outline uppercase tracking-widest">{initialArticle.reviewThreads?.length || 0} Comments</span>
              </div>
              
              <div className="flex flex-col gap-4">
                {initialArticle.reviewThreads?.map((thread: any) => (
                  <div key={thread.id} className="flex flex-col gap-1 p-3 bg-surface-container-lowest border border-outline-variant rounded">
                    <div className="flex justify-between items-center">
                      <span className="font-ui-label-bold text-[12px]">{thread.author?.name || 'Editor'}</span>
                      <span className="font-mono-technical text-[10px] text-on-surface-variant">{new Date(thread.createdAt).toLocaleString()}</span>
                    </div>
                    <p className="text-[14px]">{thread.message}</p>
                  </div>
                ))}
                {(!initialArticle.reviewThreads || initialArticle.reviewThreads.length === 0) && (
                  <p className="text-on-surface-variant text-[12px] italic">No review comments yet.</p>
                )}
              </div>
              
              <div className="flex flex-col gap-2 mt-2">
                <textarea 
                  className="w-full resize-none bg-surface border border-outline-variant rounded p-3 font-body-main text-[14px] text-on-surface outline-none focus:border-secondary transition-colors placeholder:text-on-surface-variant/50"
                  rows={2}
                  placeholder="Leave a review comment..."
                  value={reviewMessage}
                  onChange={(e) => setReviewMessage(e.target.value)}
                ></textarea>
                <button 
                  type="button"
                  onClick={handleAddReview}
                  disabled={isSubmittingReview || !reviewMessage.trim()}
                  className="self-end px-4 py-2 bg-secondary text-on-secondary rounded font-ui-label-bold text-[12px] hover:bg-secondary/90 transition-colors shadow-sm disabled:opacity-50"
                >
                  {isSubmittingReview ? 'Posting...' : 'Post Comment'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: AI Newsroom Assistant */}
        <div className="w-[350px] bg-surface-bright border border-outline-variant rounded-lg flex flex-col shrink-0 h-full overflow-hidden">
          
          {/* AI Header */}
          <div className="bg-secondary-fixed text-on-secondary-fixed p-3 flex justify-between items-center border-b border-outline-variant">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px] text-secondary">auto_awesome</span>
              <h3 className="font-ui-label-bold text-[14px]">Newsroom Assistant</h3>
            </div>
            {isGenerating && <span className="font-mono-technical text-[10px] uppercase tracking-widest animate-pulse opacity-70">Thinking...</span>}
          </div>

          {/* AI Tools */}
          <div className="p-4 flex flex-col gap-4 overflow-y-auto">
            <div className="flex flex-col gap-2">
              <span className="font-mono-technical text-[10px] text-on-surface-variant uppercase tracking-widest mb-1">Content Generation</span>
              
              <button 
                className="w-full flex items-center gap-3 bg-surface p-3 border border-outline-variant rounded text-left hover:border-secondary hover:bg-surface-container-lowest transition-all group disabled:opacity-50"
                onClick={handleGenerateHeadline}
                disabled={isGenerating || !content}
              >
                <span className="material-symbols-outlined text-secondary text-[20px]">title</span>
                <div className="flex flex-col">
                  <span className="font-ui-label-bold text-on-surface group-hover:text-secondary transition-colors">Generate Headline</span>
                  <span className="font-ui-label-sm text-on-surface-variant text-[11px]">Extracts from Hindi content</span>
                </div>
              </button>
              
              <button 
                className="w-full flex items-center gap-3 bg-surface p-3 border border-outline-variant rounded text-left hover:border-secondary hover:bg-surface-container-lowest transition-all group disabled:opacity-50"
                onClick={handleSummarizeNotes}
                disabled={isGenerating || !rawNotes}
              >
                <span className="material-symbols-outlined text-secondary text-[20px]">summarize</span>
                <div className="flex flex-col">
                  <span className="font-ui-label-bold text-on-surface group-hover:text-secondary transition-colors">Summarize Notes</span>
                  <span className="font-ui-label-sm text-on-surface-variant text-[11px]">Condense raw input below</span>
                </div>
              </button>
              
              <button 
                className="w-full flex items-center gap-3 bg-surface p-3 border border-outline-variant rounded text-left hover:border-secondary hover:bg-surface-container-lowest transition-all group disabled:opacity-50"
                onClick={handleTranslateNotes}
                disabled={isGenerating || !rawNotes}
              >
                <span className="material-symbols-outlined text-secondary text-[20px]">translate</span>
                <div className="flex flex-col">
                  <span className="font-ui-label-bold text-on-surface group-hover:text-secondary transition-colors">Translate to Hindi</span>
                  <span className="font-ui-label-sm text-on-surface-variant text-[11px]">Converts English notes to Hindi</span>
                </div>
              </button>
            </div>

            <div className="h-px w-full bg-outline-variant my-2"></div>

            {/* Raw Input Box */}
            <div className="flex flex-col gap-2">
              <span className="font-mono-technical text-[10px] text-on-surface-variant uppercase tracking-widest mb-1">Raw English Notes</span>
              <textarea 
                className="w-full h-32 resize-none bg-surface border border-outline-variant rounded p-3 font-mono-technical text-[12px] text-on-surface outline-none focus:border-secondary transition-colors placeholder:text-on-surface-variant/50"
                placeholder="Paste reporter's English notes here..."
                value={rawNotes}
                onChange={(e) => setRawNotes(e.target.value)}
              ></textarea>
              <button 
                className="w-full py-2 bg-surface-container-high border border-outline-variant rounded font-ui-label-bold text-secondary hover:bg-surface-variant transition-colors"
                onClick={handleTranslateNotes}
                disabled={isGenerating || !rawNotes}
              >
                Process Notes
              </button>
            </div>
            
            <div className="h-px w-full bg-outline-variant my-2"></div>
            
            {/* Metadata Selection */}
            <form id="article-form" action={createArticle} className="flex flex-col gap-3">
              {initialArticle && <input type="hidden" name="id" value={initialArticle.id} />}
              <input type="hidden" name="title" value={headline} />
              <input type="hidden" name="content" value={content} />
              <span className="font-mono-technical text-[10px] text-on-surface-variant uppercase tracking-widest">Metadata</span>
              <div className="flex flex-col gap-1">
                <label className="font-ui-label-sm text-on-surface-variant">Category</label>
                <select name="categoryId" defaultValue={initialArticle?.categoryId || ''} className="bg-surface border border-outline-variant rounded p-2 font-ui-label-bold text-on-surface outline-none focus:border-secondary">
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-ui-label-sm text-on-surface-variant">Priority</label>
                <select name="priority" defaultValue={initialArticle?.priority || 'NORMAL'} className="bg-surface border border-outline-variant rounded p-2 font-ui-label-bold text-on-surface outline-none focus:border-secondary">
                  <option value="NORMAL">Normal</option>
                  <option value="HIGH">High</option>
                  <option value="BREAKING">Breaking</option>
                </select>
              </div>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
