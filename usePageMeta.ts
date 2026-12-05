import { useEffect } from 'react'
export function usePageMeta(title: string, description?: string) {
  useEffect(() => {
    document.title = title.includes('VoteSpeaks') ? title : `${title} | VoteSpeaks`
    if (description) document.querySelector('meta[name="description"]')?.setAttribute('content', description)
  }, [title, description])
}
