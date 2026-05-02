let current = '0';
let previous = null;
let operator = null;
let waitingForOperand = false;
let history = [];
let expressionStr = '';

const resultEl = document.getElementById('result');
const expressionEl = document.getElementById('expression');
const historyList = document.getElementById('historyList');
const historyToggle = document.getElementById('historyToggle');
const historyPanel = document.getElementById('historyPanel');

function updateDisplay(val, expr) {
  const str = String(val);
  resultEl.textContent = str;
  resultEl.className = 'result' + (str.length > 10 ? ' small' : '');
  expressionEl.textContent = expr || '';
}

function flashResult() {
  resultEl.classList.add('flash');
  setTimeout(() => resultEl.classList.remove('flash'), 200);
}

function shakeDisplay() {
  const d = document.getElementById('display');
  d.classList.remove('shake');
  void d.offsetWidth;
  d.classList.add('shake');
}

function inputNum(val) {
  if (waitingForOperand) {
    current = val === '.' ? '0.' : val;
    waitingForOperand = false;
  } else {
    if (val === '.' && current.includes('.')) return;
    current = current === '0' && val !== '.' ? val : current + val;
  }
  updateDisplay(current, expressionStr);
}

function inputOp(op) {
  const num = parseFloat(current);
  if (operator && !waitingForOperand) {
    const result = calculate(parseFloat(previous), num, operator);
    if (result === null) return shakeDisplay();
    current = formatNum(result);
    expressionStr = current + ' ' + op;
  } else {
    expressionStr = current + ' ' + op;
  }
  previous = current;
  operator = op;
  waitingForOperand = true;
  updateDisplay(current, expressionStr);
}

function calculate(a, b, op) {
  if (op === '+') return a + b;
  if (op === '-') return a - b;
  if (op === 'x') return a * b;
  if (op === '/') return b === 0 ? null : a / b;
}

function doEquals() {
  if (!operator || previous === null) return;
  const a = parseFloat(previous);
  const b = parseFloat(current);
  const expr = previous + ' ' + operator + ' ' + current;
  const result = calculate(a, b, operator);
  if (result === null) { shakeDisplay(); return; }
  const formatted = formatNum(result);
  addHistory(expr, formatted);
  flashResult();
  current = formatted;
  expressionStr = expr + ' =';
  operator = null;
  previous = null;
  waitingForOperand = true;
  updateDisplay(current, expressionStr);
}

function formatNum(n) {
  if (isNaN(n) || !isFinite(n)) return 'Xato';
  const s = parseFloat(n.toPrecision(10));
  return String(s);
}

function clear() {
  current = '0';
  previous = null;
  operator = null;
  waitingForOperand = false;
  expressionStr = '';
  updateDisplay('0', '');
}

function toggleSign() {
  current = String(parseFloat(current) * -1);
  updateDisplay(current, expressionStr);
}

function percent() {
  current = formatNum(parseFloat(current) / 100);
  updateDisplay(current, expressionStr);
}

function addHistory(expr, result) {
  history.unshift({ expr, result });
  if (history.length > 20) history.pop();
  renderHistory();
}

function renderHistory() {
  if (history.length === 0) {
    historyList.innerHTML = '<div class="history-empty">Hali hisob yoq</div>';
    return;
  }
  historyList.innerHTML = history.map((h, i) =>
    '<div class="history-item" onclick="useHistory(' + i + ')">' +
    '<span>' + h.expr + '</span>' +
    '<span class="hist-result">' + h.result + '</span>' +
    '</div>'
  ).join('');
}

function useHistory(i) {
  current = history[i].result;
  waitingForOperand = false;
  expressionStr = '';
  updateDisplay(current, '');
}

historyToggle.addEventListener('click', function() {
  historyToggle.classList.toggle('open');
  historyPanel.classList.toggle('open');
});

document.querySelector('.buttons').addEventListener('click', function(e) {
  const btn = e.target.closest('.btn');
  if (!btn) return;
  const action = btn.dataset.action;
  const value = btn.dataset.value;
  if (action === 'num') inputNum(value);
  else if (action === 'op') inputOp(value);
  else if (action === 'equals') doEquals();
 else if (action === 'clear') clear();
  else if (action === 'sign') toggleSign();
  else if (action === 'percent') percent();
  else if (action === 'dot') inputNum('.');
});

document.addEventListener('keydown', function(e) {
  if ('0123456789'.includes(e.key)) inputNum(e.key);
  else if (e.key === '.') inputNum('.');
  else if (e.key === '+') inputOp('+');
  else if (e.key === '-') inputOp('-');
  else if (e.key === '*') inputOp('x');
  else if (e.key === '/') { e.preventDefault(); inputOp('/'); }
  else if (e.key === 'Enter') doEquals();
  else if (e.key === 'Escape') clear();
  else if (e.key === 'Backspace') {
    if (!waitingForOperand && current.length > 1) {
      current = current.slice(0, -1);
    } else {
      current = '0';
    }
    updateDisplay(current, expressionStr);
  }
});

updateDisplay('0', '');