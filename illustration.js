(() => {
  "use strict";

  const canvas = document.getElementById("robot-figure");
  if (!canvas) return;
  const context = canvas.getContext("2d");
  if (!context) return;

  const add = (a, b) => a.map((v, i) => v + b[i]);
  const subtract = (a, b) => a.map((v, i) => v - b[i]);
  const multiply = (a, n) => a.map(v => v * n);
  const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0);
  const cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
  const unit = a => multiply(a, 1 / Math.hypot(...a));
  const at = (point, axis, distance) => add(point, multiply(axis, distance));
  const project = ([x, y, z]) => [111 + .89 * x + .46 * y, 276 - .20 * x + .38 * y - .90 * z];
  const eye = unit([-.414, .801, .43]);
  const light = unit([-.42, -.25, .87]);
  const alloy = [191, 204, 211];
  const pearl = [217, 225, 226];
  const jointBlue = [106, 136, 150];
  const graphite = [72, 95, 109];
  const ink = "#354f60";

  function path(points, close = true) {
    context.beginPath();
    points.forEach(([x, y], i) => i ? context.lineTo(x, y) : context.moveTo(x, y));
    if (close) context.closePath();
  }
  function shape(points, fill, outline, width = .75) {
    path(points.map(project));
    context.fillStyle = fill;
    context.fill();
    if (outline) {
      context.strokeStyle = outline;
      context.lineWidth = width;
      context.stroke();
    }
  }
  function line(a, b, color, width = .75) {
    path([project(a), project(b)], false);
    context.strokeStyle = color;
    context.lineWidth = width;
    context.stroke();
  }
  function axes(axis) {
    const reference = Math.abs(axis[2]) < .9 ? [0, 0, 1] : [0, 1, 0];
    const u = unit(cross(reference, axis));
    return [u, cross(axis, u)];
  }
  function shade(color, normal) {
    const k = .88 + .19 * dot(normal, light);
    return 'rgb(' + color.map(v => Math.max(0, Math.min(255, Math.round(v * k)))).join(',') + ')';
  }

  // Each station gives the axial offset and the radius of a machined surface.
  function turned(origin, axis, stations, color, edge = ink, thickness = .8) {
    const [u, v] = axes(axis);
    const count = 40;
    const directions = Array.from({length: count}, (_, i) => {
      const t = i * 2 * Math.PI / count;
      return add(multiply(u, Math.cos(t)), multiply(v, Math.sin(t)));
    });
    const rings = stations.map(([s, r]) => directions.map(d => at(at(origin, axis, s), d, r)));
    const faces = [];
    function face(points, normal) {
      if (dot(normal, eye) < -.001) return;
      faces.push({points, normal, order: points.reduce((n, p) => n + dot(p, eye), 0) / points.length});
    }
    for (let j = 0; j < rings.length - 1; j++) {
      const ds = stations[j + 1][0] - stations[j][0];
      const dr = stations[j + 1][1] - stations[j][1];
      for (let i = 0; i < count; i++) {
        const n = (i + 1) % count;
        const radial = unit(add(directions[i], directions[n]));
        const normal = unit(subtract(multiply(radial, ds), multiply(axis, dr)));
        face([rings[j][i], rings[j][n], rings[j + 1][n], rings[j + 1][i]], normal);
      }
    }
    face(rings[0], multiply(axis, -1));
    face(rings[rings.length - 1], axis);
    faces.sort((a, b) => a.order - b.order);

    // Render the engineering outline as a unified silhouette behind the shaded faces.
    context.lineJoin = "round";
    context.lineWidth = thickness * 2;
    context.strokeStyle = edge;
    for (const f of faces) {
      path(f.points.map(project));
      context.stroke();
    }
    for (const f of faces) {
      const fill = shade(color, f.normal);
      shape(f.points, fill, fill, .35);
    }
  }

  function disk(center, axis, radius, fill, stroke, width = .7) {
    const [u, v] = axes(axis);
    const points = Array.from({length: 48}, (_, i) => {
      const t = i * Math.PI / 24;
      return add(at(center, u, radius * Math.cos(t)), multiply(v, radius * Math.sin(t)));
    });
    shape(points, fill, stroke, width);
  }
  function plate(x1, x2, y1, y2, z1, z2, colors) {
    const a = [x1, y1, z2], b = [x2, y1, z2], c = [x2, y2, z2], d = [x1, y2, z2];
    shape([a, b, c, d], colors[0], colors[3]);
    shape([d, c, [x2, y2, z1], [x1, y2, z1]], colors[1], colors[3]);
    shape([a, d, [x1, y2, z1], [x1, y1, z1]], colors[2], colors[3]);
  }
  function fasteners(center, axis, offset, n, radius, color) {
    const [u, v] = axes(axis);
    for (let i = 0; i < n; i++) {
      const t = (i + .5) * Math.PI * 2 / n;
      const p = add(at(center, u, offset * Math.cos(t)), multiply(v, offset * Math.sin(t)));
      disk(p, axis, radius, color, null);
    }
  }
  function joint(center, radius, width) {
    const normal = [0, 1, 0];
    turned(center, normal, [[-width, radius * .85], [-width + 3, radius], [width - 4, radius], [width, radius * .89]], alloy);
    const cap = at(center, normal, width);
    turned(cap, normal, [[0, radius * .84], [2, radius * .82], [3.2, radius * .71]], graphite);
    const front = at(cap, normal, 3.3);
    disk(front, normal, radius * .68, "#8ba1ac", "#617d8c");
    disk(front, normal, radius * .46, "#a7b9bf", "#72909b", .6);
    fasteners(front, normal, radius * .59, 6, .95, "#526d7b");
  }
  function link(begin, end, radius) {
    const vector = subtract(end, begin);
    const length = Math.hypot(...vector);
    const axis = unit(vector);
    const start = at(begin, axis, 10);
    const span = length - 20;
    turned(start, axis, [[0, radius * .9], [5, radius * 1.12], [12, radius * 1.05], [24, radius * .87],
      [span - 19, radius * .78], [span - 9, radius * .93], [span - 4, radius], [span, radius * .91]], pearl);
    for (const [s, r] of [[12, radius * 1.045], [span - 8, radius * .94]]) {
      turned(at(start, axis, s), axis, [[0, r], [2.7, r * .99]], jointBlue, "#5c7887", .45);
    }
  }

  function draw() {
    const width = canvas.clientWidth;
    if (!width) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(width * 2 / 3 * ratio);
    context.setTransform(canvas.width / 540, 0, 0, canvas.height / 360, 0, 0);
    context.lineJoin = "round";
    context.lineCap = "round";

    // A quiet drafting field and the drilled optical table establish scale.
    context.fillStyle = "#f5f8f8";
    context.fillRect(0, 0, 540, 360);
    context.fillStyle = "#dce4e7";
    for (let y = 10; y < 360; y += 14) {
      for (let x = 10; x < 540; x += 14) context.fillRect(x, y, .9, .9);
    }
    plate(-53, 377, -48, 58, -6, 0, ["#e9eff0", "#d8e2e5", "#cddbe0", "#9cabb3"]);
    for (let x = -39; x < 368; x += 20) {
      for (let y = -38; y < 55; y += 20) {
        disk([x, y, .2], [0, 0, 1], 1.45, "#a9b9c0", null);
      }
    }
    // A vertical target plate with a recessed, keyed port.
    plate(310, 350, -20, 52, 0, 3.5, ["#b9c8cf", "#8fa3ae", "#9cacb7", "#718492"]);
    plate(329, 336, -18, 50, 3.5, 111, ["#c9d4da", "#93a8b4", "#e2e8eb", "#6e8391"]);
    shape([[336, 44, 5], [348, 44, 5], [336, 44, 40]], "#a5b6bf", "#738996");
    const port = [329, 16, 79], front = [-1, 0, 0];
    for (const dy of [-26, 26]) for (const dz of [-24, 24]) {
      disk(add(port, [0, dy, dz]), front, 1.6, "#7f929e", null);
    }
    turned(port, front, [[0, 16], [2, 16], [3, 15]], jointBlue);
    const rim = at(port, front, 3.1);
    disk(rim, front, 11.8, "#4b6474", "#3a5261");
    disk(at(rim, front, .3), front, 8.9, "#314a58", "#79929e");
    shape([[-.1, -1.7, 9], [-.1, 1.7, 9], [-.1, 1.7, 6], [-.1, -1.7, 6]].map(q => add(rim, q)), "#a4b1b7");
    context.setLineDash([3, 3.5]);
    line([276, 16, 79], rim, "#b67943", 1.2);
    context.setLineDash([]);

    const up = [0, 0, 1];
    turned([0, 0, 0], up, [[0, 32], [3, 32], [5, 28]], graphite);
    fasteners([0, 0, 5.1], up, 25.5, 8, 1.55, "#425d6b");
    turned([0, 0, 5], up, [[0, 23.5], [6, 24], [11, 21.5], [17, 19], [28, 18.4], [34, 19.3]], alloy);
    turned([0, 0, 35], up, [[0, 19.8], [4, 19.8], [5, 18.5]], graphite);
    turned([0, 0, 39], up, [[0, 18], [9, 17], [17, 16]], pearl);

    const shoulder = [0, 0, 60], elbow = [70, -4, 211], wrist = [200, 12, 119], swivel = [219, 16, 79];
    link([0, -5, 60], elbow, 14);
    joint(shoulder, 23, 13);
    link([70, 11, 211], wrist, 11.4);
    joint(elbow, 19, 12);
    link(wrist, swivel, 9.4);
    joint(wrist, 15.6, 10.5);
    const toolAxis = [1, 0, 0];
    turned(swivel, toolAxis, [[0, 12], [11, 13.5], [20, 12.5], [25, 10.4]], pearl);
    joint(swivel, 12.4, 8.5);
    turned(at(swivel, toolAxis, 22), toolAxis, [[0, 11.5], [4, 12.7], [9, 12.7], [10, 10]], graphite);
    turned(at(swivel, toolAxis, 32), toolAxis, [[0, 9.1], [4, 10.3], [21, 10.3], [24, 7.4]], alloy);
    turned(at(swivel, toolAxis, 56), toolAxis, [[0, 7.3], [11, 7.3], [14, 5.3], [18, 5.3]], graphite);
    turned(at(swivel, toolAxis, 74), toolAxis, [[0, 4.3], [8, 4.3], [10, 3.6]], [167, 171, 157]);
  }

  draw();
  if ("ResizeObserver" in window) {
    let width = canvas.clientWidth;
    new ResizeObserver(() => {
      if (width !== canvas.clientWidth) {
        width = canvas.clientWidth;
        draw();
      }
    }).observe(canvas);
  } else {
    window.addEventListener("resize", draw, {passive: true});
  }
})();
