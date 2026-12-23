"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const SHAPES: Record<string, number> = { "/": 0, "/about": 1, "/projects": 2, "/contact": 3 };

const VERTEX = "attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}";

// Raymarches four signed-distance shapes, morphs between them, and dithers the result
// to two colours with an 8x8 Bayer matrix.
//
// Everything that is the same for the whole frame arrives as a uniform. Rays are marched in the
// shape's own rotated space, so nothing has to be rotated per step. The floor is intersected
// directly, and rays that miss the shape's bounding sphere (RR) are never marched. RS is that
// sphere plus the reach of the soft shadow. C holds the contact page blobs, OA and AMP up to four
// click ripples (origin and age, strength).
const FRAGMENT = `precision highp float;
uniform vec2 R;uniform mat3 M;uniform vec3 RO,LD,UP,LO,HI,C[5];uniform vec4 OA[4],AMP;
uniform float OX,SH,F,TW,KA,KP,RIP,RR,RS,NI;
float b2(vec2 a){a=floor(a);return fract(dot(a,vec2(.5,a.y*.75)));}
float b4(vec2 a){return b2(.5*a)*.25+b2(a);}
float b8(vec2 a){return b4(.5*a)*.25+b2(a);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float tor(vec3 p,vec2 t){return length(vec2(length(p.xz)-t.x,p.y))-t.y;}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float s0(vec3 p){float sp=length(p)-1.25;float g=abs(dot(sin(p*3.6),cos(p.zxy*3.6)))/3.6-.045;return max(sp,g);}
float s1(vec3 p){p.xz*=rot(p.y*TW);return box(p,vec3(.52,1.08,.52),.1);}
float s2(vec3 p){float a=tor(p-vec3(.45,0,0),vec2(.72,.2));vec3 q=(p+vec3(.45,0,0)).xzy;return min(a,tor(q,vec2(.72,.2)));}
float s3(vec3 p){float d=length(p)-.5;for(int i=0;i<5;i++)d=smin(d,length(p-C[i])-.3,.42);return d;}
float shp(float i,vec3 p){return i<.5?s0(p):i<1.5?s1(p):i<2.5?s2(p):s3(p);}
float wave(vec4 o,float amp,vec3 p){if(amp<=0.)return 0.;float a=o.w,l=length(p-o.xyz);return sin(l*6.-a*9.)*amp*exp(-l*.3)*smoothstep(a*1.4+.2,a*1.4-.4,l);}
float obj(vec3 p){float d=shp(SH,p);if(F>0.)d=mix(d,shp(SH+1.,p),F);
  if(KA>0.)d+=sin(length(p)*11.-KP)*KA;
  if(RIP>0.)d+=wave(OA[0],AMP.x,p)+wave(OA[1],AMP.y,p)+wave(OA[2],AMP.z,p)+wave(OA[3],AMP.w,p);
  return d;}
vec3 nrm(vec3 p){vec3 n=vec3(0);for(int i=0;i<4;i++){vec3 e=i==0?vec3(1,-1,-1):i==1?vec3(-1,-1,1):i==2?vec3(-1,1,-1):vec3(1);n+=e*obj(p+e*.0015);}return normalize(n);}
float sha(vec3 o){float b=dot(o,LD),h=b*b-dot(o,o)+RS*RS;if(h<0.)return 1.;h=sqrt(h);float e=min(h-b,6.);if(e<0.)return 1.;
  float r=1.,t=.03+.25*floor(max(-b-h-.03,0.)*4.);for(int i=0;i<32;i++){float d=obj(o+LD*t);r=min(r,10.*d/t);t+=clamp(d,.02,.25);if(r<.01||t>e)break;}return clamp(r,0.,1.);}
void main(){vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;uv.x-=OX;vec3 w=normalize(vec3(uv,-1.55)),rd=M*w;
  float L=1.-NI,b=dot(RO,rd),h=b*b-dot(RO,RO)+RR*RR,fl=w.y<0.?-1.75/w.y:99.;bool hit=false;vec3 p,n;
  if(h>0.){h=sqrt(h);float t=-b-h,e=min(h-b,fl);for(int i=0;i<128;i++){if(t>e)break;float d=obj(RO+rd*t);if(d<.0015){hit=true;break;}t+=d*.6;}
    if(hit){p=RO+rd*t;n=nrm(p);}}
  if(hit||(NI<.5&&fl<14.)){float s=sha(hit?p+n*.01:RO+rd*fl);
    if(!hit)L=mix(.3,1.,s);
    else{vec3 q=p+n*.12;float dif=max(dot(n,LD),0.),rim=pow(1.-max(dot(n,-rd),0.),3.),spe=pow(max(dot(reflect(rd,n),LD),0.),24.);
      float ao=clamp(min(obj(q),dot(q,UP)+1.55)/.12,0.,1.);L=.04+dif*s*.78*(.5+.5*ao)+spe*.7*s+rim*(NI>.5?.35:.2);}}
  float on=step(b8(gl_FragCoord.xy)+1./128.,L);gl_FragColor=vec4(mix(LO,HI,on),1.);}`;

