const test = require("node:test");
const assert = require("node:assert/strict");
const { Calculator, formatNumber, normalize } = require("../calculator.js");

/**
 * Press a sequence of calculator keys. Each character is a key, with a few
 * named actions for the controls that do not have a printable symbol.
 */
function press(calculator, sequence) {
  for (const key of sequence) {
    if (/\d/.test(key)) {
      calculator.inputDigit(key);
    } else if (key === ".") {
      calculator.inputDecimal();
    } else if ("+-*/".includes(key)) {
      calculator.chooseOperator(key);
    } else if (key === "=") {
      calculator.equals();
    } else if (key === "C") {
      calculator.clear();
    } else if (key === "<") {
      calculator.backspace();
    } else if (key === "%") {
      calculator.percent();
    } else if (key === "s") {
      calculator.toggleSign();
    } else {
      throw new Error(`Unknown key: ${key}`);
    }
  }
}

function stateFor(sequence) {
  const calculator = new Calculator();
  press(calculator, sequence);
  return calculator.getState();
}

test("starts with a clean display", () => {
  const state = new Calculator().getState();

  assert.equal(state.display, "0");
  assert.equal(state.expression, "Ready");
  assert.equal(state.operator, null);
});

test("adds two numbers", () => {
  const state = stateFor("12+30=");

  assert.equal(state.display, "42");
  assert.equal(state.expression, "12 + 30 =");
  assert.equal(state.justEvaluated, true);
});

test("subtracts, multiplies, and divides", () => {
  assert.equal(stateFor("9-4=").display, "5");
  assert.equal(stateFor("6*7=").display, "42");
  assert.equal(stateFor("81/9=").display, "9");
});

test("supports decimal input", () => {
  assert.equal(stateFor("1.5+2.25=").display, "3.75");
});

test("ignores a second decimal point", () => {
  assert.equal(stateFor("1..5").display, "1.5");
});

test("cleans up floating point noise", () => {
  assert.equal(stateFor("0.1+0.2=").display, "0.3");
  assert.equal(normalize(0.30000000000000004), 0.3);
});

test("evaluates chained operations left to right", () => {
  assert.equal(stateFor("7+8*2=").display, "30");
});

test("replaces the operator when one is pressed twice", () => {
  const calculator = new Calculator();
  press(calculator, "8+*2=");

  assert.equal(calculator.getState().display, "16");
  assert.equal(calculator.getState().expression, "8 × 2 =");
});

test("starts a new calculation after equals", () => {
  assert.equal(stateFor("2+2=9").display, "9");
});

test("continues calculating with the previous result", () => {
  assert.equal(stateFor("2+2=*3=").display, "12");
});

test("recalls a result from history", () => {
  const calculator = new Calculator();
  calculator.recall("42");

  assert.equal(calculator.getState().display, "42");

  calculator.inputDigit("7");
  assert.equal(calculator.getState().display, "7");

  calculator.recall("42");
  press(calculator, "+8=");
  assert.equal(calculator.getState().display, "50");
});

test("stores a value in memory and recalls it", () => {
  const calculator = new Calculator();
  press(calculator, "9");
  calculator.memoryAdd();
  calculator.clear();

  assert.equal(calculator.getState().display, "0");
  assert.equal(calculator.getState().memory, "9");
  assert.equal(calculator.getState().hasMemory, true);

  calculator.memoryRecall();
  press(calculator, "+3=");
  assert.equal(calculator.getState().display, "12");
});

test("adds and subtracts values in memory", () => {
  const calculator = new Calculator();
  press(calculator, "10");
  calculator.memoryAdd();
  calculator.clear();
  press(calculator, "3");
  calculator.memorySubtract();

  assert.equal(calculator.getState().memory, "7");
});

test("clearing memory does not change the displayed value", () => {
  const calculator = new Calculator();
  press(calculator, "15");
  calculator.memoryAdd();
  calculator.clearMemory();

  assert.equal(calculator.getState().memory, "0");
  assert.equal(calculator.getState().hasMemory, false);
  assert.equal(calculator.getState().display, "15");
});

test("supports negative values", () => {
  const calculator = new Calculator();
  press(calculator, "5s+2=");

  assert.equal(calculator.getState().display, "-3");
});

test("calculates a simple percentage", () => {
  assert.equal(stateFor("50%").display, "0.5");
});

test("calculates percentages relative to the left operand", () => {
  assert.equal(stateFor("200+10%=").display, "220");
  assert.equal(stateFor("200-10%=").display, "180");
  assert.equal(stateFor("200*10%=").display, "20");
});

test("deletes digits with backspace", () => {
  const calculator = new Calculator();
  press(calculator, "123<");

  assert.equal(calculator.getState().display, "12");
});

test("returns to zero when all digits are deleted", () => {
  assert.equal(stateFor("7<<").display, "0");
});

test("clears the current calculation", () => {
  const state = stateFor("99+1=C");

  assert.equal(state.display, "0");
  assert.equal(state.expression, "Ready");
});

test("reports division by zero", () => {
  const state = stateFor("10/0=");

  assert.equal(state.display, "Error");
  assert.equal(state.expression, "Cannot divide by zero");
  assert.equal(state.error, "Cannot divide by zero");
});

test("recovers after an error when typing a digit", () => {
  assert.equal(stateFor("10/0=5").display, "5");
});

test("equals does nothing without a pending operation", () => {
  const calculator = new Calculator();
  calculator.inputDigit("7");

  assert.equal(calculator.equals(), null);
  assert.equal(calculator.getState().display, "7");
});

test("limits number input to twelve digits", () => {
  assert.equal(stateFor("123456789012345").display, "123456789012");
});

test("formats very large results in exponential notation", () => {
  assert.equal(formatNumber(1.2e12), "1.2e+12");
});

test("rounds results to twelve significant digits", () => {
  assert.equal(normalize(1.23456789012345), 1.23456789012);
});
