# NovaCalc

A modern, responsive calculator built with plain HTML, CSS, and JavaScript — no frameworks, no build step.

![HTML](https://img.shields.io/badge/HTML-5-e34f26?style=flat-square&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-3-1572b6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-f7df1e?style=flat-square&logo=javascript&logoColor=111)
![Tests](https://img.shields.io/badge/tests-23%20passing-d4ff72?style=flat-square)

## Features

- **Four-function calculator** with decimals, percentages, sign toggling, and backspace
- **Keyboard support** for fast entry
- **Calculation history** that persists in `localStorage`
- **Reusable results** — click any history entry to bring it back
- **Light and dark themes** with a saved preference and automatic system-theme detection
- **Responsive layout** from small phones to desktop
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

## Tests

The calculator engine is covered by the Node.js built-in test runner:

```bash
npm test
```

No installation is required (Node.js 18+). The current suite covers arithmetic, decimals, floating-point cleanup, percentages, error handling, input limits, history recall, and more.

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

## Notes

- History is stored locally in the browser and is limited to the 12 most recent calculations.
- The theme follows the operating system by default until you choose one with the toggle.
- Chained operations are evaluated immediately from left to right, like a standard pocket calculator.
- This repository was built feature-by-feature, with a focused Git commit for each step.
