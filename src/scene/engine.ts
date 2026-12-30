import type { Shape } from "./shapes";
import { all, cross, dot, grow, minus, mul, type Place, span, unit, type V3 } from "./sums";

/** What a thing is made of. `main` is the application's own colour and `deep` a dark shade of it; `warm` is copper or a second strong colour; `card` is wood and cardboard; `steel` is metal; `light` is paint, porcelain or stone; `rubber` is a belt or a hole. In the dark they are others by themselves. */
export type Stuff = "main" | "deep" | "warm" | "card" | "steel" | "light" | "rubber";
export const STUFFS: Stuff[] = ["main", "deep", "warm", "card", "steel", "light", "rubber"];
/** How much each one shines, from 0 to 1. */
const SHINE: Record<Stuff, number> = {
  main: 0.35,
  deep: 0.25,
  warm: 0.8,
  card: 0.05,
  steel: 0.55,
  light: 0.3,
  rubber: 0,
};

/** Puts a shape there for this moment. The places work from the outside in: `put(box(1, 1, 1), "steel", move(2, 0, 0), turn(0.5))` stands at 2 and is turned round itself. */
export type Put = (shape: Shape, of: Stuff, ...at: Place[]) => void;
export interface SceneProps {
  /** How many seconds one round takes. The last moment has to run into the first: what is done rides out while the next comes in. */
  round: number;
  /** The second that shows the work best: it stands where nothing may move, and where the computer cannot keep up. */
  held: number;
  /** From when to when a ring runs over the floor, such as when a piece is finished. */
  ring?: readonly [from: number, to: number];
  /** What has to fit beside the way in, to each side of the middle. Default: 9.6. */
  wide?: number;
  /** Where the eye looks. Default: `[0.4, 2, 1]`. */
  middle?: V3;
  /** Everything that stands there at second `t` of the round. It is called for every picture, so shapes are made outside it. */
  draw: (t: number, put: Put) => void;
}
/** How a scene is painted: colours from 0 to 1. */
export interface Paint {
  floor: V3;
  line: V3;
  stuff: Record<Stuff, V3>;
  dark: boolean;
}
export interface Stage {
  /** Where to draw. The scene fills it. */
  canvas: HTMLCanvasElement;
  paint: () => Paint;
  /** How much of the canvas lies under the way in: from the right as it is, from the left below zero. The scene stands in the middle of the rest. */
  covered: () => number;
  /** This second only, standing still. */
  moment?: number;
  /** For a small computer or a phone: fewer points. */
  small?: boolean;
}
export interface Scene extends SceneProps {
  /** Begins to draw, and gives back how to stop. `null` where the browser cannot, or only without its graphics card. */
  play: (stage: Stage) => (() => void) | null;
}
/** A scene, such as for `Entrance`: a file of its own that gives it as its default. */
export const scene = (it: SceneProps): Scene => ({ ...it, play: (stage) => play(it, stage) });

const VERTEX = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n;
uniform mat4 cam, sun, at; uniform mat3 out3; out vec3 wp, wn; out vec4 sp;
void main(){ vec4 w=at*vec4(p,1.); wp=w.xyz; wn=out3*n; sp=sun*w; gl_Position=cam*w; }`;
const FRAGMENT = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 wp, wn; in vec4 sp; out vec4 o;
uniform vec3 colour, eye, ray, floorc, linec, mainc, air; uniform float shine, ground, night, pulse, dots; uniform sampler2DShadow shade;
float lit(vec3 n){ vec3 q=sp.xyz/sp.w*.5+.5; if(q.x<0.||q.x>1.||q.y<0.||q.y>1.) return 1.; float b=max(.0022*(1.-dot(n,ray)),.0007), s=0.;
  for(int x=-2;x<=2;x++) for(int y=-2;y<=2;y++) s+=texture(shade,vec3(q.xy+vec2(x,y)/dots,q.z-b)); return s/25.; }
vec3 back(vec3 c){ return pow(max(c,0.),vec3(1./2.2)); }
void main(){
  vec3 n=normalize(wn), v=normalize(eye-wp); float s=lit(n);
  if(ground>.5){ vec2 g=abs(fract(wp.xz/2.-.5)-.5)/fwidth(wp.xz/2.); float l=1.-min(min(g.x,g.y),1.), r=length(wp.xz), far=smoothstep(12.,30.,r);
    vec3 c=mix(floorc,linec,l*(1.-far)); c*=mix(1.,mix(night>.5?.42:.70,1.,s),1.-far);
    float ring=smoothstep(.55,.0,abs(r-pulse*9.))*(1.-pulse)*step(.001,pulse); c=mix(c,mainc,ring*(night>.5?.7:.35));
    o=vec4(back(c),1.); return; }
  float d=max(dot(n,ray),0.)*s, sky=.5+.5*n.y; vec3 h=normalize(ray+v);
  float sharp=mix(12.,90.,shine), sp2=pow(max(dot(n,h),0.),sharp)*s*mix(.10,1.1,shine), rim=pow(1.-max(dot(n,v),0.),3.);
  vec3 amb=mix(vec3(.33),vec3(.66),sky)*air*(night>.5?.55:1.);
  vec3 c=colour*(amb+d*(night>.5?1.15:1.02)*vec3(1.,.985,.95))+mix(vec3(1.),colour,shine*.6)*sp2+rim*(night>.5?mix(vec3(.06),mainc,.4):vec3(.11));
  c+=colour*shine*.35*smoothstep(.2,.9,sin(reflect(-v,n).y*5.+1.)*.5+.5);
  o=vec4(back(c),1.); }`;
