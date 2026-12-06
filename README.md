# NovaCalc

A modern, responsive calculator built with plain HTML, CSS, and JavaScript — no frameworks, no build step.

![HTML](https://img.shields.io/badge/HTML-5-e34f26?style=flat-square&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-3-1572b6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-f7df1e?style=flat-square&logo=javascript&logoColor=111)
![Tests](https://img.shields.io/badge/tests-26%20passing-d4ff72?style=flat-square)

NovaCalc pairs a large, readable display with keyboard-first input, a locally stored calculation history, and a theme that follows your system by default.

## Features

- **Four-function calculator** with decimals, percentages, sign toggling, and backspace
- **Keyboard support** for fast entry without reaching for the mouse
- **Memory controls** for adding, subtracting, recalling, and clearing a stored value
- **Copy to clipboard** so the displayed result is easy to reuse elsewhere
- **Calculation history** that persists in `localStorage`
- **Individual history cleanup** without losing the rest of the list
- **Reusable results** — click any history entry to bring it back
- **Light and dark themes** with a saved preference and automatic system-theme detection
- **Responsive layout** that stacks gracefully on small screens
- **Accessible controls** with semantic markup, focus styles, labels, and reduced-motion support
- **Zero dependencies** and a tested calculator engine

## Getting started

Open `index.html` directly in a browser, or serve the folder locally:

```bash
# Python 3
python -m http.server 8000

# or with Node.js
npx serve .
```

Then visit `http://localhost:8000`.

A local server is recommended if your browser restricts `localStorage` for files opened directly from disk.

## Quick tour

1. Enter numbers with the keypad or your keyboard.
2. Choose an operator, enter the second number, and press `Enter` or `=`.
3. Click any entry in the History panel to reuse its result in a new calculation.
4. Use the copy button in the display to copy the current result.
5. Use the button in the top-right corner to switch between light and dark themes.

## Memory

The memory strip above the keypad stores one value for quick reuse:

| Control | Action |
| --- | --- |
| `MC` | Clear the stored memory value |
| `MR` | Recall the memory value into the display |
| `M+` | Add the displayed value to memory |
| `M−` | Subtract the displayed value from memory |

The current memory value appears on the right side of the strip. Memory is kept while the page is open and is separate from calculation history and clearing the calculator.

## Copying results

Use the copy button in the top-left corner of the display to copy the current value to your clipboard. The button briefly switches to a checkmark and a confirmation toast appears at the bottom of the page. Clipboard access falls back to a hidden text field when the browser does not expose the async Clipboard API.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `0`–`9` | Enter digits |
| `.` | Decimal point |
| `+` `-` `*` `/` | Operators |
| `Enter` or `=` | Calculate |
| `Backspace` | Delete the last digit |
| `Escape` or `Delete` | Clear the calculation |
| `%` | Percent |
| `F9` | Toggle positive / negative |

## Calculation behavior

- Chained operations are evaluated immediately from left to right, like a standard pocket calculator.
- Input is limited to 12 digits, and results are normalized to reduce floating-point noise (`0.1 + 0.2` displays as `0.3`).
- Percentages adapt to the pending operation: `200 + 10%` calculates 10% of 200 before adding.
- Dividing by zero shows a clear error; type a new digit to start over.

| Example | Result |
| --- | --- |
| `128 + 64 =` | `192` |
| `7.5 * 4 =` | `30` |
| `200 - 10% =` | `180` |
| `5 / 0 =` | `Error` (cannot divide by zero) |

## History

Every completed calculation is saved with its expression, result, and timestamp. The newest entry appears first, and the list keeps the 12 most recent calculations.

- Click an entry to recall its result.
- Use the **×** button beside an entry to remove only that calculation.
- Use **Clear** to remove the entire history.
- History survives page reloads but never leaves your browser.

## Privacy

NovaCalc does not send calculation data anywhere. There are no analytics, tracking scripts, external fonts, or network requests from the app. History and theme preferences live entirely in your browser's local storage.

## Tests

The calculator engine is covered by the Node.js built-in test runner:

```bash
npm test
```

No installation is required (Node.js 18+). The suite covers arithmetic, decimals, floating-point cleanup, percentages, error handling, input limits, history recall, and more.

## Project structure

```text
.
├── index.html              # Page structure and calculator keypad
├── styles.css              # Themes, layout, and responsive styles
├── calculator.js           # Framework-free calculator engine
├── app.js                  # DOM wiring, keyboard input, history, and themes
├── favicon.svg             # App icon
└── tests/
    └── calculator.test.js  # Engine unit tests
```

## Development

This repository was built feature-by-feature, with a focused Git commit for each step. When changing calculator behavior:

1. Update `calculator.js`.
2. Add or adjust coverage in `tests/calculator.test.js`.
3. Run `npm test`.
4. Commit the code and tests together.
