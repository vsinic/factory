// Générateur aléatoire reproductible (mulberry32). Ne JAMAIS utiliser Math.random() dans src/sim.
export function tirer(porteur: { rng: number }): number {
  porteur.rng = (porteur.rng + 0x6d2b79f5) | 0
  let t = porteur.rng
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
