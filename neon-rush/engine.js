'use strict';
/* ============================================================
   NEON RUSH — engine.js
   Tiny zero-dependency WebGL engine: mat4 math, flat-shaded
   fog-lit renderer, procedural synthwave sky, mesh builders.
   ============================================================ */

/* ---------------- Mat4 (column-major, WebGL convention) ---------------- */
function m4Create() {
  const m = new Float32Array(16);
  m[0] = m[5] = m[10] = m[15] = 1;
  return m;
}

function m4Mul(o, a, b) {
  const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3],
        a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7],
        a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11],
        a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];
  let b0 = b[0], b1 = b[1], b2 = b[2], b3 = b[3];
  o[0] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
  o[1] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
  o[2] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
  o[3] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
  b0 = b[4]; b1 = b[5]; b2 = b[6]; b3 = b[7];
  o[4] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
  o[5] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
  o[6] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
  o[7] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
  b0 = b[8]; b1 = b[9]; b2 = b[10]; b3 = b[11];
  o[8] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
  o[9] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
  o[10] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
  o[11] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
  b0 = b[12]; b1 = b[13]; b2 = b[14]; b3 = b[15];
  o[12] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
  o[13] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
  o[14] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
  o[15] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
  return o;
}

function m4Perspective(o, fovyRad, aspect, near, far) {
  const f = 1 / Math.tan(fovyRad / 2), nf = 1 / (near - far);
  o.fill(0);
  o[0] = f / aspect;
  o[5] = f;
  o[10] = (far + near) * nf;
  o[11] = -1;
  o[14] = 2 * far * near * nf;
  return o;
}

function m4LookAt(o, eye, center, up) {
  const ex = eye[0], ey = eye[1], ez = eye[2];
  let zx = ex - center[0], zy = ey - center[1], zz = ez - center[2];
  let len = 1 / Math.hypot(zx, zy, zz);
  zx *= len; zy *= len; zz *= len;
  let xx = up[1] * zz - up[2] * zy,
      xy = up[2] * zx - up[0] * zz,
      xz = up[0] * zy - up[1] * zx;
  len = 1 / (Math.hypot(xx, xy, xz) || 1);
  xx *= len; xy *= len; xz *= len;
  const yx = zy * xz - zz * xy,
        yy = zz * xx - zx * xz,
        yz = zx * xy - zy * xx;
  o[0] = xx; o[1] = yx; o[2] = zx; o[3] = 0;
  o[4] = xy; o[5] = yy; o[6] = zy; o[7] = 0;
  o[8] = xz; o[9] = yz; o[10] = zz; o[11] = 0;
  o[12] = -(xx * ex + xy * ey + xz * ez);
  o[13] = -(yx * ex + yy * ey + yz * ez);
  o[14] = -(zx * ex + zy * ey + zz * ez);
  o[15] = 1;
  return o;
}

const _mT = m4Create(), _mR = m4Create(), _mTmp = m4Create();

function _rotY(o, t) {
  const c = Math.cos(t), s = Math.sin(t);
  o.fill(0);
  o[0] = c; o[2] = -s; o[5] = 1; o[8] = s; o[10] = c; o[15] = 1;
  return o;
}
function _rotX(o, t) {
  const c = Math.cos(t), s = Math.sin(t);
  o.fill(0);
  o[0] = 1; o[5] = c; o[6] = s; o[9] = -s; o[10] = c; o[15] = 1;
  return o;
}
function _rotZ(o, t) {
  const c = Math.cos(t), s = Math.sin(t);
  o.fill(0);
  o[0] = c; o[1] = s; o[4] = -s; o[5] = c; o[10] = 1; o[15] = 1;
  return o;
}

/* Compose T * Ry * Rx * Rz * S into out */
function m4Compose(o, px, py, pz, rx, ry, rz, sx, sy, sz) {
  o.fill(0);
  o[0] = 1; o[5] = 1; o[10] = 1; o[15] = 1;
  o[12] = px; o[13] = py; o[14] = pz;
  if (ry) m4Mul(o, o, _rotY(_mR, ry));
  if (rx) m4Mul(o, o, _rotX(_mR, rx));
  if (rz) m4Mul(o, o, _rotZ(_mR, rz));
  if (sx !== 1 || sy !== 1 || sz !== 1) {
    for (let i = 0; i < 4; i++) {
      o[i] *= sx; o[4 + i] *= sy; o[8 + i] *= sz;
    }
  }
  return o;
}

