import { useSynchro } from '../etat/synchro'

export function HorsLigne() {
  if (!useSynchro(s => s.horsLigne)) return null
  return (
    <span className="pastille hors-ligne" title="Hors ligne : ta partie est gardée sur cet appareil" aria-label="Hors ligne">
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M7 18h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.1 9.6 4.3 4.3 0 0 0 7 18Z" /><path d="M4 4l16 16" />
      </svg>
    </span>
  )
}
