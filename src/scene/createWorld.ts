import * as T from 'three'
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'
import { stepSchool, type Fish } from '../simulations/boids'
import { cameraLookOffset, isFloorStage } from './depth'

const asset = (name: string) => `${import.meta.env.BASE_URL}assets/${name}`

export function createWorld(renderer: T.WebGLRenderer, invalidate: () => void, compact: boolean) {
  const scene = new T.Scene()
  scene.background = new T.Color(0x9ddcff)
  const camera = new T.PerspectiveCamera(48, 1, .08, 700)
  const fog = new T.FogExp2(0x56c9e7, .0018)
  const depthColors = [0x78d9ef, 0x35b8d6, 0x138caf, 0x086e98, 0x074d76, 0x063251, 0x041e36, 0x073b50].map(color => new T.Color(color))
  scene.fog = fog
  let disposed = false
  let environmentTarget: T.WebGLRenderTarget | undefined
  const textures: T.Texture[] = []
  const loader = new T.TextureLoader()
  function texture(name: string, repeat = 1, color = true) {
    const map = loader.load(asset(name), invalidate)
    if (color) map.colorSpace = T.SRGBColorSpace
    map.wrapS = map.wrapT = T.RepeatWrapping
    map.repeat.set(repeat, repeat)
    map.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy())
    textures.push(map)
    return map
  }
  const grass = texture('shore-grass.jpg', 12)
  const grassNormal = texture('shore-grass-normal.jpg', 12, false)
  const sand = texture('shore-sand.jpg', 15)
  const skyMaterial = new T.MeshBasicMaterial({ color: 0xb9e9ff, side: T.BackSide, fog: true })
  const sky = new T.Mesh(new T.SphereGeometry(350, 40, 24), skyMaterial)
  sky.position.y = 15
  scene.add(sky)
  new HDRLoader().load(asset('coastal-sky.hdr'), hdr => {
    if (disposed) { hdr.dispose(); return }
    hdr.mapping = T.EquirectangularReflectionMapping
    const pmrem = new T.PMREMGenerator(renderer)
    environmentTarget = pmrem.fromEquirectangular(hdr)
    scene.environment = environmentTarget.texture
    skyMaterial.map = hdr
    skyMaterial.color.set(0xffffff)
    skyMaterial.needsUpdate = true
    textures.push(hdr)
    pmrem.dispose()
    invalidate()
  })

  const sunlight = new T.DirectionalLight(0xfffae6, 3)
  sunlight.position.set(-40, 80, 25)
  scene.add(sunlight, new T.HemisphereLight(0xc4f6ff, 0x487544, 2.4))

  // A single physical coastline surrounds a deep, open channel at x=0.
  const terrainGeometry = new T.PlaneGeometry(300, 360, compact ? 65 : 120, compact ? 70 : 130)
  terrainGeometry.rotateX(-Math.PI / 2)
  terrainGeometry.translate(0, 0, -95)
  const positions = terrainGeometry.attributes.position
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i), z = positions.getZ(i)
    const hill = (cx: number, cz: number, rx: number, rz: number, h: number) => h * Math.exp(-(((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2))
    const height = -10 + hill(-48, -40, 39, 65, 28) + hill(70, -95, 48, 75, 32) + hill(-8, -165, 110, 52, 29)
    positions.setY(i, height + Math.sin(x * .16) * Math.sin(z * .12) * .35)
  }
  const shoreline: number[] = []
  const terrainIndices = terrainGeometry.index!
  for (let i = 0; i < terrainIndices.count; i += 3) {
    const a = terrainIndices.getX(i), b = terrainIndices.getX(i + 1), c = terrainIndices.getX(i + 2)
    if (Math.max(positions.getY(a), positions.getY(b), positions.getY(c)) > -.6) shoreline.push(a, b, c)
  }
  terrainGeometry.setIndex(shoreline)
  terrainGeometry.computeVertexNormals()
  const terrainMaterial = new T.MeshStandardMaterial({ map: grass, normalMap: grassNormal, normalScale: new T.Vector2(.45, .45), color: 0xb2ed65, roughness: .95 })
  terrainMaterial.onBeforeCompile = shader => {
    shader.uniforms.uSand = { value: sand }
    shader.vertexShader = `varying float vHeight;\n${shader.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\nvHeight = position.y;')
    shader.fragmentShader = `uniform sampler2D uSand; varying float vHeight;\n${shader.fragmentShader}`.replace('#include <map_fragment>', `#include <map_fragment>
      vec3 beach = texture2D(uSand, vMapUv).rgb * vec3(1.35, 1.24, .96);
      diffuseColor.rgb = mix(beach, diffuseColor.rgb, smoothstep(.2, 2.8, vHeight));`)
  }
  const terrain = new T.Mesh(terrainGeometry, terrainMaterial)
  scene.add(terrain)

  const waterGeometry = new T.PlaneGeometry(650, 650, compact ? 55 : 110, compact ? 55 : 110)
  waterGeometry.rotateX(-Math.PI / 2)
  const waterTime = { value: 0 }
  const waterMaterial = new T.MeshPhysicalMaterial({
    color: 0x31c9d4, roughness: .075, metalness: .16, transmission: compact ? 0 : .72,
    thickness: 5, ior: 1.333, clearcoat: 1, envMapIntensity: 1.45,
    attenuationColor: new T.Color(0x09b4c5), attenuationDistance: 25, side: T.DoubleSide,
  })
  waterMaterial.onBeforeCompile = shader => {
    shader.uniforms.uOceanTime = waterTime
    shader.vertexShader = `uniform float uOceanTime;\n${shader.vertexShader}`
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        transformed.y += sin(position.x * .43 + uOceanTime * .65) * .13 + sin(position.z * .31 - uOceanTime * .4) * .10;`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        objectNormal = normalize(vec3(-.056 * cos(position.x * .43 + uOceanTime * .65), 1.0, -.031 * cos(position.z * .31 - uOceanTime * .4)));`)
  }
  const water = new T.Mesh(waterGeometry, waterMaterial)
  scene.add(water)

  // The sea floor is physically far below and also gated to the final stage.
  const floorGeometry = new T.PlaneGeometry(350, 350, 60, 60)
  floorGeometry.rotateX(-Math.PI / 2)
  const floorPosition = floorGeometry.attributes.position
  for (let i = 0; i < floorPosition.count; i++) floorPosition.setY(i, -146 + Math.sin(floorPosition.getX(i) * .07) * 2 + Math.cos(floorPosition.getZ(i) * .11) * 1.5)
  floorGeometry.computeVertexNormals()
  const floor = new T.Mesh(floorGeometry, new T.MeshStandardMaterial({ map: sand, color: 0xc9e2d8, roughness: .9 }))
  floor.position.z = -30
  scene.add(floor)
  const rocks = new T.Group()
  for (let i = 0; i < 18; i++) {
    const rock = new T.Mesh(new T.DodecahedronGeometry(1, 1), new T.MeshStandardMaterial({ map: sand, color: i % 3 ? 0x528e91 : 0x62bab0, roughness: .85 }))
    rock.position.set(Math.sin(i * 2.4) * (15 + i * 1.8), -144, -15 - i * 5)
    rock.scale.set(2 + i % 4, 2 + i % 3, 3 + i % 2)
    rocks.add(rock)
  }
  scene.add(rocks)

  const shaftMaterial = new T.MeshBasicMaterial({ color: 0xadfaff, transparent: true, opacity: .035, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending })
  for (let i = 0; i < 4; i++) {
    const shaft = new T.Mesh(new T.CylinderGeometry(.7, 6, 88, 12, 1, true), shaftMaterial)
    shaft.position.set(-28 + i * 16, -43, -38 - i * 7)
    shaft.rotation.z = -.18
    scene.add(shaft)
  }

  const fishGeometry = new T.SphereGeometry(1, 10, 6)
  const tailGeometry = new T.ConeGeometry(.28, .6, 3)
  tailGeometry.rotateZ(Math.PI / 2)
  const schools: { fish: Fish[]; meshes: T.Group[]; y: number }[] = []
  for (const [schoolIndex, y] of [-7, -25, -48, -73, -103].entries()) {
    const fish: Fish[] = [], meshes: T.Group[] = []
    const material = new T.MeshStandardMaterial({ color: [0x9cdeef, 0x58dbe2, 0xd9eec8, 0x61c6ee, 0x9de6e4][schoolIndex], metalness: .4, roughness: .22 })
    for (let i = 0; i < (compact ? 9 : 17); i++) {
      fish.push({ x: Math.sin(i * 2.7) * 25, y: y + Math.cos(i * 2.2) * 6, z: -14 - i * 2, vx: Math.cos(i) * 2, vy: .15, vz: Math.sin(i) })
      const body = new T.Mesh(fishGeometry, material)
      body.scale.set(.72, .20, .16)
      const tail = new T.Mesh(tailGeometry, material)
      tail.position.x = -.8
      const group = new T.Group()
      group.add(body, tail)
      scene.add(group)
      meshes.push(group)
    }
    schools.push({ fish, meshes, y })
  }

  const ornaments = new T.Group()
  const chrome = new T.MeshStandardMaterial({ color: 0xd8ffff, metalness: .85, roughness: .16 })
  for (let i = 0; i < 7; i++) {
    const gear = new T.Group()
    gear.add(new T.Mesh(new T.TorusGeometry(.9, .20, 8, 30), chrome))
    for (let tooth = 0; tooth < 10; tooth++) {
      const part = new T.Mesh(new T.BoxGeometry(.35, .35, .25), chrome)
      const angle = tooth / 10 * Math.PI * 2
      part.position.set(Math.cos(angle) * 1.05, Math.sin(angle) * 1.05, 0)
      part.rotation.z = angle
      gear.add(part)
    }
    gear.position.set((i % 2 ? 1 : -1) * (13 + i), -22 - i * 15, -8 - i * 3)
    ornaments.add(gear)
  }
  scene.add(ornaments)

  const constellation = new T.Group()
  const nodePositions: T.Vector3[] = []
  for (let i = 0; i < 24; i++) {
    const angle = i * 2.399
    const position = new T.Vector3(Math.cos(angle) * (8 + i % 5 * 3), -73 + Math.sin(i * 1.8) * 10, -15 + Math.sin(angle) * 8)
    nodePositions.push(position)
    const node = new T.Mesh(new T.SphereGeometry(.32 + i % 3 * .1, 12, 8), new T.MeshPhysicalMaterial({ color: i % 3 ? 0x41e2ed : 0xcdf8aa, emissive: 0x1585b8, emissiveIntensity: .5, metalness: .2, roughness: .1, clearcoat: 1 }))
    node.position.copy(position)
    constellation.add(node)
  }
  const connections: number[] = []
  nodePositions.forEach((a, i) => nodePositions.forEach((b, j) => { if (j > i && a.distanceTo(b) < 11) connections.push(...a.toArray(), ...b.toArray()) }))
  const lines = new T.BufferGeometry()
  lines.setAttribute('position', new T.Float32BufferAttribute(connections, 3))
  constellation.add(new T.LineSegments(lines, new T.LineBasicMaterial({ color: 0x70e8ef, transparent: true, opacity: .28 })))
  scene.add(constellation)

  return {
    scene, camera,
    get environment() { return scene.environment },
    update(depth: number, progress: number, time: number, dt: number) {
      camera.position.set(0, depth, 24)
      camera.lookAt(0, depth + cameraLookOffset(depth), -65)
      const submerged = T.MathUtils.smoothstep(-depth, -.05, 1.5)
      const lower = Math.min(7, Math.floor(progress)), upper = Math.min(7, lower + 1)
      fog.color.copy(depthColors[lower]).lerp(depthColors[upper], progress - lower)
      fog.density = .0018 + submerged * (.018 + progress * .0018)
      scene.background = fog.color
      waterTime.value = time
      floor.visible = rocks.visible = isFloorStage(progress)
      schools.forEach(school => {
        const visible = Math.abs(school.y - depth) < 36
        if (visible && dt) stepSchool(school.fish, dt, school.y)
        school.meshes.forEach((mesh, i) => {
          mesh.visible = visible
          const fish = school.fish[i]
          mesh.position.set(fish.x, fish.y, fish.z)
          mesh.rotation.y = -Math.atan2(fish.vz, fish.vx)
          mesh.rotation.z = Math.atan2(fish.vy, Math.hypot(fish.vx, fish.vz))
        })
      })
      ornaments.children.forEach((gear, i) => { gear.rotation.set(time * .07, i * .3 + time * .1, i * .4) })
      return floor.visible
    },
    dispose() {
      disposed = true
      const geometries = new Set<T.BufferGeometry>(), materials = new Set<T.Material>()
      scene.traverse(object => {
        if (object instanceof T.Mesh || object instanceof T.LineSegments) {
          geometries.add(object.geometry)
          const material = object.material
          if (Array.isArray(material)) material.forEach(m => materials.add(m)); else materials.add(material)
        }
      })
      geometries.forEach(g => g.dispose()); materials.forEach(m => m.dispose()); textures.forEach(t => t.dispose()); environmentTarget?.dispose()
    },
  }
}
