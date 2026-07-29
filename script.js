/**
 * Safe Custom Tokenizer + Shunting-Yard Operator Precedence Parser
 * Evaluates math expressions accurately without eval()
 */
class PrecisionEngine {
  static tokenize(expression) {
    const tokens = [];
    let i = 0;

    while (i < expression.length) {
      const char = expression[i];

      if (/\s/.test(char)) {
        i++;
        continue;
      }

      if (/[0-9.]/.test(char)) {
        let numStr = '';
        while (i < expression.length && /[0-9.]/.test(expression[i])) {
          numStr += expression[i];
          i++;
        }
        if ((numStr.match(/\./g) || []).length > 1) {
          throw new Error('Invalid decimal format');
        }
        tokens.push({ type: 'NUMBER', value: parseFloat(numStr) });
        continue;
      }

      if (['+', '-', '*', '/', '%'].includes(char)) {
        tokens.push({ type: 'OPERATOR', value: char });
        i++;
        continue;
      }

      throw new Error(`Unexpected character: ${char}`);
    }
    return tokens;
  }

  static evaluate(expression) {
    if (!expression.trim()) return 0;
    const tokens = this.tokenize(expression);
    if (tokens.length === 0) return 0;

    const processed = [];
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      const prev = processed[processed.length - 1];

      if (token.type === 'OPERATOR' && (token.value === '-' || token.value === '+')) {
        if (!prev || prev.type === 'OPERATOR') {
          if (token.value === '-') {
            if (i + 1 < tokens.length && tokens[i + 1].type === 'NUMBER') {
              tokens[i + 1].value = -tokens[i + 1].value;
              continue;
            }
          } else {
            continue;
          }
        }
      }
      processed.push(token);
    }

    const outputQueue = [];
    const operatorStack = [];
    const precedence = { '+': 1, '-': 1, '*': 2, '/': 2, '%': 2 };

    for (const token of processed) {
      if (token.type === 'NUMBER') {
        outputQueue.push(token);
      } else if (token.type === 'OPERATOR') {
        while (
          operatorStack.length > 0 &&
          operatorStack[operatorStack.length - 1].type === 'OPERATOR' &&
          precedence[operatorStack[operatorStack.length - 1].value] >= precedence[token.value]
        ) {
          outputQueue.push(operatorStack.pop());
        }
        operatorStack.push(token);
      }
    }

    while (operatorStack.length > 0) {
      outputQueue.push(operatorStack.pop());
    }

    const evalStack = [];
    for (const token of outputQueue) {
      if (token.type === 'NUMBER') {
        evalStack.push(token.value);
      } else if (token.type === 'OPERATOR') {
        if (evalStack.length < 2) throw new Error('Syntax anomaly');
        const b = evalStack.pop();
        const a = evalStack.pop();
        let result;

        switch (token.value) {
          case '+': result = a + b; break;
          case '-': result = a - b; break;
          case '*': result = a * b; break;
          case '/':
            if (b === 0) throw new Error('Cannot divide by zero');
            result = a / b;
            break;
          case '%': result = a % b; break;
        }
        evalStack.push(result);
      }
    }

    if (evalStack.length !== 1) throw new Error('Invalid expression');
    return this.roundPrecision(evalStack[0]);
  }

  static roundPrecision(val) {
    if (typeof val !== 'number' || isNaN(val)) throw new Error('Invalid calculation');
    return Math.round((val + Number.EPSILON) * 1e12) / 1e12;
  }
}

/**
 * Controller class handling state, layout updates, and physical hotkeys
 */
class CalculatorApp {
  constructor() {
    this.exprDisplay = document.getElementById('expr-display');
    this.mainDisplay = document.getElementById('main-display');
    this.memBadge = document.getElementById('mem-badge');

    this.expression = '';
    this.currentInput = '0';
    this.memory = 0;
    this.isEvaluated = false;
    this.hasError = false;

    this.initEventListeners();
  }

  updateDisplay() {
    if (this.hasError) return;

    this.exprDisplay.textContent = this.expression;
    this.mainDisplay.textContent = this.currentInput.length > 12 
      ? Number(this.currentInput).toExponential(5) 
      : this.currentInput;

    if (this.memory !== 0) {
      this.memBadge.classList.add('active');
    } else {
      this.memBadge.classList.remove('active');
    }
  }

