import { hipUrl } from '@/config/papers'

interface HipBadgeProps {
  hip: string
}

export function HipBadge({ hip }: HipBadgeProps) {
  return (
    <a
      href={hipUrl(hip)}
      target="_blank"
      rel="noopener noreferrer"
      title={`View ${hip} specification on hips.hanzo.ai`}
      className="inline-flex items-center px-2 py-0.5 text-[11px] font-mono border border-border bg-background text-foreground hover:bg-foreground hover:text-background rounded transition-colors"
    >
      {hip}
    </a>
  )
}
