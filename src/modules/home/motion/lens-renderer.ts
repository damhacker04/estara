/** Small WebGL renderer: a continuous lens across the strip, driven by scroll velocity. */
export interface LensItem {
  src: string;
  x: number;
  width: number;
  height: number;
  monochrome: boolean;
  position: [number, number];
}

const vertex = `
attribute vec2 a_position;
uniform vec2 u_view;
uniform vec4 u_rect;
uniform float u_bend;
varying vec2 v_uv;
varying float v_edge;
void main() {
  v_uv = a_position;
  float x = u_rect.x + a_position.x * u_rect.z;
  float edge = (x / u_view.x - 0.5) * 2.0;
  float lens = max(0.05, 1.0 + u_bend * edge * edge);
  float y = u_view.y * 0.5 + (a_position.y - 0.5) * u_rect.w * lens;
  v_edge = edge;
  gl_Position = vec4(x / u_view.x * 2.0 - 1.0, 1.0 - y / u_view.y * 2.0, 0.0, 1.0);
}`;
const fragment = `
precision mediump float;
uniform sampler2D u_image;
uniform vec2 u_crop;
uniform vec2 u_position;
uniform float u_aberration;
uniform float u_mono;
varying vec2 v_uv;
varying float v_edge;
void main() {
  vec2 uv = v_uv * u_crop + (1.0 - u_crop) * u_position;
  float shift = u_aberration * pow(abs(v_edge), 1.5);
  vec3 col;
  col.r = texture2D(u_image, clamp(uv + vec2(shift, 0.0), 0.001, 0.999)).r;
  col.g = texture2D(u_image, uv).g;
  col.b = texture2D(u_image, clamp(uv - vec2(shift, 0.0), 0.001, 0.999)).b;
  float gray = dot(col, vec3(0.299,0.587,0.114));
  col = mix(col, vec3(gray), u_mono);
  gl_FragColor = vec4(col,1.0);
}`;

export function createLensRenderer(
  canvas: HTMLCanvasElement,
  items: LensItem[],
  ready: () => void,
) {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: true,
    premultipliedAlpha: false,
  });
  if (!gl) return null;
  const shaders: WebGLShader[] = [];
  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    shaders.push(shader);
    return shader;
  };
  const vs = compile(gl.VERTEX_SHADER, vertex);
  const fs = compile(gl.FRAGMENT_SHADER, fragment);
  if (!vs || !fs) {
    shaders.forEach((s) => gl.deleteShader(s));
    return null;
  }
  const program = gl.createProgram()!;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    shaders.forEach((s) => gl.deleteShader(s));
    return null;
  }
  gl.useProgram(program);
  const vertices: number[] = [];
  for (let i = 0; i < 32; i++) {
    const a = i / 32,
      b = (i + 1) / 32;
    vertices.push(a, 0, b, 0, a, 1, a, 1, b, 0, b, 1);
  }
  const buffer = gl.createBuffer()!;
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
  const attribute = gl.getAttribLocation(program, 'a_position');
  gl.enableVertexAttribArray(attribute);
  gl.vertexAttribPointer(attribute, 2, gl.FLOAT, false, 0, 0);
  const uniform = Object.fromEntries(
    ['view', 'rect', 'bend', 'crop', 'position', 'aberration', 'mono', 'image'].map((n) => [
      n,
      gl.getUniformLocation(program, `u_${n}`),
    ]),
  );
  const textures = new Map<string, { texture: WebGLTexture; width: number; height: number }>();
  const sources = [...new Set(items.map((item) => item.src))];
  let disposed = false,
    loaded = false;
  const images = sources.map((src) => {
    const image = new Image();
    image.onload = () => {
      if (disposed) return;
      const texture = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      textures.set(src, { texture, width: image.width, height: image.height });
      if (textures.size === sources.length) {
        loaded = true;
        ready();
      }
    };
    image.src = src;
    return image;
  });
  return {
    draw(width: number, height: number, offset: number, bend: number, aberration: number) {
      if (!loaded || disposed || gl.isContextLost()) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      if (
        canvas.width !== Math.round(width * ratio) ||
        canvas.height !== Math.round(height * ratio)
      ) {
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(uniform.view, width, height);
      gl.uniform1f(uniform.bend, bend);
      gl.uniform1f(uniform.aberration, aberration);
      for (const item of items) {
        const x = item.x + offset;
        if (x + item.width < 0 || x > width) continue;
        const texture = textures.get(item.src)!;
        const imageAspect = texture.width / texture.height,
          cardAspect = item.width / item.height;
        gl.bindTexture(gl.TEXTURE_2D, texture.texture);
        gl.uniform4f(uniform.rect, x, 0, item.width, item.height);
        gl.uniform2f(
          uniform.crop,
          Math.min(1, cardAspect / imageAspect),
          Math.min(1, imageAspect / cardAspect),
        );
        gl.uniform2f(uniform.position, ...item.position);
        gl.uniform1f(uniform.mono, item.monochrome ? 1 : 0.15);
        gl.drawArrays(gl.TRIANGLES, 0, vertices.length / 2);
      }
    },
    destroy() {
      disposed = true;
      images.forEach((image) => {
        image.onload = null;
      });
      textures.forEach(({ texture }) => gl.deleteTexture(texture));
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      shaders.forEach((shader) => gl.deleteShader(shader));
    },
  };
}
