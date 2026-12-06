(function (global) {
  "use strict";

  const MAX_INPUT_DIGITS = 12;
  const PRECISION = 12;

  const OPERATORS = {
    "+": (left, right) => left + right,
    "-": (left, right) => left - right,
    "*": (left, right) => left * right,
    "/": (left, right) => left / right,
  };

  const SYMBOLS = {
    "+": "+",
    "-": "−",
    "*": "×",
    "/": "÷",
  };

  /**
   * Round away binary floating-point noise while keeping useful precision.
   */
  function normalize(value) {
    if (!Number.isFinite(value)) {
      return value;
    }

    const rounded = Number.parseFloat(value.toPrecision(PRECISION));
    return Object.is(rounded, -0) ? 0 : rounded;
  }

  function formatNumber(value) {
    if (!Number.isFinite(value)) {
      return "Error";
    }

    const rounded = normalize(value);
    const magnitude = Math.abs(rounded);

    if (magnitude >= 1e12 || (magnitude > 0 && magnitude < 1e-9)) {
      return rounded.toExponential(6).replace(/\.?0+e/, "e");
    }

    return String(rounded);
  }

  function digitCount(value) {
    return value.replace(/[-.]/g, "").length;
  }

  class Calculator {
    constructor() {
      this.memory = 0;
      this.clear();
    }

    clear() {
      this.current = "0";
      this.previous = null;
      this.operator = null;
      this.overwrite = false;
      this.justEvaluated = false;
      this.error = null;
      this.lastExpression = "";
    }

    getExpression() {
      if (this.error) {
        return this.error;
      }

      if (this.lastExpression) {
        return this.lastExpression;
      }

      if (this.operator !== null && this.previous !== null) {
        return `${formatNumber(this.previous)} ${SYMBOLS[this.operator]}`;
      }

      return "Ready";
    }

    getState() {
      return {
        display: this.current,
        expression: this.getExpression(),
        operator: this.operator,
        waitingForOperand: this.overwrite && this.operator !== null,
        justEvaluated: this.justEvaluated,
        error: this.error,
        memory: formatNumber(this.memory),
        hasMemory: this.memory !== 0,
      };
    }

    inputDigit(digit) {
      if (!/^\d$/.test(String(digit))) {
        return;
      }

      if (this.error || this.justEvaluated) {
        this.clear();
      }

      if (this.overwrite) {
        this.current = digit;
        this.overwrite = false;
      } else if (this.current === "0") {
        this.current = digit;
      } else if (this.current === "-0") {
        this.current = `-${digit}`;
      } else if (digitCount(this.current) < MAX_INPUT_DIGITS) {
        this.current += digit;
      }

      this.lastExpression = "";
    }

    inputDecimal() {
      if (this.error || this.justEvaluated) {
        this.clear();
      }

      if (this.overwrite) {
        this.current = "0.";
        this.overwrite = false;
      } else if (!this.current.includes(".")) {
        this.current += ".";
      }

      this.lastExpression = "";
    }

    chooseOperator(operator) {
      if (!OPERATORS[operator] || this.error) {
        return;
      }

      const input = Number.parseFloat(this.current);

      if (this.operator !== null && !this.overwrite) {
        const outcome = this.calculate(this.previous, input, this.operator);

        if (outcome.error) {
          this.fail(outcome.error);
          return;
        }

        this.current = formatNumber(outcome.value);
      }

      this.previous = Number.parseFloat(this.current);
      this.operator = operator;
      this.overwrite = true;
      this.justEvaluated = false;
      this.lastExpression = "";
    }

    equals() {
      if (this.operator === null || this.previous === null || this.error) {
        return null;
      }

      const left = this.previous;
      const right = Number.parseFloat(this.current);
      const expression = `${formatNumber(left)} ${SYMBOLS[this.operator]} ${formatNumber(right)} =`;
      const outcome = this.calculate(left, right, this.operator);

      if (outcome.error) {
        this.fail(outcome.error);
        return null;
      }

      this.current = formatNumber(outcome.value);
      this.previous = null;
      this.operator = null;
      this.overwrite = true;
      this.justEvaluated = true;
      this.lastExpression = expression;

      return {
        expression,
        result: this.current,
      };
    }

    percent() {
      if (this.error) {
        return;
      }

      const value = Number.parseFloat(this.current);
      let percentage;

      if (this.operator !== null && this.previous !== null) {
        if (this.operator === "+" || this.operator === "-") {
          percentage = (this.previous * value) / 100;
        } else {
          percentage = value / 100;
        }
      } else {
        percentage = value / 100;
      }

      this.current = formatNumber(percentage);
      this.overwrite = true;
      this.justEvaluated = false;
      this.lastExpression = "";
    }

    toggleSign() {
      if (this.error) {
        return;
      }

      if (this.justEvaluated) {
        this.justEvaluated = false;
        this.lastExpression = "";
      }

      if (this.overwrite) {
        this.current = "-0";
        this.overwrite = false;
        return;
      }

      if (this.current === "0") {
        return;
      }

      this.current = this.current.startsWith("-")
        ? this.current.slice(1)
        : `-${this.current}`;
    }

    recall(value) {
      this.clear();
      this.current = String(value);
      this.overwrite = true;
      this.justEvaluated = true;
    }

    clearMemory() {
      this.memory = 0;
    }

    memoryRecall() {
      if (this.error) {
        this.clear();
      }

      this.current = formatNumber(this.memory);
      this.overwrite = true;
      this.justEvaluated = false;
      this.lastExpression = "";
    }

    memoryAdd() {
      this.updateMemory(1);
    }

    memorySubtract() {
      this.updateMemory(-1);
    }

    updateMemory(direction) {
      if (this.error) {
        return;
      }

      const value = this.memory + Number.parseFloat(this.current) * direction;
      const next = normalize(value);

      if (Number.isFinite(next)) {
        this.memory = next;
      }
    }

    backspace() {
      if (this.error || this.justEvaluated) {
        this.clear();
        return;
      }

      if (this.overwrite) {
        this.current = "0";
        this.overwrite = false;
        return;
      }

      this.current =
        this.current.length > 1 &&
        !(this.current.length === 2 && this.current.startsWith("-"))
          ? this.current.slice(0, -1)
          : "0";
      this.lastExpression = "";
    }

    calculate(left, right, operator) {
      if (operator === "/" && right === 0) {
        return { error: "Cannot divide by zero" };
      }

      const value = OPERATORS[operator](left, right);

      if (!Number.isFinite(value)) {
        return { error: "Result is out of range" };
      }

      return { value: normalize(value) };
    }

    fail(message) {
      this.current = "Error";
      this.previous = null;
      this.operator = null;
      this.overwrite = true;
      this.justEvaluated = true;
      this.error = message;
      this.lastExpression = "";
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { Calculator, formatNumber, normalize };
  }

  if (typeof window !== "undefined") {
    window.Calculator = Calculator;
  }
})(typeof window !== "undefined" ? window : globalThis);
