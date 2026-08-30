"use client"

import { useState, useEffect } from 'react'
import { generateTOCFromHTML, type TOCItem } from '@/lib/toc-utils'

/**
 * If initialItems are provided (pre-computed server-side) they are used
 * immediately — no client-side parse needed, no flash of empty TOC.
 * If content is provided without initialItems the hook falls back to the
 * browser DOMParser path (legacy usage).
 */
export function useTOC(content?: string, initialItems?: TOCItem[]) {
  const [tocItems, setTocItems] = useState<TOCItem[]>(initialItems ?? [])

  useEffect(() => {
    // Already have server-computed items — nothing to do
    if (initialItems && initialItems.length > 0) return

    if (content) {
      setTocItems(generateTOCFromHTML(content))
    } else {
      const timer = setTimeout(() => {
        import('@/lib/toc-utils').then(({ generateTOCFromDOM }) => {
          setTocItems(generateTOCFromDOM())
        })
      }, 100)
      return () => clearTimeout(timer)
    }
  }, [content, initialItems])

  return tocItems
}