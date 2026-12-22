/**
 * Draws a photographic Earth (NASA Blue Marble, equirectangular) on a WebGL
 * canvas with the same orthographic projection the globe overlay uses, so
 * routes and pins drawn in 2D sit exactly on the right places.
 *
 * Screen mapping, shared with HomeGlobe's `project()`:
 *   x = cx + R * y1,  y = cy - R * u,  depth = d
 * where (x1, y1) is the point turned by longitude L0 and (d, u) is then
 * tilted by latitude P0. The shader inverts that for each pixel.
 */

const VERT = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform sampler2D tex;
uniform vec3 disc;   // cx, cy (from the bottom), R, in device pixels
uniform vec4 rot;    // sin L0, cos L0, sin P0, cos P0
const float PI = 3.14159265;

void main() {
  vec2 q = (gl_FragCoord.xy - disc.xy) / disc.z;
  float r2 = dot(q, q);
  float r = sqrt(r2);

  // Atmosphere: a soft blue halo just outside the edge.
  float halo = smoothstep(1.16, 1.0, r) * 0.55;
  vec4 glow = vec4(vec3(0.33, 0.62, 1.0) * halo, halo);
  if (r2 >= 1.0) { gl_FragColor = glow; return; }

  float D = sqrt(1.0 - r2);
  float Y = q.x, U = q.y;
  float x1 = D * rot.w - U * rot.z;
  float z  = D * rot.z + U * rot.w;
  float x  = x1 * rot.y - Y * rot.x;
  float y  = x1 * rot.x + Y * rot.y;
  float lon = atan(y, x);
  float lat = asin(clamp(z, -1.0, 1.0));
  vec3 col = texture2D(tex, vec2(lon / (2.0 * PI) + 0.5, 0.5 - lat / PI)).rgb;

  // Light from the upper left, a darker night side, and a blue rim.
  vec3 n = vec3(Y, U, D);
  float lit = max(dot(n, normalize(vec3(-0.5, 0.55, 0.7))), 0.0);
  col *= 0.28 + 1.0 * lit;
  col = mix(col, vec3(0.38, 0.66, 1.0), pow(1.0 - D, 3.0) * 0.75);

  // Anti-aliased edge over the halo.
  float edge = clamp((1.0 - r) * disc.z, 0.0, 1.0);
  gl_FragColor = vec4(col, 1.0) * edge + glow * (1.0 - edge);
}
`;

export type EarthRenderer = {
  /** Size the drawing buffer; all values in CSS pixels. */
  resize(width: number, height: number, cx: number, cy: number, radius: number, dpr: number): void;
  draw(sinL0: number, cosL0: number, sinP0: number, cosP0: number): void;
  ready(): boolean;
  dispose(): void;
};

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
  return s;
}

/** Returns null when WebGL is unavailable; the caller then keeps a plain disc. */
export function createEarthRenderer(canvas: HTMLCanvasElement, textureUrl: string, onReady: () => void): EarthRenderer | null {
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
  if (!gl) return null;

  let prog: WebGLProgram;
  try {
    prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  } catch {
    return null;
  }
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const uDisc = gl.getUniformLocation(prog, "disc");
  const uRot = gl.getUniformLocation(prog, "rot");
  const tex = gl.createTexture();
  let loaded = false;
  let H = 0, CX = 0, CY = 0, RR = 0;

  const img = new Image();
  img.decoding = "async";
  img.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    // No mipmaps: the longitude seam would show as a line with them.
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    loaded = true;
    onReady();
  };
  img.src = textureUrl;

  return {
    resize(width, height, cx, cy, radius, dpr) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      H = canvas.height;
      CX = cx * dpr;
      CY = H - cy * dpr;
      RR = radius * dpr;
    },
    draw(sL0, cL0, sP0, cP0) {
      if (!loaded) return;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform3f(uDisc, CX, CY, RR);
      gl.uniform4f(uRot, sL0, cL0, sP0, cP0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    ready: () => loaded,
    dispose() {
      img.onload = null;
      gl.deleteTexture(tex);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    },
  };
}
