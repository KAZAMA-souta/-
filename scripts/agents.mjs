import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
const V = (...p) => new T.Vector3(...p);
const black = 0x101628,
  carbon = 0x24314b,
  silver = 0xa8bad3,
  porcelain = 0xe7f4ff,
  deep = 0x090c1c;
// Faceted rings give the shells a shaped waist, bevels and a swept profile.
function shell(rings, n = 10) {
  const pts = [],
    idx = [];
  for (const [y, w, d, x = 0, z = 0] of rings)
    for (let j = 0; j < n; j++) {
      let a = ((j + 0.5) * Math.PI * 2) / n;
      pts.push(x + w * Math.sin(a), y, z + d * Math.cos(a));
    }
  for (let k = 0; k < rings.length - 1; k++)
    for (let j = 0; j < n; j++) {
      const a = k * n + j,
        b = k * n + ((j + 1) % n);
      idx.push(a, b, a + n, b, b + n, a + n);
    }
  let end = (rings.length - 1) * n;
  for (let j = 1; j < n - 1; j++)
    idx.push(0, j + 1, j, end, end + j, end + j + 1);
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo.toNonIndexed();
}
export function agents(scene) {
  for (let i = 0; i < 5; i++) {
    const blade = i === 0,
      raven = i === 1,
      iris = i === 2,
      tank = i === 3,
      med = i === 4;
    const accent = [0x31fcff, 0xc777ff, 0xffb52b, 0x53aaff, 0x4bffca][i];
    const shellColor = [porcelain, 0x55378e, 0xf56620, 0x35528a, porcelain][i];
    const trim = [0xec3042, 0x9e5dd9, porcelain, 0xe8ae54, 0x1e988b][i];
    const scale = [1, 0.88, 0.91, 1.24, 0.93][i];
    let parts = [[], []];
    function add(c, g) {
      let neon = c === accent;
      const col = new T.Color(c),
        arr = new Float32Array(g.attributes.position.count * 3);
      for (let j = 0; j < arr.length; j += 3) col.toArray(arr, j);
      g.setAttribute("color", new T.BufferAttribute(arr, 3));
      if (g.attributes.uv) g.deleteAttribute("uv");
      parts[+neon].push(g);
    }
    function finish(name) {
      let node = new T.Group();
      node.name = name + i;
      parts.forEach((list, j) => {
        if (!list.length) return;
        let m = new T.Mesh(
          mergeGeometries(list),
          j
            ? new T.MeshStandardMaterial({
                color: accent,
                emissive: accent,
                emissiveIntensity: 1.1,
              })
            : new T.MeshStandardMaterial({
                vertexColors: true,
                roughness: 0.42,
                metalness: 0.22,
              }),
        );
        m.name = node.name + (j ? "_led" : "_plating");
        node.add(m);
      });
      parts = [[], []];
      scene.add(node);
    }
    function box(c, x, y, z, w, h, d, r = 0, s = 0, t = 0) {
      add(
        c,
        new T.BoxGeometry(w, h, d)
          .toNonIndexed()
          .rotateX(r)
          .rotateZ(s)
          .rotateY(t)
          .translate(x, y, z),
      );
    }
    function span(c, p, q, w, d = w, k = 1, n = 8) {
      let a = V(...p),
        b = V(...q),
        v = b.clone().sub(a),
        l = v.length();
      let geom = shell(
        [
          [0, w * 0.8, d * 0.8],
          [l * 0.12, w, d],
          [l * 0.87, w * k, d * k],
          [l, w * k * 0.78, d * k * 0.78],
        ],
        n,
      );
      geom
        .applyQuaternion(
          new T.Quaternion().setFromUnitVectors(V(0, 1, 0), v.normalize()),
        )
        .translate(...p);
      add(c, geom);
    }
    function disk(c, x, y, z, r, h = 0.018) {
      add(
        c,
        new T.CylinderGeometry(r, r, h, 18)
          .toNonIndexed()
          .rotateX(Math.PI / 2)
          .translate(x, y, z),
      );
    }
    // Torso, layered abdominal plates and harness
    add(
      black,
      shell(
        [
          [0.805, 0.143, 0.104],
          [0.91, 0.175, 0.126],
          [1.06, 0.125, 0.095],
          [1.28, 0.194, 0.135],
          [1.39, 0.182, 0.11],
          [1.45, 0.095, 0.08],
        ].map(([y, w, d]) => [y, w * scale, d * scale]),
      ),
    );
    for (let j = 0; j < 4; j++)
      add(
        j === 0 ? trim : carbon,
        shell(
          [
            [0.91 + j * 0.06, 0.151 * scale, 0.121],
            [0.949 + j * 0.06, 0.156 * scale, 0.115],
            [0.968 + j * 0.06, 0.15 * scale, 0.101],
          ],
          12,
        ),
      );
    add(
      shellColor,
      shell(
        [
          [1.127, 0.126 * scale, 0.13],
          [1.27, 0.219 * scale, 0.178],
          [1.37, 0.238 * scale, 0.14],
          [1.431, 0.126 * scale, 0.09],
        ],
        10,
      ),
    );
    add(
      black,
      shell(
        [
          [1.4, 0.102, 0.09],
          [1.505, 0.095, 0.091],
        ],
        12,
      ),
    );
    for (let s of [-1, 1]) {
      box(
        carbon,
        s * 0.112 * scale,
        1.285,
        -0.156,
        0.187 * scale,
        0.116,
        0.04,
        0.1,
        -s * 0.27,
        -s * 0.34,
      );
      box(
        accent,
        s * 0.091 * scale,
        1.29,
        -0.18,
        0.138 * scale,
        0.013,
        0.018,
        0,
        s * 0.28,
        -s * 0.31,
      );
      box(
        black,
        s * 0.125 * scale,
        0.932,
        -0.084,
        0.072,
        0.105,
        0.09,
        0,
        -0.12 * s,
      );
      box(silver, s * 0.125 * scale, 0.942, -0.131, 0.041, 0.018, 0.008);
      span(
        black,
        [s * 0.105, 0.994, 0.121],
        [s * 0.157, 1.395, 0.129],
        0.029,
        0.038,
      );
      box(trim, s * 0.103, 1.285, 0.164, 0.05, 0.234, 0.023);
    }
    disk(black, 0, 1.278, -0.192, 0.052);
    disk(accent, 0, 1.278, -0.205, 0.035);
    disk(deep, 0, 1.278, -0.216, 0.018);
    box(silver, 0, 0.932, -0.119, 0.078, 0.065, 0.026);
    box(black, 0, 0.932, -0.134, 0.066, 0.05, 0.01);
    // Helmet core and illuminated sight
    add(
      black,
      shell(
        [
          [1.478, 0.058, 0.061, 0, -0.041],
          [1.55, 0.119, 0.122],
          [1.683, 0.124, 0.133],
          [1.756, 0.098, 0.093],
          [1.78, 0.05, 0.056],
        ],
        12,
      ),
    );
    add(
      carbon,
      shell(
        [
          [1.476, 0.056, 0.056, 0, -0.064],
          [1.521, 0.088, 0.065, 0, -0.079],
          [1.584, 0.094, 0.038, 0, -0.108],
        ],
        8,
      ),
    );
    for (let s of [-1, 1]) {
      box(
        deep,
        s * 0.055,
        1.632,
        -0.117,
        0.119,
        0.074,
        0.054,
        0.05,
        s * 0.14,
        -s * 0.32,
      );
      box(
        accent,
        s * 0.052,
        1.636,
        -0.147,
        0.095,
        tank ? 0.028 : 0.013,
        0.016,
        0,
        s * 0.18,
        -s * 0.31,
      );
      box(
        shellColor,
        s * 0.096,
        1.565,
        -0.091,
        0.04,
        0.099,
        0.045,
        0.4,
        -s * 0.2,
        -s * 0.33,
      );
      span(
        shellColor,
        [s * 0.103, 1.642, 0],
        [s * 0.147, 1.642, 0],
        0.058,
        0.058,
        1,
        12,
      );
      span(
        accent,
        [s * 0.146, 1.642, 0],
        [s * 0.152, 1.642, 0],
        0.027,
        0.027,
        1,
        12,
      );
      for (let k = 0; k < 3; k++)
        box(
          black,
          s * 0.032,
          1.515 + k * 0.013,
          -0.141,
          0.026,
          0.006,
          0.014,
          0,
          s * 0.2,
        );
    }
    if (blade) {
      add(
        trim,
        shell([
          [1.388, 0.15, 0.128],
          [1.447, 0.192, 0.139],
          [1.496, 0.166, 0.127],
          [1.51, 0.145, 0.114],
        ]),
      );
      for (let j = 0; j < 14; j++) {
        let a = j * 2.399;
        span(
          j % 3 ? porcelain : silver,
          [0.071 * Math.sin(a), 1.727, 0.073 * Math.cos(a)],
          [
            0.158 * Math.sin(a) - 0.045,
            1.844 + 0.092 * Math.cos(j * 4),
            0.134 * Math.cos(a) + 0.065,
          ],
          0.069,
          0.058,
          0.02,
          5,
        );
      }
      for (let s of [-1, 1])
        span(
          porcelain,
          [s * 0.08, 1.752, -0.044],
          [s * 0.113, 1.583, -0.102],
          0.052,
          0.05,
          0.03,
          5,
        );
      span(trim, [0.1, 1.43, 0.099], [0.296, 1.286, 0.366], 0.052, 0.023, 1.22);
      span(
        trim,
        [0.296, 1.286, 0.366],
        [0.224, 1.02, 0.537],
        0.063,
        0.023,
        0.09,
      );
      span(trim, [0.08, 1.435, 0.11], [-0.12, 1.12, 0.34], 0.04, 0.014, 0.3);
    } else if (raven) {
      add(
        0x281e4c,
        shell([
          [1.43, 0.21, 0.128, 0, 0.091],
          [1.65, 0.166, 0.119, 0, 0.065],
          [1.742, 0.178, 0.16, 0, -0.016],
          [1.819, 0.114, 0.134],
          [1.861, 0.015, 0.04, 0, 0.055],
        ]),
      );
      for (let s of [-1, 1]) {
        span(
          shellColor,
          [s * 0.177, 1.42, -0.04],
          [s * 0.145, 1.739, -0.106],
          0.062,
          0.049,
          0.85,
        );
        span(
          trim,
          [s * 0.165, 1.715, -0.126],
          [0, 1.752, -0.19],
          0.03,
          0.024,
          0.51,
        );
        for (let j = 0; j < 5; j++)
          span(
            j % 2 ? shellColor : 0x302355,
            [s * (0.078 + 0.03 * j), 1.4, 0.14],
            [s * (0.11 + 0.071 * j), 0.34 + j * 0.116, 0.4 - j * 0.036],
            0.097,
            0.028,
            0.025,
            5,
          );
      }
      span(trim, [0, 1.59, -0.128], [0, 1.455, -0.21], 0.051, 0.037, 0.03, 5);
    } else if (iris) {
      add(
        shellColor,
        shell([
          [1.667, 0.148, 0.134],
          [1.75, 0.139, 0.138],
          [1.796, 0.074, 0.089],
        ]),
      );
      for (let s of [-1, 1]) {
        disk(black, s * 0.055, 1.634, -0.147, 0.061);
        disk(accent, s * 0.055, 1.634, -0.161, 0.047);
        disk(0x472329, s * 0.055, 1.634, -0.173, 0.034);
        disk(accent, s * 0.055, 1.634, -0.185, 0.017);
        span(
          shellColor,
          [s * 0.086, 1.694, 0.071],
          [s * 0.133, 1.47, 0.025],
          0.078,
          0.071,
          0.59,
        );
        span(
          black,
          [s * 0.125, 1.65, 0.033],
          [s * 0.191, 1.855, 0.07],
          0.012,
          0.009,
          0.64,
        );
        box(accent, s * 0.19, 1.854, 0.07, 0.02, 0.04, 0.02);
        disk(carbon, s * 0.267, 1.346, 0.243, 0.124, 0.054);
        disk(accent, s * 0.267, 1.346, 0.207, 0.087);
        disk(black, s * 0.267, 1.346, 0.195, 0.072);
        box(trim, s * 0.267, 1.346, 0.17, 0.166, 0.027, 0.028, 0, s * 0.48);
      }
    } else if (tank) {
      add(
        shellColor,
        shell(
          [
            [1.667, 0.158, 0.163],
            [1.757, 0.157, 0.157],
            [1.806, 0.122, 0.101],
          ],
          8,
        ),
      );
      box(trim, 0, 1.792, 0, 0.061, 0.039, 0.236);
      box(carbon, 0, 1.528, -0.143, 0.132, 0.092, 0.065);
      for (let j = -2; j <= 2; j++)
        box(deep, j * 0.022, 1.532, -0.179, 0.011, 0.061, 0.02);
      for (let s of [-1, 1]) {
        box(carbon, s * 0.14, 1.355, 0.225, 0.224, 0.488, 0.184);
        for (let k = 0; k < 6; k++)
          box(
            silver,
            s * 0.14,
            1.194 + k * 0.055,
            0.33,
            0.144,
            0.022,
            0.058,
            0.32,
          );
        span(
          trim,
          [s * 0.114, 1.11, -0.126],
          [s * 0.239, 1.334, -0.128],
          0.033,
          0.029,
        );
      }
    } else {
      add(
        porcelain,
        shell([
          [1.68, 0.143, 0.145],
          [1.775, 0.114, 0.139],
          [1.806, 0.045, 0.08],
        ]),
      );
      let halo = new T.TorusGeometry(0.194, 0.009, 6, 40)
        .toNonIndexed()
        .translate(0, 1.674, 0.149);
      add(accent, halo);
      for (let s of [-1, 1]) {
        for (let k = 0; k < 11; k++)
          span(
            k % 2 ? trim : accent,
            [
              s * (0.121 + 0.013 * (k % 2)),
              1.64 - k * 0.049,
              0.069 + k * 0.008,
            ],
            [s * (0.134 - 0.013 * (k % 2)), 1.58 - k * 0.049, 0.08 + k * 0.008],
            0.037,
            0.037,
            0.79,
          );
        for (let j = 0; j < 3; j++) {
          let a = [s * 0.117, 1.18, 0.148],
            b = [s * (0.54 - j * 0.05), 1.768 - j * 0.266, 0.297];
          span(porcelain, a, b, 0.078, 0.043, 0.18, 6);
          span(
            accent,
            [s * 0.139, 1.208, 0.105],
            [b[0], b[1] - 0.023, 0.267],
            0.016,
            0.016,
            0.34,
          );
        }
      }
      box(trim, 0, 1.743, -0.136, 0.075, 0.022, 0.012);
      box(trim, 0, 1.743, -0.137, 0.022, 0.074, 0.012);
    }
    // Separate shoulder articulation, greaves, foot shells
    finish("body");
    for (let s of [-1, 1]) {
      let w = tank ? 0.119 : 0.078;
      span(carbon, [0, 0, 0], [s * 0.058, -0.291, -0.016], w, w, 0.76);
      span(
        shellColor,
        [0, 0.058, 0],
        [s * 0.044, -0.124, 0],
        w * 1.4,
        w * 1.45,
        1.08,
      );
      span(
        trim,
        [s * 0.03, -0.096, 0],
        [s * 0.043, -0.117, 0],
        w * 1.55,
        w * 1.53,
      );
      if (tank)
        for (let k = 0; k < 3; k++)
          box(
            k === 1 ? carbon : shellColor,
            s * (0.052 + k * 0.024),
            -0.066 * k,
            0,
            0.202,
            0.09,
            0.31,
            0,
            s * 0.14,
          );
      box(accent, s * 0.031, -0.047, -w * 1.47, w * 1.44, 0.025, 0.016);
      span(
        black,
        [s * 0.058, -0.252, 0],
        [s * 0.045, -0.547, -0.082],
        w * 0.82,
        w * 0.82,
      );
      span(
        shellColor,
        [s * 0.058, -0.299, 0],
        [s * 0.044, -0.494, -0.062],
        w * 1.1,
        w * 1.15,
        0.78,
      );
      box(accent, s * 0.054, -0.394, -0.031 - w, 0.025, 0.143, 0.018, 0.26);
      span(
        black,
        [s * 0.043, -0.503, -0.068],
        [s * 0.036, -0.627, -0.105],
        0.061,
        0.054,
        0.7,
      );
      for (let k = 0; k < 4; k++)
        box(
          carbon,
          s * 0.036,
          -0.611,
          -0.066 - k * 0.022,
          0.066,
          0.052,
          0.018,
          0.15,
        );
      finish(s > 0 ? "armR" : "armL");
    }
    span(black, [0, 0, 0], [0, -0.393, -0.013], 0.103 * scale, 0.112, 0.77);
    span(
      carbon,
      [0, -0.066, -0.014],
      [0, -0.293, -0.041],
      0.106 * scale,
      0.085,
      0.85,
    );
    box(shellColor, 0, -0.182, -0.114, 0.131 * scale, 0.163, 0.029, 0.08);
    box(trim, 0, -0.216, -0.133, 0.129 * scale, 0.021, 0.016);
    span(
      black,
      [0, -0.378, -0.02],
      [0, -0.755, 0.028],
      0.084 * scale,
      0.084,
      0.77,
    );
    span(
      shellColor,
      [0, -0.432, -0.014],
      [0, -0.684, 0.021],
      0.099 * scale,
      0.106,
      0.7,
    );
    span(
      carbon,
      [0, -0.337, -0.089],
      [0, -0.46, -0.1],
      0.084 * scale,
      0.051,
      0.77,
    );
    box(accent, 0, -0.399, -0.145, 0.071, 0.017, 0.018);
    add(
      carbon,
      shell(
        [
          [-0.827, 0.085 * scale, 0.149, 0, -0.036],
          [-0.758, 0.086 * scale, 0.144, 0, -0.039],
          [-0.718, 0.081 * scale, 0.088, 0, 0.003],
          [-0.653, 0.066 * scale, 0.065, 0, 0.018],
        ],
        8,
      ),
    );
    add(
      deep,
      shell(
        [
          [-0.844, 0.083 * scale, 0.15, 0, -0.036],
          [-0.812, 0.096 * scale, 0.159, 0, -0.036],
        ],
        8,
      ),
    );
    add(
      shellColor,
      shell(
        [
          [-0.812, 0.086 * scale, 0.069, 0, -0.12],
          [-0.775, 0.083 * scale, 0.067, 0, -0.119],
          [-0.749, 0.068 * scale, 0.049, 0, -0.092],
        ],
        8,
      ),
    );
    for (let j = 0; j < 3; j++)
      box(
        j === 2 ? trim : black,
        0,
        -0.74 + j * 0.022,
        -0.094 + j * 0.009,
        0.108,
        0.012,
        0.024,
        -0.23,
      );
    for (let s of [-1, 1]) {
      span(
        silver,
        [s * 0.084, -0.476, -0.028],
        [s * 0.059, -0.663, 0],
        0.016,
        0.017,
      );
      disk(silver, s * 0.05, -0.125, -0.131, 0.009);
    }
    if (blade)
      for (let j = 0; j < 3; j++)
        box(
          j === 0 ? trim : carbon,
          0,
          -0.518 - j * 0.038,
          -0.105 + j * 0.01,
          0.085 - j * 0.016,
          0.019,
          0.018,
          -0.17,
          0.29,
        );
    if (raven)
      for (let s of [-1, 1])
        span(
          trim,
          [s * 0.092, -0.429, -0.024],
          [s * 0.052, -0.7, -0.041],
          0.025,
          0.021,
          0.03,
          5,
        );
    if (iris) {
      box(carbon, 0, -0.182, -0.134, 0.094, 0.118, 0.035);
      disk(trim, 0, -0.182, -0.153, 0.044);
      disk(black, 0, -0.182, -0.168, 0.03);
      disk(accent, 0, -0.182, -0.18, 0.014);
    }
    if (tank) {
      for (let j = 0; j < 4; j++)
        box(
          j === 1 ? trim : carbon,
          0,
          -0.462 - j * 0.052,
          -0.096 + j * 0.007,
          0.218 - j * 0.016,
          0.043,
          0.061,
          -0.25,
        );
      box(carbon, 0, -0.192, -0.129, 0.18, 0.158, 0.04);
      for (let j = 0; j < 4; j++)
        box(silver, 0, -0.162 - j * 0.02, -0.154, 0.128, 0.009, 0.01);
    }
    if (med) {
      box(trim, 0, -0.167, -0.137, 0.081, 0.019, 0.01);
      box(trim, 0, -0.167, -0.138, 0.019, 0.082, 0.01);
      span(accent, [0, -0.466, -0.118], [0, -0.647, -0.071], 0.015, 0.014, 0.3);
    }
    finish("leg");
  }
}
