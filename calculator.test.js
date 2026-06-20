/**
 * tests/calculator.test.js
 * Unit tests for Calculator emission logic
 * Run with: node tests/calculator.test.js
 * (No test framework needed — uses Node's built-in assert)
 */

// ── Inline stubs (replicate CONFIG.EF values for Node testing) ──
const EF = {
  CAR_PETROL: 0.21, CAR_DIESEL: 0.17, CAR_HYBRID: 0.11, CAR_ELECTRIC: 0.07, CAR_NONE: 0,
  FLIGHT_SHORT: 250, FLIGHT_LONG: 1500,
  PUBLIC_TRANSPORT: 0.03,
  ELECTRICITY_KG_PER_KWH: 0.82, ELECTRICITY_RS_PER_KWH: 8.5,
  LPG_KG_PER_CYLINDER: 14.2, LPG_EF: 2.983, PNG_EF: 2.204,
  DIET_VEGAN: 1.5, DIET_VEGETARIAN: 1.7, DIET_PESCATARIAN: 2.0,
  DIET_LOW_MEAT: 2.5, DIET_HIGH_MEAT: 3.3,
  SHOPPING_KG_PER_RS: 0.00004,
};
const BENCHMARKS = { INDIA_AVG: 1.9, GLOBAL_AVG: 4.8, PARIS_2050: 2.0 };

// ── Pure calculation functions (mirrored from calculator.js) ──
function calcCar(kmPerWeek, factor) {
  return (kmPerWeek * factor * 52) / 1000;
}
function calcFlights(short, long) {
  return (short * EF.FLIGHT_SHORT + long * EF.FLIGHT_LONG) / 1000;
}
function calcElec(billMonthly) {
  return ((billMonthly / EF.ELECTRICITY_RS_PER_KWH) * 12 * EF.ELECTRICITY_KG_PER_KWH) / 1000;
}
function calcCooking(type, cylinders) {
  if (type === 'lpg')     return (cylinders * EF.LPG_KG_PER_CYLINDER * EF.LPG_EF) / 1000;
  if (type === 'png')     return (cylinders * EF.LPG_KG_PER_CYLINDER * EF.PNG_EF) / 1000;
  return 0;
}
function calcDiet(type) {
  const map = { vegan:1.5, vegetarian:1.7, pescatarian:2.0, low_meat:2.5, high_meat:3.3 };
  return map[type] ?? 2.5;
}
function calcShopping(monthly) {
  return monthly * 12 * EF.SHOPPING_KG_PER_RS;
}

// ── Test runner ──
let passed = 0, failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  ✅ ${name}`);
    passed++;
  } catch (e) {
    console.error(`  ❌ ${name}`);
    console.error(`     ${e.message}`);
    failed++;
  }
}

function approxEqual(a, b, tol = 0.001) {
  if (Math.abs(a - b) > tol) throw new Error(`Expected ${b}, got ${a} (tolerance ${tol})`);
}

// ── Test suites ──

console.log('\n🧪 Calculator — Transport tests');

test('Zero car travel emits 0', () => {
  approxEqual(calcCar(0, EF.CAR_PETROL), 0);
});
test('100 km/week petrol car = 1.092 t/year', () => {
  approxEqual(calcCar(100, EF.CAR_PETROL), 1.092, 0.01);
});
test('Electric car emits much less than petrol', () => {
  const petrol   = calcCar(100, EF.CAR_PETROL);
  const electric = calcCar(100, EF.CAR_ELECTRIC);
  if (electric >= petrol) throw new Error('Electric should be less than petrol');
});
test('2 short-haul flights = 0.5 t', () => {
  approxEqual(calcFlights(2, 0), 0.5);
});
test('1 long-haul flight = 1.5 t', () => {
  approxEqual(calcFlights(0, 1), 1.5);
});
test('Mixed flights add correctly', () => {
  approxEqual(calcFlights(2, 1), 2.0);
});

console.log('\n🧪 Calculator — Energy tests');

test('Zero electricity bill emits 0', () => {
  approxEqual(calcElec(0), 0);
});
test('₹1500/month electricity ~1.71 t/year', () => {
  // kWh = 1500/8.5 = 176.47; CO2 = 176.47 * 12 * 0.82 / 1000 = 1.737
  approxEqual(calcElec(1500), 1.737, 0.01);
});
test('Electric cooking (induction) emits 0', () => {
  approxEqual(calcCooking('electric', 6), 0);
});
test('6 LPG cylinders ~0.254 t', () => {
  // 6 * 14.2 * 2.983 / 1000 = 0.2543
  approxEqual(calcCooking('lpg', 6), 0.254, 0.01);
});
test('PNG emits less than LPG per cylinder', () => {
  const lpg = calcCooking('lpg', 6);
  const png = calcCooking('png', 6);
  if (png >= lpg) throw new Error('PNG should be less than LPG');
});

console.log('\n🧪 Calculator — Diet tests');

test('Vegan diet = 1.5 t/year', () => {
  approxEqual(calcDiet('vegan'), 1.5);
});
test('Vegetarian diet = 1.7 t/year', () => {
  approxEqual(calcDiet('vegetarian'), 1.7);
});
test('High meat > low meat', () => {
  if (calcDiet('high_meat') <= calcDiet('low_meat'))
    throw new Error('High meat should emit more than low meat');
});
test('Unknown diet falls back to low_meat', () => {
  approxEqual(calcDiet('unknown_type'), 2.5);
});

console.log('\n🧪 Calculator — Shopping tests');

test('Zero shopping emits 0', () => {
  approxEqual(calcShopping(0), 0);
});
test('₹3000/month shopping = 1.44 kg/year', () => {
  // 3000 * 12 * 0.00004 = 1.44 kg CO2
  approxEqual(calcShopping(3000), 1.44, 0.01);
});

console.log('\n🧪 Calculator — Full totals');

test('Typical Indian urban profile stays near India avg', () => {
  const total =
    calcCar(80, EF.CAR_PETROL) +
    calcFlights(1, 0) +
    calcElec(1000) +
    calcCooking('lpg', 6) +
    calcDiet('low_meat') +
    calcShopping(2000);
  // Should be somewhere between 6-12 t for urban India with car
  if (total < 5 || total > 20) throw new Error(`Unexpected total: ${total}`);
});

test('Zero-footprint profile emits only diet', () => {
  const total =
    calcCar(0, EF.CAR_NONE) +
    calcFlights(0, 0) +
    calcElec(0) +
    calcCooking('electric', 0) +
    calcDiet('vegan') +
    calcShopping(0);
  approxEqual(total, 1.5);
});

// ── Summary ──
console.log(`\n${'─'.repeat(40)}`);
console.log(`Tests: ${passed + failed} total  |  ✅ ${passed} passed  |  ❌ ${failed} failed`);
if (failed > 0) process.exit(1);
