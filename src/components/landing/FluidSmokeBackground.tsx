'use client';

import { useEffect, useRef } from 'react';

/**
 * Interactive WebGL Navier-Stokes fluid/smoke background ported directly from
 * `reference-ui/advanced.team/assets/js/app.5f5e3f4be2722e1cc610.js` (`splash-bg`).
 * Creates a fresh <canvas> inside a container ref on mount (and removes/disposes it on unmount)
 * so React 19 Strict Mode & Fast Refresh never inherit a dirty/deleted WebGL context.
 */
const FLUID_CONFIG = {
  SIM_RESOLUTION: 128,
  DYE_RESOLUTION: 512,
  DENSITY_DISSIPATION: 0.978,
  VELOCITY_DISSIPATION: 0.985,
  PRESSURE_DISSIPATION: 0.8,
  PRESSURE_ITERATIONS: 10,
  CURL: 7,
  SPLAT_RADIUS: 0.65,
  SHADING: true,
  COLOR_UPDATE_INTERVAL_MS: 100,
  BACK_COLOR: { r: 0, g: 0, b: 0 },
} as const;

interface GLFormat {
  internalFormat: number;
  format: number;
  type: number;
}

interface FBO {
  texture: WebGLTexture;
  fbo: WebGLFramebuffer;
  width: number;
  height: number;
  texelSizeX: number;
  texelSizeY: number;
  attach: (id: number) => number;
}

interface DoubleFBO {
  width: number;
  height: number;
  texelSizeX: number;
  texelSizeY: number;
  read: FBO;
  write: FBO;
  swap: () => void;
}

interface PointerState {
  x: number;
  y: number;
  dx: number;
  dy: number;
  moved: boolean;
  color: { r: number; g: number; b: number };
}

interface ShaderProgram {
  program: WebGLProgram;
  uniforms: Record<string, WebGLUniformLocation | null>;
  bind: () => void;
}

const BASE_VERTEX_SHADER = `
  precision highp float;
  attribute vec2 aPosition;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform vec2 texelSize;
  void main () {
    vUv = aPosition * 0.5 + 0.5;
    vL = vUv - vec2(texelSize.x, 0.0);
    vR = vUv + vec2(texelSize.x, 0.0);
    vT = vUv + vec2(0.0, texelSize.y);
    vB = vUv - vec2(0.0, texelSize.y);
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

const CLEAR_SHADER = `
  precision mediump float;
  precision mediump sampler2D;
  varying highp vec2 vUv;
  uniform sampler2D uTexture;
  uniform float value;
  void main () {
    gl_FragColor = value * texture2D(uTexture, vUv);
  }
`;

const DISPLAY_SHADING_SHADER = `
  precision highp float;
  precision highp sampler2D;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uTexture;
  uniform vec2 texelSize;
  void main () {
    vec3 L = texture2D(uTexture, vL).rgb;
    vec3 R = texture2D(uTexture, vR).rgb;
    vec3 T = texture2D(uTexture, vT).rgb;
    vec3 B = texture2D(uTexture, vB).rgb;
    vec3 C = texture2D(uTexture, vUv).rgb;
    float dx = length(R) - length(L);
    float dy = length(T) - length(B);
    vec3 n = normalize(vec3(dx, dy, length(texelSize)));
    vec3 l = vec3(0.0, 0.0, 1.0);
    float diffuse = clamp(dot(n, l) + 0.7, 0.7, 1.0);
    C.rgb *= diffuse;
    float a = max(C.r, max(C.g, C.b));
    gl_FragColor = vec4(C, a);
  }
`;

const DISPLAY_FLAT_SHADER = `
  precision highp float;
  precision highp sampler2D;
  varying vec2 vUv;
  uniform sampler2D uTexture;
  void main () {
    vec3 C = texture2D(uTexture, vUv).rgb;
    float a = max(C.r, max(C.g, C.b));
    gl_FragColor = vec4(C, a);
  }
`;

const SPLAT_SHADER = `
  precision highp float;
  precision highp sampler2D;
  varying vec2 vUv;
  uniform sampler2D uTarget;
  uniform float aspectRatio;
  uniform vec3 color;
  uniform vec2 point;
  uniform float radius;
  void main () {
    vec2 p = vUv - point.xy;
    p.x *= aspectRatio;
    vec3 splat = exp(-dot(p, p) / radius) * color;
    vec3 base = texture2D(uTarget, vUv).xyz;
    gl_FragColor = vec4(base + splat, 1.0);
  }
