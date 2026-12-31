import {
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderTarget,
} from "three";
import type { PerspectiveCamera, Vector3, WebGLRenderer } from "three";

/** Lens the last frame around the broken pane. Allocate the extra render
 * target only for the transition, and release it even if the room closes. */
export const openHole = (
  renderer: WebGLRenderer,
  scene: Scene,
  camera: PerspectiveCamera,
  point: Vector3,
  reduced: boolean
) => {
  const size = renderer.getDrawingBufferSize(new Vector2());
  const frame = new WebGLRenderTarget(size.x, size.y);
  renderer.setRenderTarget(frame);
  renderer.render(scene, camera);
  renderer.setRenderTarget(null);
  const centre = point.clone().project(camera);

  const origin = new Vector2(centre.x, centre.y)
    .multiplyScalar(0.5)
    .addScalar(0.5)
    .clampScalar(0.04, 0.96);

  const progress = { value: 0 };

  const material = new ShaderMaterial({
    uniforms: {
      source: { value: frame.texture },
      origin: { value: origin },
      aspect: { value: size.x / size.y },
      progress,
    },
    vertexShader: `
 varying vec2 coord;
 void main(){coord=uv; gl_Position=vec4(position.xy,0.,1.);}
 `,
    fragmentShader: `
 varying vec2 coord;
 uniform sampler2D source;
 uniform vec2 origin;
 uniform float aspect,progress;
 void main(){
   vec2 scale=vec2(aspect,1.);
   vec2 delta=(coord-origin)*scale;
   float r=length(delta);
   float t=progress;
   float shrink=1.-smoothstep(.06,1.,t);
   float radius=.093*smoothstep(0.,.35,t)*shrink;
   float pull=t*t/(.15+r);
   float spin=2.2*pull;
   vec2 warped=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*delta;
   vec2 uv=origin+warped*(1.+pull*.5)/(scale*max(.001,shrink));
   float edge=min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y));
   vec4 room=texture2D(source,clamp(uv,0.,1.));
   float coverage=room.a*step(0.,edge);
   vec3 col=room.rgb/max(.001,room.a);
   float d=r-radius;
   float angle=atan(delta.y,delta.x+.00001);
   float light=.6+.4*sin(3.*angle+spin*5.+d*55.);
   float halo=smoothstep(0.,.14,t)*exp(-abs(d)*38.);
   col=col*coverage+smoothstep(0.,.14,t)*(vec3(.46,.13,1.)*exp(-abs(d)*13.)*light+
   vec3(1.,.72,.38)*exp(-abs(d)*140.));
   float alpha=max(coverage, max(halo,1.-smoothstep(-.002,.002,d)))*(1.-smoothstep(.86,1.,t));
   gl_FragColor=vec4(col*smoothstep(0.,.005,d),alpha);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   gl_FragColor.rgb*=alpha;
 }
 `,
  });

  const screen = new Scene();
  const quad = new Mesh(new PlaneGeometry(2, 2), material);
  screen.add(quad);
  const lens = new OrthographicCamera(-1, 1, 1, -1, 0, 2);
  let before = performance.now();
  let elapsed = 0;
  const duration = reduced ? 0 : 1450;

  return {
    draw(now: number) {
      // The first shader compilation can stall a frame on slower GPUs.
      elapsed += Math.max(0, Math.min(100, now - before));
      before = now;
      progress.value = duration === 0 ? 1 : Math.min(1, elapsed / duration);
      renderer.render(screen, lens);

      return elapsed < duration + 260;
    },
    dispose() {
      frame.dispose();
      material.dispose();
      quad.geometry.dispose();
    },
  };
};
