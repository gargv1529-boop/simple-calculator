let display = document.getElementById('display');
let historyEl = document.getElementById('history');
let historyList = document.getElementById('historyList');
let currentInput = '0';
let operator = null;
let previousValue = null;
let shouldResetDisplay = false;
let calculationHistory = [];

function updateDisplay() {
    display.value = currentInput;
}

function updateHistory(text) {
    historyEl.textContent = text || '0';
}

function appendNumber(num) {
    if (num === '.' && currentInput.includes('.')) {
        return;
    }

    if (shouldResetDisplay) {
        currentInput = '';
        shouldResetDisplay = false;
    }

    currentInput = currentInput === '0' && num !== '.' ? num : currentInput + num;
    updateDisplay();
    updateHistory(currentInput);
}

function appendOperator(op) {
    if (currentInput === '' && previousValue === null) {
        return;
    }

    if (operator !== null && currentInput !== '') {
        calculate();
    }

    updateHistory(currentInput + ' ' + op);
    previousValue = currentInput;
    operator = op;
    currentInput = '';
    shouldResetDisplay = false;
}

function calculate() {
    if (operator === null || currentInput === '' || previousValue === null) {
        return;
    }

    let result;
    const prev = parseFloat(previousValue);
    const current = parseFloat(currentInput);

    switch (operator) {
        case '+':
            result = prev + current;
            break;
        case '-':
            result = prev - current;
            break;
        case '×':
            result = prev * current;
            break;
        case '÷':
            if (current === 0) {
                showError('Cannot divide by zero!');
                clearDisplay();
                return;
            }
            result = prev / current;
            break;
        case '%':
            result = prev % current;
            break;
        default:
            return;
    }

    result = Math.round(result * 100000000) / 100000000;

    const calculation = `${previousValue} ${operator} ${currentInput} = ${result}`;
    addToHistory(calculation);

    currentInput = result.toString();
    operator = null;
    previousValue = null;
    shouldResetDisplay = true;
    updateDisplay();
    updateHistory(result);
}

function clearDisplay() {
    currentInput = '0';
    operator = null;
    previousValue = null;
    shouldResetDisplay = false;
    updateDisplay();
    updateHistory('0');
}

function deleteLast() {
    if (currentInput.length > 1) {
        currentInput = currentInput.slice(0, -1);
    } else {
        currentInput = '0';
    }
    updateDisplay();
    updateHistory(currentInput);
}

function toggleSign() {
    const num = parseFloat(currentInput);
    currentInput = (num * -1).toString();
    updateDisplay();
    updateHistory(currentInput);
}

function appendFunction(func) {
    const num = parseFloat(currentInput);
    let result;

    switch (func) {
        case 'sqrt':
            if (num < 0) {
                showError('Cannot calculate square root of negative number!');
                return;
            }
            result = Math.sqrt(num);
            addToHistory(`√${num} = ${result}`);
            break;
        case 'square':
            result = num * num;
            addToHistory(`${num}² = ${result}`);
            break;
        case 'reciprocal':
            if (num === 0) {
                showError('Cannot divide by zero!');
                return;
            }
            result = 1 / num;
            addToHistory(`1/${num} = ${result}`);
            break;
        default:
            return;
    }

    result = Math.round(result * 100000000) / 100000000;
    currentInput = result.toString();
    shouldResetDisplay = true;
    updateDisplay();
    updateHistory(result);
}

function addToHistory(calculation) {
    calculationHistory.unshift(calculation);
    if (calculationHistory.length > 5) {
        calculationHistory.pop();
    }
    renderHistory();
}

function renderHistory() {
    historyList.innerHTML = calculationHistory.map(item => 
        `<div class="history-item">${item}</div>`
    ).join('');
}

function clearHistory() {
    calculationHistory = [];
    renderHistory();
}

function showError(message) {
    alert(message);
}

function toggleTheme() {
    document.body.classList.toggle('light-theme');
    localStorage.setItem('theme', document.body.classList.contains('light-theme') ? 'light' : 'dark');
}

document.addEventListener('DOMContentLoaded', () => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
        document.body.classList.add('light-theme');
    }
    
    document.addEventListener('keydown', (e) => {
        if (e.key >= '0' && e.key <= '9') appendNumber(e.key);
        if (e.key === '.') appendNumber('.');
        if (e.key === '+') appendOperator('+');
        if (e.key === '-') appendOperator('-');
        if (e.key === '*') appendOperator('×');
        if (e.key === '/') {
            e.preventDefault();
            appendOperator('÷');
        }
        if (e.key === 'Enter') {
            e.preventDefault();
            calculate();
        }
        if (e.key === 'Backspace') {
            e.preventDefault();
            deleteLast();
        }
        if (e.key === 'Escape') {
            clearDisplay();
        }
    });

    updateDisplay();
});
