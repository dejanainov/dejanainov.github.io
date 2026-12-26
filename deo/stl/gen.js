// Parametarsko dugme: valjak sa slepom rupom (okrugla ili D) i crticom na vrhu. Mere u mm.
(function (g) {
  var N = 180;
  function proveri(p) {
    var k = ['d', 'flat', 'depth', 'D', 'H', 'gap'];
    for (var i = 0; i < k.length; i++) if (!isFinite(p[k[i]])) return 'broj';
    if (p.d < 3 || p.d > 20) return 'd';
    if (p.dd) { if (!(p.flat >= p.d * 0.3 && p.flat < p.d)) return 'dd'; }
    else if (p.flat && (p.flat <= p.d / 2 || p.flat > p.d)) return 'flat';
    if (p.gap < 0 || p.gap > 0.5) return 'gap';
    if (p.D > 80 || p.D < p.d + 2 * p.gap + 4) return 'D';
    if (p.depth < 3) return 'depth';
    if (p.H > 60 || p.H < p.depth + 2) return 'H';
    return '';
  }
  // flat = mera od ravne strane do suprotne ivice; 0 ili = d znači okrugla osovina
  function mreza(p) {
    var r = p.d / 2 + p.gap, R = p.D / 2, H = p.H, h = p.depth;
    // p.dd = dve naspramne ravne strane; tada je flat razmak između njih
    var cut = p.dd ? p.flat / 2 + p.gap : p.flat && p.flat < p.d ? p.flat - p.d / 2 + p.gap : Infinity; // ravna strana na +Y
    var o = [], u = [], i;
    for (i = 0; i < N; i++) {
      var a = 2 * Math.PI * i / N, c = Math.cos(a), s = Math.sin(a);
      var ri = (s > 0 || p.dd) && r * Math.abs(s) > cut ? cut / Math.abs(s) : r;
      o.push([R * c, R * s]); u.push([ri * c, ri * s]);
    }
    var T = [];
    function v(q, z) { return [q[0], q[1], z]; }
    for (i = 0; i < N; i++) {
      var j = (i + 1) % N;
      // spoljni zid
      T.push([v(o[i], 0), v(o[j], 0), v(o[j], H)], [v(o[i], 0), v(o[j], H), v(o[i], H)]);
      // zid rupe (normala ka osi)
      T.push([v(u[i], 0), v(u[j], h), v(u[j], 0)], [v(u[i], 0), v(u[i], h), v(u[j], h)]);
      // donji prsten (normala -Z)
      T.push([v(o[i], 0), v(u[j], 0), v(o[j], 0)], [v(o[i], 0), v(u[i], 0), v(u[j], 0)]);
      // dno rupe (normala -Z) i vrh (normala +Z)
      T.push([[0, 0, h], v(u[j], h), v(u[i], h)]);
      T.push([[0, 0, H], v(o[i], H), v(o[j], H)]);
    }
    return T;
  }
  // crtica: zasebno zatvoreno telo utopljeno 0.2 mm u vrh; programi za sečenje (slajseri) ga spoje
  function crtica(p) {
    var R = p.D / 2, x = 0.8, y0 = R * 0.35, y1 = R * 0.92, z0 = p.H - 0.2, z1 = p.H + 0.8;
    var a = [-x, y0, z0], b = [x, y0, z0], c = [x, y1, z0], d = [-x, y1, z0],
        e = [-x, y0, z1], f = [x, y0, z1], gg = [x, y1, z1], hh = [-x, y1, z1];
    function q(A, B, C, D) { return [[A, B, C], [A, C, D]]; }
    var t = [].concat(q(a, d, c, b), q(e, f, gg, hh), q(a, b, f, e), q(b, c, gg, f), q(c, d, hh, gg), q(d, a, e, hh));
    var ang = -p.ugao * Math.PI / 180, cs = Math.cos(ang), sn = Math.sin(ang);
    return t.map(function (tr) { return tr.map(function (v) { return [v[0] * cs - v[1] * sn, v[0] * sn + v[1] * cs, v[2]]; }); });
  }
  function stl(T) {
    var b = new ArrayBuffer(84 + 50 * T.length), dv = new DataView(b), o = 84;
    dv.setUint32(80, T.length, true);
    T.forEach(function (t) {
      var A = t[0], B = t[1], C = t[2];
      var ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], vx = C[0] - A[0], vy = C[1] - A[1], vz = C[2] - A[2];
      var n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx], l = Math.hypot(n[0], n[1], n[2]) || 1;
      [n[0] / l, n[1] / l, n[2] / l].concat(A, B, C).forEach(function (x) { dv.setFloat32(o, x, true); o += 4; });
      o += 2;
    });
    return b;
  }
  var api = { proveri: proveri, mreza: mreza, crtica: crtica, stl: stl };
  if (typeof module !== 'undefined') module.exports = api; else g.Dugme = api;
})(this);