  showError(msg) {
    this.hasError = true;
    this.exprDisplay.textContent = '';
    this.mainDisplay.textContent = msg;
  }

  clearAll() {
    this.expression = '';
    this.currentInput = '0';
    this.isEvaluated = false;
    this.hasError = false;
    this.updateDisplay();
  }

  appendDigit(digit) {
    if (this.hasError) this.clearAll();

    if (this.isEvaluated) {
      this.currentInput = digit === '.' ? '0.' : digit;
      this.expression = '';
      this.isEvaluated = false;
    } else {
      if (digit === '.' && this.currentInput.includes('.')) return;
      if (this.currentInput === '0' && digit !== '.') {
        this.currentInput = digit;
      } else {
        this.currentInput += digit;
      }
    }
    this.updateDisplay();
  }

  appendOperator(op) {
    if (this.hasError) this.clearAll();

    if (this.isEvaluated) {
      this.expression = `${this.currentInput} ${op} `;
      this.isEvaluated = false;
    } else {
      this.expression += `${this.currentInput} ${op} `;
    }
    this.currentInput = '0';
    this.updateDisplay();
  }

  executeEquals() {
    if (this.hasError || this.isEvaluated) return;

    const fullExpression = this.expression + this.currentInput;
    try {
      const result = PrecisionEngine.evaluate(fullExpression);
      this.exprDisplay.textContent = `${fullExpression} =`;
      this.currentInput = String(result);
      this.expression = '';
      this.isEvaluated = true;
      this.mainDisplay.textContent = this.currentInput;
    } catch (err) {
      this.showError(err.message);
    }
  }

  handleBackspace() {
    if (this.hasError || this.isEvaluated) {
      this.clearAll();
      return;
    }
    if (this.currentInput.length > 1) {
      this.currentInput = this.currentInput.slice(0, -1);
    } else {
      this.currentInput = '0';
    }
    this.updateDisplay();
  }

  toggleSign() {
    if (this.hasError || this.currentInput === '0') return;
    this.currentInput = String(-parseFloat(this.currentInput));
    this.updateDisplay();
  }

  handlePercent() {
    if (this.hasError) return;
    const val = parseFloat(this.currentInput);
    this.currentInput = String(PrecisionEngine.roundPrecision(val / 100));
    this.updateDisplay();
  }

  handleMemory(action) {
    if (this.hasError) return;
    const currentVal = parseFloat(this.currentInput) || 0;

    switch (action) {
      case 'mc':
        this.memory = 0;
        break;
      case 'mr':
        this.currentInput = String(this.memory);
        break;
      case 'm-plus':
        this.memory = PrecisionEngine.roundPrecision(this.memory + currentVal);
        break;
      case 'm-minus':
        this.memory = PrecisionEngine.roundPrecision(this.memory - currentVal);
        break;
    }
    this.updateDisplay();
  }

  initEventListeners() {
    document.querySelector('.keypad').addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;

      const val = btn.dataset.val;
      const action = btn.dataset.action;

      if (val !== undefined) {
        if (btn.classList.contains('btn-op')) {
          this.appendOperator(val);
        } else {
          this.appendDigit(val);
        }
      } else if (action) {
        switch (action) {
          case 'clear': this.clearAll(); break;
          case 'equals': this.executeEquals(); break;
          case 'backspace': this.handleBackspace(); break;
          case 'negate': this.toggleSign(); break;
          case 'percent': this.handlePercent(); break;
          default:
            if (action.startsWith('m')) this.handleMemory(action);
        }
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.key >= '0' && e.key <= '9') this.appendDigit(e.key);
      if (e.key === '.') this.appendDigit('.');
      if (['+', '-', '*', '/'].includes(e.key)) this.appendOperator(e.key);
      if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); this.executeEquals(); }
      if (e.key === 'Backspace') this.handleBackspace();
      if (e.key === 'Escape') this.clearAll();
      if (e.key === '%') this.handlePercent();

      const matchedBtn = document.querySelector(`button[data-key="${e.key}"]`);
      if (matchedBtn) {
        matchedBtn.classList.add('pressed');
        setTimeout(() => matchedBtn.classList.remove('pressed'), 150);
      }
    });
  }
}

document.addEventListener('DOMContentLoaded', () => new CalculatorApp());
