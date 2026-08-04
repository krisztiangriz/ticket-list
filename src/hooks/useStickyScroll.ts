import { useCallback, useRef, useState } from 'react'

export function useStickyScroll() {
  const [isScrolled, setIsScrolled] = useState(false)
  const observerRef = useRef<IntersectionObserver | null>(null)

  const sentinelRef = useCallback((node: HTMLDivElement | null) => {
    if (observerRef.current) {
      observerRef.current.disconnect()
      observerRef.current = null
    }
    if (!node) return

    const observer = new IntersectionObserver(
      ([entry]) => setIsScrolled(!entry!.isIntersecting),
      { threshold: 0 }
    )
    observer.observe(node)
    observerRef.current = observer
  }, [])

  return { sentinelRef, isScrolled }
}