`;

const ADVECTION_SHADER = `
  precision highp float;
  precision highp sampler2D;
  varying vec2 vUv;
  uniform sampler2D uVelocity;
  uniform sampler2D uSource;
  uniform vec2 texelSize;
  uniform float dt;
  uniform float dissipation;
  void main () {
    vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
    gl_FragColor = dissipation * texture2D(uSource, coord);
    gl_FragColor.a = 1.0;
  }
`;

const ADVECTION_MANUAL_FILTER_SHADER = `
  precision highp float;
  precision highp sampler2D;
  varying vec2 vUv;
  uniform sampler2D uVelocity;
  uniform sampler2D uSource;
  uniform vec2 texelSize;
  uniform vec2 dyeTexelSize;
  uniform float dt;
  uniform float dissipation;
  vec4 bilerp (sampler2D sam, vec2 uv, vec2 tsize) {
    vec2 st = uv / tsize - 0.5;
    vec2 iuv = floor(st);
    vec2 fuv = fract(st);
    vec4 a = texture2D(sam, (iuv + vec2(0.5, 0.5)) * tsize);
    vec4 b = texture2D(sam, (iuv + vec2(1.5, 0.5)) * tsize);
    vec4 c = texture2D(sam, (iuv + vec2(0.5, 1.5)) * tsize);
    vec4 d = texture2D(sam, (iuv + vec2(1.5, 1.5)) * tsize);
    return mix(mix(a, b, fuv.x), mix(c, d, fuv.x), fuv.y);
  }
  void main () {
    vec2 coord = vUv - dt * bilerp(uVelocity, vUv, texelSize).xy * texelSize;
    gl_FragColor = dissipation * bilerp(uSource, coord, dyeTexelSize);
    gl_FragColor.a = 1.0;
  }
`;

const DIVERGENCE_SHADER = `
  precision mediump float;
  precision mediump sampler2D;
  varying highp vec2 vUv;
  varying highp vec2 vL;
  varying highp vec2 vR;
  varying highp vec2 vT;
  varying highp vec2 vB;
  uniform sampler2D uVelocity;
  void main () {
    float L = texture2D(uVelocity, vL).x;
    float R = texture2D(uVelocity, vR).x;
    float T = texture2D(uVelocity, vT).y;
    float B = texture2D(uVelocity, vB).y;
    vec2 C = texture2D(uVelocity, vUv).xy;
    if (vL.x < 0.0) { L = -C.x; }
    if (vR.x > 1.0) { R = -C.x; }
    if (vT.y > 1.0) { T = -C.y; }
    if (vB.y < 0.0) { B = -C.y; }
    float div = 0.5 * (R - L + T - B);
    gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
  }
`;

const CURL_SHADER = `
  precision mediump float;
  precision mediump sampler2D;
  varying highp vec2 vUv;
  varying highp vec2 vL;
  varying highp vec2 vR;
  varying highp vec2 vT;
  varying highp vec2 vB;
  uniform sampler2D uVelocity;
  void main () {
    float L = texture2D(uVelocity, vL).y;
    float R = texture2D(uVelocity, vR).y;
    float T = texture2D(uVelocity, vT).x;
    float B = texture2D(uVelocity, vB).x;
    float vorticity = R - L - T + B;
    gl_FragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
  }
`;

const VORTICITY_SHADER = `
  precision highp float;
  precision highp sampler2D;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uVelocity;
  uniform sampler2D uCurl;
  uniform float curl;
  uniform float dt;
  void main () {
    float L = texture2D(uCurl, vL).x;
    float R = texture2D(uCurl, vR).x;
    float T = texture2D(uCurl, vT).x;
    float B = texture2D(uCurl, vB).x;
    float C = texture2D(uCurl, vUv).x;
    vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
    force /= length(force) + 0.0001;
    force *= curl * C;
    force.y *= -1.0;
    vec2 vel = texture2D(uVelocity, vUv).xy;
    gl_FragColor = vec4(vel + force * dt, 0.0, 1.0);
  }
