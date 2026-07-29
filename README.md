# 🔢 Precision Web Calculator

An interactive, secure, and precision-driven web calculator built with vanilla JavaScript, HTML5, and CSS3. 

Unlike traditional web calculators that rely on unsafe execution functions, this application features a custom mathematical parsing engine implementing the **Shunting-Yard algorithm** and **Reverse Polish Notation (RPN)** to evaluate expressions safely and accurately.

---

## ✨ Key Features

* 🔢 **Complete Arithmetic Engine:** Handles multi-step arithmetic, floating-point numbers, percentages, and sign toggles (`±`).
* 🧠 **Full Memory Registers:** Supports standard memory functions (`MC`, `MR`, `M+`, `M-`) with active state visual indicators.
* ⌨️ **Full Keyboard Binding:** Fully operable via physical keyboard hotkeys (`0-9`, `+`, `-`, `*`, `/`, `Enter`, `Backspace`, `Escape`) with active visual keypress feedback.
* ⚠️ **Smart Edge-Case Handling:** Intercepts division-by-zero attempts, prevents string overflow errors, and gracefully handles syntax anomalies.
* 💡 **Safe Execution Architecture:** Built without unsafe `eval()` functions, ensuring high application safety and protection against code injection.
* 🎯 **Precision Decimal Rounding:** Automatically resolves binary floating-point representation anomalies (e.g., $0.1 + 0.2 = 0.3$).

---

## 🛠️ Tech Stack

* **Frontend:** HTML5, CSS3 (CSS Variables, Flexbox, Grid)
* **Logic:** Vanilla JavaScript (ES6+ Object-Oriented Classes)
* **Algorithm:** Shunting-Yard Algorithm & RPN Stack Evaluator

---

## 📂 Project Structure

```text
├── index.html   # Main HTML structure and keypad layout
├── styles.css   # Dark-mode aesthetic styles and responsive layout
└── script.js    # Shunting-yard parsing engine & UI application controller
