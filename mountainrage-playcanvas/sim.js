import _f from './levels/index.js';
var s3 = {
    offTrail: {
      warning: 2,
      grace: 0.5,
      edge: 2,
      chance: 1,
      cooldown: 2.5,
      beginner: 1.35,
      avalanche: !0,
      rockfall: !0,
      crevasse: !0,
      rocks: 3,
      size: 1,
    },
    obstacles: {
      amount: 1,
      firstAt: 130,
      gapTop: 42,
      gapBottom: 10,
      breather: 1.7,
      size: 1,
      logs: !0,
      boulders: !0,
      boulderSpeed: 1,
      patterns: [
        ["one"],
        ["one", "one", "pair"],
        ["one", "pair", "stagger"],
        ["pair", "stagger", "slalom"],
        ["stagger", "slalom", "gate"],
      ],
    },
    difficulty: { curve: 1, hardestAt: 1780 },
    trail: { curves: 1, steepness: 1, width: 1 },
    crash: { rock: 6.8, other: 5.6, safe: 1.6 },
    camera: {
      start: "high",
      views: {
        close: { name: "Close", back: 0.62, up: 0.68, aim: 0, ahead: 7 },
        behind: { name: "Behind", back: 1, up: 1, aim: 0, ahead: 8 },
        high: { name: "High", back: 1.12, up: 2.05, aim: -0.6, ahead: 12 },
        drone: { name: "Drone", back: 0.9, up: 4.4, aim: -1, ahead: 11 },
      },
    },
  },
  r3 = { kanchenjunga: {}, fuji: {}, ridge: {} },
  G0 = (t, e) => {
    let n = { ...t };
    for (let i in e)
      n[i] =
        e[i] && typeof e[i] == "object" && !Array.isArray(e[i])
          ? G0(t[i] || {}, e[i])
          : e[i];
    return n;
  },
  B1 = (t) => G0(G0(s3, r3[t] || {}), globalThis.__tune || {});;
var Le = (t, e, n) => (t < e ? e : t > n ? n : t),
  Ke = (t, e, n) => t + (e - t) * n,
  Je = (t, e, n) => ((n = Le((n - t) / (e - t), 0, 1)), n * n * (3 - 2 * n));;
function Js(t) {
  return () => {
    ((t |= 0), (t = (t + 1831565813) | 0));
    let e = Math.imul(t ^ (t >>> 15), 1 | t);
    return (
      (e = (e + Math.imul(e ^ (e >>> 7), 61 | e)) ^ e),
      ((e ^ (e >>> 14)) >>> 0) / 4294967296
    );
  };
}
var Mf = new Float32Array(65536);;
{
  let t = Js(11);
  for (let e = 0; e < 65536; e++) Mf[e] = t() * 2 - 1;
}
function sn(t, e) {
  let n = Math.floor(t),
    i = Math.floor(e),
    s = t - n,
    r = e - i;
  ((s = s * s * (3 - 2 * s)), (r = r * r * (3 - 2 * r)));
  let o = (n & 255) | ((i & 255) << 8),
    a = ((n + 1) & 255) | ((i & 255) << 8),
    c = (n & 255) | (((i + 1) & 255) << 8),
    l = ((n + 1) & 255) | (((i + 1) & 255) << 8);
  return Ke(Ke(Mf[o], Mf[a], s), Ke(Mf[c], Mf[l], s), r);
}
var o3 = (t, e) =>
    sn(t, e) * 0.55 +
    sn(t * 2.1 + 7, e * 2.1) * 0.29 +
    sn(t * 4.3, e * 4.3 + 3) * 0.16,
  ys = 2010,
  Qn = 2112,
  H0 = Object.keys(_f),
  vh = (t) => _f[t].name,
  lr = (() => {
    let t = globalThis.__mt;
    try {
      t = t || (location.hash.match(/m=(\w+)/) || [])[1];
    } catch {}
    try {
      t = t || localStorage["rtr-mt"];
    } catch {}
    return _f[t] ? t : "kanchenjunga";
  })(),
  hi = _f[lr],
  Xt = lr === "ridge",
  In = lr === "fuji",
  Ls = B1(lr),
  js = Ls.obstacles,
  di = hi.zones,
  Wi = hi.kick,
  Cn = hi.gaps,
  Ya = Cn.map((t) => ({
    w0: t.w - t.wid / 2 - 2.6,
    w1: t.w + t.wid / 2 + 2.6,
    d: t.bridge ? 0 : 3.1,
    hw: t.bridge ? 1.3 : 0.95,
    sag: t.sag || 0,
  })),
  a3 = hi.seg,
  H1 = hi.steps,
  mh = hi.key,
  fs = Qn + 80,
  hl = new Float32Array(fs),
  Q0 = new Float32Array(fs),
  Sf = new Float32Array(fs),
  V1 = new Float32Array(fs),
  c3 = new Float32Array(fs),
  W1 = new Float32Array(fs);;
{
  let t = new Float32Array(fs),
    e = new Float32Array(fs),
    n = 0;
  for (let [f, h, u] of a3)
    for (let d = 0; d < f && n < fs; d++, n++)
      ((t[n] = Math.tan((h * Math.PI) / 180)), (e[n] = u));
  for (; n < fs; n++) ((t[n] = 0), (e[n] = 0.03));
  if (hi.wave)
    for (let f = 30; f < 1930; f++)
      !Cn.some((h) => Math.abs(f - h.w) < 45) &&
        !Wi.some((h) => f > h.w - 16 && f < h.w + 30) &&
        (e[f] *=
          1 +
          hi.wave *
            (f > 758 && f < 826 ? -0.25 : 1) *
            Math.sin(f / 8.6 + Math.sin(f / 47) * 1.6));
  let i = (f, h) => {
      let u = new Float32Array(fs),
        d = Math.ceil(h * 3);
      for (let g = 0; g < fs; g++) {
        let y = 0,
          m = 0;
        for (let A = -d; A <= d; A++) {
          let _ = Math.exp((-A * A) / (2 * h * h));
          ((y += f[Le(g + A, 0, fs - 1)] * _), (m += _));
        }
        u[g] = y / m;
      }
      return u;
    },
    s = i(t, 12);
  hl.set(s);
  let r = i(e, 7),
    { curves: o, steepness: a } = Ls.trail,
    c = 0,
    l = 0;
  for (let [f, h] of o === 1 && a === 1
    ? [[1, 1]]
    : [
        [1, 1],
        [o, a],
        [o, a],
      ]) {
    if (f !== 1)
      for (let y = 0; y < fs; y++) hl[y] = Math.tan(Math.atan(s[y]) * f);
    let u = 0,
      d = hi.y0 + c,
      g = 0;
    for (let y = 0; y < fs; y++) {
      let m = hl[y],
        A = Math.sqrt(1 + m * m);
      ((Q0[y] = u), (Sf[y] = d), (c3[y] = g), (u += m), (g += A));
      let _ = r[y] * h * A;
      for (let [p, M] of H1) y === p && (_ += M);
      for (let p of Cn) y >= p.w - 3 && y < p.w + 3 && (_ += p.drop / 6);
      d -= _;
      let S = (hl[Math.min(fs - 1, y + 1)] - hl[Math.max(0, y - 1)]) / 2;
      V1[y] = S / (A * A * A);
    }
    f !== 1 || h !== 1 ? (c = l - Sf[ys]) : (l = Sf[ys]);
  }
}
var xh = (t, e = {}) => {
    let n = 0;
    for (; n < mh.length - 2 && mh[n + 1][0] <= t;) n++;
    let i = mh[n],
      s = mh[n + 1],
      r = Je(i[0], s[0], t),
      o = (a) => i[a] + (s[a] - i[a]) * r;
    return (
      (e.hw = o(1)),
      (e.aL = o(2)),
      (e.aR = o(3)),
      (e.n = o(4)),
      (e.tree = o(5)),
      (e.gold = o(6)),
      (e.floor = o(7)),
      (e.rock = o(8)),
      (e.snow = o(9)),
      e
    );
  },
  X1 = [];;