`;

const PRESSURE_SHADER = `
  precision mediump float;
  precision mediump sampler2D;
  varying highp vec2 vUv;
  varying highp vec2 vL;
  varying highp vec2 vR;
  varying highp vec2 vT;
  varying highp vec2 vB;
  uniform sampler2D uPressure;
  uniform sampler2D uDivergence;
  void main () {
    float L = texture2D(uPressure, vL).x;
    float R = texture2D(uPressure, vR).x;
    float T = texture2D(uPressure, vT).x;
    float B = texture2D(uPressure, vB).x;
    float divergence = texture2D(uDivergence, vUv).x;
    float pressure = (L + R + B + T - divergence) * 0.25;
    gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
  }
`;

const GRADIENT_SUBTRACT_SHADER = `
  precision mediump float;
  precision mediump sampler2D;
  varying highp vec2 vUv;
  varying highp vec2 vL;
  varying highp vec2 vR;
  varying highp vec2 vT;
  varying highp vec2 vB;
  uniform sampler2D uPressure;
  uniform sampler2D uVelocity;
  void main () {
    float L = texture2D(uPressure, vL).x;
    float R = texture2D(uPressure, vR).x;
    float T = texture2D(uPressure, vT).x;
    float B = texture2D(uPressure, vB).x;
    vec2 velocity = texture2D(uVelocity, vUv).xy;
    velocity.xy -= vec2(R - L, T - B);
    gl_FragColor = vec4(velocity, 0.0, 1.0);
  }
