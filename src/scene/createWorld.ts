import * as T from 'three'
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'
import { stepSchool, type Fish } from '../simulations/boids'
import { cameraLookOffset, isFloorStage } from './depth'
import { oceanGLSL, sampleOcean } from './ocean'

const asset = (name: string) => `${import.meta.env.BASE_URL}assets/${name}`

// Photographic cards in a perspective scene. Only the water has sculpted geometry.
export function createWorld(renderer: T.WebGLRenderer, invalidate: () => void, compact: boolean) {
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(48,1,.08,700)
  const fog = new T.FogExp2(0x50c8e4,.001)
  scene.fog=fog
  const palette=[0x7adff3,0x36c4dd,0x148fb6,0x08739d,0x08577f,0x063955,0x04223b,0x074359].map(c=>new T.Color(c))
  const textures:T.Texture[]=[]
  let disposed=false, environmentTarget:T.WebGLRenderTarget|undefined
  const loader=new T.TextureLoader()
  const load=(name:string)=>{const map=loader.load(asset(name),invalidate);map.colorSpace=T.SRGBColorSpace;textures.push(map);return map}
  const landPhoto=load('rolling-hill-adrien-olichon.jpg')
  landPhoto.repeat.set(1,.52);landPhoto.offset.y=.03
  const reefPhoto=load('reef-in-sunlight-noaa.jpg')
  const fishPhotos=[load('clownfish-cc0.png'),load('blue-tang-cc0.png')]
  const light=new T.DirectionalLight(0xffffff,3)
  light.position.set(-35,70,40)
  scene.add(light,new T.HemisphereLight(0xc9f9ff,0x098bad,2))
  const skyPhoto=load('rolling-hill-adrien-olichon.jpg')
  skyPhoto.repeat.set(1,.62);skyPhoto.offset.y=.38
  const skyMaterial=new T.MeshBasicMaterial({map:skyPhoto,color:0xffffff,fog:true,side:T.DoubleSide,toneMapped:false})
  const sky=new T.Mesh(new T.PlaneGeometry(1100,500),skyMaterial)
  sky.position.set(0,85,-340)
  scene.add(sky)
  new HDRLoader().load(asset('coastal-sky.hdr'),hdr=>{
    if(disposed){hdr.dispose();return}
    hdr.mapping=T.EquirectangularReflectionMapping
    const pmrem=new T.PMREMGenerator(renderer)
    environmentTarget=pmrem.fromEquirectangular(hdr);scene.environment=environmentTarget.texture
    textures.push(hdr);pmrem.dispose();invalidate()
  })
  const landTint={value:new T.Color(0x20a6c5)}
  const landCards:T.Mesh[]=[]
  for(let i=0;i<3;i++){
    const material=new T.MeshBasicMaterial({map:landPhoto,transparent:true,depthWrite:false,side:T.DoubleSide,fog:true})
    material.onBeforeCompile=shader=>{
      shader.uniforms.uSeaTint=landTint
      shader.vertexShader=`varying float vWorldHeight;\n${shader.vertexShader}`.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvWorldHeight=(modelMatrix*vec4(transformed,1.0)).y;')
      shader.fragmentShader=`uniform vec3 uSeaTint; varying float vWorldHeight;\n${shader.fragmentShader}`.replace('#include <map_fragment>',`#include <map_fragment>
        float edge=smoothstep(0.0,.06,vMapUv.x)*(1.0-smoothstep(.94,1.0,vMapUv.x));
        float skyKey=smoothstep(.001,.025,diffuseColor.g-diffuseColor.b);
        float earth=mix(1.0,skyKey,smoothstep(.23,.30,vMapUv.y));
        float submerged=smoothstep(-14.0,0.0,vWorldHeight);
        float luma=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
        diffuseColor.rgb=max(vec3(0.0),mix(vec3(luma),diffuseColor.rgb,1.7))*1.8;
        diffuseColor.rgb*=vec3(.87,1.22,.86);
        diffuseColor.rgb=mix(uSeaTint,diffuseColor.rgb,submerged);
        diffuseColor.a*=edge*earth*submerged;`)
    }
    const card=new T.Mesh(new T.PlaneGeometry(i===2?170:125,65),material)
    card.position.set([-65,70,0][i],20,[-45,-58,-135][i]);card.rotation.y=[.12,-.14,0][i]
    if(i===1)card.scale.x=-1
    scene.add(card);landCards.push(card)
  }
  // The reef is a photographic depth card, reserved for the last stage.
  const reefMaterial=new T.MeshBasicMaterial({map:reefPhoto,fog:false,transparent:true,depthWrite:false})
  const reef=new T.Mesh(new T.PlaneGeometry(140,210),reefMaterial)
  reef.position.set(0,-150,-110);scene.add(reef)

  const waterTime={value:0}
  const waterGeometry=new T.PlaneGeometry(400,400,compact?120:300,compact?120:300)
  waterGeometry.rotateX(-Math.PI/2)
  const waterMaterial=new T.MeshPhysicalMaterial({color:0x49d9e5,roughness:.12,metalness:0,transmission:compact?0:.82,thickness:1.2,ior:1.333,clearcoat:.35,envMapIntensity:.9,attenuationColor:new T.Color(0x0da9c3),attenuationDistance:20,side:T.DoubleSide})
  waterMaterial.onBeforeCompile=shader=>{
    shader.uniforms.uOceanTime=waterTime
    shader.vertexShader=`uniform float uOceanTime; varying vec3 vWaterPoint;\n${oceanGLSL}\n${shader.vertexShader}`
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        vec3 wavePoint,waveNormal;
        oceanSurface(position.xz,uOceanTime,wavePoint,waveNormal);
        transformed=wavePoint;vWaterPoint=wavePoint;`)
      .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
        vec3 normalPoint,surfaceNormal;
        oceanSurface(position.xz,uOceanTime,normalPoint,surfaceNormal);
        objectNormal=surfaceNormal;`)
    shader.fragmentShader=`uniform float uOceanTime; varying vec3 vWaterPoint;\n${shader.fragmentShader}`.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      vec3 ripple=vec3(cos(vWaterPoint.x*2.3+vWaterPoint.z*1.7-uOceanTime*3.8)*.035,0.0,
                      sin(vWaterPoint.z*3.1-vWaterPoint.x*1.2-uOceanTime*4.5)*.027);
      normal=normalize(normal+mat3(viewMatrix)*ripple);`)
  }
  scene.add(new T.Mesh(waterGeometry,waterMaterial))

  const schools:{fish:Fish[];images:T.Mesh[];y:number}[]=[]
  const fishClock={value:0}
  for(const [schoolIndex,y] of [-5,-23,-47,-73,-101].entries()){
    const fish:Fish[]=[],images:T.Mesh[]=[]
    const material=new T.MeshBasicMaterial({map:fishPhotos[schoolIndex%2],transparent:true,alphaTest:.03,depthWrite:false,side:T.DoubleSide,fog:true,toneMapped:false,color:0xffffff})
    material.onBeforeCompile=shader=>{
      shader.uniforms.uFishClock=fishClock
      shader.vertexShader=`uniform float uFishClock;\n${shader.vertexShader}`.replace('#include <begin_vertex>',`#include <begin_vertex>
        float tail=pow(clamp(uv.x,0.0,1.0),2.0);
        transformed.z+=sin(uFishClock*6.0+uv.x*6.0)*tail*.14;`)
    }
    for(let i=0;i<(compact?7:12);i++){
      fish.push({x:Math.sin(i*2.7)*23,y:y+Math.cos(i*2.2)*5,z:-10-i*2.5,vx:Math.cos(i)*2,vy:.1,vz:Math.sin(i)})
      const image=new T.Mesh(new T.PlaneGeometry(4.5,4.5,12,3),material)
      scene.add(image);images.push(image)
    }
    schools.push({fish,images,y})
  }
  // Billboard rings produce the crossing bubbles without spherical models.
  const bubbleMaterial=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uOpacity:{value:1}},vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,fragmentShader:`varying vec2 vUv;uniform float uOpacity;void main(){float d=length(vUv-.5);float ring=exp(-pow((d-.39)*65.0,2.0));float shine=exp(-length((vUv-vec2(.31,.70))*25.0));gl_FragColor=vec4(.75,.98,1.0,(ring*.55+shine)*uOpacity);}`})
  const bubbles:T.Mesh[]=[]
  for(let i=0;i<32;i++){const b=new T.Mesh(new T.PlaneGeometry(.5,.5),bubbleMaterial);scene.add(b);bubbles.push(b)}
  let previousSurfaceDistance=8,burstStart=-100,burstDepth=0
  return {
    scene,camera,
    get environment(){return scene.environment},
    update(depth:number,progress:number,time:number,dt:number){
      camera.position.set(0,depth,24);camera.lookAt(0,depth+cameraLookOffset(depth),-65)
      const lower=Math.min(7,Math.floor(progress)),upper=Math.min(7,lower+1)
      fog.color.copy(palette[lower]).lerp(palette[upper],progress-lower);landTint.value.copy(fog.color)
      fog.density=.001+T.MathUtils.smoothstep(-depth,0,2)*(.012+progress*.0017)
      scene.background=fog.color
      waterTime.value=fishClock.value=time
      sky.visible=depth>-.8
      sky.position.x=Math.sin(time*.015)*3
      landCards.forEach((card,i)=>{card.position.x=[-65,70,0][i]+Math.sin(time*.04+i)*.12})
      reef.visible=isFloorStage(progress);reefMaterial.opacity=T.MathUtils.smoothstep(progress,6.55,6.9)
      reef.scale.setScalar(Math.max(1.45,camera.aspect*1.05))
      schools.forEach(school=>{
        const visible=Math.abs(depth-school.y)<30
        if(visible&&dt)stepSchool(school.fish,dt,school.y)
        school.images.forEach((image,i)=>{
          const f=school.fish[i];image.visible=visible;image.position.set(f.x,f.y,f.z)
          image.rotation.set(0,Math.sin(time*.8+i)*.16,Math.atan2(f.vy,Math.abs(f.vx)+.2)*.2)
          image.scale.x=f.vx>0?-1:1
        })
      })
      const surfaceDistance=depth-sampleOcean(0,24,time).point.y
      if(previousSurfaceDistance>0&&surfaceDistance<=0&&time-burstStart>3){burstStart=time;burstDepth=depth}
      previousSurfaceDistance=surfaceDistance
      const age=time-burstStart
      bubbleMaterial.uniforms.uOpacity.value=Math.max(0,1-age/3)
      bubbles.forEach((b,i)=>{b.visible=age>=0&&age<3;b.position.set(Math.cos(i*2.399)*(2+i%7),burstDepth-3+i%5*.6+age*(2+i%3*.4),10+i%5*1.4);b.quaternion.copy(camera.quaternion)})
      return reef.visible
    },
    dispose(){
      disposed=true
      const geometries=new Set<T.BufferGeometry>(),materials=new Set<T.Material>()
      scene.traverse(o=>{if(o instanceof T.Mesh){geometries.add(o.geometry);if(Array.isArray(o.material))o.material.forEach(m=>materials.add(m));else materials.add(o.material)}})
      geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());environmentTarget?.dispose()
    },
  }
}
