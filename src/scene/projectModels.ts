import * as T from 'three'

// Small geometric project emblems, not claims of exact hardware or project photos.
export function createProjectModel(index: number, material: T.Material) {
  const group = new T.Group()
  function part(geometry: T.BufferGeometry, x = 0, y = 0, z = 0) {
    const mesh = new T.Mesh(geometry, material)
    mesh.position.set(x, y, z); group.add(mesh); return mesh
  }
  if (index === 0) {
    part(new T.BoxGeometry(42, 26, 26), 0, 4)
    part(new T.SphereGeometry(6, 12, 8), -11, 5, 14)
    part(new T.SphereGeometry(6, 12, 8), 11, 5, 14)
    part(new T.CylinderGeometry(8, 11, 17, 16), 0, -19)
    part(new T.BoxGeometry(33, 5, 24), 0, -29)
  } else if (index === 1) {
    const telescope = part(new T.CylinderGeometry(10, 13, 46, 20), 0, 8)
    telescope.rotation.z = -.65
    part(new T.TorusGeometry(14, 3, 8, 30), 12, 27, 0).rotation.x = Math.PI / 2
    part(new T.CylinderGeometry(4, 6, 27, 12), 0, -22)
    part(new T.BoxGeometry(38, 5, 28), 0, -37)
  } else if (index === 2) {
    for (let i = 0; i < 4; i++) {
      const card = part(new T.BoxGeometry(25, 34, 4), (i % 2 ? 1 : -1) * 18, Math.floor(i / 2) * 35 - 18, i * 4)
      card.rotation.z = (i % 2 ? 1 : -1) * .10
    }
    part(new T.TorusGeometry(17, 2, 8, 24))
  } else {
    part(new T.BoxGeometry(45, 15, 33), 0, -5)
    for (const x of [-19, 19]) for (const z of [-20, 20]) {
      const wheel = part(new T.CylinderGeometry(10, 10, 6, 16), x, -13, z)
      wheel.rotation.x = Math.PI / 2
    }
    part(new T.BoxGeometry(8, 33, 8), -14, 18)
    part(new T.BoxGeometry(38, 6, 8), 0, 35)
  }
  return group
}