for (let t = 0; t < fs; t++) {
  let e = xh(t);
  e.hw *= Ls.trail.width;
  let n = 0;
  for (let i of Cn)
    i.bridge || (n = Math.max(n, Je(34, 16, Math.abs(t - i.w))));
  e.hw = Ke(e.hw, 4.6, n);
  for (let i of Cn)
    i.bridge &&
      (e.hw = Ke(
        e.hw,
        i.hw,
        Je(i.wid / 2 + 22, i.wid / 2 + 4, Math.abs(t - i.w)),
      ));
  ((W1[t] = e.hw), X1.push(e));
}
var ti = (t) => X1[Le(Math.round(t), 0, fs - 1)],
  Tf = (t, e) => {
    e = Le(e, 0, fs - 1.001);
    let n = e | 0,
      i = e - n;
    return t[n] + (t[n + 1] - t[n]) * i;
  },
  Fi = (t) => (t < 0 ? Q0[0] : Tf(Q0, t)),
  V0 = (t) => Tf(hl, t),
  bn = (t) => (t < 0 ? Sf[0] - t * 0.05 : Tf(Sf, t)),
  q1 = (t) => Tf(V1, t),
  ln = (t) => Tf(W1, t);;
var Zt = (t) => Math.atan(V0(t)),
  Nn = { w: 0, d: 0, hw: 0, plat: !1, trail: 0 };;
function on(t, e, n = -1e9) {
  let i = -e,
    s = t - Fi(i),
    r = V0(i),
    o = 1 / (1 + r * r),
    a = Math.sqrt(o),
    c = 14 * Math.tanh(s / 14),
    l = i + c * r * o,
    f = s * a,
    h = Math.abs(f),
    u = ti(l),
    d = ln(l);
  ((Nn.w = l), (Nn.d = f), (Nn.hw = d), (Nn.plat = !1));
  let g = bn(l),
    y = h - d;
  Nn.trail = 1 - Je(-0.1, 0.9, y);
  let m = q1(l),
    A = Je(0.01, 0.04, Math.abs(m)) * 1.25;
  if (A > 0.01) {
    let _ = m > 0 ? -f : f;
    g += A * Je(d * 0.05, d + 1.1, _) * (1 - Je(d + 1.7, d + 4.5, _));
  }
  if (y > 0.2) {
    let _ = f < 0 ? u.aL : u.aR,
      S = y - 0.2,
      p = (S * S) / (S + 2.2);
    if (_ > 0) g += 70 * Math.tanh((_ * p) / 70);
    else {
      let T = _ < -0.6 ? 40 : 60;
      ((g -= T * Math.tanh((-_ * p) / T)),
        _ < -1 &&
          l > 1200 &&
          (g +=
            Math.max(0, S - 36) *
            1.35 *
            Je(1235, 1290, l) *
            (1 - Je(1585, 1630, l))));
    }
    let M = Je(0, 9, S);
    g +=
      o3(t * 0.055, e * 0.055) * u.n * 2.4 * M +
      (1 - Math.abs(sn(t * 0.16, e * 0.16))) * u.rock * 2.1 * Je(1, 7, S) +
      sn(t * 0.55, e * 0.55) * 0.28 * Je(0.2, 3, S);
  }
  ((g += sn(t * 0.7, e * 0.7) * 0.045), Y1.length && (g -= 0.17 * wh(l, f)));
  for (let _ = 0; _ < Wi.length; _++) {
    let S = Wi[_],
      p = l - S.w;
    if (p > -S.len && p < 0.6) {
      let M = Je(S.d0 - 0.5, S.d0, f) * (1 - Je(S.d1, S.d1 + 0.5, f));
      M > 0 &&
        (g +=
          M *
          S.h *
          (p <= 0 ? Math.pow((p + S.len) / S.len, 1.75) : 1 - p / 0.6));
    }
  }
  for (let _ = 0; _ < Cn.length; _++) {
    let S = Cn[_],
      p = Math.abs(l - S.w) - S.wid / 2;
    p < 0.7 && (g -= 27 * Je(0.7, -1.6, p) * (f < -9 ? Je(-42, -9, f) : 1));
    let M = Ya[_];
    if (l > M.w0 && l < M.w1 && Math.abs(f - M.d) < M.hw) {
      let T = (l - M.w0) / (M.w1 - M.w0),
        v =
          Ke(bn(M.w0), bn(M.w1), T) +
          0.12 * Math.min(1, Math.min(T, 1 - T) * 8) -
          M.sag * 4 * T * (1 - T);
      n > v - 0.9 && v > g && ((g = v), (Nn.plat = !0));
    }
  }
  return g;
}
var Y1 = hi.streams || [],
  wh = (t, e) => {
    for (let n of Y1) {
      let i = t - n;
      if (i > 9 || i < -9) continue;
      let s = i - Math.sin(e * 0.55 + n) * 1.1 - e * 0.3;
      return Math.exp((-s * s) / 2.6) * Je(26, 14, Math.abs(e));
    }
    return 0;
  },
  ut = (t, e) => {
    let n = V0(t),
      i = 1 / Math.sqrt(1 + n * n);
    return [Fi(t) + e * i, -(t - e * n * i)];
  },
  G1 = [
    0, 0.55, 1.1, 1.7, 2.3, 2.9, 3.5, 4.2, 5, 6, 7.4, 9.2, 11.6, 15, 19.5, 26,
    35, 48, 66, 92,
  ],
  Vs = [
    ...G1.slice(1)
      .reverse()
      .map((t) => -t),
    ...G1,
  ],
  W0 = Vs.length,
  Q1 = new Float32Array((Qn + 2) * W0).fill(NaN),
  ul = (t, e) => {
    let n = t * W0 + e,
      i = Q1[n];
    return i === i ? i : (Q1[n] = on(Fi(t) + Vs[e], -t));
  },
  l3 = (t, e) => {
    let n = Le(Math.floor(e), 0, Qn - 1),
      i = Le(e - n, 0, 1),
      s = Le(t - Ke(Fi(n), Fi(n + 1), i), -92, 92),
      r = 0;
    for (; r < W0 - 2 && Vs[r + 1] < s;) r++;
    let o = (s - Vs[r]) / (Vs[r + 1] - Vs[r]);
    if (o + i <= 1) {
      let c = ul(n, r);
      return c + o * (ul(n, r + 1) - c) + i * (ul(n + 1, r) - c);
    }
    let a = ul(n + 1, r + 1);
    return a + (1 - o) * (ul(n + 1, r) - a) + (1 - i) * (ul(n, r + 1) - a);
  };;
