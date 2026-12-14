export type Action = 'jump' | 'pause' | 'enter' | 'burst'
export function keyboard(code: string, repeat: boolean): Action | undefined {
  if (repeat) return
  switch (code) {
    case 'ShiftLeft':
    case 'ShiftRight':
      return 'burst'
    case 'Space':
      return 'jump'
    case 'Escape':
      return 'pause'
    case 'Enter':
      return 'enter'
  }
}
export function listen(surface: HTMLElement, send: (action: Action) => void) {
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    if (e.target instanceof HTMLButtonElement && e.code !== 'Escape') return
    const action = keyboard(e.code, e.repeat)
    if (action) {
      e.preventDefault()
      send(action)
    }
  })
  surface.addEventListener('pointerdown', (e) => {
    if ((e.target as Element).closest('button,.veil')) return
    if (e.button === 0 && e.isPrimary) {
      e.preventDefault()
      send('jump')
    }
  })
}
