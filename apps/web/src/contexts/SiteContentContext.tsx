'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import { subscribeSiteContent, DEFAULT_CONTENT } from '@/lib/firebase/site-content';
import type { SiteContent } from '@/lib/firebase/site-content';

const SiteContentContext = createContext<SiteContent>(DEFAULT_CONTENT);

export function SiteContentProvider({ children }: { children: React.ReactNode }) {
  const [content, setContent] = useState<SiteContent>(DEFAULT_CONTENT);

  useEffect(() => {
    const unsub = subscribeSiteContent(setContent);
    return unsub;
  }, []);

  return (
    <SiteContentContext.Provider value={content}>
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent() {
  return useContext(SiteContentContext);
}