/* Project a world point through a viewProj matrix -> {x,y,visible} in NDC */
function m4Project(vp, x, y, z) {
  const cx = vp[0] * x + vp[4] * y + vp[8] * z + vp[12];
  const cy = vp[1] * x + vp[5] * y + vp[9] * z + vp[13];
  const cw = vp[3] * x + vp[7] * y + vp[11] * z + vp[15];
  if (cw <= 0.001) return { x: 0, y: 0, visible: false };
  return { x: cx / cw, y: cy / cw, visible: true };
}

/* ---------------- Mesh building (flat shaded, interleaved P+N) --------- */
class MeshBuilder {
  constructor() { this.data = []; }

  tri(ax, ay, az, bx, by, bz, cx, cy, cz) {
    const ux = bx - ax, uy = by - ay, uz = bz - az;
    const vx = cx - ax, vy = cy - ay, vz = cz - az;
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l; ny /= l; nz /= l;
    this.data.push(ax, ay, az, nx, ny, nz, bx, by, bz, nx, ny, nz, cx, cy, cz, nx, ny, nz);
  }

  quad(a, b, c, d) {
    this.tri(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    this.tri(a[0], a[1], a[2], c[0], c[1], c[2], d[0], d[1], d[2]);
  }

  /* Axis-aligned box centered at (cx,cy,cz) */
  box(cx, cy, cz, w, h, d) {
    const x0 = cx - w / 2, x1 = cx + w / 2;
    const y0 = cy - h / 2, y1 = cy + h / 2;
    const z0 = cz - d / 2, z1 = cz + d / 2;
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]); // +z
    this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]); // -z
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]); // +x
    this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]); // -x
    this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]); // +y
    this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]); // -y
    return this;
  }

  /* Octahedron (gem shape), radius r, stretched vertically by ky */
  octahedron(r, ky = 1.4) {
    const t = [0, r * ky, 0], b = [0, -r * ky, 0];
    const ring = [[r, 0, 0], [0, 0, r], [-r, 0, 0], [0, 0, -r]];
    for (let i = 0; i < 4; i++) {
      const p = ring[i], q = ring[(i + 1) % 4];
      this.tri(t[0], t[1], t[2], p[0], p[1], p[2], q[0], q[1], q[2]);
      this.tri(b[0], b[1], b[2], q[0], q[1], q[2], p[0], p[1], p[2]);
    }
    return this;
  }

  /* Low-poly UV sphere (for shield bubble) */
  sphere(r, seg = 10, rings = 7) {
    for (let i = 0; i < rings; i++) {
      const p0 = Math.PI * (i / rings - 0.5), p1 = Math.PI * ((i + 1) / rings - 0.5);
      for (let j = 0; j < seg; j++) {
        const t0 = 2 * Math.PI * j / seg, t1 = 2 * Math.PI * (j + 1) / seg;
        const a = [r * Math.cos(p0) * Math.cos(t0), r * Math.sin(p0), r * Math.cos(p0) * Math.sin(t0)];
        const b = [r * Math.cos(p0) * Math.cos(t1), r * Math.sin(p0), r * Math.cos(p0) * Math.sin(t1)];
        const c = [r * Math.cos(p1) * Math.cos(t1), r * Math.sin(p1), r * Math.cos(p1) * Math.sin(t1)];
        const d = [r * Math.cos(p1) * Math.cos(t0), r * Math.sin(p1), r * Math.cos(p1) * Math.sin(t0)];
        this.quad(a, b, c, d);
      }
    }
    return this;
  }

  build(gl) {
    const arr = new Float32Array(this.data);
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW);
    return { vbo, count: arr.length / 6, mode: gl.TRIANGLES };
  }
}

