// A repeatable, grainy little travel poster.
const canvas = document.querySelector("canvas"),
  c = canvas.getContext("2d");
function draw() {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  if (!w || !h) return;
  const ratio = Math.min(window.devicePixelRatio || 1, 3);
  canvas.width = w * ratio;
  canvas.height = h * ratio;
  c.scale(ratio, ratio);
  let seed = 341;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function gradient(x, y, X, Y, ...colors) {
    const g = c.createLinearGradient(x, y, X, Y);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  function disk(x, y, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = gradient(
    0,
    0,
    0,
    h,
    "#101d36",
    "#203659",
    "#526585",
    "#ffa577",
  );
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < w * 0.46; i++) {
    const x = rand() * w,
      y = rand() * h * 0.82,
      r = rand() ** 5 * 1.35 + 0.3;
    disk(x, y, r, "#ffefd3cc");
    if (i % 21 === 0) {
      c.fillStyle = "#ffdfa8";
      c.beginPath();
      for (let j = 0; j < 8; j++) {
        const a = (j * Math.PI) / 4,
          s = j % 2 ? 1.4 : 6;
        c.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s);
      }
      c.fill();
    }
  }
  const mobile = w < 660;
  c.save();
  c.translate(w * (mobile ? 0.65 : 0.748), h * (mobile ? 0.72 : 0.434));
  const scale = mobile ? Math.min(w / 560, 0.63) : Math.min(w / 860, h / 340);
  c.scale(scale, scale);
  c.rotate(-0.3);
  function ring(front) {
    for (const [r, t, color] of [
      [191, 1, "#ffcf94"],
      [182, 3, "#eba578"],
      [170, 13, "#ffcf95"],
      [160, 4, "#e59374"],
      [151, 1, "#faca91"],
    ]) {
      c.beginPath();
      c.ellipse(
        0,
        0,
        r,
        r * 0.18,
        0,
        front ? 0 : Math.PI,
        front ? Math.PI : Math.PI * 2,
      );
      c.strokeStyle = color;
      c.lineWidth = t;
      c.stroke();
    }
  }
  ring(false);
  c.save();
  disk(
    0,
    0,
    92,
    gradient(-42, -90, 8, 90, "#ffe597", "#ff9553", "#dc5941", "#833951"),
  );
  c.clip();
  for (let i = 0; i < 80; i++) {
    const y = rand() * 202 - 100;
    c.beginPath();
    c.moveTo(-110, y);
    c.bezierCurveTo(-40, y + 16, 40, y + 16, 110, y);
    c.strokeStyle = rand() < 0.52 ? "#ffe5a035" : "#9f36451c";
    c.lineWidth = rand() ** 4 * 12 + 0.5;
    c.stroke();
  }
  c.restore();
  ring(true);
  disk(-176, -111, 23, gradient(-181, -139, -168, -89, "#ffedbc", "#ed975b"));
  disk(173, -69, 10, "#f5bb85");
  c.restore();
  for (let k = 0; k < 4; k++) {
    c.beginPath();
    c.moveTo(0, h);
    let noise = 0;
    for (let x = 0; x <= w; x++) {
      noise = 0.958 * noise + rand() * 3 - 1.5;
      const y =
        h *
          ((mobile ? 0.88 : 0.77) +
            (mobile ? 0.04 : 0.071) * k +
            0.058 * Math.sin(x / 49 + k * 2) +
            0.052 * Math.cos(x / 88 + k * 4) -
            0.19 * (x / w) ** 9) +
        noise;
      c.lineTo(x, y);
    }
    c.lineTo(w, h);
    c.fillStyle = ["#906073", "#514666", "#283550", "#101e35"][k];
    c.fill();
  }
  c.fillStyle = mobile
    ? gradient(0, 0, 0, h * 0.66, "#12213bf5", "#142542e6", "#16264200")
    : gradient(0, 0, w * 0.63, 0, "#12213bf7", "#142541ee", "#15244100");
  c.fillRect(0, 0, w, h);
  const frame = c.getImageData(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < frame.data.length; i += 4) {
    const n = (rand() - 0.5) * 25;
    for (let j = 0; j < 3; j++) frame.data[i + j] += n;
  }
  c.putImageData(frame, 0, 0);
}
new ResizeObserver(draw).observe(canvas);
