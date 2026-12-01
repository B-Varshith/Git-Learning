(function () {
  "use strict";

  const STORAGE_KEY = "novacalc.history.v1";
  const MAX_HISTORY_ITEMS = 12;

  const calculator = new window.Calculator();
  const display = document.getElementById("display");
  const expression = document.getElementById("expression");
  const historyList = document.getElementById("history-list");
  const clearHistoryButton = document.getElementById("clear-history");
  const keys = Array.from(document.querySelectorAll(".key"));
  const flashTimers = new WeakMap();
  let history = loadHistory();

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
        case "equals": {
          const entry = calculator.equals();

          if (entry) {
            addHistory(entry);
          }
          break;
        }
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

  function loadHistory() {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);

      if (!stored) {
        return [];
      }

      const parsed = JSON.parse(stored);

      if (!Array.isArray(parsed)) {
        return [];
      }

      return parsed
        .filter(
          (entry) =>
            entry &&
            typeof entry.expression === "string" &&
            (typeof entry.result === "string" ||
              typeof entry.result === "number"),
        )
        .slice(0, MAX_HISTORY_ITEMS)
        .map((entry) => ({
          expression: entry.expression,
          result: String(entry.result),
          createdAt: Number.isFinite(entry.createdAt)
            ? entry.createdAt
            : Date.now(),
        }));
    } catch {
      return [];
    }
  }

  function saveHistory() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Storage can be unavailable in private or restricted browser contexts.
    }
  }

  function addHistory(entry) {
    history.unshift({
      expression: entry.expression,
      result: entry.result,
      createdAt: Date.now(),
    });
    history = history.slice(0, MAX_HISTORY_ITEMS);
    saveHistory();
    renderHistory();
  }

  function renderHistory() {
    const fragment = document.createDocumentFragment();

    if (history.length === 0) {
      const empty = document.createElement("li");
      const icon = document.createElement("span");
      const message = document.createElement("span");

      empty.className = "history__empty";
      icon.className = "history__empty-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = "∅";
      message.textContent = "Your calculations will appear here.";
      empty.append(icon, message);
      fragment.append(empty);
    } else {
      history.forEach((entry) => fragment.append(createHistoryItem(entry)));
    }

    historyList.replaceChildren(fragment);
    clearHistoryButton.disabled = history.length === 0;
  }

  function createHistoryItem(entry) {
    const item = document.createElement("li");
    const button = document.createElement("button");
    const heading = document.createElement("span");
    const expressionText = document.createElement("span");
    const timestamp = document.createElement("time");
    const result = document.createElement("span");
    const date = new Date(entry.createdAt);

    item.className = "history__item";
    button.className = "history__entry";
    button.type = "button";
    button.title = "Use this result";
    button.setAttribute(
      "aria-label",
      `Reuse result ${entry.result} from ${entry.expression}`,
    );
    heading.className = "history__entry-heading";
    expressionText.className = "history__expression";
    expressionText.textContent = entry.expression;
    timestamp.className = "history__time";
    timestamp.dateTime = date.toISOString();
    timestamp.title = date.toLocaleString();
    timestamp.textContent = date.toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    });
    result.className = "history__result";
    result.textContent = entry.result;

    button.addEventListener("click", () => {
      calculator.recall(entry.result);
      render();
    });

    heading.append(expressionText, timestamp);
    button.append(heading, result);
    item.append(button);

    return item;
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

  clearHistoryButton.addEventListener("click", () => {
    history = [];
    saveHistory();
    renderHistory();
  });

  window.addEventListener("keydown", handleKeyboard);

  renderHistory();
  render();
})();
