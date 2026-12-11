import{G as K,H as Q,I as Z,J as ee,M as $,f as te}from"./exportEta-oYwOaMsR.js";import{be as re,aS as z}from"./cutTransitions-DKwH-Wf-.js";const ie="/assets/realesr-general-x4v3-Cm9uVju5.bin",se="FYSRVGG1",ne=(()=>{const s=new Float32Array(65536);for(let e=0;e<65536;e++){const t=e&32768?-1:1,a=e>>10&31,r=e&1023;s[e]=a===0?t*r*2**-24:a===31?r?NaN:t*(1/0):t*(1+r/1024)*2**(a-15)}return s})();function F(s){const e=new Uint8Array(s);if(e.length<12||String.fromCharCode(...e.subarray(0,8))!==se)throw new Error("The AI model file is not a Calamify SRVGG model.");const a=new DataView(s).getUint32(8,!0);if(12+a>e.length)throw new Error("The AI model file is truncated.");const r=JSON.parse(new TextDecoder().decode(e.subarray(12,12+a)));if(r.architecture!=="SRVGGNetCompact"||r.dtype!=="float16"||r.inChannels!==3||r.outChannels!==3||r.numFeat%4!==0||!(r.numConv>=1)||!(r.scale>=1)||!Array.isArray(r.variants)||r.variants.length<1)throw new Error("Unsupported AI model header.");let o=12+a;o+=(4-o%4)%4;const i=ae(r),l=i.reduce((c,d)=>c+d.outChannels*d.inChannels*9+d.outChannels+(d.prelu?d.outChannels:0),0);if(o+l*2*r.variants.length!==e.length)throw new Error("The AI model file size does not match its header.");const n=new Uint16Array(s,o,l*r.variants.length);let u=0;const h=c=>{const d=new Float32Array(c);for(let p=0;p<c;p++)d[p]=ne[n[u+p]];return u+=c,d},f=new Map;for(const c of r.variants)f.set(c,i.map(({inChannels:d,outChannels:p,prelu:y})=>({inChannels:d,outChannels:p,weight:h(p*d*9),bias:h(p),prelu:y?h(p):null})));for(const c of f.values())for(const d of c)for(const p of[d.weight,d.bias,d.prelu??new Float32Array])if(!p.every(Number.isFinite))throw new Error("The AI model file contains invalid weights.");return{header:r,variants:f}}function ae(s){const e=[{inChannels:s.inChannels,outChannels:s.numFeat,prelu:!0}];for(let t=0;t<s.numConv;t++)e.push({inChannels:s.numFeat,outChannels:s.numFeat,prelu:!0});return e.push({inChannels:s.numFeat,outChannels:s.outChannels*s.scale*s.scale,prelu:!1}),e}function oe(s){return Number.isFinite(s)?Math.min(1,Math.max(0,s)):.5}function k(s,e){const t=s.variants.get("x4v3"),a=s.variants.get("wdn-x4v3");if(!t)throw new Error("The AI model file has no x4v3 weights.");const r=oe(e);if(!a||r===1)return t;if(r===0)return a;const o=(i,l)=>{const n=new Float32Array(i.length);for(let u=0;u<i.length;u++)n[u]=r*i[u]+(1-r)*l[u];return n};return t.map((i,l)=>({inChannels:i.inChannels,outChannels:i.outChannels,weight:o(i.weight,a[l].weight),bias:o(i.bias,a[l].bias),prelu:i.prelu&&a[l].prelu?o(i.prelu,a[l].prelu):null}))}function q(s){const e=Math.ceil(s.inChannels/4),t=Math.ceil(s.outChannels/4),a=new Float32Array(t*e*9*16);for(let o=0;o<t;o++)for(let i=0;i<e;i++)for(let l=0;l<9;l++){const n=((o*e+i)*9+l)*16;for(let u=0;u<4;u++){const h=i*4+u;if(!(h>=s.inChannels))for(let f=0;f<4;f++){const c=o*4+f;c>=s.outChannels||(a[n+u*4+f]=s.weight[(c*s.inChannels+h)*9+l])}}}const r=new Float32Array(t*8);for(let o=0;o<t*4;o++){const i=o>>2;r[i*8+(o&3)]=o<s.outChannels?s.bias[o]:0,r[i*8+4+(o&3)]=o<s.outChannels&&s.prelu?s.prelu[o]:1}return{weights:a,epilogue:r}}let V=Promise.resolve();async function ue(s){const e=V;let t;return V=new Promise(a=>{t=a}),await e,s!=null&&s.aborted&&(t(),s.throwIfAborted()),t}const le=`
struct Tuning {
  strength: f32, recover: f32, compression: f32, dehalo: f32,
  antialias: f32, chroma: f32, sharpen: f32, detail: f32,
  radius: f32, grain: f32, grainSize: f32, deblur: f32,
  blurDirection: vec2<f32>,
}
@group(0) @binding(0) var neural: texture_2d<f32>;
@group(0) @binding(1) var original: texture_2d<f32>;
@group(0) @binding(2) var input: texture_2d<f32>;
@group(0) @binding(3) var linearSampler: sampler;
@group(0) @binding(4) var<uniform> T: Tuning;

struct Vertex {
  @builtin(position) position: vec4<f32>,
  @location(0) uv: vec2<f32>,
}
@vertex fn vertex(@builtin(vertex_index) index: u32) -> Vertex {
  let uv = vec2<f32>(f32((index << 1u) & 2u), f32(index & 2u));
  return Vertex(vec4<f32>(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0, 0.0, 1.0), uv);
}

fn luma(c: vec3<f32>) -> f32 { return dot(c, vec3<f32>(0.2126, 0.7152, 0.0722)); }
fn sampleAt(uv: vec2<f32>) -> vec3<f32> { return textureSampleLevel(neural, linearSampler, uv, 0.0).rgb; }
fn hash(p: vec2<u32>) -> f32 {
  var h = (p.x * 1597334677u) ^ (p.y * 3812015801u) ^ 1013904223u;
  h = (h ^ (h >> 16u)) * 2246822519u;
  return f32((h ^ (h >> 13u)) & 65535u) / 65535.0 - 0.5;
}

@fragment fn finish(v: Vertex) -> @location(0) vec4<f32> {
  let uv = v.uv;
  let center = sampleAt(uv);
  var result = center;
  if (T.compression + T.dehalo + T.antialias + T.chroma + T.sharpen + T.detail + T.deblur > 0.0) {
    let dims = vec2<f32>(textureDimensions(neural));
    let step = (0.65 + 2.55 * T.radius) / dims;
    let dx = vec2<f32>(step.x, 0.0);
    let dy = vec2<f32>(0.0, step.y);
    let n = sampleAt(uv - dy); let s = sampleAt(uv + dy);
    let e = sampleAt(uv + dx); let w = sampleAt(uv - dx);
    let yc = luma(center);
    let neighbors = vec4<f32>(luma(n), luma(s), luma(e), luma(w));
    let near = (n + s + e + w) * 0.25;
    let low = min(min(neighbors.x, neighbors.y), min(neighbors.z, neighbors.w));
    let high = max(max(neighbors.x, neighbors.y), max(neighbors.z, neighbors.w));
    let contrast = max(yc, high) - min(yc, low);

    // Bilateral cleanup damps small discontinuities in flat areas and stops at real edges.
    if (T.compression > 0.0) {
      let weights = vec4<f32>(1.0) - smoothstep(vec4<f32>(0.016), vec4<f32>(0.13), abs(neighbors - yc));
      let clean = (center + n * weights.x + s * weights.y + e * weights.z + w * weights.w) /
        (1.0 + dot(weights, vec4<f32>(1.0)));
      result = mix(result, clean, T.compression * (1.0 - smoothstep(0.06, 0.24, contrast)));
    }
    if (T.antialias > 0.0) {
      // Smooth along the flatter axis of an edge, preserving its cross-edge contrast.
      let horizontal = abs(neighbors.z - yc) + abs(neighbors.w - yc);
      let vertical = abs(neighbors.x - yc) + abs(neighbors.y - yc);
      let along = select((n + s) * 0.5, (e + w) * 0.5, horizontal < vertical);
      result = mix(result, along, 0.55 * T.antialias * smoothstep(0.06, 0.25, contrast));
    }
    // Chroma cleanup leaves the luminance of the current result untouched.
    if (T.chroma > 0.0) {
      result += T.chroma * (near - vec3<f32>(luma(near)) - (center - vec3<f32>(yc)));
    }
    if (T.sharpen > 0.0) {
      let highpass = clamp(yc - luma(near), -0.12, 0.12);
      result += vec3<f32>(T.sharpen * 1.25 * highpass);
    }
    if (T.deblur > 0.0) {
      // A bounded inverse of a short line blur along the selected direction.
      let offset = T.blurDirection * step * 1.8;
      let blurred = (luma(sampleAt(uv - offset)) + luma(sampleAt(uv + offset))) * 0.5;
      result += vec3<f32>(T.deblur * clamp(yc - blurred, -0.10, 0.10));
    }
    if (T.detail > 0.0 || T.dehalo > 0.0) {
      let a = luma(sampleAt(uv - 2.5 * dy)); let b = luma(sampleAt(uv + 2.5 * dy));
      let c = luma(sampleAt(uv + 2.5 * dx)); let d = luma(sampleAt(uv - 2.5 * dx));
      // Mid-frequency boost: lift texture without amplifying single-pixel noise like sharpening.
      let mid = luma(near) - (a + b + c + d) * 0.25;
      result += vec3<f32>(T.detail * clamp(mid, -0.10, 0.10));
      let lo = min(min(a, b), min(c, d)); let hi = max(max(a, b), max(c, d));
      let y = luma(result);
      let limited = clamp(y, lo - 0.015, hi + 0.015);
      result += vec3<f32>(T.dehalo * (limited - y) * smoothstep(0.06, 0.25, hi - lo));
    }
  }
  if (T.strength < 1.0 || T.recover > 0.0) {
    let src = textureSampleLevel(original, linearSampler, uv, 0.0).rgb;
    if (T.recover > 0.0) {
      if (all(textureDimensions(original) == textureDimensions(input))) {
        let d = vec2<f32>(0.8) / vec2<f32>(textureDimensions(input));
        let low = (textureSampleLevel(original, linearSampler, uv - d, 0.0).rgb +
          textureSampleLevel(original, linearSampler, uv + d, 0.0).rgb +
          textureSampleLevel(original, linearSampler, uv + vec2<f32>(d.x, -d.y), 0.0).rgb +
          textureSampleLevel(original, linearSampler, uv + vec2<f32>(-d.x, d.y), 0.0).rgb) * 0.25;
        result += clamp(src - low, vec3<f32>(-0.22), vec3<f32>(0.22)) * T.recover;
      } else {
        // Carry the neural correction onto the full-density source. Limiting
        // the correction, rather than source detail, keeps text and narrow
        // high-contrast lines intact when inference uses a smaller grid.
        let low = textureSampleLevel(input, linearSampler, uv, 0.0).rgb;
        let guided = src + clamp(center - low, vec3<f32>(-0.14), vec3<f32>(0.14));
        result += (guided - center) * T.recover;
      }
    }
    result = mix(src, result, T.strength);
  }
  if (T.grain > 0.0) {
    let p = (v.position.xy - 0.5) / (1.0 + 4.0 * T.grainSize);
    let cell = vec2<u32>(floor(p));
    let f = fract(p);
    let grain = mix(mix(hash(cell), hash(cell + vec2<u32>(1, 0)), f.x),
      mix(hash(cell + vec2<u32>(0, 1)), hash(cell + vec2<u32>(1, 1)), f.x), f.y);
    let y = luma(clamp(result, vec3<f32>(0.0), vec3<f32>(1.0)));
    result += vec3<f32>(grain * T.grain * 0.19 * (4.0 * y * (1.0 - y)));
  }
  return vec4<f32>(result, 1.0);
}
`;var ce=Object.defineProperty,he=(s,e,t)=>e in s?ce(s,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):s[e]=t,g=(s,e,t)=>he(s,typeof e!="symbol"?e+"":e,t);const Y={px:2,py:2,groups:4};class M extends Error{constructor(e){super(e),this.name="WebGpuUnavailableError"}}function X(){return typeof navigator<"u"&&"gpu"in navigator&&!!navigator.gpu}function H(s,{px:e,py:t,groups:a}){const r=e+2,o=t+2,i=[],l=(n,u,h)=>`a${n}_${h}_${u}`;i.push("struct Params { size: vec2<i32>, origin: vec2<i32>, start: vec2<i32>, end: vec2<i32> }"),i.push(s?"@group(0) @binding(0) var src: texture_2d<f32>;":"@group(0) @binding(0) var src: texture_2d_array<f32>;"),i.push("@group(0) @binding(1) var dst: texture_storage_2d_array<rgba16float, write>;"),i.push("@group(0) @binding(2) var<storage, read> W: array<mat4x4<f32>>;"),i.push("@group(0) @binding(3) var<storage, read> E: array<vec4<f32>>;"),i.push("@group(0) @binding(4) var<uniform> P: Params;"),i.push(`const CI4: u32 = ${s?1:16}u;`),i.push("fn load(x: i32, y: i32, layer: u32) -> vec4<f32> {"),i.push("  if (x < 0 || y < 0 || x >= P.size.x || y >= P.size.y) { return vec4<f32>(0.0); }"),i.push(s?"  return vec4<f32>(textureLoad(src, vec2<i32>(x, y) + P.origin, 0).rgb, 0.0);":"  return textureLoad(src, vec2<i32>(x, y), layer, 0);"),i.push("}"),i.push("@compute @workgroup_size(8, 8, 1)"),i.push("fn main(@builtin(global_invocation_id) gid: vec3<u32>, @builtin(workgroup_id) wg: vec3<u32>) {"),i.push(`  let bx = P.start.x + i32(gid.x) * ${e}; let by = P.start.y + i32(gid.y) * ${t};`),i.push("  if (bx >= P.end.x || by >= P.end.y) { return; }"),i.push(`  let g0 = wg.z * ${a}u;`);for(let n=0;n<a;n++){i.push(`  let bias${n} = E[(g0 + ${n}u) * 2u];`);for(let u=0;u<t;u++)for(let h=0;h<e;h++)i.push(`  var ${l(n,h,u)} = bias${n};`)}i.push("  for (var ig = 0u; ig < CI4; ig++) {");for(let n=0;n<o;n++)for(let u=0;u<r;u++)i.push(`    let n${n}_${u} = load(bx + ${u-1}, by + ${n-1}, ig);`);for(let n=0;n<a;n++)i.push(`    let wb${n} = ((g0 + ${n}u) * CI4 + ig) * 9u;`);for(let n=0;n<3;n++)for(let u=0;u<3;u++)for(let h=0;h<a;h++){i.push(`    { let m = W[wb${h} + ${n*3+u}u];`);for(let f=0;f<t;f++)for(let c=0;c<e;c++)i.push(`      ${l(h,c,f)} += m * n${f+n}_${c+u};`);i.push("    }")}i.push("  }");for(let n=0;n<a;n++){i.push(`  let slope${n} = E[(g0 + ${n}u) * 2u + 1u];`);for(let u=0;u<t;u++)for(let h=0;h<e;h++){const f=l(n,h,u);i.push(`  if (bx + ${h} < P.end.x && by + ${u} < P.end.y) {`),i.push(`    textureStore(dst, vec2<i32>(bx + ${h}, by + ${u}), g0 + ${n}u, select(${f} * slope${n}, ${f}, ${f} >= vec4<f32>(0.0)));`),i.push("  }")}}return i.push("}"),i.join(`
`)}const fe=`
struct Params {
  regionOrigin: vec2<i32>, regionSize: vec2<i32>,
  outStart: vec2<i32>, outEnd: vec2<i32>,
  inSize: vec2<i32>, ratio: vec2<f32>,
}
@group(0) @binding(0) var last: texture_2d_array<f32>;
@group(0) @binding(1) var frame: texture_2d<f32>;
@group(0) @binding(2) var dst: texture_storage_2d<rgba8unorm, write>;
@group(0) @binding(3) var<uniform> P: Params;

const MAXT: i32 = 8;

fn sub(sx: i32, sy: i32) -> vec3<f32> {
  let cx = clamp(sx, 0, P.inSize.x * 4 - 1);
  let cy = clamp(sy, 0, P.inSize.y * 4 - 1);
  let p = vec2<i32>(cx >> 2u, cy >> 2u);
  let l = clamp(p - P.regionOrigin, vec2<i32>(0), P.regionSize - vec2<i32>(1));
  let i = u32(cy & 3);
  let j = u32(cx & 3);
  let v = vec3<f32>(textureLoad(last, l, i, 0)[j], textureLoad(last, l, 4u + i, 0)[j], textureLoad(last, l, 8u + i, 0)[j]);
  return clamp(v + textureLoad(frame, p, 0).rgb, vec3<f32>(0.0), vec3<f32>(1.0));
}

struct Taps { start: i32, count: i32, w: array<f32, 8> }

fn cubic(t: f32) -> vec4<f32> {
  // Catmull-Rom weights for taps at -1, 0, 1, 2 around t in [0, 1).
  let t2 = t * t; let t3 = t2 * t;
  return vec4<f32>(-0.5 * t3 + t2 - 0.5 * t, 1.5 * t3 - 2.5 * t2 + 1.0, -1.5 * t3 + 2.0 * t2 + 0.5 * t, 0.5 * t3 - 0.5 * t2);
}

fn taps(o: i32, r: f32) -> Taps {
  var result: Taps;
  if (r <= 1.0) {
    let a = f32(o) / r;
    let b = f32(o + 1) / r;
    result.start = i32(floor(a));
    result.count = min(MAXT, i32(ceil(b)) - result.start);
    for (var k = 0; k < result.count; k++) {
      let s = f32(result.start + k);
      result.w[k] = max(0.0, min(s + 1.0, b) - max(s, a)) * r;
    }
  } else {
    let c = (f32(o) + 0.5) / r - 0.5;
    let f = floor(c);
    let w = cubic(c - f);
    result.start = i32(f) - 1;
    result.count = 4;
    result.w[0] = w.x; result.w[1] = w.y; result.w[2] = w.z; result.w[3] = w.w;
  }
  return result;
}

@compute @workgroup_size(8, 8, 1)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let o = P.outStart + vec2<i32>(gid.xy);
  if (o.x >= P.outEnd.x || o.y >= P.outEnd.y) { return; }
  if (all(P.ratio == vec2<f32>(1.0))) {
    textureStore(dst, o, vec4<f32>(sub(o.x, o.y), 1.0));
    return;
  }
  let tx = taps(o.x, P.ratio.x);
  let ty = taps(o.y, P.ratio.y);
  var sum = vec3<f32>(0.0);
  for (var y = 0; y < ty.count; y++) {
    var row = vec3<f32>(0.0);
    for (var x = 0; x < tx.count; x++) { row += tx.w[x] * sub(tx.start + x, ty.start + y); }
    sum += ty.w[y] * row;
  }
  textureStore(dst, o, vec4<f32>(clamp(sum, vec3<f32>(0.0), vec3<f32>(1.0)), 1.0));
}
`,de=`
@group(0) @binding(0) var incoming: texture_2d<f32>;
@group(0) @binding(1) var previous: texture_2d<f32>;
@group(0) @binding(2) var<storage, read> regions: array<vec4<i32>>;
@group(0) @binding(3) var<storage, read_write> changed: array<atomic<u32>>;
@compute @workgroup_size(8, 8, 1)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let p = vec2<i32>(gid.xy);
  let size = vec2<i32>(textureDimensions(incoming));
  if (p.x >= size.x || p.y >= size.y) { return; }
  if (all(textureLoad(incoming, p, 0) == textureLoad(previous, p, 0))) { return; }
  for (var t = 0u; t < arrayLength(&regions); t++) {
    let r = regions[t];
    if (p.x >= r.x && p.y >= r.y && p.x < r.z && p.y < r.w) { atomicStore(&changed[t], 1u); }
  }
}
`;class L{constructor(e,t,a,r,o,i,l,n,u){this.device=e,this.firstPipeline=t,this.midPipeline=a,this.resolvePipeline=r,this.changedPipeline=o,this.finishPipeline=i,this.releaseSession=u,g(this,"canvas"),g(this,"context"),g(this,"layers"),g(this,"convParamsBuffer"),g(this,"resolveParams"),g(this,"finishParams"),g(this,"finishSampler"),g(this,"convParams"),g(this,"resolveInts",new Int32Array(12)),g(this,"resolveFloats",new Float32Array(this.resolveInts.buffer)),g(this,"uncapturedError",null),g(this,"frameRes",null),g(this,"lostReason",null),g(this,"disposed",!1),g(this,"tilePixels"),g(this,"tileSide"),g(this,"tileHalo"),g(this,"kernel"),g(this,"model"),g(this,"denoise"),g(this,"layersPerSubmission"),g(this,"contractHalo"),g(this,"submissionWindow"),g(this,"reuseUnchanged"),g(this,"lastComputedTiles",0),this.model=l,this.denoise=n.denoise,this.tilePixels=n.tilePixels??K,this.tileSide=n.tileSide,this.tileHalo=n.tileHalo??Q,this.kernel=n.kernel??Y,this.contractHalo=n.contractHalo!==!1;const h=n.submissionWindow??2;this.submissionWindow=Number.isFinite(h)?Math.max(1,Math.min(34,Math.floor(h))):2,this.layersPerSubmission=Math.max(1,Math.floor(n.layersPerSubmission??34)),this.reuseUnchanged=n.reuseUnchanged!==!1;const f=k(l,n.denoise);this.layers=f.map(p=>{const y=q(p),b=e.createBuffer({size:y.weights.byteLength,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),m=e.createBuffer({size:y.epilogue.byteLength,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});return e.queue.writeBuffer(b,0,y.weights),e.queue.writeBuffer(m,0,y.epilogue),{weights:b,epilogue:m,groups4:Math.ceil(p.outChannels/4)}}),this.convParams=new Int32Array(f.length*64),this.convParamsBuffer=e.createBuffer({size:this.convParams.byteLength,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.resolveParams=e.createBuffer({size:48,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});const c=n.finish;if(this.finishParams=c?e.createBuffer({size:56,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}):null,this.finishSampler=c?e.createSampler({minFilter:"linear",magFilter:"linear"}):null,c&&this.finishParams){const p=c.deblurAngle*Math.PI;e.queue.writeBuffer(this.finishParams,0,new Float32Array([c.strength,c.recover,c.compression,c.dehalo,c.antialias,c.chroma,c.sharpen,c.detail,c.radius,c.grain,c.grainSize,c.deblur,Math.cos(p),Math.sin(p)]))}this.canvas=new OffscreenCanvas(2,2);const d=this.canvas.getContext("webgpu");if(!d)throw new M("This browser cannot display WebGPU output.");this.context=d,e.lost.then(p=>{this.disposed||(this.lostReason=p.message||"The GPU device was lost.")}),e.addEventListener("uncapturederror",p=>{this.uncapturedError??(this.uncapturedError=p.error.message||"GPU error")})}static async create(e,t){var o,i;if(!X())throw new M("This browser does not support WebGPU.");const a=await ue(t.signal);let r;try{(o=t.signal)==null||o.throwIfAborted(),t={...re(navigator.userAgent,navigator.maxTouchPoints),...t};const l=await navigator.gpu.requestAdapter({powerPreference:"high-performance"});if(!l)throw new M("No compatible GPU was found for AI enhancement.");r=await l.requestDevice(),(i=t.signal)==null||i.throwIfAborted();const n=t.kernel??Y;if(16%n.groups!==0||12%n.groups!==0)throw new Error("Kernel output groups must divide 12 and 16.");r.pushErrorScope("validation");const u=r,h=T=>u.createShaderModule({code:T}),f=t.finish?h(le):null,[c,d,p,y,b]=await Promise.all([r.createComputePipelineAsync({layout:"auto",compute:{module:h(H(!0,n)),entryPoint:"main"}}),r.createComputePipelineAsync({layout:"auto",compute:{module:h(H(!1,n)),entryPoint:"main"}}),r.createComputePipelineAsync({layout:"auto",compute:{module:h(fe),entryPoint:"main"}}),r.createComputePipelineAsync({layout:"auto",compute:{module:h(de),entryPoint:"main"}}),f&&r.createRenderPipelineAsync({layout:"auto",vertex:{module:f,entryPoint:"vertex"},fragment:{module:f,entryPoint:"finish",targets:[{format:"rgba8unorm"}]}})]),m=await r.popErrorScope();if(m)throw r.destroy(),new Error(`AI shaders failed to compile: ${m.message}`);return new L(r,c,d,p,y,b,e,t,a)}catch(l){throw r==null||r.destroy(),a(),l}}setDenoise(e){e!==this.denoise&&(this.denoise=e,this.frameRes&&(this.frameRes.complete=!1),k(this.model,e).forEach((t,a)=>{const r=q(t);this.device.queue.writeBuffer(this.layers[a].weights,0,r.weights),this.device.queue.writeBuffer(this.layers[a].epilogue,0,r.epilogue)}))}get tiles(){var e;return((e=this.frameRes)==null?void 0:e.tiles)??[]}async configure(e,t,a,r,{resolveWidth:o=a,resolveHeight:i=r,guideWidth:l=e,guideHeight:n=t}={}){this.assertUsable();const u=this.frameRes;if(u&&u.inputWidth===e&&u.inputHeight===t&&u.outputWidth===a&&u.outputHeight===r&&u.resolveWidth===o&&u.resolveHeight===i&&u.guideWidth===l&&u.guideHeight===n)return;const h=this.device.limits.maxTextureDimension2D;if(Math.max(a,r,e,t,o,i,l,n)>h)throw new Error(`This GPU cannot hold a ${a}×${r} frame. Choose a lower output resolution.`);if(o<e||i<t)throw new Error("AI output is too small for this input size.");for(this.releaseFrame();;){this.device.pushErrorScope("out-of-memory");const f=this.allocate(e,t,a,r,o,i,l,n);if(!await this.device.popErrorScope()){this.frameRes=f;break}if(W(f),this.tilePixels<=128*128)throw new Error("The GPU ran out of memory for AI enhancement. Choose a lower output resolution or close other apps.");this.tilePixels=Math.max(128*128,this.tilePixels>>1)}this.canvas.width=a,this.canvas.height=r,this.context.configure({device:this.device,format:"rgba8unorm",alphaMode:"opaque",usage:GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT|(this.finishPipeline?GPUTextureUsage.COPY_SRC:0)})}allocate(e,t,a,r,o,i,l,n){const u=this.device,h=Z(e,t,o,i,{maxRegionPixels:this.tilePixels,halo:this.tileHalo,maxRegionSide:Math.min(this.tileSide??1/0,u.limits.maxTextureDimension2D)}),f=Math.max(...h.map(v=>v.rx1-v.rx0)),c=Math.max(...h.map(v=>v.ry1-v.ry0)),d=u.createTexture({size:[e,t],format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT}),p=u.createTexture({size:[e,t],format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.COPY_SRC|GPUTextureUsage.RENDER_ATTACHMENT}),y=u.createBuffer({size:h.length*16,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});u.queue.writeBuffer(y,0,Int32Array.from(h.flatMap(v=>[v.rx0,v.ry0,v.rx1,v.ry1])));const b=u.createBuffer({size:h.length*4,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC|GPUBufferUsage.COPY_DST}),m=u.createBuffer({size:h.length*4,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),T=u.createBindGroup({layout:this.changedPipeline.getBindGroupLayout(0),entries:[{binding:0,resource:p.createView()},{binding:1,resource:d.createView()},{binding:2,resource:{buffer:y}},{binding:3,resource:{buffer:b}}]}),E=()=>u.createTexture({size:[f,c,16],format:"rgba16float",dimension:"2d",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.STORAGE_BINDING}),U=[E(),E()],S=u.createTexture({size:[o,i],format:"rgba8unorm",usage:GPUTextureUsage.STORAGE_BINDING|GPUTextureUsage.COPY_SRC|(this.finishPipeline?GPUTextureUsage.TEXTURE_BINDING:0)}),C=this.finishPipeline&&(l!==e||n!==t)?u.createTexture({size:[l,n],format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT}):null,B=this.finishPipeline&&this.finishSampler&&this.finishParams?u.createBindGroup({layout:this.finishPipeline.getBindGroupLayout(0),entries:[{binding:0,resource:S.createView()},{binding:1,resource:(C??d).createView()},{binding:2,resource:d.createView()},{binding:3,resource:this.finishSampler},{binding:4,resource:{buffer:this.finishParams}}]}):null,x=v=>v.createView({dimension:"2d-array"}),P=this.layers.map((v,A)=>u.createBindGroup({layout:(A===0?this.firstPipeline:this.midPipeline).getBindGroupLayout(0),entries:[{binding:0,resource:A===0?d.createView():x(U[(A+1)%2])},{binding:1,resource:x(U[A%2])},{binding:2,resource:{buffer:v.weights}},{binding:3,resource:{buffer:v.epilogue}},{binding:4,resource:{buffer:this.convParamsBuffer,offset:A*256,size:32}}]})),w=U[(this.layers.length-1)%2],_=u.createBindGroup({layout:this.resolvePipeline.getBindGroupLayout(0),entries:[{binding:0,resource:x(w)},{binding:1,resource:d.createView()},{binding:2,resource:S.createView()},{binding:3,resource:{buffer:this.resolveParams}}]}),I=h.map(v=>ee(v,e,t,this.layers.length,this.contractHalo?this.tileHalo:0));return{inputWidth:e,inputHeight:t,outputWidth:a,outputHeight:r,resolveWidth:o,resolveHeight:i,guideWidth:l,guideHeight:n,guide:C,finishGroup:B,tiles:h,passes:I,frame:d,act:U,output:S,convGroups:P,resolveGroup:_,incoming:p,regions:y,changed:b,changedRead:m,changedGroup:T,complete:!1}}async upscale(e,t,a){this.assertUsable(),t==null||t.throwIfAborted();const r=this.frameRes;if(!r)throw new Error("AI upscaler used before configure().");const{device:o}=this;o.pushErrorScope("validation");let i=null;try{if(r.guide){if(!a)throw new Error("Missing original detail for the AI frame.");o.queue.copyExternalImageToTexture({source:a},{texture:r.guide,premultipliedAlpha:!0},[r.guideWidth,r.guideHeight])}await this.encodeTiles(r,e,t)}catch(n){i=n}const l=await o.popErrorScope();if((i||l||t!=null&&t.aborted)&&(r.complete=!1),t!=null&&t.aborted)throw new DOMException("Export cancelled","AbortError");if(this.assertUsable(),i)throw i;if(l)throw new Error(`AI enhancement failed on the GPU: ${l.message}`)}drawTo(e){this.present(),e.drawImage(this.canvas,0,0)}present(){this.assertUsable();const e=this.frameRes;if(!e)throw new Error("Nothing has been enhanced yet.");const t=this.device.createCommandEncoder(),a=this.context.getCurrentTexture();if(this.finishPipeline&&e.finishGroup){const r=t.beginRenderPass({colorAttachments:[{view:a.createView(),loadOp:"clear",storeOp:"store",clearValue:[0,0,0,1]}]});r.setPipeline(this.finishPipeline),r.setBindGroup(0,e.finishGroup),r.draw(3),r.end()}else t.copyTextureToTexture({texture:e.output},{texture:a},[e.outputWidth,e.outputHeight]);return this.device.queue.submit([t.finish()]),a}changedTiles(e,t){const{device:a}=this,r=[e.inputWidth,e.inputHeight],o=this.reuseUnchanged&&e.complete;return a.queue.copyExternalImageToTexture({source:t},{texture:o?e.incoming:e.frame,premultipliedAlpha:!0},r),e.complete=!1,o?this.compareTiles(e,r):null}async compareTiles(e,t){const{device:a}=this,r=a.createCommandEncoder();r.clearBuffer(e.changed);const o=r.beginComputePass();o.setPipeline(this.changedPipeline),o.setBindGroup(0,e.changedGroup),o.dispatchWorkgroups(Math.ceil(e.inputWidth/8),Math.ceil(e.inputHeight/8)),o.end(),r.copyBufferToBuffer(e.changed,0,e.changedRead,0,e.tiles.length*4),r.copyTextureToTexture({texture:e.incoming},{texture:e.frame},t),a.queue.submit([r.finish()]),await e.changedRead.mapAsync(GPUMapMode.READ);const i=new Uint32Array(e.changedRead.getMappedRange()).slice();return e.changedRead.unmap(),i}async encodeTiles(e,t,a){const{device:r}=this,o=this.changedTiles(e,t),i=o&&await o,{convParams:l,resolveInts:n,resolveFloats:u}=this,f=this.layersPerSubmission<this.layers.length?this.submissionWindow:2,c=[],d=async()=>{for(;c.length>=f;)await c.shift()},p=b=>{r.queue.submit([b]);const m=r.queue.onSubmittedWorkDone();return m.catch(z("ai")),c.push(m),c.length>=f?d():null};let y=0;for(let b=0;b<e.tiles.length;b++){const m=e.tiles[b],T=e.passes[b];if(a!=null&&a.aborted)break;if(i&&!i[b])continue;y++;const E=m.rx1-m.rx0,U=m.ry1-m.ry0;for(let x=0;x<T.length;x++){const P=T[x],w=x*64;l[w]=E,l[w+1]=U,l[w+2]=m.rx0,l[w+3]=m.ry0,l[w+4]=P.x,l[w+5]=P.y,l[w+6]=P.x+P.width,l[w+7]=P.y+P.height}r.queue.writeBuffer(this.convParamsBuffer,0,l),n.set([m.rx0,m.ry0,E,U,m.ox0,m.oy0,m.ox1,m.oy1,e.inputWidth,e.inputHeight]),u[10]=e.resolveWidth/(e.inputWidth*$),u[11]=e.resolveHeight/(e.inputHeight*$),r.queue.writeBuffer(this.resolveParams,0,n);const{px:S,py:C,groups:B}=this.kernel;for(let x=0;x<this.layers.length;x+=this.layersPerSubmission){a==null||a.throwIfAborted(),this.assertUsable();const P=r.createCommandEncoder(),w=P.beginComputePass(),_=Math.min(this.layers.length,x+this.layersPerSubmission);for(let v=x;v<_;v++){const A=this.layers[v];w.setPipeline(v===0?this.firstPipeline:this.midPipeline),w.setBindGroup(0,e.convGroups[v]);const N=T[v];w.dispatchWorkgroups(Math.ceil(N.width/(8*S)),Math.ceil(N.height/(8*C)),A.groups4/B)}_===this.layers.length&&(w.setPipeline(this.resolvePipeline),w.setBindGroup(0,e.resolveGroup),w.dispatchWorkgroups(Math.ceil((m.ox1-m.ox0)/8),Math.ceil((m.oy1-m.oy0)/8))),w.end();const I=p(P.finish());I&&await I}}await Promise.all(c),this.lastComputedTiles=y,a!=null&&a.aborted||(e.complete=!0)}async readOutput(){const e=this.frameRes;if(!e)throw new Error("Nothing has been enhanced yet.");const t=Math.ceil(e.outputWidth*4/256)*256,a=this.device.createBuffer({size:t*e.outputHeight,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ}),r=this.device.createCommandEncoder(),o=this.finishPipeline?this.present():e.output;r.copyTextureToBuffer({texture:o},{buffer:a,bytesPerRow:t},[e.outputWidth,e.outputHeight]),this.device.queue.submit([r.finish()]),await a.mapAsync(GPUMapMode.READ);const i=new Uint8Array(a.getMappedRange()),l=new Uint8Array(e.outputWidth*e.outputHeight*4);for(let n=0;n<e.outputHeight;n++)l.set(i.subarray(n*t,n*t+e.outputWidth*4),n*e.outputWidth*4);return a.unmap(),a.destroy(),l}assertUsable(){if(this.disposed)throw new Error("AI upscaler was disposed.");if(this.uncapturedError)throw new Error(`AI enhancement failed on the GPU: ${this.uncapturedError}`);if(this.lostReason)throw new Error("The GPU stopped responding during AI enhancement. Retry in Fast mode or choose a lower output resolution.",{cause:this.lostReason})}releaseFrame(){this.frameRes&&W(this.frameRes),this.frameRes=null}dispose(){var e;if(!this.disposed){this.disposed=!0,this.releaseFrame();for(const t of this.layers)t.weights.destroy(),t.epilogue.destroy();this.convParamsBuffer.destroy(),this.resolveParams.destroy(),(e=this.finishParams)==null||e.destroy();try{this.context.unconfigure(),this.canvas.width=this.canvas.height=1}finally{this.device.destroy(),this.releaseSession()}}}}function W(s){var e;(e=s.guide)==null||e.destroy(),s.frame.destroy(),s.incoming.destroy(),s.regions.destroy(),s.changed.destroy(),s.changedRead.destroy(),s.act[0].destroy(),s.act[1].destroy(),s.output.destroy()}var pe=Object.defineProperty,me=(s,e,t)=>e in s?pe(s,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):s[e]=t,D=(s,e,t)=>me(s,typeof e!="symbol"?e+"":e,t);const R=4853704;let G=null;function j(s,e){G?s&&G.then(()=>s({loaded:R,total:R}),()=>{}):G=ge(s).catch(r=>{throw G=null,r});const t=G;return e?new Promise((a,r)=>{const o=()=>r(new DOMException("Export cancelled","AbortError"));if(e.aborted){o();return}e.addEventListener("abort",o,{once:!0}),t.then(a,r).finally(()=>e.removeEventListener("abort",o))}):t}async function ge(s){let e;try{e=await fetch(ie)}catch{throw new Error("The AI model could not be downloaded. Check your connection and try again.")}if(!e.ok)throw new Error(`The AI model could not be downloaded (HTTP ${e.status}).`);const t=Number(e.headers.get("content-length"))||R;if(!e.body||!s)return F(await e.arrayBuffer());const a=e.body.getReader(),r=[];let o=0;for(s({loaded:o,total:t});;){const{done:n,value:u}=await a.read();if(n)break;r.push(u),o+=u.length,s({loaded:o,total:Math.max(t,o)})}const i=new Uint8Array(o);let l=0;for(const n of r)i.set(n,l),l+=n.length;return F(i.buffer)}let O=null;function ve(){return O??(O=(async()=>{if(!X())return{available:!1,reason:"This browser does not support WebGPU. Use a recent Chrome or Edge, Safari 26 or later, or Chrome on Android."};try{return await navigator.gpu.requestAdapter({powerPreference:"high-performance"})?{available:!0}:{available:!1,reason:"No compatible GPU was found on this device."}}catch{return{available:!1,reason:"The GPU could not be started in this browser."}}})()),O}async function we(s,e,t=te({width:s.inputWidth,height:s.inputHeight},s,{aiDenoise:.5})){const a=await j(void 0,e),r=await L.create(a,{...t,signal:e,reuseUnchanged:!1});let o,i,l;try{await r.configure(s.inputWidth,s.inputHeight,s.outputWidth,s.outputHeight,t.dimensions),o=new OffscreenCanvas(t.render.width,t.render.height);const n=o.getContext("2d");if(!n)throw new Error("Could not create the benchmark frame.");n.fillStyle="#6a7b8c",n.fillRect(0,0,o.width,o.height),i=new OffscreenCanvas(s.outputWidth,s.outputHeight);const u=i.getContext("2d");if(!u)throw new Error("Could not create the benchmark output.");l=new J(r,o,u,async()=>{},e??new AbortController().signal,s.inputWidth,s.inputHeight);const h=l,f=async()=>{await h.push(0),await h.flush(),await r.device.queue.onSubmittedWorkDone()};let c=performance.now();await f();const d=performance.now()-c;return d>2500?d*.9:(c=performance.now(),await f(),performance.now()-c)}finally{try{l?await l.dispose():r.dispose()}finally{o&&(o.width=o.height=1),i&&(i.width=i.height=1)}}}class J{constructor(e,t,a,r,o,i=t.width,l=t.height){if(this.upscaler=e,this.source=t,this.encodeCtx=a,this.encode=r,this.signal=o,D(this,"pending",null),D(this,"pendingTime",0),D(this,"modelInput"),this.modelInput=i!==t.width||l!==t.height?new OffscreenCanvas(i,l).getContext("2d",{alpha:!1}):null,this.modelInput)this.modelInput.imageSmoothingEnabled=!0,this.modelInput.imageSmoothingQuality="high",this.modelInput.globalCompositeOperation="copy";else if(i!==t.width||l!==t.height)throw new Error("Could not create the AI input surface.")}async push(e){const t=this.pending,a=this.pendingTime;t&&(await t,this.upscaler.drawTo(this.encodeCtx));const r=this.modelInput;r==null||r.drawImage(this.source,0,0,r.canvas.width,r.canvas.height),this.pending=this.upscaler.upscale((r==null?void 0:r.canvas)??this.source,this.signal,r?this.source:void 0),this.pending.catch(z("ai")),this.pendingTime=e,t&&await this.encode(a)}async flush(){const e=this.pending;this.pending=null,e&&(await e,this.upscaler.drawTo(this.encodeCtx),await this.encode(this.pendingTime))}get queued(){return this.pending?1:0}async dispose(){const e=this.pending;this.pending=null;try{e&&await e.catch(z("ai"))}finally{this.modelInput&&(this.modelInput.canvas.width=this.modelInput.canvas.height=1),this.upscaler.dispose()}}}const xe=Object.freeze(Object.defineProperty({__proto__:null,AI_MODEL_BYTES:R,AiFrameFinisher:J,benchmarkAi:we,loadAiModel:j,probeWebGpu:ve},Symbol.toStringTag,{value:"Module"}));export{J as A,L as W,xe as a,j as l};
