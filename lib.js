// Amer Karim Critical Angle and Total Internal Reflection - the critical angle of a boundary, whether a ray
// turns back inside, the refractive index from a speed or from a real and apparent depth, and the angle a
// ray leaves at (no DOM)
(function (root) {
  'use strict';

  var C = 299792458; // speed of light in vacuum, m/s

  function num(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error(name + ' لازم يكون رقم');
    return n;
  }
  function positive(v, name) {
    var n = num(v, name);
    if (n <= 0) throw new Error(name + ' لازم يكون أكبر من صفر');
    return n;
  }
  function angle(v, name) {
    var n = num(v, name);
    if (n < 0 || n >= 90) throw new Error(name + ' لازم تكون بين صفر وأقل من 90 درجة');
    return n;
  }
  function rad(d) { return d * Math.PI / 180; }
  function deg(r) { return r * 180 / Math.PI; }

  function indexFromSpeed(speed) {
    var v = positive(speed, 'السرعة في الوسط');
    if (v > C) throw new Error('السرعة في الوسط ما ينفعش تكون أكبر من سرعة الضوء في الفراغ');
    return C / v;
  }

  function indexFromDepth(realDepth, apparentDepth) {
    var r = positive(realDepth, 'العمق الحقيقي');
    var a = positive(apparentDepth, 'العمق الظاهري');
    if (a >= r) throw new Error('العمق الظاهري لازم يكون أقل من الحقيقي، وإلا مفيش انكسار للعين');
    return r / a;
  }

  // sin c = n2 / n1, and there is no critical angle when light goes from the less dense medium
  function criticalAngle(n1, n2) {
    var a = positive(n1, 'معامل انكسار الوسط الأول');
    var b = positive(n2, 'معامل انكسار الوسط الثاني');
    if (b >= a) {
      return {
        exists: false,
        n1: a,
        n2: b,
        angleDeg: null,
        message: 'مفيش زاوية حرجة: الضوء رايح من وسط أقل كثافة ضوئية إلى أكثر كثافة، فالشعاع يقترب من العمودي'
      };
    }
    var s = b / a;
    var c = deg(Math.asin(s));
    return {
      exists: true,
      n1: a,
      n2: b,
      sine: s,
      angleDeg: c,
      angleRad: rad(c),
      message: 'الزاوية الحرجة ' + c.toFixed(2) + ' درجة'
    };
  }

  // one ray at a boundary: the angle it leaves at, and whether it turns back
  function refract(opts) {
    var o = opts || {};
    var n1 = positive(o.n1, 'معامل انكسار الوسط الأول');
    var n2 = positive(o.n2, 'معامل انكسار الوسط الثاني');
    var inc = angle(o.incidenceDeg, 'زاوية السقوط');
    var s2 = n1 * Math.sin(rad(inc)) / n2;
    var critical = criticalAngle(n1, n2);
    var out = {
      n1: n1,
      n2: n2,
      incidenceDeg: inc,
      criticalAngleDeg: critical.angleDeg,
      sine: s2
    };
    if (Math.abs(s2) > 1) {
      out.totalInternalReflection = true;
      out.refractionDeg = null;
      out.deviationDeg = null;
      out.message = 'انعكاس كلي داخلي: الشعاع يرتد داخل الوسط ولا يخرج';
      return out;
    }
    var r = deg(Math.asin(s2));
    out.totalInternalReflection = false;
    out.refractionDeg = r;
    out.deviationDeg = Math.abs(inc - r);
    out.message = 'الشعاع يخرج بزاوية ' + r.toFixed(2) + ' درجة، والانحراف ' + out.deviationDeg.toFixed(2) + ' درجة';
    return out;
  }

  // the largest angle that still gets out of a fibre, from the core and the cladding
  function fibreAcceptance(coreN, claddingN) {
    var c = criticalAngle(coreN, claddingN);
    if (!c.exists) throw new Error('معامل انكسار القلب لازم يكون أكبر من الغلاف');
    return {
      criticalAngleDeg: c.angleDeg,
      message: 'أي شعاع يسقط على الحد الفاصل بزاوية أكبر من ' + c.angleDeg.toFixed(2) + ' درجة ينعكس كلياً داخل القلب'
    };
  }

  var api = {
    C: C,
    indexFromSpeed: indexFromSpeed,
    indexFromDepth: indexFromDepth,
    criticalAngle: criticalAngle,
    refract: refract,
    fibreAcceptance: fibreAcceptance
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.CriticalAngle = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);