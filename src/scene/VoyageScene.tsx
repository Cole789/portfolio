import { useEffect, useRef, useState } from 'react'
import * as T from 'three'
import { createWorld } from './createWorld'
import { getVoyage } from './depth'
import { glassGeometry } from './glassGeometry'

type Surface = { mesh: T.Mesh; width: number; height: number; capsule: boolean }

export default function VoyageScene() {
  const ref = useRef<HTMLCanvasElement>(null)
  const [compact, setCompact] = useState(() => matchMedia('(max-width: 799px)').matches)
  useEffect(() => {
    const media = matchMedia('(max-width: 799px)')
    const update = () => setCompact(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
    let renderer: T.WebGLRenderer
    try { renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }) } catch { return }
    renderer.setPixelRatio(Math.min(devicePixelRatio, compact ? 1.1 : 1.35))
    renderer.outputColorSpace = T.SRGBColorSpace
    renderer.toneMapping = T.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.05
    const frameTexture = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType })
    const overlay = new T.Scene()
    const uiCamera = new T.OrthographicCamera(-1, 1, 1, -1, .1, 2500)
    uiCamera.position.z = 1000
    const backingMaterial = new T.MeshBasicMaterial({ map: frameTexture.texture, toneMapped: false })
    const backing = new T.Mesh(new T.PlaneGeometry(1, 1), backingMaterial)
    backing.position.z = -180
    overlay.add(backing)
    const glass = new T.MeshPhysicalMaterial({ color: 0xe9fcff, metalness: 0, roughness: .11, transmission: 1, thickness: 65, ior: 1.39, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: .85, attenuationColor: new T.Color(0xb2eef1), attenuationDistance: 550 })
    const capsuleMaterial = glass.clone()
    capsuleMaterial.color.set(0xbdfaff)
    capsuleMaterial.thickness = 110
    capsuleMaterial.roughness = .065
    overlay.add(new T.HemisphereLight(0xffffff, 0x88cbd8, 2))
    const softbox = new T.DirectionalLight(0xffffff, 3)
    softbox.position.set(-600, 800, 1000)
    overlay.add(softbox)
    const surfaces = new Map<HTMLElement, Surface>()
    let frame = 0, disposed = false, previous = 0, elapsed = 0, width = 0, height = 0
    const world = createWorld(renderer, schedule, compact)

    function schedule() { if (!disposed && !frame && !document.hidden) frame = requestAnimationFrame(render) }
    function render(now: number) {
      frame = 0
      if (disposed || document.hidden) return
      const animate = document.documentElement.dataset.sceneMotion !== 'paused'
      const dt = previous ? Math.min(.05, (now - previous) / 1000) : 0
      // Limit the animated scene to 30 fps, and 24 fps on small screens.
      if (animate && previous && now - previous < (compact ? 41 : 32)) { schedule(); return }
      previous = now
      if (animate) elapsed += dt
      if (width !== innerWidth || height !== innerHeight) {
        width = innerWidth; height = innerHeight
        renderer.setSize(width, height, false)
        frameTexture.setSize(Math.round(width * renderer.getPixelRatio()), Math.round(height * renderer.getPixelRatio()))
        world.camera.aspect = width / height; world.camera.updateProjectionMatrix()
        uiCamera.left = -width / 2; uiCamera.right = width / 2; uiCamera.top = height / 2; uiCamera.bottom = -height / 2; uiCamera.updateProjectionMatrix()
        backing.scale.set(width, height, 1)
      }
      const voyage = getVoyage()
      const floorVisible = world.update(voyage.depth, voyage.progress, elapsed, animate ? dt : 0)
      canvas!.dataset.cameraY = voyage.depth.toFixed(2)
      canvas!.dataset.floorVisible = String(floorVisible)
      canvas!.dataset.stage = String(voyage.index)
      canvas!.dataset.animationTime = elapsed.toFixed(2)
      if (compact) {
        renderer.setRenderTarget(null)
        renderer.render(world.scene, world.camera)
        document.documentElement.dataset.webgl = 'ready'
        if (animate) schedule()
        return
      }
      const modal = document.querySelector('dialog[open]')
      backingMaterial.color.set(modal ? 0xb0c8d5 : 0xffffff)
      if (world.environment && glass.envMap !== world.environment) {
        glass.envMap = capsuleMaterial.envMap = world.environment
        glass.needsUpdate = capsuleMaterial.needsUpdate = true
      }
      const live = new Set<HTMLElement>()
      document.querySelectorAll<HTMLElement>('[data-liquid], [data-capsule]').forEach(element => {
        if (modal && !modal.contains(element)) return
        const bounds = element.getBoundingClientRect()
        if (bounds.bottom < -80 || bounds.top > height + 80 || bounds.width < 10 || !element.checkVisibility()) return
        live.add(element)
        const capsule = element.hasAttribute('data-capsule')
        let record = surfaces.get(element)
        if (!record || record.width !== element.offsetWidth || record.height !== element.offsetHeight) {
          if (record) { overlay.remove(record.mesh); record.mesh.geometry.dispose(); }
          const radius = Math.min(element.offsetWidth * .42, element.offsetHeight * .42)
          const mesh = new T.Mesh(capsule ? new T.SphereGeometry(radius, compact ? 24 : 48, compact ? 16 : 32) : glassGeometry(element.offsetWidth, element.offsetHeight), capsule ? capsuleMaterial : glass)
          overlay.add(mesh)
          record = { mesh, width: element.offsetWidth, height: element.offsetHeight, capsule }
          surfaces.set(element, record)
        }
        const x = bounds.left + bounds.width / 2 - width / 2, y = height / 2 - bounds.top - bounds.height / 2
        record.mesh.position.set(x, y, 0)
        const style = getComputedStyle(element)
        record.mesh.rotation.x = -parseFloat(style.getPropertyValue('--tilt-x') || '0') * Math.PI / 180
        record.mesh.rotation.y = parseFloat(style.getPropertyValue('--tilt-y') || '0') * Math.PI / 180
        element.dataset.glassReady = 'true'
      })
      surfaces.forEach((record, element) => { if (!live.has(element)) { overlay.remove(record.mesh); record.mesh.geometry.dispose(); element.removeAttribute('data-glass-ready'); surfaces.delete(element) } })
      renderer.setRenderTarget(frameTexture)
      renderer.render(world.scene, world.camera)
      renderer.setRenderTarget(null)
      renderer.render(overlay, uiCamera)
      document.documentElement.dataset.webgl = 'ready'
      if (animate) schedule()
    }
    function resume() { previous = 0; schedule() }
    function contextLost(event: Event) { event.preventDefault(); canvas!.hidden = true; document.documentElement.removeAttribute('data-webgl') }
    const observer = new MutationObserver(schedule)
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['open'] })
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    document.addEventListener('glass-tilt', schedule, true)
    document.addEventListener('scene-motion', resume)
    document.addEventListener('visibilitychange', resume)
    reducedMotion.addEventListener('change', resume)
    canvas.addEventListener('webglcontextlost', contextLost)
    schedule()
    return () => {
      disposed = true; cancelAnimationFrame(frame); observer.disconnect()
      window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule)
      document.removeEventListener('glass-tilt', schedule, true); document.removeEventListener('visibilitychange', resume)
      document.removeEventListener('scene-motion', resume)
      reducedMotion.removeEventListener('change', resume); canvas.removeEventListener('webglcontextlost', contextLost)
      surfaces.forEach((record, element) => { record.mesh.geometry.dispose(); element.removeAttribute('data-glass-ready') })
      world.dispose(); frameTexture.dispose(); backing.geometry.dispose(); backingMaterial.dispose(); glass.dispose(); capsuleMaterial.dispose(); renderer.dispose()
      document.documentElement.removeAttribute('data-webgl')
    }
  }, [compact])
  return <canvas ref={ref} className="voyage-scene" aria-hidden="true" />
}
