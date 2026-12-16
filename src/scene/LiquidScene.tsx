import { useEffect, useRef, type RefObject } from 'react'
import {
  Color, DirectionalLight, EquirectangularReflectionMapping, ExtrudeGeometry,
  HemisphereLight, Mesh, MeshPhysicalMaterial, ShaderMaterial, Vector2,
  OrthographicCamera, PlaneGeometry, PMREMGenerator, Scene, Shape,
  SRGBColorSpace, TextureLoader, WebGLRenderer,
} from 'three'
import { environment } from '../content/environment'
import { getWaterline } from './depth'

type Props = { surfaceRef: RefObject<HTMLElement | null>; dimmed?: boolean }

// A rounded solid with a curved, thick perimeter. HTML supplies every text/control.
function glassGeometry(width: number, height: number) {
  const bevel = 12
  const w = width - bevel * 2
  const h = height - bevel * 2
  const r = Math.min(44, w / 3, h / 3)
  const x = -w / 2
  const y = -h / 2
  const shape = new Shape()
  shape.moveTo(x + r, y)
  shape.lineTo(x + w - r, y)
  shape.quadraticCurveTo(x + w, y, x + w, y + r)
  shape.lineTo(x + w, y + h - r)
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  shape.lineTo(x + r, y + h)
  shape.quadraticCurveTo(x, y + h, x, y + h - r)
  shape.lineTo(x, y + r)
  shape.quadraticCurveTo(x, y, x + r, y)
  const geometry = new ExtrudeGeometry(shape, {
    depth: 20, steps: 1, bevelEnabled: true, bevelSegments: 8,
    bevelSize: bevel, bevelThickness: 18, curveSegments: 18,
  })
  geometry.center()
  return geometry
}

