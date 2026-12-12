import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import A from '../lib.js';

const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const libSource = readFileSync(new URL('../lib.js', import.meta.url), 'utf8');

function close(actual, expected, tolerance, what) {
  assert.ok(Math.abs(actual - expected) <= Math.abs(expected) * tolerance,
    `${what}: expected about ${expected}, got ${actual}`);
}

test('the refractive index from the speed of light in the medium', () => {
  close(A.indexFromSpeed(2e8), 1.49896, 1e-4, 'two thirds of c');
  close(A.indexFromSpeed(A.C), 1, 1e-12, 'light in vacuum');
  close(A.indexFromSpeed(2.25e8), 1.33241, 1e-4, 'water from its speed');
  // apparent depth belongs to the optics calculator now, so the library carries no depth route
  assert.equal(A.indexFromDepth, undefined);
});

test('the critical angle where it exists', () => {
  const glass = A.criticalAngle(1.5, 1.0);
  assert.equal(glass.exists, true);
  close(glass.angleDeg, 41.8103, 1e-4, 'glass to air');
  close(glass.sine, 1 / 1.5, 1e-9, 'the sine is n2 over n1');
  const water = A.criticalAngle(1.333, 1.0);
  close(water.angleDeg, 48.6, 1e-2, 'water to air');
  const diamond = A.criticalAngle(2.42, 1.0);
  close(diamond.angleDeg, 24.41, 1e-3, 'diamond to air');
  assert.ok(diamond.angleDeg < glass.angleDeg, 'the denser the medium, the smaller the critical angle');
  assert.match(glass.message, /41.81/);
});

test('the boundary where there is no critical angle at all', () => {
  const air = A.criticalAngle(1.0, 1.5);
  assert.equal(air.exists, false);
  assert.equal(air.angleDeg, null);
  assert.match(air.message, /مفيش زاوية حرجة/);
  const same = A.criticalAngle(1.5, 1.5);
  assert.equal(same.exists, false, 'equal indices give no critical angle');
});

test('a ray that gets out, and the deviation it picks up', () => {
  const r = A.refract({ n1: 1.5, n2: 1.0, incidenceDeg: 30 });
  assert.equal(r.totalInternalReflection, false);
  close(r.refractionDeg, 48.5901, 1e-4, 'the angle it leaves at');
  close(r.deviationDeg, 18.5901, 1e-4, 'how far it bent');
  close(r.criticalAngleDeg, 41.8103, 1e-4, 'the critical angle is reported alongside');
  const into = A.refract({ n1: 1.0, n2: 1.5, incidenceDeg: 45 });
  close(into.refractionDeg, 28.1255, 1e-4, 'into the denser medium it bends towards the normal');
  assert.ok(into.refractionDeg < into.incidenceDeg);
  const straight = A.refract({ n1: 1.5, n2: 1.0, incidenceDeg: 0 });
  assert.equal(straight.refractionDeg, 0, 'a ray down the normal does not bend');
});

test('total internal reflection past the critical angle', () => {
  const r = A.refract({ n1: 1.5, n2: 1.0, incidenceDeg: 45 });
  assert.equal(r.totalInternalReflection, true);
  assert.equal(r.refractionDeg, null);
  assert.equal(r.deviationDeg, null);
  assert.match(r.message, /انعكاس كلي/);
  const critical = A.criticalAngle(1.5, 1.0).angleDeg;
  const just = A.refract({ n1: 1.5, n2: 1.0, incidenceDeg: critical });
  assert.equal(just.totalInternalReflection, false, 'right at the critical angle the ray still grazes out');
  close(just.refractionDeg, 90, 1e-6, 'and leaves along the boundary');
  // my first expectation here was 41.81 degrees by hand, which sits just under the true 41.8103 and
  // leaves at 89.80 rather than 90; the exact critical angle is what belongs in the test
  const below = A.refract({ n1: 1.5, n2: 1.0, incidenceDeg: 41.81 });
  assert.equal(below.totalInternalReflection, false);
  assert.ok(below.refractionDeg > 89.7 && below.refractionDeg < 90, 'just below the critical angle it is nearly grazing');
});

test('the angle a fibre accepts', () => {
  const f = A.fibreAcceptance(1.5, 1.45);
  close(f.criticalAngleDeg, 75.1636, 1e-4, 'core against cladding');
  assert.match(f.message, /75.16/);
  assert.throws(() => A.fibreAcceptance(1.45, 1.5), /أكبر من الغلاف/);
});

test('what the tool refuses instead of guessing', () => {
  assert.throws(() => A.indexFromSpeed(0), /أكبر من صفر/);
  assert.throws(() => A.indexFromSpeed(4e8), /أكبر من سرعة الضوء/);
  assert.throws(() => A.criticalAngle(0, 1), /أكبر من صفر/);
  assert.throws(() => A.criticalAngle('abc', 1), /لازم يكون رقم/);
  assert.throws(() => A.refract({ n1: 1.5, n2: 1.0, incidenceDeg: 90 }), /أقل من 90/);
  assert.throws(() => A.refract({ n1: 1.5, n2: 1.0, incidenceDeg: -5 }), /بين صفر/);
});

test('the library on its own with no module around it, and the page wired to it', () => {
  const sandbox = {};
  vm.runInNewContext(libSource, sandbox);
  assert.ok(sandbox.CriticalAngle, 'the global was not defined in a bare context');
  const bare = sandbox.CriticalAngle;
  close(bare.criticalAngle(1.5, 1).angleDeg, 41.8103, 1e-4, 'the same answer either way');
  assert.equal(bare.refract({ n1: 1.5, n2: 1, incidenceDeg: 45 }).totalInternalReflection, true);
  assert.equal(bare.C, A.C);

  assert.match(page, /src="lib\.js"/);
  assert.match(page, /Amer Karim/);
  assert.match(page, /window\.CriticalAngle/);
  assert.match(page, /class="ltr"/);
  assert.match(page, /unicode-bidi/);
  assert.match(page, /dir="rtl"/);
  const used = new Set();
  for (const m of page.matchAll(/\bA\.([A-Za-z]+)\(/g)) used.add(m[1]);
  assert.ok(used.size >= 3, 'the page barely calls the library');
  for (const name of used) {
    assert.equal(typeof A[name], 'function', `the page calls A.${name} and the library has no such function`);
  }
  for (const id of ['recapout', 'rayout', 'nouth', 'fibreout']) {
    assert.match(page, new RegExp('id="' + id + '"'), `the page has no ${id} box`);
  }
  // the narrowing Main asked for: the critical angle is a recap that points at the optics calculator,
  // and the apparent depth route is gone from the page
  assert.match(page, /https:\/\/amerkarim8\.github\.io\/Amer-Karim-Optics-Calculator\//);
  assert.doesNotMatch(page, /العمق الظاهري\s*<\/label>/);
  assert.doesNotMatch(page, /indexFromDepth/);
  assert.match(page, /id="recapout"/);
  // the unit always travels with its number inside the same left-to-right span
  const cells = [...page.matchAll(/ltr\(f\([^)]*\)( \+ ' [^']*')?\)/g)].map((m) => m[0]);
  assert.ok(cells.length >= 8, 'the page prints too few values');
  for (const cell of cells) {
    assert.doesNotMatch(cell, /ltr\(f\([^)]*\)\)\s*\+ '/, `a unit sits outside its span: ${cell}`);
  }
});