`;

function generateSmokeColor(intensity = 0.28): { r: number; g: number; b: number } {
  const h = Math.random();
  const i = Math.floor(h * 6);
  const f = h * 6 - i;
  const q = 1 - f;
  let r = 0;
  let g = 0;
  let b = 0;
  switch (i % 6) {
    case 0:
      r = 1;
      g = f;
      b = 0;
      break;
    case 1:
      r = q;
      g = 1;
      b = 0;
      break;
    case 2:
      r = 0;
      g = 1;
      b = f;
      break;
    case 3:
      r = 0;
      g = q;
      b = 1;
      break;
    case 4:
      r = f;
      g = 0;
      b = 1;
      break;
    case 5:
      r = 1;
      g = 0;
      b = q;
      break;
  }
  return { r: r * intensity, g: g * intensity, b: b * intensity };
}

function testRenderTextureFormat(
  gl: WebGLRenderingContext | WebGL2RenderingContext,
  internalFormat: number,
  format: number,
  type: number
): boolean {
  const texture = gl.createTexture();
  if (!texture) return false;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, 4, 4, 0, format, type, null);

  const fbo = gl.createFramebuffer();
  if (!fbo) {
    gl.deleteTexture(texture);
    return false;
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);

  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.deleteFramebuffer(fbo);
  gl.deleteTexture(texture);
  return status === gl.FRAMEBUFFER_COMPLETE;
}

function getSupportedFormat(
  gl: WebGLRenderingContext | WebGL2RenderingContext,
  internalFormat: number,
  format: number,
  type: number,
  isWebGL2: boolean
): GLFormat {
  if (testRenderTextureFormat(gl, internalFormat, format, type)) {
    return { internalFormat, format, type };
  }
  if (isWebGL2) {
    const gl2 = gl as WebGL2RenderingContext;
    if (internalFormat === gl2.R16F) {
      return getSupportedFormat(gl, gl2.RG16F, gl2.RG, type, true);
    }
    if (internalFormat === gl2.RG16F) {
      return getSupportedFormat(gl, gl2.RGBA16F, gl2.RGBA, type, true);
    }
  }
  return { internalFormat: gl.RGBA, format: gl.RGBA, type: gl.UNSIGNED_BYTE };
}

export default function FluidSmokeBackground() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Create a fresh <canvas> per mount so React 19 Strict Mode & HMR never share a dirty GL context
    const canvas = document.createElement('canvas');
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.pointerEvents = 'none';
    container.appendChild(canvas);

    const params: WebGLContextAttributes = {
      alpha: false,
      depth: false,
      stencil: false,
      antialias: false,
      preserveDrawingBuffer: false,
    };

    const gl2 = canvas.getContext('webgl2', params) as WebGL2RenderingContext | null;
    const isWebGL2 = !!gl2;
    const gl: WebGLRenderingContext | WebGL2RenderingContext | null =
      gl2 || (canvas.getContext('webgl', params) as WebGLRenderingContext | null);

    if (!gl) {
      if (canvas.parentNode === container) container.removeChild(canvas);
      return;
    }

    let halfFloatTexType: number;
    let supportLinearFiltering: boolean;

    if (isWebGL2) {
      const ctx2 = gl as WebGL2RenderingContext;
      ctx2.getExtension('EXT_color_buffer_float');
      ctx2.getExtension('EXT_color_buffer_half_float');
      // Core WebGL2 spec guarantees HALF_FLOAT (RGBA16F/RG16F/R16F) linear texture filtering
      supportLinearFiltering = true;
      halfFloatTexType = ctx2.HALF_FLOAT;
    } else {
      const halfFloatExt = gl.getExtension('OES_texture_half_float');
      supportLinearFiltering = !!gl.getExtension('OES_texture_half_float_linear');
      halfFloatTexType = halfFloatExt ? halfFloatExt.HALF_FLOAT_OES : gl.UNSIGNED_BYTE;
    }

    const formatRGBA = isWebGL2
      ? getSupportedFormat(
          gl,
          (gl as WebGL2RenderingContext).RGBA16F,
          gl.RGBA,
          halfFloatTexType,
          true
        )
      : getSupportedFormat(gl, gl.RGBA, gl.RGBA, halfFloatTexType, false);
    const formatRG = isWebGL2
      ? getSupportedFormat(
          gl,
          (gl as WebGL2RenderingContext).RG16F,
          (gl as WebGL2RenderingContext).RG,
          halfFloatTexType,
          true
        )
      : formatRGBA;
    const formatR = isWebGL2
      ? getSupportedFormat(
          gl,
          (gl as WebGL2RenderingContext).R16F,
          (gl as WebGL2RenderingContext).RED,
          halfFloatTexType,
          true
        )
      : formatRGBA;

    const trackedPrograms: WebGLProgram[] = [];
    const trackedShaders: WebGLShader[] = [];
    const trackedTextures: WebGLTexture[] = [];
    const trackedFbos: WebGLFramebuffer[] = [];

    const compileShader = (type: number, source: string): WebGLShader | null => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error('[FluidSmoke] Shader compile error:', gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      trackedShaders.push(shader);
      return shader;
    };

    const createProgram = (vertSrc: string, fragSrc: string): ShaderProgram | null => {
      const vs = compileShader(gl.VERTEX_SHADER, vertSrc);
      const fs = compileShader(gl.FRAGMENT_SHADER, fragSrc);
      if (!vs || !fs) return null;
      const program = gl.createProgram();
      if (!program) return null;
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.bindAttribLocation(program, 0, 'aPosition');
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        console.error('[FluidSmoke] Program link error:', gl.getProgramInfoLog(program));
        gl.deleteProgram(program);
        return null;
      }
      trackedPrograms.push(program);

      const uniforms: Record<string, WebGLUniformLocation | null> = {};
      const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < count; i++) {
        const info = gl.getActiveUniform(program, i);
        if (info) {
          uniforms[info.name] = gl.getUniformLocation(program, info.name);
        }
      }
      return {
        program,
        uniforms,
        bind: () => gl.useProgram(program),
      };
    };

    const useShading = FLUID_CONFIG.SHADING && supportLinearFiltering && window.innerWidth >= 768;

    const clearProg = createProgram(BASE_VERTEX_SHADER, CLEAR_SHADER);
    const displayProg = createProgram(
      BASE_VERTEX_SHADER,
      useShading ? DISPLAY_SHADING_SHADER : DISPLAY_FLAT_SHADER
    );
    const splatProg = createProgram(BASE_VERTEX_SHADER, SPLAT_SHADER);
    const advectionProg = createProgram(
      BASE_VERTEX_SHADER,
      supportLinearFiltering ? ADVECTION_SHADER : ADVECTION_MANUAL_FILTER_SHADER
    );
    const divergenceProg = createProgram(BASE_VERTEX_SHADER, DIVERGENCE_SHADER);
    const curlProg = createProgram(BASE_VERTEX_SHADER, CURL_SHADER);
    const vorticityProg = createProgram(BASE_VERTEX_SHADER, VORTICITY_SHADER);
    const pressureProg = createProgram(BASE_VERTEX_SHADER, PRESSURE_SHADER);
    const gradSubtractProg = createProgram(BASE_VERTEX_SHADER, GRADIENT_SUBTRACT_SHADER);

    if (
      !clearProg ||
      !displayProg ||
      !splatProg ||
      !advectionProg ||
      !divergenceProg ||
      !curlProg ||
      !vorticityProg ||
      !pressureProg ||
      !gradSubtractProg
    ) {
      if (canvas.parentNode === container) container.removeChild(canvas);
      return;
    }

    const vertexBuffer = gl.createBuffer();
    const indexBuffer = gl.createBuffer();
    if (!vertexBuffer || !indexBuffer) {
      if (canvas.parentNode === container) container.removeChild(canvas);
      return;
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(0);

    const blit = (destination: WebGLFramebuffer | null) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, destination);
      gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    };

    const getResolution = (res: number) => {
      let aspect = gl.drawingBufferWidth / Math.max(gl.drawingBufferHeight, 1);
      if (aspect < 1) aspect = 1 / aspect;
      const max = Math.round(res * aspect);
      const min = Math.round(res);
      return gl.drawingBufferWidth > gl.drawingBufferHeight
        ? { width: max, height: min }
        : { width: min, height: max };
    };

    const createFBO = (w: number, h: number, fmt: GLFormat, filter: number): FBO => {
      gl.activeTexture(gl.TEXTURE0);
      const texture = gl.createTexture()!;
      trackedTextures.push(texture);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, fmt.internalFormat, w, h, 0, fmt.format, fmt.type, null);

      const fbo = gl.createFramebuffer()!;
      trackedFbos.push(fbo);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
      gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);

      return {
        texture,
        fbo,
        width: w,
        height: h,
        texelSizeX: 1 / w,
        texelSizeY: 1 / h,
        attach(id: number) {
          gl.activeTexture(gl.TEXTURE0 + id);
          gl.bindTexture(gl.TEXTURE_2D, texture);
          return id;
        },
      };
    };

    const createDoubleFBO = (w: number, h: number, fmt: GLFormat, filter: number): DoubleFBO => {
      let fbo1 = createFBO(w, h, fmt, filter);
      let fbo2 = createFBO(w, h, fmt, filter);
      return {
        width: w,
        height: h,
        texelSizeX: fbo1.texelSizeX,
        texelSizeY: fbo1.texelSizeY,
        get read() {
          return fbo1;
        },
        set read(v) {
          fbo1 = v;
        },
        get write() {
          return fbo2;
        },
        set write(v) {
          fbo2 = v;
        },
        swap() {
          const tmp = fbo1;
          fbo1 = fbo2;
          fbo2 = tmp;
        },
      };
    };

    const syncCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const targetW = Math.max(2, Math.floor(window.innerWidth * dpr * 0.6));
      const targetH = Math.max(2, Math.floor(window.innerHeight * dpr * 0.6));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    };

    syncCanvasSize();

    const filtering = supportLinearFiltering ? gl.LINEAR : gl.NEAREST;
    const simRes = getResolution(FLUID_CONFIG.SIM_RESOLUTION);
    const dyeRes = getResolution(FLUID_CONFIG.DYE_RESOLUTION);

    const dye = createDoubleFBO(dyeRes.width, dyeRes.height, formatRGBA, filtering);
    const velocity = createDoubleFBO(simRes.width, simRes.height, formatRG, filtering);
    const divergence = createFBO(simRes.width, simRes.height, formatR, gl.NEAREST);
    const curl = createFBO(simRes.width, simRes.height, formatR, gl.NEAREST);
    const pressure = createDoubleFBO(simRes.width, simRes.height, formatR, gl.NEAREST);

    const splat = (
      xNorm: number,
      yNorm: number,
      dx: number,
      dy: number,
      color: { r: number; g: number; b: number }
    ) => {
      gl.disable(gl.BLEND);
      gl.viewport(0, 0, velocity.width, velocity.height);
      splatProg.bind();
      gl.uniform1i(splatProg.uniforms.uTarget, velocity.read.attach(0));
      gl.uniform1f(splatProg.uniforms.aspectRatio, canvas.width / Math.max(canvas.height, 1));
      gl.uniform2f(splatProg.uniforms.point, xNorm, 1.0 - yNorm);
      gl.uniform3f(splatProg.uniforms.color, dx, -dy, 1.0);
      gl.uniform1f(splatProg.uniforms.radius, FLUID_CONFIG.SPLAT_RADIUS / 100);
      blit(velocity.write.fbo);
      velocity.swap();

      gl.viewport(0, 0, dye.width, dye.height);
      gl.uniform1i(splatProg.uniforms.uTarget, dye.read.attach(0));
      gl.uniform3f(splatProg.uniforms.color, color.r, color.g, color.b);
      blit(dye.write.fbo);
      dye.swap();
    };

    const pointer: PointerState = {
      x: window.innerWidth * 0.5,
      y: window.innerHeight * 0.5,
      dx: 0,
      dy: 0,
      moved: false,
      color: generateSmokeColor(0.3),
    };

    let lastColorUpdate = performance.now();
    let hasReceivedPointer = false;

    const updatePointer = (clientX: number, clientY: number, gain: number) => {
      if (!hasReceivedPointer) {
        hasReceivedPointer = true;
        pointer.x = clientX;
        pointer.y = clientY;
        return;
      }
      const rawDx = clientX - pointer.x;
      const rawDy = clientY - pointer.y;
      if (Math.abs(rawDx) < 0.05 && Math.abs(rawDy) < 0.05) return;
      pointer.moved = true;
      pointer.dx = Math.max(-900, Math.min(900, gain * rawDx));
      pointer.dy = Math.max(-900, Math.min(900, gain * rawDy));
      pointer.x = clientX;
      pointer.y = clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY, 7);
    };

    const onMouseMove = (e: MouseEvent) => {
      updatePointer(e.clientX, e.clientY, 7);
    };

    const onTouchStart = (e: TouchEvent) => {
      const t = e.targetTouches[0];
      if (!t) return;
      hasReceivedPointer = true;
      pointer.x = t.clientX;
      pointer.y = t.clientY;
      pointer.color = generateSmokeColor(0.3);
    };

    const onTouchMove = (e: TouchEvent) => {
      const t = e.targetTouches[0];
      if (!t) return;
      updatePointer(t.clientX, t.clientY, 9);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('resize', syncCanvasSize, { passive: true });

    // Trigger 3 subtle automatic initial splats on mount so pixels are immediately verifiable
    const initialSplats = [
      { x: 0.34, y: 0.42, dx: 460, dy: -220 },
      { x: 0.68, y: 0.54, dx: -380, dy: -280 },
      { x: 0.52, y: 0.32, dx: 260, dy: 340 },
    ];
    for (const s of initialSplats) {
      splat(s.x, s.y, s.dx, s.dy, generateSmokeColor(0.36));
    }

    let rafId: number | null = null;
    let disposed = false;

    const stepAndRender = (now: number) => {
      rafId = null;
      if (disposed || document.hidden) return;

      if (now - lastColorUpdate > FLUID_CONFIG.COLOR_UPDATE_INTERVAL_MS) {
        lastColorUpdate = now;
        pointer.color = generateSmokeColor(0.3);
      }

      if (pointer.moved) {
        pointer.moved = false;
        const xNorm = pointer.x / Math.max(window.innerWidth, 1);
        const yNorm = pointer.y / Math.max(window.innerHeight, 1);
        splat(xNorm, yNorm, pointer.dx, pointer.dy, pointer.color);
      }

      const dt = 0.016;
      gl.disable(gl.BLEND);
      gl.viewport(0, 0, velocity.width, velocity.height);

      // 1. Curl
      curlProg.bind();
      gl.uniform2f(curlProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(curlProg.uniforms.uVelocity, velocity.read.attach(0));
      blit(curl.fbo);

      // 2. Vorticity
      vorticityProg.bind();
      gl.uniform2f(vorticityProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(vorticityProg.uniforms.uVelocity, velocity.read.attach(0));
      gl.uniform1i(vorticityProg.uniforms.uCurl, curl.attach(1));
      gl.uniform1f(vorticityProg.uniforms.curl, FLUID_CONFIG.CURL);
      gl.uniform1f(vorticityProg.uniforms.dt, dt);
      blit(velocity.write.fbo);
      velocity.swap();

      // 3. Divergence
      divergenceProg.bind();
      gl.uniform2f(divergenceProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(divergenceProg.uniforms.uVelocity, velocity.read.attach(0));
      blit(divergence.fbo);

      // 4. Pressure clear + Jacobi solve
      clearProg.bind();
      gl.uniform1i(clearProg.uniforms.uTexture, pressure.read.attach(0));
      gl.uniform1f(clearProg.uniforms.value, FLUID_CONFIG.PRESSURE_DISSIPATION);
      blit(pressure.write.fbo);
      pressure.swap();

      pressureProg.bind();
      gl.uniform2f(pressureProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(pressureProg.uniforms.uDivergence, divergence.attach(0));
      for (let i = 0; i < FLUID_CONFIG.PRESSURE_ITERATIONS; i++) {
        gl.uniform1i(pressureProg.uniforms.uPressure, pressure.read.attach(1));
        blit(pressure.write.fbo);
        pressure.swap();
      }

      // 5. Gradient subtract
      gradSubtractProg.bind();
      gl.uniform2f(gradSubtractProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(gradSubtractProg.uniforms.uPressure, pressure.read.attach(0));
      gl.uniform1i(gradSubtractProg.uniforms.uVelocity, velocity.read.attach(1));
      blit(velocity.write.fbo);
      velocity.swap();

      // 6. Advect velocity
      advectionProg.bind();
      gl.uniform2f(advectionProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      if (!supportLinearFiltering && advectionProg.uniforms.dyeTexelSize) {
        gl.uniform2f(advectionProg.uniforms.dyeTexelSize, velocity.texelSizeX, velocity.texelSizeY);
      }
      const velId = velocity.read.attach(0);
      gl.uniform1i(advectionProg.uniforms.uVelocity, velId);
      gl.uniform1i(advectionProg.uniforms.uSource, velId);
      gl.uniform1f(advectionProg.uniforms.dt, dt);
      gl.uniform1f(advectionProg.uniforms.dissipation, FLUID_CONFIG.VELOCITY_DISSIPATION);
      blit(velocity.write.fbo);
      velocity.swap();

      // 7. Advect dye
      gl.viewport(0, 0, dye.width, dye.height);
      if (!supportLinearFiltering && advectionProg.uniforms.dyeTexelSize) {
        gl.uniform2f(advectionProg.uniforms.dyeTexelSize, dye.texelSizeX, dye.texelSizeY);
      }
      gl.uniform1i(advectionProg.uniforms.uVelocity, velocity.read.attach(0));
      gl.uniform1i(advectionProg.uniforms.uSource, dye.read.attach(1));
      gl.uniform1f(advectionProg.uniforms.dissipation, FLUID_CONFIG.DENSITY_DISSIPATION);
      blit(dye.write.fbo);
      dye.swap();

      // 8. Render opaque #030303 obsidian base + fluid smoke blended directly on top
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.clearColor(
        FLUID_CONFIG.BACK_COLOR.r,
        FLUID_CONFIG.BACK_COLOR.g,
        FLUID_CONFIG.BACK_COLOR.b,
        1.0
      );
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      displayProg.bind();
      if (useShading && displayProg.uniforms.texelSize) {
        gl.uniform2f(
          displayProg.uniforms.texelSize,
          1 / Math.max(gl.drawingBufferWidth, 1),
          1 / Math.max(gl.drawingBufferHeight, 1)
        );
      }
      gl.uniform1i(displayProg.uniforms.uTexture, dye.read.attach(0));
      blit(null);

      rafId = window.requestAnimationFrame(stepAndRender);
    };

    const onVisibilityChange = () => {
      if (!document.hidden && rafId === null && !disposed) {
        rafId = window.requestAnimationFrame(stepAndRender);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    rafId = window.requestAnimationFrame(stepAndRender);

    return () => {
      disposed = true;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('resize', syncCanvasSize);
      document.removeEventListener('visibilitychange', onVisibilityChange);

      for (const fbo of trackedFbos) gl.deleteFramebuffer(fbo);
      for (const tex of trackedTextures) gl.deleteTexture(tex);
      for (const prog of trackedPrograms) gl.deleteProgram(prog);
      for (const sh of trackedShaders) gl.deleteShader(sh);
      gl.deleteBuffer(vertexBuffer);
      gl.deleteBuffer(indexBuffer);

      const loseExt = gl.getExtension('WEBGL_lose_context');
      loseExt?.loseContext();

      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[15] h-full w-full mix-blend-screen"
    />
  );
}