const SHADOW = `#version 300 es
layout(location=0) in vec3 p; uniform mat4 sun, at; void main(){ gl_Position=sun*at*vec4(p,1.); }`;
const NOTHING = `#version 300 es
precision mediump float; void main(){}`;

const look = (eye: V3, to: V3): Place => {
  const z = unit(minus(eye, to)),
    x = unit(cross([0, 1, 0], z)),
    y = cross(z, x);
  return new Float32Array([
    ...[x[0], y[0], z[0], 0],
    ...[x[1], y[1], z[1], 0],
    ...[x[2], y[2], z[2], 0],
    ...[-dot(x, eye), -dot(y, eye), -dot(z, eye), 1],
  ]);
};
const lens = (f: number, aspect: number, aside: number, n: number, r: number): Place =>
  new Float32Array([
    ...[f / aspect, 0, 0, 0],
    ...[0, f, 0, 0],
    ...[aside, 0, (r + n) / (n - r), -1],
    ...[0, 0, (2 * r * n) / (n - r), 0],
  ]);
const flat = (s: number, n: number, r: number): Place =>
  new Float32Array([1 / s, 0, 0, 0, 0, 1 / s, 0, 0, 0, 0, 2 / (n - r), 0, 0, 0, (r + n) / (n - r), 1]);
/** How what looks out is turned with a thing, also where it is larger one way than the other. */
const outward = (m: Place): Float32Array => {
  const [x, y, z] = [0, 4, 8].map((c): V3 => [m[c]!, m[c + 1]!, m[c + 2]!]) as [V3, V3, V3];
  return new Float32Array([...cross(y, z), ...cross(z, x), ...cross(x, y)]);
};
const linear = (c: V3): V3 => [c[0] ** 2.2, c[1] ** 2.2, c[2] ** 2.2];

/** Names under which the processor draws in place of a graphics card. A browser does not always count that as slow, and each picture then holds up the page for most of a second. */
const BY_HAND = /swiftshader|llvmpipe|softpipe|software|basic render|\bwarp\b/i;
const drawsByHand = (gl: WebGL2RenderingContext) => {
  const names = gl.getExtension("WEBGL_debug_renderer_info");
  return BY_HAND.test(String(gl.getParameter(names ? names.UNMASKED_RENDERER_WEBGL : gl.RENDERER)));
};
/** After three minutes in which nobody touches anything the scene stands still, so that a tablet left at the way in does not draw all night. */
const REST = 180_000;
interface Mesh {
  vao: WebGLVertexArrayObject;
  count: number;
}
interface Thing {
  mesh: Mesh;
  of: Stuff;
  at: Place;
}

