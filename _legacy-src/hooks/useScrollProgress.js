import { useState, useEffect } from 'react'

export function useScrollProgress() {
  const [progress, setProgress] = useState(0)
  const [section, setSection] = useState(0)

  useEffect(() => {
    const container = document.getElementById('scroll-container')
    if (!container) return

    const onScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container
      const total = scrollHeight - clientHeight
      const p = total <= 0 ? 0 : Math.min(1, scrollTop / total)
      setProgress(p)
      const sectionHeight = clientHeight
      const s = Math.min(4, Math.floor(scrollTop / sectionHeight))
      setSection(s)
    }

    container.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => container.removeEventListener('scroll', onScroll)
  }, [])

  return { progress, section }
}
