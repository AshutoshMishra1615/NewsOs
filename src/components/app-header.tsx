"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function AppHeader() {
  const pathname = usePathname();
  
  return (
    <header className="docked fixed top-0 right-0 w-full md:w-[calc(100%-theme(spacing.sidebar-width))] h-toolbar-height bg-surface-bright border-b border-outline-variant z-40 flex justify-between items-center px-gutter">
      <div className="flex items-center gap-4 h-full">
        <span className="md:hidden font-headline-lg-mobile text-headline-lg-mobile text-primary">NewsPress OS</span>
        
        <div className="hidden md:flex h-full gap-6">
          <Link href="/" className="flex items-center text-primary border-b-2 border-secondary pb-1 font-ui-label-bold text-ui-label-bold h-full pt-1">
            Current Edition
          </Link>
          <Link href="/print-status" className="flex items-center text-on-surface-variant hover:text-secondary font-ui-label-bold text-ui-label-bold h-full transition-colors">
            Print Status
          </Link>
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        {pathname === '/studio' ? (
          <div className="flex items-center gap-2">
            <div className="flex bg-surface-container-low rounded p-1 mr-4 border border-outline-variant">
              <button className="p-1 rounded hover:bg-surface-variant text-on-surface-variant transition-colors" title="Text Box">
                <span className="material-symbols-outlined text-[18px]">title</span>
              </button>
              <button className="p-1 rounded hover:bg-surface-variant text-on-surface-variant transition-colors" title="Image Placeholder">
                <span className="material-symbols-outlined text-[18px]">image</span>
              </button>
              <button className="p-1 rounded hover:bg-surface-variant text-on-surface-variant transition-colors" title="Ad Block">
                <span className="material-symbols-outlined text-[18px]">ad_units</span>
              </button>
              <div className="w-px h-5 bg-outline-variant mx-1 self-center"></div>
              <button className="p-1 rounded hover:bg-surface-variant text-on-surface-variant transition-colors" title="Ruler">
                <span className="material-symbols-outlined text-[18px]">straighten</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="relative hidden sm:block">
            <span className="material-symbols-outlined absolute left-2 top-1/2 -translate-y-1/2 text-on-surface-variant text-[18px]">search</span>
            <input 
              type="text" 
              placeholder="Search newsroom..." 
              className="pl-8 pr-3 py-1 bg-surface-container-low border border-outline-variant rounded text-sm focus:ring-1 focus:ring-secondary focus:border-secondary outline-none w-48 transition-all font-body-main text-body-main placeholder:text-on-surface-variant"
            />
          </div>
        )}
        
        {/* Actions */}
        <button className="text-on-surface-variant hover:text-secondary transition-colors relative">
          <span className="material-symbols-outlined">notifications</span>
          <span className="absolute top-0 right-0 w-2 h-2 bg-error rounded-full"></span>
        </button>
        <button className="text-on-surface-variant hover:text-secondary transition-colors">
          <span className="material-symbols-outlined">settings</span>
        </button>
        
        {/* Profile */}
        <div className="w-8 h-8 rounded-full bg-surface-container-high border border-outline-variant overflow-hidden cursor-pointer">
          <img 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuAduVvOEVO0HJkFBwtncJ_8I8YWJzEjII17JgGMdt55daqvm2oSLmT8GY3qvfgMnCdj_FbfaJaUP-UYxbe1NyleQqNc_s6ZFU1oKkgJlCFPUnjT7ORobajYzlMxFSU1vo5lUA7ajYkP7D4aJfviBp5e985lL9pcuZO5r3SfuAjjscbg1CI173eSP0If-NlCk15qW6YqjQ16l-HEmd8MGcQ9_KJikyAUE1Iqqrbu8PtOrPXWDWV4iwTZeziwztXt5SXdkNhKsxv6uWFo" 
            alt="Profile" 
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </header>
  );
}