function Lt(t, e, n = -1e9) {
  let i = on(t, e, n),
    s = Math.abs(Nn.d) - Nn.hw;
  if (s <= 0 || Nn.plat) return i;
  let { w: r, d: o, hw: a, trail: c } = Nn,
    l = l3(t, -e);
  return (
    (Nn.w = r),
    (Nn.d = o),
    (Nn.hw = a),
    (Nn.trail = c),
    (Nn.plat = !1),
    Ke(i, l, Je(0, 0.7, s))
  );
}
var na = [],
  qa = [],
  Ds = [],
  Ef = [],
  X0 = [],
  gh = [],
  f3 = (t) =>
    Math.pow(
      Math.min(1, Math.max(0, (t - 130) / (Ls.difficulty.hardestAt - 130))),
      Ls.difficulty.curve,
    ),
  u3 = (t, e, n) =>
    Wi.some((i) => t > i.w - i.len - e && t < i.w + n) ||
    Cn.some((i) => Math.abs(t - i.w) < Math.max(26, i.wid / 2 + 12)) ||
    H1.some((i) => t > i[0] - 6 && t < i[0] + 12);;
function K1() {
  let t = Js(hi.seed);
  if (js.logs)
    for (let [s, r, o, a] of hi.logs) Ds.push({ w: s, d0: r, d1: o, r: a });
  let e = (s) => Ds.some((r) => s > r.w - 13 && s < r.w + 18);
  if (js.amount > 0) {
    let s = js.patterns,
      r = js.firstAt,
      o = 1,
      a = 0,
      c = 4,
      l = (f) =>
        !(
          u3(f, 13, 30) ||
          e(f) ||
          hi.boulders.some((h) => Math.abs(f - h[0]) < 12) ||
          (hi.skip && hi.skip.some((h) => Math.abs(f - h) < 5))
        );
    for (; r < 1900;) {
      if (!l(r)) {
        r++;
        continue;
      }
      let f = f3(r),
        h = di.reduce((p, M, T) => (r >= M[0] ? T : p), 0),
        u = ++a >= c,
        d = s[h],
        g = a === 1 ? d[d.length - 1] : d[(t() * d.length) | 0],
        y = ln(r),
        m = (0.32 + t() * (0.1 + 0.22 * f)) * js.size;
      t() < 0.7 && (o = -o);
      let A = o * (0.15 + t() * 0.55) * (y - m),
        _ =
          g === "one"
            ? [[0, A, m]]
            : g === "pair"
              ? [
                  [0, A, m],
                  [1.7, A + o * 0.55, m * 0.75],
                ]
              : g === "stagger"
                ? [
                    [0, o * y * 0.45, m],
                    [10, -o * y * 0.45, m],
                  ]
                : g === "slalom"
                  ? [
                      [0, o * y * 0.4, m],
                      [10, -o * y * 0.4, m],
                      [20, o * y * 0.4, m],
                    ]
                  : [
                      [0, -(y - 0.5), 0.45 * js.size],
                      [0, y - 0.5, 0.45 * js.size],
                    ],
        S = 0;
      for (let [p, M, T] of _)
        l(r + p) &&
          (qa.push({
            w: r + p,
            d: M,
            r: T,
            k: (t() * 3) | 0,
            rot: t() * 6.3,
            on: 1,
            shape: g,
          }),
          (S = p));
      (a >= c + 1 && ((a = 0), (c = 3 + ((t() * 3) | 0))), (r += S));
      for (
        let p =
          ((js.gapTop + (js.gapBottom - js.gapTop) * f) / js.amount) *
          (0.85 + t() * 0.3) *
          (u ? js.breather : 1);
        p > 0 && r < 1900;
        r++
      )
        l(r) && p--;
    }
  }
  t = Js(hi.scenery);
  for (let s = 0; s < 1500; s++) {
    let r = t() * 2060,
      o = ti(r),
      a = ln(r);
    if (t() > o.rock * 0.9 + 0.1) continue;
    let c = t() < 0.5 ? -1 : 1,
      l = c * (a + 1 + Math.pow(t(), 1.7) * 34),
      f = 0.3 + Math.pow(t(), 3) * (1.2 + o.rock * 2.2);
    Cn.some((h) => Math.abs(r - h.w) < h.wid / 2 + 2) ||
      Math.abs(l) - f < a + 0.5 ||
      qa.push({ w: r, d: l, r: f, k: (t() * 3) | 0, rot: t() * 6.3 });
  }
  for (let [s, r] of hi.roots) Ef.push({ a: s, b: r });
  for (let [s, r] of hi.boulders) {
    let o = { w: s, sp: r * js.boulderSpeed, r: 0.85 + t() * 0.3 };
    js.boulders && X0.push(o);
  }
  for (let s = 225; s < Qn - 4; s += 3.1)
    for (let r of [-1, 1])
      for (let o = 0; o < 26; o++) {
        let a = ti(s),
          c = o < 6 ? 2.7 : 4.4,
          l = o < 6 ? o * 2.7 : 16.2 + (o - 6) * 4.4,
          f = s + (t() - 0.5) * 3,
          h = ln(f) + (a.floor > 0.6 ? 0.95 : 1.9) + l + t() * c * 0.9,
          u = r * h,
          d =
            a.tree *
            (o === 0 ? 0.46 : o < 6 ? 0.72 : 0.7) *
            (sn(f * 0.05 + 9, u * 0.06) > 0.45 - a.tree * 0.75 - 0.15
              ? 1.15
              : 0.3),
          g = t(),
          y = t(),
          m = t(),
          A = t();
        if (
          g > d ||
          f > 2080 ||
          (In &&
            y < a.gold &&
            h - ln(f) < 6.5 &&
            (u = r * (ln(f) + 4.5 + (h - ln(f)) * 0.3)),
          Cn.some((T) => Math.abs(f - T.w) < T.wid / 2 + 3)) ||
          (f > 1960 && Math.abs(u) < 15) ||
          (Wi.some((T) => f > T.w - 4 && f < T.w + 30) &&
            Math.abs(u) < ln(f) + 2.6) ||
          (hi.clear &&
            hi.clear.some(
              (T) => Math.abs(f - T[0]) < T[3] && u > T[1] && u < T[2],
            ))
        )
          continue;
        let [_, S] = ut(f, u),
          p = on(_, S);
        if (p < bn(f) - 24 || Math.abs(_ - Fi(-S)) > 84) continue;
        let M = y < a.gold;
        na.push({
          x: _,
          y: p - 0.15,
          z: S,
          w: f,
          d: u,
          s: M ? 0.75 + m * 0.6 : (0.62 + m * 0.75) * (s < 330 ? 0.55 : 1),
          rot: A * 6.28,
          gold: M,
          r: M ? (In ? 0.25 : 0.17) : 0.26,
        });
      }
  for (let s = 20; s < 1990; s += 9) {
    let r = q1(s),
      o = Math.abs(r) > 0.02,
      a = ti(s);
    Cn.some((c) => Math.abs(s - c.w) < (c.bridge ? c.wid / 2 + 6 : 8)) ||
      (o && ((s / 9) | 0) % 1 === 0
        ? gh.push({
            w: s,
            d: (r > 0 ? -1 : 1) * (ln(s) + 1.5),
            a: r > 0 ? 1 : -1,
          })
        : a.rock > 0.6 &&
          ((s / 9) | 0) % 2 === 0 &&
          gh.push({ w: s, d: ln(s) + 0.7, a: 0 }));
  }
  for (let s of qa) {
    let [r, o] = ut(s.w, s.d);
    ((s.x = r), (s.z = o), (s.y = on(r, o)), (s.h = s.r * 0.82));
  }
  let n = [];
  for (let s = 0; s < 280; s++) n.push([]);
  n.far = n.map(() => []);
  let i = (s, r, o) => {
    (o ? n.far : n)[Le((r / 8) | 0, 0, 279)].push(s);
  };
  for (let s of na)
    Math.abs(s.d) < 66 &&
      i(
        {
          t: "tree",
          x: s.x,
          z: s.z,
          y: s.y,
          r: s.r * Math.min(1.2, s.s),
          h: 6,
        },
        -s.z,
        Math.abs(s.d) >= 20,
      );
  for (let [s, r] of hi.signs || [])
    for (let o of [-0.85, 0, 0.85]) {
      let [a, c] = ut(s, r + o),
        l = on(a, c);
      i({ t: "sign", x: a, z: c, y: l, r: 0.1, h: 2.3 }, s);
    }
  for (let s of qa)
    Math.abs(s.d) < 66 &&
      i(
        {
          t: "rock",
          x: s.x,
          z: s.z,
          y: s.y,
          r: s.r * (s.on ? 0.76 : 0.86),
          h: s.h,
        },
        -s.z,
        Math.abs(s.d) >= 20,
      );
  return n;
}
var $1 = 9.81,
  eg = 11.5,
  As = K1(),
  K0 = (t) => (
    Lt(t.x, t.z),
    (Math.abs(Nn.d) >= 24 ? As.far : As)[Le((-t.z / 8) | 0, 0, 279)].push(t),
    t
  ),
  Rn = (t, e, n, i, s, r) => K0({ t, x: e, y: n, z: i, r: s, h: r, set: 1 }),
  ii = (t, e, n, i, s, r, o, a) =>
    K0({
      t,
      x: e,
      y: n,
      z: i,
      r: Math.hypot(s, r),
      h: a,
      hx: s,
      hz: r,
      c: Math.cos(o),
      s: Math.sin(o),
      set: 1,
    }),
  rg = (t) =>
    K0(Object.assign(t, { t: "cane", r: 0.05, h: 1.1, set: 1, soft: 1 })),
  Sh = { x: 0, z: 0 };;
