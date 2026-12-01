(function () {
  "use strict";

  const calculator = new window.Calculator();
  const display = document.getElementById("display");
  const expression = document.getElementById("expression");
  const keys = Array.from(document.querySelectorAll(".key"));
  const flashTimers = new WeakMap();

  const keyboardMap = {
    0: '[data-digit="0"]',
    1: '[data-digit="1"]',
    2: '[data-digit="2"]',
    3: '[data-digit="3"]',
    4: '[data-digit="4"]',
    5: '[data-digit="5"]',
    6: '[data-digit="6"]',
    7: '[data-digit="7"]',
    8: '[data-digit="8"]',
    9: '[data-digit="9"]',
    ".": '[data-action="decimal"]',
    "+": '[data-operator="+"]',
    "-": '[data-operator="-"]',
    "*": '[data-operator="*"]',
    "/": '[data-operator="/"]',
    "%": '[data-action="percent"]',
    Enter: '[data-action="equals"]',
    "=": '[data-action="equals"]',
    Backspace: '[data-action="backspace"]',
    Escape: '[data-action="clear"]',
    Delete: '[data-action="clear"]',
    F9: '[data-action="sign"]',
  };

  function handleKey(button) {
    const { digit, operator, action } = button.dataset;

    if (digit !== undefined) {
      calculator.inputDigit(digit);
    } else if (operator) {
      calculator.chooseOperator(operator);
    } else {
      switch (action) {
        case "clear":
          calculator.clear();
          break;
        case "backspace":
          calculator.backspace();
          break;
        case "percent":
          calculator.percent();
          break;
        case "sign":
          calculator.toggleSign();
          break;
        case "decimal":
          calculator.inputDecimal();
          break;
        case "equals":
          calculator.equals();
          break;
        default:
          return;
      }
    }

    render();
  }

  function flash(button) {
    button.classList.add("is-pressed");
    window.clearTimeout(flashTimers.get(button));
    flashTimers.set(
      button,
      window.setTimeout(() => button.classList.remove("is-pressed"), 130),
    );
  }

  function handleKeyboard(event) {
    if (event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }

    const selector = keyboardMap[event.key];

    if (!selector) {
      return;
    }

    const focused = document.activeElement;
    const isButton = focused instanceof HTMLButtonElement;
    const nativeActivation = event.key === "Enter" || event.key === " ";

    if (isButton && nativeActivation) {
      return;
    }

    const button = document.querySelector(selector);

    if (!button) {
      return;
    }

    event.preventDefault();
    handleKey(button);
    flash(button);
  }

  function render() {
    const state = calculator.getState();
    const displayLength = state.display.length;

    display.textContent = state.display;
    display.classList.toggle("is-long", displayLength > 9);
    display.classList.toggle("is-very-long", displayLength > 14);
    expression.textContent = state.expression;

    keys.forEach((key) => {
      const isActive =
        key.dataset.operator === state.operator && state.operator !== null;
      key.classList.toggle("is-active", isActive);
    });
  }

  keys.forEach((key) => {
    key.addEventListener("click", (event) => {
      handleKey(key);

      // Keep global keyboard shortcuts predictable after a pointer click.
      // Keyboard activation should retain focus for accessibility.
      if (event.detail > 0) {
        key.blur();
      }
    });
  });

  window.addEventListener("keydown", handleKeyboard);

  render();
})();