/* Line mesh from flat [x,y,z, x,y,z, ...] pairs (normals zeroed) */
function buildLines(gl, pts) {
  const n = pts.length / 3;
  const arr = new Float32Array(n * 6);
  for (let i = 0; i < n; i++) {
    arr[i * 6] = pts[i * 3];
    arr[i * 6 + 1] = pts[i * 3 + 1];
    arr[i * 6 + 2] = pts[i * 3 + 2];
    arr[i * 6 + 4] = 1; // dummy normal
  }
  const vbo = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW);
  return { vbo, count: n, mode: gl.LINES };
}

/* ---------------- Shaders ---------------- */
const VSH = `
attribute vec3 aPos;
attribute vec3 aNormal;
uniform mat4 uModel;
uniform mat4 uViewProj;
varying vec3 vNormal;
varying float vDist;
void main(){
  vec4 world = uModel * vec4(aPos, 1.0);
  gl_Position = uViewProj * world;
  vNormal = mat3(uModel) * aNormal;
  vDist = gl_Position.w;
}`;

const FSH = `
precision mediump float;
uniform vec3 uColor;
uniform float uEmissive;
uniform float uAlpha;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
varying vec3 vNormal;
varying float vDist;
void main(){
  vec3 n = normalize(vNormal);
  vec3 lightDir = normalize(vec3(0.35, 0.85, 0.4));
  float diff = max(dot(n, lightDir), 0.0);
  vec3 lit = uColor * (0.45 + 0.75 * diff);
  vec3 col = mix(lit, uColor, uEmissive);
  float fog = clamp((vDist - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, uAlpha * (1.0 - fog * 0.85));
}`;

