import { ExtrudeGeometry, Shape } from 'three'

export function glassGeometry(width: number, height: number) {
  const bevel = 10
  const w = Math.max(20, width - bevel * 2), h = Math.max(20, height - bevel * 2)
  const r = Math.min(44, w / 3, h / 3), x = -w / 2, y = -h / 2
  const shape = new Shape()
  shape.moveTo(x + r, y)
  shape.lineTo(x + w - r, y); shape.quadraticCurveTo(x + w, y, x + w, y + r)
  shape.lineTo(x + w, y + h - r); shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  shape.lineTo(x + r, y + h); shape.quadraticCurveTo(x, y + h, x, y + h - r)
  shape.lineTo(x, y + r); shape.quadraticCurveTo(x, y, x + r, y)
  const geometry = new ExtrudeGeometry(shape, { depth: 18, steps: 1, bevelEnabled: true, bevelSegments: 8, bevelSize: bevel, bevelThickness: 15, curveSegments: 18 })
  geometry.center()
  return geometry
}