function play(it: SceneProps, { canvas, paint, covered, moment, small }: Stage): (() => void) | null {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: false, failIfMajorPerformanceCaveat: true });
  if (!gl) return null;
  const leave = () => gl.getExtension("WEBGL_lose_context")?.loseContext();
  if (drawsByHand(gl)) {
    leave();
    return null;
  }
  const program = (vertex: string, fragment: string) => {
    const p = gl.createProgram();
    for (const [kind, text] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const s = gl.createShader(kind)!;
      gl.shaderSource(s, text);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS))
      throw new Error(gl.getProgramInfoLog(p) ?? "The scene could not be drawn.");
    const places = new Map<string, WebGLUniformLocation | null>();
    return {
      p,
      at: (name: string) => {
        if (!places.has(name)) places.set(name, gl.getUniformLocation(p, name));
        return places.get(name)!;
      },
    };
  };
  const [main, dark] = [program(VERTEX, FRAGMENT), program(SHADOW, NOTHING)],
    meshes = new Map<Shape, Mesh>();
  const mesh = (shape: Shape): Mesh => {
    const had = meshes.get(shape);
    if (had) return had;
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    [shape.places, shape.out].forEach((list, i) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(list), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 0, 0);
    });
    const made = { vao, count: shape.places.length / 3 };
    meshes.set(shape, made);
    return made;
  };
  const FLOOR = mesh({
      places: [-200, 0, -200, -200, 0, 200, 200, 0, 200, -200, 0, -200, 200, 0, 200, 200, 0, -200],
      out: [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0],
    }),
    dots = small ? 1024 : 2048,
    map = gl.createTexture(),
    room = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, map);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, dots, dots);
  for (const [k, v] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE],
    [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL],
  ] as const)
    gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindFramebuffer(gl.FRAMEBUFFER, room);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, map, 0);
  gl.enable(gl.DEPTH_TEST);

  const wide = it.wide ?? 9.6,
    to = it.middle ?? ([0.4, 2, 1] as const),
    sunward = unit([0.35, 1, 0.62]),
    sun = mul(flat(17, 1, 70), look([sunward[0] * 36, sunward[1] * 36, sunward[2] * 36], [0, 0, 0])),
    pointer = { x: 0, y: 0, now: [0, 0] as [number, number] };
  let p = paint(),
    fine = 1;
  /** Draws second `s`, and says whether there was room for it. */
  const draw = (s: number) => {
    const t = s % it.round,
      sharp = Math.min(devicePixelRatio || 1, small ? 1.5 : 2) * fine,
      [w, h] = [Math.round(canvas.clientWidth * sharp), Math.round(canvas.clientHeight * sharp)];
    if (!w || !h) return false;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    pointer.now[0] += (pointer.x - pointer.now[0]) * 0.05;
    pointer.now[1] += (pointer.y - pointer.now[1]) * 0.05;
    const under = covered(),
      free = Math.max(0.2, 1 - Math.abs(under)),
      aspect = w / h,
      // Seen as in a mirror where the way in stands on the right: what is done rides out in front, and never behind it.
      side = under > 0 ? -1 : 1,
      sway = (s / it.round) * 2 * Math.PI,
      round = 0.78 + Math.sin(sway) * 0.12 + side * pointer.now[0] * 0.16,
      tilt = 0.56 + Math.cos(sway) * 0.035 - pointer.now[1] * 0.07,
      far = Math.max(37, (3.6 * wide) / (aspect * free)),
      eye: V3 = [
        to[0] + Math.sin(round) * Math.cos(tilt) * far,
        to[1] + Math.sin(tilt) * far,
        to[2] + Math.cos(round) * Math.cos(tilt) * far,
      ],
      cam = all(lens(3.6, aspect, under, 5, far + 230), grow(side, 1, 1), look(eye, to)),
      things: Thing[] = [];
    it.draw(t, (shape, of, ...at) => things.push({ mesh: mesh(shape), of, at: all(...at) }));
    gl.bindFramebuffer(gl.FRAMEBUFFER, room);
    gl.viewport(0, 0, dots, dots);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(dark.p);
    gl.uniformMatrix4fv(dark.at("sun"), false, sun);
    for (const x of things) {
      gl.uniformMatrix4fv(dark.at("at"), false, x.at);
      gl.bindVertexArray(x.mesh.vao);
      gl.drawArrays(gl.TRIANGLES, 0, x.mesh.count);
    }
    const ground = linear(p.floor),
      most = Math.max(...ground, 0.001),
      colours = Object.fromEntries(STUFFS.map((of) => [of, linear(p.stuff[of])])) as Record<Stuff, V3>;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    gl.clearColor(...(p.floor as [number, number, number]), 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(main.p);
    gl.uniformMatrix4fv(main.at("cam"), false, cam);
    gl.uniformMatrix4fv(main.at("sun"), false, sun);
    gl.uniform3fv(main.at("eye"), eye);
    gl.uniform3fv(main.at("ray"), sunward);
    gl.uniform3fv(main.at("floorc"), ground);
    gl.uniform3fv(main.at("linec"), linear(p.line));
    gl.uniform3fv(main.at("mainc"), colours.main);
    // What stands on a coloured floor takes a little of its colour.
    gl.uniform3fv(
      main.at("air"),
      ground.map((x) => 0.7 + (0.3 * x) / most),
    );
    gl.uniform1f(main.at("dots"), dots / 1.28);
    gl.uniform1f(main.at("night"), p.dark ? 1 : 0);
    gl.uniform1f(main.at("pulse"), it.ring ? span(t, ...it.ring) % 1 : 0);
    const show = (m: Mesh, at: Place, colour: V3, shine: number, ground: number) => {
      gl.uniformMatrix4fv(main.at("at"), false, at);
      gl.uniformMatrix3fv(main.at("out3"), false, outward(at));
      gl.uniform3fv(main.at("colour"), colour);
      gl.uniform1f(main.at("shine"), shine);
      gl.uniform1f(main.at("ground"), ground);
      gl.bindVertexArray(m.vao);
      gl.drawArrays(gl.TRIANGLES, 0, m.count);
    };
    show(FLOOR, grow(1), [1, 1, 1], 0, 1);
    for (const x of things) show(x.mesh, x.at, colours[x.of], SHINE[x.of], 0);
    return true;
  };

  const calm = matchMedia("(prefers-reduced-motion: reduce)"),
    touched = () => {
      alone = 0;
      if (!rests) return;
      rests = false;
      last = 0;
    },
    follow = (e: PointerEvent) => {
      touched();
      pointer.x = (e.clientX / innerWidth) * 2 - 1;
      pointer.y = (e.clientY / innerHeight) * 2 - 1;
    };
  let [frame, last, at, slow, count, many, heavy] = [0, 0, 0.6, 16, 0, 0, 0],
    [tired, held, seen] = [false, false, ""],
    [alone, rests] = [0, false];
  // A page that nobody saw was stopped by the browser: that says nothing of how fast this computer is.
  const back = () => {
    last = 0;
    touched();
  };
  const always = { capture: true, passive: true };
  addEventListener("pointermove", follow, always);
  for (const by of ["pointerdown", "keydown", "wheel"] as const) addEventListener(by, touched, always);
  document.addEventListener("visibilitychange", back);
  let rest: ReturnType<typeof setTimeout> | undefined;
  const again = (now: number) => {
    const took = last ? now - last : 16,
      still = calm.matches || held || rests || moment !== undefined;
    last = now;
    const from = at;
    // Its own clock: after a stop of the page or of the computer it goes on where it stood, and does not jump.
    if (!still) {
      at += Math.min(took, 100) / 1000;
      alone += took;
    }
    count++;
    if (still || many++ % 20 === 0) p = paint();
    if (!still) {
      // A computer that cannot keep up gets fewer points, and at last a picture that stands still.
      // Thirty in a second are enough: so many a phone draws that saves its battery.
      slow = slow * 0.9 + Math.min(took, 1000) * 0.1;
      // Where three pictures one after the other take a quarter of a second each, nobody can type any more: it stands still at once.
      heavy = took > 250 ? heavy + 1 : 0;
      if (heavy > 2) held = true;
      else if (count > 12 && slow > 45) {
        fine *= 0.7;
        if (fine < 0.4) {
          tired = true;
          fine = 0.5;
          if (slow > 150) held = true;
        }
        slow = 16;
        count = 0;
      }
      // Both stand still at the second that shows the work best, when the round comes to it.
      if (tired && at % it.round > it.held && at % it.round < it.held + 1) held = true;
      const rounds = (s: number) => Math.floor((s - it.held) / it.round);
      if (alone > REST && rounds(at) > rounds(from)) rests = true;
      if (held) fine = 1;
    }
    if (!still) {
      seen = "";
      draw(at);
      frame = requestAnimationFrame(again);
      return;
    }
    const how = `${canvas.clientWidth} ${canvas.clientHeight} ${covered()} ${devicePixelRatio} ${JSON.stringify(p)}`;
    if (how !== seen && draw(moment ?? it.held)) seen = how;
    // What stands still is looked after now and then: another size, another theme, movement allowed again.
    rest = setTimeout(() => {
      frame = requestAnimationFrame(again);
    }, 250);
  };
  frame = requestAnimationFrame(again);
  return () => {
    cancelAnimationFrame(frame);
    clearTimeout(rest);
    removeEventListener("pointermove", follow, always);
    for (const by of ["pointerdown", "keydown", "wheel"] as const) removeEventListener(by, touched, always);
    document.removeEventListener("visibilitychange", back);
    leave();
  };
}
