/* One 3D object drawn with characters: it morphs between the daruma and one shape per section. */
import { VS, F1, F2, VP, FP } from './shaders.js';
import { pixelRatio } from './util.js';
const load = async src => {
  const i = new Image();
  i.src = src;
  await i.decode();
  return i;
};
// browsers without WebGL2 get the plain pictures in the same place
async function flat(cv, real, doll) {
  const x = cv.getContext('2d'),
    [me, daruma] = await Promise.all([load(real), load(doll)]);
  let d = 1;
  const size = () => {
    d = pixelRatio();
    cv.width = cv.clientWidth * d;
    cv.height = cv.clientHeight * d;
  };
  size();
  return {
    size,
    draw(s) {
      x.setTransform(d, 0, 0, d, 0, 0);
      x.clearRect(0, 0, cv.width, cv.height);
      if (s.b === 0 && !s.real && !s.p) {
        const w = s.s * 1.27;
        x.globalAlpha = s.go ?? 1;
        x.save();
        x.beginPath();
        x.ellipse(s.x, s.y, w * 0.46, w * 0.485, 0, 0, 7);
        x.clip();
        x.drawImage(daruma, s.x - w / 2, s.y - w / 2, w, w);
        x.restore();
        if ((s.eye ?? 1) > 0) {
          x.globalAlpha = s.eye ?? 1;
          x.fillStyle = '#0d0a0a';
          x.beginPath();
          x.arc(s.x + w * 0.169, s.y - w * 0.191, w * 0.056, 0, 7);
          x.fill();
        }
      } else if (s.p || s.real) {
        const w = s.s * 2.7,
          h = s.s * 2.14;
        x.globalAlpha = s.p;
        x.drawImage(me, s.x - w * 0.512, s.y - h * 0.372, w, h);
      }
      x.globalAlpha = 1;
    },
  };
}
export async function ascii(cv, photo, real, doll) {
  const gl = cv.getContext('webgl2', { premultipliedAlpha: true, antialias: false });
  if (!gl) return flat(cv, real, doll);
  const mk = (f, vs = VS) => {
    const p = gl.createProgram();
    for (const [t, s] of [
      [gl.VERTEX_SHADER, vs],
      [gl.FRAGMENT_SHADER, f],
    ]) {
      const x = gl.createShader(t);
      gl.shaderSource(x, s);
      gl.compileShader(x);
      if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x));
      gl.attachShader(p, x);
    }
    gl.linkProgram(p);
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const n = gl.getActiveUniform(p, i).name;
      u[n] = gl.getUniformLocation(p, n);
    }
    return { p, u };
  };
  const A = mk(F1),
    B = mk(F2),
    P = mk(FP, VP);
  const EDGE = '|/-\\',
    RAMP = '.,:;-~=+*oc%#$8@',
    EX = '01{}<>/=;+*&',
    ALL = EDGE + RAMP + EX;
  const tex = (u, f) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + u);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f === gl.NEAREST ? f : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  const im = new Image();
  im.src = photo;
  await im.decode();
  tex(2, gl.LINEAR_MIPMAP_LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
  gl.generateMipmap(gl.TEXTURE_2D);
  {
    const j = new Image();
    j.src = doll;
    await j.decode();
    tex(4, gl.LINEAR_MIPMAP_LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, j);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  {
    const j = new Image();
    j.src = real;
    await j.decode();
    tex(3, gl.LINEAR_MIPMAP_LINEAR);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, j);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  const D = tex(0, gl.NEAREST),
    fb = gl.createFramebuffer(),
    F = tex(1, gl.LINEAR);
  let dpr, cw, ch, gx, gy;
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(cv.clientWidth * dpr);
    cv.height = Math.round(cv.clientHeight * dpr);
    const small = innerWidth <= 760;
    cw = Math.round((small ? 3 : 3.6) * dpr);
    ch = Math.round((small ? 5 : 6) * dpr);
    gx = Math.ceil(cv.width / cw);
    gy = Math.ceil(cv.height / ch);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, D);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gx, gy, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, D, 0);
    const a = document.createElement('canvas');
    a.width = cw * ALL.length;
    a.height = ch;
    const x = a.getContext('2d');
    x.fillStyle = '#000';
    x.fillRect(0, 0, a.width, ch);
    x.fillStyle = '#fff';
    x.font = `500 ${ch * 0.95}px "JetBrains Mono",Menlo,monospace`;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    [...ALL].forEach((s, i) => {
      x.save();
      x.beginPath();
      x.rect(i * cw, 0, cw, ch);
      x.clip();
      x.fillText(s, (i + 0.5) * cw, ch * 0.54);
      x.restore();
    });
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, F);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, a);
  }
  size();
  return {
    size,
    grid: () => ({ gx, gy, cw, ch, dpr }),
    draw(s) {
      const w = cv.width,
        h = cv.height;
      gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.viewport(0, 0, gx, gy);
      gl.useProgram(A.p);
      let u = A.u;
      gl.uniform2f(u.uG, gx, gy);
      gl.uniform2f(u.uCell, cw, ch);
      gl.uniform2f(u.uC, s.x * dpr, s.y * dpr);
      gl.uniform1f(u.uS, s.s * dpr);
      gl.uniform2f(u.uM, s.mx, s.my);
      gl.uniform1f(u.uT, s.t);
      gl.uniform1f(u.uTime, s.sw ?? s.time);
      gl.uniform1f(u.uTip, s.tip || 0);
      gl.uniform1f(u.uEye, s.eye ?? 1);
      gl.uniform1f(u.uP, s.p);
      const f = s.pose;
      gl.uniform4f(u.uBody, f.spin, f.pitch, f.sq, f.hot);
      gl.uniform4f(u.uLid, f.lt, f.lb, f.rt, f.rb);
      gl.uniform4f(u.uLook, f.lx, f.ly, f.pup, f.slant);
      gl.uniform4f(u.uMouth, f.brow, f.fur, f.smile, f.open);
      gl.uniform1i(u.uA, s.a);
      gl.uniform1i(u.uB, s.b);
      gl.uniform1i(u.uI, 2);
      gl.uniform1i(u.uK, 4);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if ((s.go ?? 1) < 1) {
        if (s.go <= 0) return;
        const R = s.s * dpr * 0.72,
          x0 = Math.max(0, Math.floor((s.x * dpr - R) / cw)),
          y0 = Math.max(0, Math.floor((s.y * dpr - R) / ch)),
          bw = Math.min(gx, Math.ceil((s.x * dpr + R) / cw)) - x0,
          bh = Math.min(gy, Math.ceil((s.y * dpr + R) / ch)) - y0;
        gl.useProgram(P.p);
        u = P.u;
        gl.uniform1i(u.uD, 0);
        gl.uniform1i(u.uF, 1);
        gl.uniform2f(u.uR, w, h);
        gl.uniform2f(u.uCell, cw, ch);
        gl.uniform2f(u.uG, gx, gy);
        gl.uniform2f(u.uC, s.x * dpr, s.y * dpr);
        gl.uniform4i(u.uBox, x0, y0, bw, bh);
        gl.uniform1f(u.uS, s.s * dpr);
        gl.uniform1f(u.uGo, s.go);
        gl.uniform1f(u.uTime, s.time);
        gl.uniform1f(u.uE, EDGE.length);
        gl.uniform1f(u.uRp, RAMP.length);
        gl.uniform1f(u.uX, EX.length);
        gl.uniform1f(u.uN, ALL.length);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.drawArrays(gl.POINTS, 0, bw * bh);
        return;
      }
      gl.useProgram(B.p);
      u = B.u;
      gl.uniform2f(u.uR, w, h);
      gl.uniform1i(u.uJ, 3);
      gl.uniform2f(u.uC, s.x * dpr, s.y * dpr);
      gl.uniform1f(u.uS, s.s * dpr);
      gl.uniform1f(u.uReal, s.real || 0);
      gl.uniform1f(u.uFill, s.fill || 0);
      gl.uniform2f(u.uCell, cw, ch);
      gl.uniform2f(u.uG, gx, gy);
      gl.uniform2f(u.uPt, s.px * dpr, s.py * dpr);
      gl.uniform1i(u.uD, 0);
      gl.uniform1i(u.uF, 1);
      gl.uniform1f(u.uN, ALL.length);
      gl.uniform1f(u.uE, EDGE.length);
      gl.uniform1f(u.uRp, RAMP.length);
      gl.uniform1f(u.uX, EX.length);
      gl.uniform1f(u.uTime, s.time);
      gl.uniform1f(u.uIn, s.in);
      gl.uniform1f(u.uFl, s.fl);
      gl.uniform3f(u.uInk, 0.07, 0.065, 0.065);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
