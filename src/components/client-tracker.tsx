'use client';

import { useEffect } from 'react';

export function ClientTracker({ editionId, section }: { editionId: string, section?: string }) {
  useEffect(() => {
    // Only track once per component mount
    fetch('/api/analytics', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        editionId,
        section,
      }),
    }).catch(err => console.error('Failed to track analytics:', err));
  }, [editionId, section]);

  return null; // Invisible component
}
