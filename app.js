(function () {
  "use strict";

  const calculator = new window.Calculator();
  const display = document.getElementById("display");
  const expression = document.getElementById("expression");
  const keys = Array.from(document.querySelectorAll(".key"));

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
    key.addEventListener("click", () => handleKey(key));
  });

  render();
})();