function d3(t, e, n, i) {
  let s = e - t.x,
    r = n - t.z,
    o = s * t.c - r * t.s,
    a = s * t.s + r * t.c,
    c = Math.abs(o) - t.hx,
    l = Math.abs(a) - t.hz;
  if (c >= i || l >= i) return 0;
  let f = 0,
    h = 0,
    u;
  if (c > 0 && l > 0) {
    let d = Math.hypot(c, l);
    if (d >= i) return 0;
    ((f = (Math.sign(o) * c) / d), (h = (Math.sign(a) * l) / d), (u = i - d));
  } else
    c > l
      ? ((f = Math.sign(o) || 1), (u = i - c))
      : ((h = Math.sign(a) || 1), (u = i - l));
  return ((Sh.x = f * t.c + h * t.s), (Sh.z = -f * t.s + h * t.c), u);
}
var p3 = [0.9, 0.35, -0.2, -0.65];;
function A3(t, e) {
  let n = 0,
    i = 0,
    s = 0,
    r = Math.sin(t.yaw),
    o = -Math.cos(t.yaw);
  for (let a of p3) {
    let c = d3(e, t.x + r * a, t.z + o * a, 0.27);
    c > n && ((n = c), (i = Sh.x), (s = Sh.z));
  }
  if (n) {
    if (e.t === "log" && e.h < 0.27 && t.sp > 2.5) {
      t.air ||
        (Object.assign(t, {
          air: !0,
          airT: 0,
          takeY: t.y,
          topY: t.y,
          vy: Math.max(t.vy, 0) + 2.3,
          armed: !1,
          flip: 0,
          fv: 0,
          whip: 0,
          whipT: 0,
          hop: !0,
          comp: 0.5,
        }),
        (t.vx *= 0.95),
        (t.vz *= 0.95),
        bs(t, "bonk"));
      return;
    }
    Y0(t, i, s, Math.min(n, 0.5), e.t);
  }
}
function og(t = 6) {
  let e = { ev: [], k0: 0.0058 };
  return (Lf(e), sa(e, t, 5), e);
}
function Lf(t) {
  (Object.assign(t, {
    t: 0,
    lives: 3,
    given: !1,
    flow: 0,
    score: 0,
    airTotal: 0,
    bestAir: 0,
    flips: 0,
    near: 0,
    crashes: 0,
    top: 0,
    mode: "ride",
    cause: "",
    seen: new Set(),
    bo: X0.map((e) => ({ ...e, t: -1 })),
  }),
    (t.ev.length = 0));
}
function sa(t, e, n, i = 0) {
  let [s, r] = ut(e, i),
    o = Zt(e);
  (Object.assign(t, {
    x: s,
    z: r,
    y: Lt(s, r),
    yaw: o,
    vx: Math.sin(o) * n,
    vz: -Math.cos(o) * n,
    vy: 0,
    w: e,
    d: i,
    sp: n,
    lean: 0,
    yr: 0,
    air: !1,
    airT: 0,
    flip: 0,
    fv: 0,
    whip: 0,
    whipT: 0,
    charge: 0,
    held: !1,
    armed: !1,
    inv: Ls.crash.safe,
    bump: 0,
    comp: 0,
    skid: 0,
    ped: 0,
    trail: 1,
    slope: 0,
    bank: 0,
    mode: "ride",
    roots: 0,
    plat: !1,
    wob: 0,
    lost: 0,
    lostS: 0,
    topY: void 0,
    drop: 0,
  }),
    (t.vy = -Math.tan(Math.atan(0.28)) * n));
}
var bs = (t, e, n) => t.ev.push({ t: e, ...n }),
  Mh = (t, e, n) => {
    ((t.flow = Le(t.flow + e, 0, 1)),
      (t.score += Math.round(n * (1 + t.flow))));
  };;