// Radius of a sphere around each shape, used to skip rays that can't hit it. The contact page's
// blobs move, so theirs is measured from the furthest blob each frame.
const BOUNDS = [1.25, 1.41, 1.37];
// Direction to the light, as a unit vector.
const LIGHT = [-0.55, 0.85, 0.45].map((v) => v / Math.hypot(0.55, 0.85, 0.45)) as [number, number, number];
const CONTACT = 3;
// How far the blobs swell where they melt into each other.
const BLEND = 0.12;
const COMPLETION_STATUS_KHR = 0x91b1;
// With only the slow drift to show, 30 frames a second is enough: the art moves about one of its own pixels per frame.
const IDLE_FRAME_MS = 30;

const hex = (s: string) => {
  const n = parseInt(s.trim().replace("#", ""), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255] as const;
};

export function ShaderStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shapeRef = useRef(0);
  const kickRef = useRef<() => void>(() => {});
  const pathname = usePathname();

  useEffect(() => {
    shapeRef.current = SHAPES[pathname] ?? 0;
    kickRef.current();
  }, [pathname]);

  useEffect(() => {
    const stage = stageRef.current!;
    const cv = canvasRef.current!;
    const gl = cv.getContext("webgl", { antialias: false, alpha: false, depth: false });
    if (!gl) return;

    let colours = { lo: hex("#000"), hi: hex("#fff"), night: false };
    const readColours = () => {
      const cs = getComputedStyle(document.documentElement);
      colours = { lo: hex(cs.getPropertyValue("--lo")), hi: hex(cs.getPropertyValue("--hi")), night: cs.getPropertyValue("--night").trim() === "1" };
    };
    readColours();

    // Show the page colour, not black, until the shader is ready.
    gl.clearColor(...(colours.night ? colours.lo : colours.hi), 1);
    gl.clear(gl.COLOR_BUFFER_BIT);

    const attach = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(prog, s);
      return s;
    };
    const parallel = gl.getExtension("KHR_parallel_shader_compile");
    const prog = gl.createProgram()!;
    attach(gl.VERTEX_SHADER, VERTEX);
    const fragment = attach(gl.FRAGMENT_SHADER, FRAGMENT);
    gl.linkProgram(prog);

    const U: Record<string, WebGLUniformLocation | null> = {};
    const setup = () => {
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        console.error("Background shader failed", gl.getProgramInfoLog(prog), gl.getShaderInfoLog(fragment));
        return false;
      }
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, "a");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      for (const n of ["R", "M", "RO", "LD", "UP", "LO", "HI", "C", "OA", "AMP", "OX", "SH", "F", "TW", "KA", "KP", "RIP", "RR", "RS", "NI"])
        U[n] = gl.getUniformLocation(prog, n);
      return true;
    };

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t0 = performance.now();
    const now = () => (performance.now() - t0) / 1000;
    let ready = false, idle = false, last = 0;
    let ri = 0, raf = 0, mx = 0, my = 0, tx = 0, ty = 0, shape = shapeRef.current, sc = 0, scv = 0, rt = -10;
    let drag: { cx: number; cy: number; x: number; y: number } | null = null;

    // Layout is read here, when something changes size, and never in the draw loop.
    let w = 60, h = 60, ox = 0, scrollMax = 0;
    const measure = () => {
      w = Math.max(60, Math.round(cv.clientWidth / 3));
      h = Math.max(60, Math.round(cv.clientHeight / 3));
      ox = innerWidth > 820 ? (0.07 * w) / h : 0;
      scrollMax = document.documentElement.scrollHeight - innerHeight;
      idle = false;
      if (reduced) draw();
    };

    // Buffers reused every frame.
    const rips = Array.from({ length: 4 }, () => ({ x: 0, y: 0, z: 0, at: -99 }));
    const rot = new Float32Array(9), blobs = new Float32Array(15), waves = new Float32Array(16), amps = new Float32Array(4);
    const turn = (x: number, y: number, z: number, out: Float32Array, i: number) => {
      out[i] = rot[0] * x + rot[3] * y + rot[6] * z;
      out[i + 1] = rot[1] * x + rot[4] * y + rot[7] * z;
      out[i + 2] = rot[2] * x + rot[5] * y + rot[8] * z;
    };
    const eye = new Float32Array(3), light = new Float32Array(3), up = new Float32Array(3);

    const draw = () => {
      if (!ready) return;
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
        gl.viewport(0, 0, w, h);
      }
      const t = reduced ? 0 : now();

      const yaw = t * 0.22 + mx * 2.4 + sc * 3, pitch = my * 1.1;
      const c = Math.cos(yaw), s = Math.sin(yaw), C = Math.cos(pitch), S = Math.sin(pitch);
      rot.set([c, -s * S, s * C, 0, C, S, -s, -c * S, c * C]);
      turn(0, 0.2, 3.9, eye, 0);
      turn(...LIGHT, light, 0);
      turn(0, 1, 0, up, 0);

      let reach = 0;
      for (let i = 0; i < 5; i++) {
        const x = Math.sin(t * 0.7 + i * 1.7) * 0.82, y = Math.cos(t * 0.9 + i * 2.3) * 0.656, z = Math.sin(t * 0.5 + i * 3.1) * 0.738;
        blobs[i * 3] = x;
        blobs[i * 3 + 1] = y;
        blobs[i * 3 + 2] = z;
        reach = Math.max(reach, Math.hypot(x, y, z));
      }
      const bound = (i: number) => BOUNDS[i] ?? Math.max(0.5, reach + 0.3) + BLEND;

      // How far the waves can push the surface out. The bounding sphere grows by the same amount.
      let swell = 0;
      rips.forEach((r, i) => {
        const age = t - r.at;
        amps[i] = age > 0 && age < 4.5 ? 0.26 * Math.exp(-age) : 0;
        turn(r.x, r.y, r.z, waves, i * 4);
        waves[i * 4 + 3] = age;
        swell += amps[i];
      });
      const kick = t - rt, kickAmp = kick > 0 && kick < 4 ? 0.035 * Math.exp(-kick * 1.4) : 0;

      const from = Math.floor(shape), f = shape - from, blend = f * f * (3 - 2 * f);
      const mix = blend < 0.001 ? 0 : blend;
      const radius = Math.max(bound(from), mix ? bound(from + 1) : 0) + swell + kickAmp + 0.005;

      gl.uniform2f(U.R, w, h);
      gl.uniform1f(U.OX, ox);
      gl.uniformMatrix3fv(U.M, false, rot);
      gl.uniform3fv(U.RO, eye);
      gl.uniform3fv(U.LD, light);
      gl.uniform3fv(U.UP, up);
      gl.uniform3fv(U.C, blobs);
      gl.uniform4fv(U.OA, waves);
      gl.uniform4fv(U.AMP, amps);
      gl.uniform1f(U.RIP, swell);
      gl.uniform1f(U.KA, kickAmp);
      gl.uniform1f(U.KP, kick * 9);
      gl.uniform1f(U.SH, from);
      gl.uniform1f(U.F, mix);
      gl.uniform1f(U.TW, 1.4 + sc * 2);
      gl.uniform1f(U.RR, radius);
      gl.uniform1f(U.RS, radius + 0.4);
      gl.uniform3f(U.LO, ...colours.lo);
      gl.uniform3f(U.HI, ...colours.hi);
      gl.uniform1f(U.NI, colours.night ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const loop = (time: number) => {
      raf = requestAnimationFrame(loop);
      const dt = time - last;
      if (idle && dt < IDLE_FRAME_MS) return;
      last = time;

      // Eased by elapsed time, so it moves at the same speed at any frame rate.
      const frames = Math.min(dt, 100) / (1000 / 60);
      const ease = (rate: number) => 1 - Math.pow(1 - rate, frames);
      const target = shapeRef.current;
      mx += (tx - mx) * ease(0.08);
      my += (ty - my) * ease(0.08);
      shape += (target - shape) * ease(0.045);
      if (Math.abs(target - shape) < 0.002) shape = target;
      scv *= Math.pow(0.9, frames);
      const scTo = (scrollMax > 0 ? scrollY / scrollMax : 0) + scv;
      sc += (scTo - sc) * ease(0.08);
      draw();

      const t = now();
      idle =
        shape === target &&
        target !== CONTACT && // its blobs move fast enough to need every frame
        t - rt > 4 &&
        rips.every((r) => t - r.at > 4.5) &&
        Math.max(Math.abs(tx - mx), Math.abs(ty - my), Math.abs(scTo - sc)) < 0.002;
    };

    // Waits for the browser to compile the shader in the background where it can,
    // so the page stays responsive while it loads.
    const start = () => {
      if (parallel && !gl.isContextLost() && !gl.getProgramParameter(prog, COMPLETION_STATUS_KHR)) {
        raf = requestAnimationFrame(start);
        return;
      }
      if (!setup()) return;
      ready = true;
      last = performance.now();
      if (reduced) draw();
      else raf = requestAnimationFrame(loop);
    };

    kickRef.current = () => {
      readColours();
      rt = now();
      idle = false;
      if (reduced) {
        shape = shapeRef.current;
        draw();
      }
    };

    let lastY = scrollY;
    const onScroll = () => {
      scv += (scrollY - lastY) * 0.002;
      lastY = scrollY;
      idle = false;
    };
    const onMove = (e: PointerEvent) => {
      if (drag) {
        idle = false;
        tx = drag.x + (e.clientX - drag.cx) / 220;
        ty = Math.max(-1.2, Math.min(1.2, drag.y + (e.clientY - drag.cy) / 220));
        return;
      }
      if (e.pointerType !== "mouse") return;
      idle = false;
      tx = (e.clientX / innerWidth - 0.5) * 1.2;
      ty = (e.clientY / innerHeight - 0.5) * 0.9;
    };
    const onDown = (e: PointerEvent) => {
      drag = { cx: e.clientX, cy: e.clientY, x: tx, y: ty };
      stage.style.cursor = "grabbing";
    };
    const onUp = () => {
      drag = null;
      stage.style.cursor = "";
    };
    const onTap = (e: PointerEvent) => {
      if (reduced || (e.target as Element).closest("a,button")) return;
      const r = cv.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
      // The point under the pointer on the plane through the shape's centre, facing the camera.
      const x = ((e.clientX - r.left) / r.width - 0.5) * (w / h) - ox, y = (r.bottom - e.clientY) / r.height - 0.5;
      const len = Math.hypot(x, y, 1.55), dist = Math.max(0, (3.9 * 1.55 - 0.2 * y) / len) / len;
      rips[ri] = { x: x * dist, y: 0.2 + y * dist, z: 3.9 - 1.55 * dist, at: now() };
      idle = false;
      ri = (ri + 1) % 4;
    };
    const scheme = matchMedia("(prefers-color-scheme: dark)");
    const phone = matchMedia("(max-width: 820px)");
    const onScheme = () => {
      readColours();
      if (reduced) draw();
    };
    const resize = new ResizeObserver(measure);

    addEventListener("pointermove", onMove);
    addEventListener("pointerup", onUp);
    addEventListener("pointercancel", onUp); // sent instead of pointerup when a touch turns into a scroll
    addEventListener("resize", measure);
    addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("pointerdown", onTap);
    stage.addEventListener("pointerdown", onDown);
    scheme.addEventListener("change", onScheme);
    phone.addEventListener("change", onScheme);
    resize.observe(cv);
    resize.observe(document.body);
    measure();
    start();

    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerup", onUp);
      removeEventListener("pointercancel", onUp);
      removeEventListener("resize", measure);
      removeEventListener("scroll", onScroll);
      document.removeEventListener("pointerdown", onTap);
      stage.removeEventListener("pointerdown", onDown);
      scheme.removeEventListener("change", onScheme);
      phone.removeEventListener("change", onScheme);
      kickRef.current = () => {};
    };
  }, []);

  return (
    <div className="pin" aria-hidden="true">
      <div ref={stageRef} className="stage">
        <canvas ref={canvasRef} />
      </div>
    </div>
  );
}
