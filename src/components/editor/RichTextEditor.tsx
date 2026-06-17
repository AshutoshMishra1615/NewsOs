"use client";

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import CharacterCount from '@tiptap/extension-character-count';
import { useEffect, useState } from 'react';
import { saveArticleDraft } from '@/app/actions/articles';

interface RichTextEditorProps {
  initialContent: string;
  articleId?: string;
  onChange?: (content: string) => void;
}

const LIMIT = 800;

export function RichTextEditor({ initialContent, articleId, onChange }: RichTextEditorProps) {
  const [isSaving, setIsSaving] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder: 'Write article content here... (Hindi supported)',
      }),
      CharacterCount,
    ],
    content: initialContent,
    editorProps: {
      attributes: {
        class: 'font-body-main font-noto-devanagari text-[16px] text-on-surface w-full flex-1 resize-none outline-none bg-transparent placeholder:text-on-surface-variant/50 leading-relaxed text-justify prose prose-sm max-w-none',
        lang: 'hi',
        style: 'overflow-wrap: break-word; word-break: break-word; hyphens: auto;'
      },
    },
    onUpdate: ({ editor }) => {
      onChange?.(editor.getHTML());
    },
  });

  // Debounced auto-save logic
  useEffect(() => {
    if (!editor || !articleId) return;

    const timeoutId = setTimeout(async () => {
      setIsSaving(true);
      try {
        await saveArticleDraft(articleId, editor.getHTML());
      } catch (err) {
        console.error("Auto-save failed", err);
      } finally {
        setIsSaving(false);
      }
    }, 2000);

    return () => clearTimeout(timeoutId);
  }, [editor?.getHTML(), articleId, editor]);

  if (!editor) return null;

  const wordCount = editor.storage.characterCount.words();
  const isOverLimit = wordCount > LIMIT;

  return (
    <div className="flex flex-col h-full flex-1 min-h-0">
      {/* Toolbar */}
      <div className="flex justify-between items-center border-b border-outline-variant pb-2 mb-2">
        <div className="flex gap-2">
          <button 
            type="button"
            onClick={() => editor.chain().focus().toggleBold().run()}
            className={`p-1.5 rounded transition-colors ${editor.isActive('bold') ? 'bg-surface-variant text-secondary' : 'text-on-surface-variant hover:text-secondary hover:bg-surface-container'}`}
          >
            <span className="material-symbols-outlined text-[18px]">format_bold</span>
          </button>
          <button 
            type="button"
            onClick={() => editor.chain().focus().toggleItalic().run()}
            className={`p-1.5 rounded transition-colors ${editor.isActive('italic') ? 'bg-surface-variant text-secondary' : 'text-on-surface-variant hover:text-secondary hover:bg-surface-container'}`}
          >
            <span className="material-symbols-outlined text-[18px]">format_italic</span>
          </button>
          
          <div className="w-px h-6 bg-outline-variant mx-1 self-center"></div>
          
          <button 
            type="button"
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            className={`p-1.5 rounded transition-colors ${editor.isActive('heading', { level: 2 }) ? 'bg-surface-variant text-secondary' : 'text-on-surface-variant hover:text-secondary hover:bg-surface-container'}`}
            title="Heading 2"
          >
            <span className="material-symbols-outlined text-[18px]">title</span>
          </button>
          
          <button 
            type="button"
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            className={`p-1.5 rounded transition-colors ${editor.isActive('blockquote') ? 'bg-surface-variant text-secondary' : 'text-on-surface-variant hover:text-secondary hover:bg-surface-container'}`}
          >
            <span className="material-symbols-outlined text-[18px]">format_quote</span>
          </button>
          <button 
            type="button"
            onClick={() => editor.chain().focus().setHardBreak().run()}
            className="p-1.5 text-on-surface-variant hover:text-secondary hover:bg-surface-container rounded transition-colors"
            title="Hard Break"
          >
            <span className="material-symbols-outlined text-[18px]">keyboard_return</span>
          </button>
        </div>
        <div className="flex items-center gap-3">
          {isSaving && <span className="text-[10px] text-on-surface-variant tracking-widest uppercase">Saving...</span>}
          <span className="font-mono-technical text-[11px] text-outline uppercase tracking-widest">Body Text</span>
        </div>
      </div>
      
      {/* Editor Content */}
      <EditorContent editor={editor} className="flex-1 overflow-y-auto mt-2" />
      
      {/* Status Bar */}
      <div className={`mt-2 text-right font-mono-technical text-[11px] ${isOverLimit ? 'text-red-500 font-bold' : 'text-outline'} uppercase tracking-widest flex justify-end gap-2`}>
        {isOverLimit && <span>Warning: Long Article</span>}
        <span>{wordCount} Words</span>
      </div>
    </div>
  );
}