function Th(t, e) {
  t.mode === "ride" &&
    ((t.inv > 0 && !["fell", "gap", "short", "lost", "wall"].includes(e)) ||
      ((t.mode = "crash"),
      (t.cause = e),
      t.lives--,
      t.crashes++,
      (t.flow = 0),
      bs(t, "crash", { cause: e })));
}
var m3 = (t, e) => {
  let [n, i] = ut(t, e);
  for (let s = -1; s < 4; s++)
    for (let r of As[Le(((-i / 8) | 0) + s, 0, 279)]) {
      Lt(r.x, r.z);
      let o = Nn.w - t;
      if (o > -1.5 && o < 18 && Math.abs(Nn.d - e) < r.r + 0.75) return !1;
    }
  return !0;
};;
function Z0(t, requested = t.w - 10) {
  let e = Le(requested, 4, ys - 5);
  for (let i of Cn)
    (Math.abs(requested + 10 - i.w) < Math.max(24, i.wid / 2 + 8) ||
      Math.abs(e - i.w) < i.wid / 2 + 6) &&
      (e = i.w - (i.bridge ? i.wid / 2 + 30 : 50));
  let n = 10;
  for (let i of Cn) !i.bridge && e > i.w - 51 && e < i.w && (n = 14);
  for (let i = 0; i < 12; i++) {
    for (let s of Ds) e > s.w - 16 && e < s.w + 2 && (e = s.w - 18);
    for (let s of Wi)
      e > s.w - s.len - 2 && e < s.w + 1 && (e = s.w - s.len - 9);
    for (let s of [0, -0.7, 0.7, -1.3, 1.3])
      if (m3(e, s)) return sa(t, e, n, s);
    e = Math.max(4, e - 3);
  }
  sa(t, e, n);
}
var g3 = (t, e) => {
    let n = t.vx / e,
      i = t.vz / e;
    return (
      Lt(t.x + n * 0.32, t.z + i * 0.32, t.y + 0.3) -
      Lt(t.x - n * 0.1, t.z - i * 0.1, t.y + 0.3)
    );
  },
  v3 = (t, e, n) =>
    Math.hypot(
      Lt(t + 0.3, e, n) - Lt(t - 0.3, e, n),
      Lt(t, e + 0.3, n) - Lt(t, e - 0.3, n),
    ) /
    (2 * 0.3),
  Rf = (t) =>
    Cn.some((e) => Math.abs(t.w - e.w) < e.wid / 2 + 2.5) &&
    t.y < bn(t.w) - 2.2,
  Df = (t, e) => {
    for (let n of Cn)
      if (n.bridge && Math.abs(t - n.w) < 6.6)
        return e < -3 || e > 46
          ? -1e9
          : Lt(...ut(n.w + Math.sin(e * 0.11) * 2.2, e)) + 0.6;
    return -1e9;
  },
  Al = 1.17,
  tg = (t, e, n) => {
    let i = Math.sin(t.yaw),
      s = -Math.cos(t.yaw),
      r = e * i + n * s,
      o = n * i - e * s;
    return 1 / Math.hypot(r / (r > 0 ? 1 : 0.6), o / 0.27);
  },
  x3 = (t) => {
    let e = Math.hypot(t.vx, t.vz);
    if (e < 5) return !1;
    let n = t.vx / e,
      i = t.vz / e,
      s = Lt(t.x + n * Al, t.z + i * Al, t.y + 0.5);
    return (
      s - t.y > 0.95 && s - Lt(t.x + n * 0.77, t.z + i * 0.77, t.y + 0.5) > 0.76
    );
  },
  ag = (t, e) => {
    ((t.inv = 0), Th(t, e));
  },
  ia = (t, e) => {
    ((t.drop = Math.max(0, (t.topY ?? t.y) - t.y)), Th(t, e));
  },
  ng = (t, e, n, i) => {
    ((i.x = Le((Lt(t + 0.3, e, n) - Lt(t - 0.3, e, n)) / (2 * 0.3), -1.8, 1.8)),
      (i.z = Le(
        (Lt(t, e + 0.3, n) - Lt(t, e - 0.3, n)) / (2 * 0.3),
        -1.8,
        1.8,
      )));
  },
  to = { x: 0, z: 0 };;