export default function LiquidScene({ surfaceRef, dimmed = false }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const surface = surfaceRef.current
    if (!canvas || !surface) return
    let renderer: WebGLRenderer
    try {
      renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' })
    } catch {
      return // The photographic scene and CSS glass remain usable without WebGL.
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
    renderer.outputColorSpace = SRGBColorSpace
    const scene = new Scene()
    const camera = new OrthographicCamera(-1, 1, 1, -1, .1, 3000)
    camera.position.z = 1000
    const photo = new TextureLoader().load(environment.image, () => {
      if (disposed) return
      photo.colorSpace = SRGBColorSpace
      reflection.copy(photo)
      reflection.mapping = EquirectangularReflectionMapping
      reflection.needsUpdate = true
      environmentMap = pmrem.fromEquirectangular(reflection)
      material.envMap = environmentMap.texture
      material.needsUpdate = true
      ready = true
      resize()
    }, undefined, () => { canvas.hidden = true })
    const reflection = photo.clone()
    const pmrem = new PMREMGenerator(renderer)
    let environmentMap: ReturnType<PMREMGenerator['fromEquirectangular']> | undefined
    const sea = new TextureLoader().load(environment.underwater.image, () => {
      if (disposed) return
      sea.colorSpace = SRGBColorSpace
      seaReadyUniform.value = 1
      resize()
    })
    const seaReadyUniform = { value: 0 }
    const waterlineUniform = { value: getWaterline() }
    const photoRepeat = new Vector2(1, 1)
    const photoOffset = new Vector2()
    const seaRepeat = new Vector2(1, 1)
    const seaOffset = new Vector2()
    // One opaque photographic backdrop is also visible to the glass transmission pass.
    const backdropMaterial = new ShaderMaterial({
      toneMapped: false,
      uniforms: {
        uPhoto: { value: photo }, uSea: { value: sea }, uWaterline: waterlineUniform, uSeaReady: seaReadyUniform,
        uPhotoRepeat: { value: photoRepeat }, uPhotoOffset: { value: photoOffset },
        uSeaRepeat: { value: seaRepeat }, uSeaOffset: { value: seaOffset },
        uTint: { value: dimmed ? .52 : 1 },
        uRefraction: { value: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1 },
      },
      vertexShader: `varying vec2 vUv;
        void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        uniform sampler2D uPhoto, uSea;
        uniform vec2 uPhotoRepeat, uPhotoOffset, uSeaRepeat, uSeaOffset;
        uniform float uWaterline, uTint, uRefraction, uSeaReady;
        varying vec2 vUv;
        void main() {
          float screenY = 1.0 - vUv.y;
          float waterline = uWaterline + sin(vUv.x * 18.0 + uWaterline * 4.0) * .008 * uRefraction;
          float band = exp(-pow((screenY - waterline) * 24.0, 2.0)) * uRefraction;
          vec2 bend = vec2(sin(vUv.x * 32.0 + uWaterline * 9.0) * .007, .012) * band;
          vec3 land = texture2D(uPhoto, (vUv + bend) * uPhotoRepeat + uPhotoOffset).rgb;
          vec3 ocean = texture2D(uSea, (vUv - bend) * uSeaRepeat + uSeaOffset).rgb;
          float luminance = dot(land, vec3(.2126, .7152, .0722));
          land = max(vec3(0.0), mix(vec3(luminance), land, 1.35)) * 1.12;
          float reveal = smoothstep(waterline - .022, waterline + .022, screenY) * uSeaReady;
          gl_FragColor = vec4(mix(land, ocean, reveal) * uTint, 1.0);
          #include <colorspace_fragment>
        }`,
    })
    const backdropGeometry = new PlaneGeometry(1, 1)
    const backdrop = new Mesh(backdropGeometry, backdropMaterial)
    backdrop.position.z = -200
    scene.add(backdrop)
    const material = new MeshPhysicalMaterial({
      color: 0xeafcff, metalness: 0, roughness: .09,
      transmission: 1, thickness: 90, ior: 1.38,
      clearcoat: 1, clearcoatRoughness: .025,
      envMapIntensity: .85, specularIntensity: 1,
      attenuationColor: new Color(0x9de6ed), attenuationDistance: 500,
      dispersion: .1,
    })
    const glass = new Mesh(glassGeometry(100, 100), material)
    scene.add(glass)
    scene.add(new HemisphereLight(0xe4f7ff, 0x50794d, 1.5))
    const sunlight = new DirectionalLight(0xffffff, 2.5)
    sunlight.position.set(-500, 700, 900)
    scene.add(sunlight)
    let disposed = false
    let ready = false
    let frame = 0
    let lastWidth = 0
    let lastHeight = 0
    let viewportWidth = 0
    let viewportHeight = 0

    function render() {
      frame = 0
      if (disposed || !ready || document.hidden) return
      renderer.render(scene, camera)
      surface?.setAttribute('data-glass-ready', 'true')
    }
    function invalidate() {
      if (!disposed && !frame) frame = requestAnimationFrame(render)
    }
    function resize() {
      if (disposed || !surface) return
      const width = window.innerWidth
      const height = window.innerHeight
      if (width !== viewportWidth || height !== viewportHeight) {
        viewportWidth = width
        viewportHeight = height
        camera.left = -width / 2
        camera.right = width / 2
        camera.top = height / 2
        camera.bottom = -height / 2
        camera.updateProjectionMatrix()
        renderer.setSize(width, height, false)
      }
      backdrop.scale.set(width, height, 1)
      waterlineUniform.value = getWaterline()
      if (photo.image) {
        const aspect = (photo.image as HTMLImageElement).width / (photo.image as HTMLImageElement).height
        const viewportAspect = width / height
        photoRepeat.set(Math.min(viewportAspect / aspect, 1), Math.min(aspect / viewportAspect, 1))
        photoOffset.set((1 - photoRepeat.x) / 2, (1 - photoRepeat.y) / 2)
      }
      if (sea.image) {
        const aspect = (sea.image as HTMLImageElement).width / (sea.image as HTMLImageElement).height
        seaRepeat.set(Math.min(width / height / aspect, 1), Math.min(aspect / (width / height), 1))
        seaOffset.set((1 - seaRepeat.x) / 2, (1 - seaRepeat.y) * .95)
      }
      const bounds = surface.getBoundingClientRect()
      if (surface.offsetWidth !== lastWidth || surface.offsetHeight !== lastHeight) {
        glass.geometry.dispose()
        glass.geometry = glassGeometry(surface.offsetWidth, surface.offsetHeight)
        lastWidth = surface.offsetWidth
        lastHeight = surface.offsetHeight
      }
      glass.position.set(bounds.left + bounds.width / 2 - width / 2, height / 2 - bounds.top - bounds.height / 2, 0)
      glass.visible = bounds.bottom > 0 && bounds.top < height
      syncTilt()
    }
    function syncTilt() {
      if (!surface || disposed) return
      const style = getComputedStyle(surface)
      // CSS screen coordinates point down; Three's world Y axis points up.
      glass.rotation.x = -parseFloat(style.getPropertyValue('--tilt-x') || '0') * Math.PI / 180
      glass.rotation.y = parseFloat(style.getPropertyValue('--tilt-y') || '0') * Math.PI / 180
      invalidate()
    }
    function lostContext(event: Event) {
      event.preventDefault()
      canvas!.hidden = true
      surface?.removeAttribute('data-glass-ready')
    }
    const observer = new ResizeObserver(resize)
    observer.observe(surface)
    window.addEventListener('resize', resize)
    window.addEventListener('scroll', resize, { passive: true })
    surface.addEventListener('glass-tilt', syncTilt)
    document.addEventListener('visibilitychange', invalidate)
    canvas.addEventListener('webglcontextlost', lostContext)
    // Native dialog entrance completes before measuring the final surface position.
    surface.addEventListener('animationend', resize)
    resize()
    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', resize)
      surface.removeEventListener('glass-tilt', syncTilt)
      document.removeEventListener('visibilitychange', invalidate)
      canvas.removeEventListener('webglcontextlost', lostContext)
      surface.removeEventListener('animationend', resize)
      surface.removeAttribute('data-glass-ready')
      glass.geometry.dispose()
      backdropGeometry.dispose()
      material.dispose()
      backdropMaterial.dispose()
      sea.dispose()
      photo.dispose()
      reflection.dispose()
      environmentMap?.dispose()
      pmrem.dispose()
      renderer.dispose()
    }
  }, [surfaceRef, dimmed])

  return <canvas ref={canvasRef} className="liquid-scene" aria-hidden="true" />
}
