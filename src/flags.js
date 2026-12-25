// the three language flags, drawn on a canvas
export function flag(x, w, h, id) {
  x.save();
  const r = (c, a, b, q, z) => {
    x.fillStyle = c;
    x.fillRect(a * w, b * h, q * w, z * h);
  };
  if (id === 'es') {
    r('#b3202a', 0, 0, 1, 1);
    r('#e8b22e', 0, 0.25, 1, 0.5);
  } else if (id === 'de') {
    r('#1d1a1a', 0, 0, 1, 0.34);
    r('#b3202a', 0, 0.333, 1, 0.34);
    r('#e3ab2b', 0, 0.666, 1, 0.34);
  } else {
    r('#23366f', 0, 0, 1, 1);
    const d = (c, l) => {
      x.strokeStyle = c;
      x.lineWidth = l * h;
      x.beginPath();
      x.moveTo(0, 0);
      x.lineTo(w, h);
      x.moveTo(w, 0);
      x.lineTo(0, h);
      x.stroke();
    };
    d('#efe8dc', 0.21);
    d('#b3202a', 0.08);
    r('#efe8dc', 0, 0.33, 1, 0.34);
    r('#efe8dc', 0.385, 0, 0.23, 1);
    r('#b3202a', 0, 0.4, 1, 0.2);
    r('#b3202a', 0.432, 0, 0.136, 1);
  }
  x.restore();
}