function Eh(t, e, n) {
  if (t.mode === "crash" || t.mode === "done") return;
  ((t.t += e), (t.inv = Math.max(0, t.inv - e)));
  let i = Math.sin(t.yaw),
    s = -Math.cos(t.yaw),
    r = t.y;
  ng(t.x, t.z, t.y + 0.3, to);
  let o = t.vx * i + t.vz * s,
    a = -t.vx * s + t.vz * i,
    c = Le(n.steer, -1, 1),
    l = n.jump && !t.held;
  if (((t.held = n.jump), t.air)) {
    ((t.ped = 0),
      (t.airT += e),
      n.jump || ((t.armed = !0), (t.charge = 0)),
      (t.vy -= eg * e),
      (t.yaw += c * 0.75 * e));
    let u = c * 3.4 * e;
    if (
      ((t.vx += -s * u),
      (t.vz += i * u),
      (t.whip +=
        (c * (t.airT > 0.15 ? 1 : 0) - t.whip) * (1 - Math.exp(-5 * e))),
      Math.abs(t.whip) > 0.6 && (t.whipT += e),
      (t.lean += (0 - t.lean) * (1 - Math.exp(-4 * e))),
      (t.yr *= Math.exp(-4 * e)),
      (t.skid = 0),
      n.jump && t.armed && t.airT > 0.06)
    )
      t.fv += (8.2 - t.fv) * (1 - Math.exp(-12 * e));
    else {
      let m = Math.PI * 2,
        A = t.flip % m;
      A > m * 0.5
        ? ((t.fv = Math.min(6.2, t.fv + 30 * e)),
          A + t.fv * e >= m &&
            ((t.flip = Math.round(t.flip / m) * m), (t.fv = 0)))
        : A > 0.02
          ? (t.fv = -Math.min(5, A * 7))
          : ((t.fv = 0), (t.flip -= A));
    }
    t.flip = Math.max(0, t.flip + t.fv * e);
    let d = t.x,
      g = t.z;
    ((t.x += t.vx * e),
      (t.z += t.vz * e),
      (t.y += t.vy * e),
      (t.topY = Math.max(t.topY ?? t.y, t.y)));
    let y = Lt(t.x, t.z, t.y + 0.3);
    ((t.w = Nn.w), (t.d = Nn.d), (t.plat = Nn.plat), (t.trail = Nn.trail));
    {
      let m = Df(t.w, t.d);
      if (t.y < m && y < m)
        return (
          (t.y = m),
          bs(t, "river"),
          (t.vx *= 0.35),
          (t.vz *= 0.35),
          (t.vy *= 0.3),
          ia(t, "gap")
        );
    }
    if (t.y <= y) {
      let m = Math.hypot(t.vx, t.vz);
      if (!t.plat && m > 3 && (y - t.y > 1.1 || g3(t, m) > 1.05)) {
        let A = bn(t.w) - t.y;
        return (
          (t.x = d),
          (t.z = g),
          (t.vx *= -0.22),
          (t.vz *= -0.22),
          ia(
            t,
            Rf(t)
              ? "gap"
              : Cn.some((_) => Math.abs(t.w - _.w) < _.wid / 2 + 3)
                ? "short"
                : A > 6
                  ? "fell"
                  : "wall",
          )
        );
      }
      if (!t.plat && t.trail < 0.3 && v3(t.x, t.z, t.y + 0.3) > 2.3) {
        ((t.y = y), (t.vy = Math.min(t.vy, -1) * (1 - 0.25 * e)));
        return;
      }
    }
    if (t.y <= y) {
      ng(t.x, t.z, t.y + 0.3, to);
      let m = to.x * t.vx + to.z * t.vz - t.vy,
        A = Math.PI * 2,
        _ = Math.round(t.flip / A),
        S = Math.abs(t.flip - _ * A);
      ((t.y = y), (t.air = !1), (t.comp = Le(m * 0.075, 0.1, 0.9)));
      let p = Math.hypot(to.x, to.z),
        M = 1 - t.trail,
        T = t.topY - y,
        v = bn(t.w) - y;
      m > 15.5 - 4 * M * Le(p - 0.6, 0, 1)
        ? ia(t, Rf(t) ? "gap" : v > 5 || T > 9 ? "fell" : "hard")
        : S > 1.15
          ? ia(t, "flip")
          : (t.airT > 0.3 && bs(t, "land", { imp: m, air: t.airT }),
            m > 11 && ((t.vx *= 0.8), (t.vz *= 0.8)),
            (t.airTotal += t.airT),
            (t.bestAir = Math.max(t.bestAir, t.airT)),
            _ > 0
              ? ((t.flips += _),
                Mh(t, 0.34 * _, 500 * _),
                bs(t, "trick", {
                  name: _ > 1 ? "Double backflip" : "Backflip",
                  pts: 500 * _,
                }))
              : t.whipT > 0.4
                ? (Mh(t, 0.14, 200), bs(t, "trick", { name: "Whip", pts: 200 }))
                : t.airT > 0.85 &&
                  (Mh(t, 0.12, 100),
                  bs(t, "trick", { name: "Big air", pts: 100, air: t.airT })),
            (t.flip = 0),
            (t.fv = 0),
            (t.charge = 0),
            (t.armed = !1));
    }
  } else {
    let u = Lt(t.x - i * 0.4, t.z - s * 0.4, t.y + 0.3),
      d = Le((Lt(t.x, t.z, t.y + 0.3) - u) / 0.4, -1.6, 1.6),
      g = -to.x * s + to.z * i;
    ((t.slope = d), (t.bank = g));
    let y = 1 + d * d,
      m = (-$1 * d) / y,
      A = Nn.trail;
    t.trail = A;
    let _ = ti(t.w).snow;
    ((m -=
      t.k0 * 1 * (1 - 0.2 * t.flow) * o * Math.abs(o) +
      (o > 0 ? 1 : -1) * Ke(2.6, 0.32, A)),
      o < 7.5 && (m += 3.4 * (1 - o / 9)),
      (t.ped = n.pedal && !n.brake ? 1 : 0),
      t.ped && (m += 3.6 * Le(1 - o / 27, 0, 1) * Ke(0.6, 1, A)),
      A < 0.5 && o > 9 && (m -= (o - 9) * 0.55));
    let S = n.brake ? 1 : 0;
    (S && o > 0 && (m -= 7.4),
      (o += m * e),
      S && o < 1.5 && (o = Math.max(o, 1.5)));
    let p = Le(-g * Math.sign(c || 1), -0.3, 0.8),
      M = (11 + p * 11) * (A > 0.5 ? 1 : 0.7) * (S ? 1.25 : 1),
      T = Math.min(2.7, M / Math.max(o, 4.5));
    ((t.yr += (c * T - t.yr) * (1 - Math.exp(-11 * e))), (t.yaw += t.yr * e));
    let v = no(Zt(t.w + o * 0.3) - t.yaw);
    t.yaw += Le(v, -1, 1) * 1.7 * A * (1 - Math.min(1, Math.abs(c) * 1.6)) * e;
    let w = a * (1 - Math.exp(-(S ? 2.8 : 7.5) * e));
    ((a -= w),
      (o += Math.abs(w) * 0.35),
      (a -= $1 * g * 0.22 * e),
      (t.skid = Le(Math.abs(a) / 4 + (S ? 0.55 : 0), 0, 1) * (o > 3 ? 1 : 0)),
      (t.lean +=
        (Le((t.yr * o) / 11, -1, 1) * 0.82 - t.lean) * (1 - Math.exp(-9 * e))));
    let x = Math.sin(t.yaw),
      k = -Math.cos(t.yaw);
    ((t.vx = x * o - k * a),
      (t.vz = k * o + x * a),
      (t.vy = d * o + Le(g, -1, 1) * a));
    let V = !1;
    l && ((t.vy += 4.9), (V = !0), (t.comp = 0.45), bs(t, "hop"));
    let F = t.x,
      C = t.z;
    ((t.x += t.vx * e), (t.z += t.vz * e));
    let j = Lt(t.x, t.z, t.y + 0.3),
      W = t.y + t.vy * e - 0.5 * eg * e * e;
    if (j - t.y > 0.9 && !Nn.plat) {
      ((t.x = F), (t.z = C));
      let b = Math.hypot(t.vx, t.vz);
      return (
        (t.vx *= -0.25),
        (t.vz *= -0.25),
        b > 5 ? ia(t, Rf(t) ? "gap" : "wall") : void 0
      );
    }
    let G = W - j,
      I = Nn.plat;
    if (((t.w = Nn.w), (t.d = Nn.d), (t.plat = I), V || G > 0.035))
      V || G > 0.1 || t.vy - (j - t.y) / e > 2.2
        ? ((t.air = !0),
          (t.airT = 0),
          (t.takeY = t.topY = t.y),
          (t.armed = !n.jump),
          (t.y = Math.max(W, j)),
          (t.flip = 0),
          (t.fv = 0),
          (t.whip = 0),
          (t.whipT = 0),
          (t.hop = V))
        : (t.y = j);
    else {
      let b = (j - W) / e;
      ((t.comp = Math.max(t.comp, Le(b * 0.09, 0, 0.6))), (t.y = j));
    }
    t.roots = 0;
    for (let b of Ef)
      t.w > b.a && t.w < b.b && Math.abs(t.d) < 3 && (t.roots = 1);
    (t.roots && (o *= 1 - 0.1 * e), (t.bump = Math.max(t.roots, 1 - A)));
    {
      let b = Math.hypot(to.x, to.z),
        P =
          A < 0.3 && b > 0.85
            ? (b - 0.7) * 1.5 * Le(Math.abs(o) / 9, 0.2, 1.8)
            : -1.2;
      if (((t.wob = Le((t.wob || 0) + P * e, 0, 2)), t.wob > 1))
        return ((t.wob = 0), ia(t, Rf(t) ? "gap" : "fell"));
    }
  }
  if (t.mode !== "ride") return;
  ((t.sp = Math.hypot(t.vx, t.vz)),
    (t.top = Math.max(t.top, t.sp)),
    (t.flow = Math.max(0, t.flow - e * 0.018)),
    (t.comp *= Math.exp(-7 * e)));
  {
    let u = bn(t.w),
      d = Math.abs(t.d) > 15 || (!t.air && t.y < u - 9);
    if (
      ((t.lost = d ? (t.lost || 0) + (t.air ? 0 : e) : 0),
      d && t.lost > 0.5 && !t.lostS && ((t.lostS = 1), bs(t, "lost")),
      d || (t.lostS = 0),
      (!t.air && (t.lost > 5 || Math.abs(t.d) > 64)) ||
        Math.abs(t.d) > 86 ||
        t.y < u - 95)
    )
      return ((t.lost = 0), ia(t, "lost"));
  }
  if (
    (t.air ||
      t.trail < 0.5 ||
      Cn.some((u) => Math.abs(t.w - u.w) < u.wid / 2 + 5)) &&
    !t.plat &&
    x3(t)
  ) {
    let u = bn(t.w) - t.y;
    return (
      (t.vx *= -0.22),
      (t.vz *= -0.22),
      ia(
        t,
        Rf(t)
          ? "gap"
          : Cn.some((d) => Math.abs(t.w - d.w) < d.wid / 2 + 3)
            ? "short"
            : u > 6
              ? "fell"
              : "wall",
      )
    );
  }
  let f = Le(((-t.z / 8) | 0) - 1, 0, 277),
    h = Math.abs(t.d) > 17;
  for (let u = f; u < f + (h ? 6 : 3); u++)
    for (let d of u < f + 3 ? As[u] : As.far[u - 3]) {
      let g = t.x - d.x,
        y = t.z - d.z,
        m = Math.hypot(g, y),
        A = d.r + 0.27;
      if (m > A + 1.2 || t.y > d.y + d.h * 0.92 || (d.hung && t.y + 1.5 < d.y))
        continue;
      if (d.hx) {
        if ((A3(t, d), t.mode !== "ride")) return;
        continue;
      }
      if (d.soft) {
        m < d.r + 0.34 &&
          !t.seen.has(d) &&
          (t.seen.add(d),
          (t.vx *= 0.94),
          (t.vz *= 0.94),
          bs(t, "knock", { o: d }));
        continue;
      }
      let _ = d.r + tg(t, -g / (m || 1), -y / (m || 1)),
        S = Math.sin(t.yaw),
        p = -Math.cos(t.yaw),
        M = -g * S - y * p,
        T = g * p - y * S,
        v = d.t === "rock" ? d.r * 1.2 : d.r,
        E =
          M > 0 && Math.abs(T) < v + 0.04
            ? Al - M + Math.sqrt(Math.max(0, v * v - T * T))
            : 0;
      if (E > 0 || m < _) {
        if (E > 0) {
          let w = Math.min(E, 0.4);
          ((t.x -= S * w), (t.z -= p * w));
        }
        Y0(t, g / (m || 1), y / (m || 1), E > 0 ? 0 : _ - m, d.t);
      } else
        !d.set &&
          t.sp > 11 &&
          !t.seen.has(d) &&
          g * t.vx + y * t.vz > 0 &&
          m < A + 0.62 &&
          (t.seen.add(d),
          t.near++,
          Mh(t, 0.06, 50),
          bs(t, "near", {
            side: Math.sign(-(g * Math.cos(t.yaw) + y * Math.sin(t.yaw))),
          }));
      if (t.mode !== "ride") return;
    }
  for (let u of Ds) {
    let d = u.w - t.w,
      g = Math.cos(no(t.yaw - Zt(u.w)));
    if (d < -u.r - 0.3 || d > u.r + Al || t.d < u.d0 - 0.2 || t.d > u.d1 + 0.2)
      continue;
    let y = Lt(...ut(u.w, Le(t.d, u.d0, u.d1))) + u.r * 1.7,
      m = t.air
        ? t.y + Le(Math.atan2(t.vy, t.sp) * 0.55 + 0.06, -0.3, 0.5) * 0.78
        : -1e9;
    if (
      !(d < u.r + 0.3 && t.y < y - 0.2) &&
      !(d > 0 && d < u.r * 0.9 + Al * g && m < y - 0.42)
    )
      continue;
    {
      let _ = u.r + Al * g - d;
      _ > 0 &&
        _ < 0.45 &&
        !t.air &&
        ((t.x -= Math.sin(t.yaw) * _),
        (t.z += Math.cos(t.yaw) * _),
        (t.y = Lt(t.x, t.z, t.y + 0.3)),
        (t.w = Nn.w),
        (t.d = Nn.d));
    }
    if (t.sp > 4.5) return Th(t, "log");
    let A = Math.max(3.4, t.sp);
    (Object.assign(t, {
      vx: Math.sin(t.yaw) * A,
      vz: -Math.cos(t.yaw) * A,
      vy: 4.9,
      air: !0,
      airT: 0,
      takeY: t.y,
      topY: t.y,
      armed: !1,
      flip: 0,
      fv: 0,
      whip: 0,
      whipT: 0,
      hop: !0,
      comp: 0.45,
    }),
      bs(t, "hop"));
  }
  for (let u of t.bo) {
    if (u.t < 0)
      if (t.w > u.w - 58 && t.w < u.w) ((u.t = 0), bs(t, "rockfall"));
      else continue;
    if (((u.t += e), u.t > 7)) continue;
    let d = -21 + u.sp * u.t,
      [g, y] = ut(u.w + Math.sin(u.t * 1.7) * 0.6, d);
    ((u.x = g), (u.z = y), (u.gy = Lt(g, y)));
    let m = (u.t * 1.5) % 1;
    u.y =
      u.gy +
      u.r * 0.8 +
      (d > -8 ? 4 * m * (1 - m) * 0.55 : 4 * m * (1 - m) * 1.4);
    let A = t.x - g,
      _ = t.z - y,
      S = Math.hypot(A, _);
    if (
      (S < u.r + tg(t, -A / S, -_ / S) &&
        t.y < u.y + u.r &&
        Y0(t, A / S, _ / S, 0, "boulder", u.sp),
      t.mode !== "ride")
    )
      return;
  }
  (!t.given &&
    t.w > hi.life &&
    ((t.given = !0), t.lives < 3 && (t.lives++, bs(t, "life"))),
    t.w >= ys && ((t.mode = "done"), bs(t, "finish")));
}
var w3 = new Set([
  "house",
  "hut",
  "cabin",
  "truck",
  "stall",
  "yak",
  "chorten",
  "cairn",
  "stones",
  "lift",
  "tent",
  "fence",
  "ice",
  "pagoda",
  "vend",
  "marker",
]);;
function Y0(t, e, n, i, s, r = 0) {
  let o = -(t.vx * e + t.vz * n);
  if (((t.x += e * i), (t.z += n * i), o + r <= 0)) return;
  if (t.inv > 0) {
    w3.has(s) && ((t.vx += e * o), (t.vz += n * o));
    return;
  }
  if (s === "tape") {
    ((t.vx = (t.vx + e * o * 1.15) * 0.985),
      (t.vz = (t.vz + n * o * 1.15) * 0.985),
      (t.yaw += no(Math.atan2(t.vx, -t.vz) - t.yaw) * 0.4),
      o > 1.2 && bs(t, "bonk"));
    return;
  }
  let a = s === "rock" ? Ls.crash.rock : s === "boulder" ? 0 : Ls.crash.other;
  if (o + r > a) return Th(t, s);
  ((t.vx += e * o * 1.35),
    (t.vz += n * o * 1.35),
    (t.vx *= 0.86),
    (t.vz *= 0.86),
    (t.yaw += no(Math.atan2(t.vx, -t.vz) - t.yaw) * 0.5),
    (t.flow *= 0.6),
    (t.comp = 0.5),
    bs(t, "clip", { m: s }));
}
var no = (t) => {
    for (; t > Math.PI;) t -= 2 * Math.PI;
    for (; t < -Math.PI;) t += 2 * Math.PI;
    return t;
  },
  ig = (t, e, n) => {
    let i = 3.5 + t.sp * 0.36,
      [s, r] = ut(t.w + i, Le(e, -ln(t.w + i) + 0.35, ln(t.w + i) - 0.35)),
      o = no(Math.atan2(s - t.x, -(r - t.z)) - t.yaw);
    n.steer = Le(o * 2.8, -1, 1);
  },
  sg = (t, e) => {
    if (((e.jump = !1), !t.air)) {
      for (let n of Ds)
        if (n.d1 - n.d0 > 5) {
          let i = n.w - t.w;
          i > t.sp * 0.12 && i < t.sp * 0.38 && (e.jump = !0);
        }
    }
  };;
