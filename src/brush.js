/* the intro's brush: characters fixed to the brush itself, so it glides instead of jumping from cell to cell */
import { isPhone, pixelRatio } from './util.js';
export function makeBrush(c, size) {
  const S = (size / 330) * 1.4,
    w = 54 * S,
    h = 212 * S,
    d = pixelRatio(),
    x = c.getContext('2d'),
    cw = isPhone() ? 3.4 : 4,
    ch = isPhone() ? 5.6 : 6.6;
  c.width = w * d;
  c.height = h * d;
  c.style.width = w + 'px';
  c.style.height = h + 'px';
  x.scale(d, d);
  const shape = () => {
    x.beginPath();
    x.moveTo(27 * S, 209 * S);
    x.quadraticCurveTo(10 * S, 186 * S, 17 * S, 162 * S);
    x.lineTo(20 * S, 142 * S);
    x.lineTo(22 * S, 6 * S);
    x.quadraticCurveTo(27 * S, 0, 32 * S, 6 * S);
    x.lineTo(34 * S, 142 * S);
    x.lineTo(37 * S, 162 * S);
    x.quadraticCurveTo(44 * S, 186 * S, 27 * S, 209 * S);
    x.closePath();
  };
  shape();
  x.fillStyle = '#fff';
  x.fill();
  x.save();
  shape();
  x.clip();
  x.font = `700 ${ch * 1.1}px "JetBrains Mono",monospace`;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  for (let j = 0; j * ch < h; j++)
    for (let i = 0; i * cw < w; i++) {
      const v = (j * ch) / S,
        k = Math.abs(Math.sin(i * 12.9 + j * 78.2) * 43758) % 1;
      x.fillStyle = v > 160 ? '#141010' : v > 142 ? '#b98a12' : k > 0.5 ? '#cf1f19' : '#a81511';
      x.fillText(v > 160 ? '@#%8'[(k * 4) | 0] : v > 142 ? '=' : '#%$8'[(k * 4) | 0], (i + 0.5) * cw, (j + 0.5) * ch);
    }
  x.restore();
  return { w, h };
}
