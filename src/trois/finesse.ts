const IMAGES_MESUREES = 40
const TROP_LENT = 1 / 42 // secondes par image

/** Appareil trop lent : on baisse la finesse de l'image plutôt que de saccader. */
export class Finesse {
  ratio = Math.min(devicePixelRatio, 2)
  private mesures: number[] = []

  constructor(private readonly appliquer: () => void) {}

  /** Point de départ : 2 en image détaillée, 1,5 en image légère. */
  partir(max: number): void {
    this.ratio = Math.min(devicePixelRatio, max)
    this.mesures = []
    this.appliquer()
  }

  /** `dt` : secondes depuis l'image précédente. */
  mesurer(dt: number): void {
    if (dt > 1) return // onglet caché
    this.mesures.push(dt)
    if (this.mesures.length < IMAGES_MESUREES) return
    const mediane = this.mesures.sort((a, b) => a - b)[IMAGES_MESUREES / 2]
    this.mesures = []
    if (mediane < TROP_LENT || this.ratio <= 1) return
    this.ratio = Math.max(1, this.ratio - 0.25)
    this.appliquer()
  }
}