function j0(t, e, n = 1 / 60) {
  if (
    ((e.tick = (e.tick || 0) - n),
    e.lane === void 0 && ((e.lane = 0), (e.brk = 0)),
    e.tick <= 0)
  ) {
    e.tick = 0.1;
    let i = 1e9,
      s = e.lane,
      r = 0,
      o = ln(t.w + 8),
      a = t.sp > 9 ? 2 : 1,
      c = {};
    for (let l = 0; l < a; l++)
      for (let f = -4; f <= 4; f++) {
        let h = (f / 4) * (o - 0.45),
          u = {
            ...t,
            ev: [],
            seen: new Set(),
            bo: t.bo.map((y) => ({ ...y })),
            inv: 0,
            k0: t.k0,
          },
          d = u.w,
          g = Math.abs(h - e.lane) * 0.35 + Math.abs(h) * 0.15 + l * 1.4;
        for (let y = 0; y < 44; y++) {
          if (
            (ig(u, h, c),
            sg(u, c),
            (c.brake = l && y < 16 && !u.air),
            Eh(u, 1 / 25, c),
            u.mode === "crash")
          ) {
            g += 160 - y * 2;
            break;
          }
          g += Math.max(0, Math.abs(u.d) - ln(u.w)) * 0.5;
        }
        for (let y of Cn)
          t.w > y.w - 60 &&
            t.w < y.w + (y.bridge ? y.wid / 2 + 3 : 0) &&
            (g +=
              Math.abs(h + (y.bridge ? 0 : 1.4)) * (y.bridge ? 40 : 3) +
              l * 20);
        ((g += u.ev.filter((y) => y.t === "clip").length * 6),
          (g -= (u.w - d) * 0.12),
          g < i && ((i = g), (s = h), (r = l)));
      }
    ((e.lane = s), (e.brk = r));
  }
  return (
    ig(t, e.lane, e),
    sg(t, e),
    (e.brake = !!e.brk && !t.air),
    t.air &&
      e.show &&
      t.airT < 0.72 &&
      t.airT > 0.08 &&
      t.vy > -3 &&
      Wi.some((i) => i.h > 1.2 && t.w > i.w - 1 && t.w < i.w + 14) &&
      (e.jump = !0),
    e
  );
}
export {_f,hi,Lt,Nn,ut,Zt,bn,ln,Fi,ti,xh,og,Lf,sa,Z0,Eh,j0,As,Ds,Wi,Cn,di,ys,Qn,Ls,K1,wh,Y1,Df};
