import { environment } from '../content/environment'

export function PhotographicEnvironment({ className = '' }: { className?: string }) {
  return (
    <div className={`photographic-environment ${className}`} aria-hidden="true">
      <img className="landscape" src={environment.image} alt="" fetchPriority="high" />
      <img className="underwater-photo" src={environment.underwater.image} alt="" decoding="async" />
    </div>
  )
}