const SKY_VSH = `
attribute vec2 aPos;
varying vec2 vUv;
void main(){
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const SKY_FSH = `
precision mediump float;
varying vec2 vUv;
uniform vec3 uTop;
uniform vec3 uBottom;
uniform float uAspect;
uniform float uTime;
void main(){
  float horizon = 0.42;
  vec3 col = mix(uBottom, uTop, smoothstep(horizon - 0.28, 1.0, vUv.y));
  // retro sun
  vec2 sp = vec2(0.5, horizon + 0.13);
  vec2 d = vUv - sp;
  d.x *= uAspect;
  float r = length(d);
  float sun = smoothstep(0.145, 0.138, r);
  float stripeMask = mix(1.0, step(0.15, sin(vUv.y * 150.0 + uTime * 0.6)),
                         smoothstep(sp.y + 0.02, sp.y - 0.10, vUv.y));
  vec3 sunCol = mix(vec3(1.0, 0.25, 0.55), vec3(1.0, 0.85, 0.35),
                    smoothstep(sp.y - 0.12, sp.y + 0.12, vUv.y));
  float above = step(horizon - 0.005, vUv.y);
  col = mix(col, sunCol, sun * stripeMask * above);
  col += vec3(0.9, 0.2, 0.6) * exp(-r * 5.5) * 0.35 * above;
  // faint stars up top
  vec2 g = floor(vUv * vec2(70.0, 140.0));
  float star = fract(sin(dot(g, vec2(12.9898, 78.233))) * 43758.5453);
  float tw = 0.5 + 0.5 * sin(uTime * 2.0 + star * 40.0);
  col += vec3(0.9) * step(0.995, star) * smoothstep(0.6, 0.95, vUv.y) * tw * 0.7;
  gl_FragColor = vec4(col, 1.0);
}`;

function compileProgram(gl, vsSrc, fsSrc) {
  function sh(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      throw new Error('Shader error: ' + gl.getShaderInfoLog(s));
    }
    return s;
  }
  const p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, vsSrc));
  gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fsSrc));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    throw new Error('Link error: ' + gl.getProgramInfoLog(p));
  }
  return p;
}

/* ---------------- Renderer ---------------- */
class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    const opts = { antialias: true, alpha: false, powerPreference: 'high-performance' };
    this.gl = canvas.getContext('webgl', opts) || canvas.getContext('experimental-webgl', opts);
    if (!this.gl) throw new Error('WebGL not supported');
    const gl = this.gl;

    this.prog = compileProgram(gl, VSH, FSH);
    this.u = {};
    for (const name of ['uModel', 'uViewProj', 'uColor', 'uEmissive', 'uAlpha', 'uFogColor', 'uFogNear', 'uFogFar']) {
      this.u[name] = gl.getUniformLocation(this.prog, name);
    }
    this.aPos = gl.getAttribLocation(this.prog, 'aPos');
    this.aNormal = gl.getAttribLocation(this.prog, 'aNormal');

    this.skyProg = compileProgram(gl, SKY_VSH, SKY_FSH);
    this.su = {};
    for (const name of ['uTop', 'uBottom', 'uAspect', 'uTime']) {
      this.su[name] = gl.getUniformLocation(this.skyProg, name);
    }
    this.skyAPos = gl.getAttribLocation(this.skyProg, 'aPos');
    this.skyVbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.skyVbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

    this.proj = m4Create();
    this.view = m4Create();
    this.viewProj = m4Create();
    this.model = m4Create();

    this.fogColor = [0.16, 0.05, 0.24];
    this.fogNear = 40;
    this.fogFar = 150;

    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    this.resize();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.floor(this.canvas.clientWidth * dpr) || 1;
    const h = Math.floor(this.canvas.clientHeight * dpr) || 1;
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
      this.gl.viewport(0, 0, w, h);
    }
    this.aspect = w / h;
  }

  begin(eye, target, fovDeg, time, skyTop, skyBottom) {
    const gl = this.gl;
    this.resize();
    m4Perspective(this.proj, fovDeg * Math.PI / 180, this.aspect, 0.1, 300);
    m4LookAt(this.view, eye, target, [0, 1, 0]);
    m4Mul(this.viewProj, this.proj, this.view);

    gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);

    // sky (fullscreen tri, no depth)
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(this.skyProg);
    gl.uniform3fv(this.su.uTop, skyTop);
    gl.uniform3fv(this.su.uBottom, skyBottom);
    gl.uniform1f(this.su.uAspect, this.aspect);
    gl.uniform1f(this.su.uTime, time);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.skyVbo);
    gl.enableVertexAttribArray(this.skyAPos);
    gl.vertexAttribPointer(this.skyAPos, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disableVertexAttribArray(this.skyAPos);
    gl.enable(gl.DEPTH_TEST);

    // scene program
    gl.useProgram(this.prog);
    gl.uniformMatrix4fv(this.u.uViewProj, false, this.viewProj);
    gl.uniform3fv(this.u.uFogColor, this.fogColor);
    gl.uniform1f(this.u.uFogNear, this.fogNear);
    gl.uniform1f(this.u.uFogFar, this.fogFar);
    this._boundVbo = null;
  }

  draw(mesh, model, color, emissive = 0, alpha = 1) {
    const gl = this.gl;
    if (this._boundVbo !== mesh.vbo) {
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vbo);
      gl.enableVertexAttribArray(this.aPos);
      gl.vertexAttribPointer(this.aPos, 3, gl.FLOAT, false, 24, 0);
      gl.enableVertexAttribArray(this.aNormal);
      gl.vertexAttribPointer(this.aNormal, 3, gl.FLOAT, false, 24, 12);
      this._boundVbo = mesh.vbo;
    }
    gl.uniformMatrix4fv(this.u.uModel, false, model);
    gl.uniform3fv(this.u.uColor, color);
    gl.uniform1f(this.u.uEmissive, emissive);
    gl.uniform1f(this.u.uAlpha, alpha);
    if (alpha < 1) gl.depthMask(false);
    gl.drawArrays(mesh.mode, 0, mesh.count);
    if (alpha < 1) gl.depthMask(true);
  }

  /* Convenience: compose a model matrix into the shared scratch and draw */
  drawAt(mesh, color, px, py, pz, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, emissive = 0, alpha = 1) {
    m4Compose(this.model, px, py, pz, rx, ry, rz, sx, sy, sz);
    this.draw(mesh, this.model, color, emissive, alpha);
  }

  project(x, y, z) {
    const p = m4Project(this.viewProj, x, y, z);
    return {
      x: (p.x * 0.5 + 0.5) * this.canvas.clientWidth,
      y: (1 - (p.y * 0.5 + 0.5)) * this.canvas.clientHeight,
      visible: p.visible
    };
  }
}

/* hex '#rrggbb' -> [r,g,b] 0..1 */
function hexRGB(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
