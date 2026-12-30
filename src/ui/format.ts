const FORMAT = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' })
export const euros = (centimes: number) => FORMAT.format(centimes / 100)

export function heure(minute: number): string {
  return `${9 + Math.floor(minute / 60)} h ${String(minute % 60).padStart(2, '0')}`
}
export const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`
export const majuscule = (s: string) => s[0].toUpperCase() + s.slice(1)
