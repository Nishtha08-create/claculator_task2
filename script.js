class Calculator {
    constructor(previousOperandTextElement, currentOperandTextElement) {
        this.previousOperandTextElement = previousOperandTextElement;
        this.currentOperandTextElement = currentOperandTextElement;
        this.clear();
        // Bind 'this' for keyboard handler and add listener
        this.keyboardInputHandler = this.keyboardInputHandler.bind(this); 
        document.addEventListener('keydown', this.keyboardInputHandler);
    }

    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
    }

    delete() {
        if (this.currentOperand === 'Error') {
            this.clear();
        } else {
            this.currentOperand = this.currentOperand.toString().slice(0, -1);
            if (this.currentOperand === '') this.currentOperand = '0'; // Ensure a '0' remains if all digits are deleted
        }
    }

    // Input Parsing: Handles number and decimal input
    appendNumber(number) {
        if (this.currentOperand === 'Error') {
            this.currentOperand = number.toString();
            return;
        }
        // Prevents multiple decimal points
        if (number === '.' && this.currentOperand.includes('.')) return;
        
        // Overwrite initial '0' unless it's a decimal
        if (this.currentOperand === '0' && number !== '.') {
            this.currentOperand = number.toString();
        } else {
            this.currentOperand = this.currentOperand.toString() + number.toString();
        }
    }

    chooseOperation(operation) {
        if (this.currentOperand === '0' && this.previousOperand === '') return;
        if (this.currentOperand === 'Error') return;

        if (this.previousOperand !== '') {
            this.compute(); // Calculate previous operation if one is pending
        }
        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.currentOperand = '0'; // Clear current operand for new input
    }

    // Event Listener on Equal Button triggers this function
    compute() {
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);

        if (isNaN(prev) || isNaN(current)) return;

        try {
            switch (this.operation) {
                case '+':
                    computation = prev + current;
                    break;
                case '-':
                    computation = prev - current;
                    break;
                case '*':
                    computation = prev * current;
                    break;
                case '÷':
                    // Error Handling for Division by Zero
                    if (current === 0) throw new Error("Division by Zero");
                    computation = prev / current;
                    break;
                default:
                    return;
            }
            // Rounding to handle potential floating point inaccuracies
            this.currentOperand = Math.round(computation * 10000000) / 10000000;
            this.operation = undefined;
            this.previousOperand = '';
        } catch (error) {
            // Error handling
            this.currentOperand = 'Error';
            this.previousOperand = '';
            this.operation = undefined;
        }
    }

    // Formats numbers with commas (e.g., 1,000,000)
    getDisplayNumber(number) {
        const stringNumber = number.toString();
        const integerDigits = parseFloat(stringNumber.split('.')[0]);
        const decimalDigits = stringNumber.split('.')[1];
        let integerDisplay;

        if (isNaN(integerDigits)) {
            integerDisplay = '';
        } else {
            // Use local string formatting for commas
            integerDisplay = integerDigits.toLocaleString('en', { maximumFractionDigits: 0 });
        }
        
        if (decimalDigits != null) {
            return `${integerDisplay}.${decimalDigits}`;
        } else {
            return integerDisplay;
        }
    }

    // DOM Manipulation: Updates the screen
    updateDisplay() {
        if (this.currentOperand === 'Error') {
            this.currentOperandTextElement.innerText = 'Error';
            this.previousOperandTextElement.innerText = '';
        } else {
            this.currentOperandTextElement.innerText = this.getDisplayNumber(this.currentOperand);
            if (this.operation != null && this.previousOperand !== '') {
                this.previousOperandTextElement.innerText =
                    `${this.getDisplayNumber(this.previousOperand)} ${this.operation}`;
            } else {
                this.previousOperandTextElement.innerText = '';
            }
        }
    }

    // Keyboard Input Handling (Handles keyboard events)
    keyboardInputHandler(e) {
        // Numbers
        if (e.key >= '0' && e.key <= '9') {
            this.appendNumber(e.key);
        // Decimal
        } else if (e.key === '.') {
            this.appendNumber('.');
        // Equals
        } else if (e.key === 'Enter' || e.key === '=') {
            this.compute();
        // Delete
        } else if (e.key === 'Backspace') {
            this.delete();
        // All Clear (Escape key)
        } else if (e.key === 'Escape') {
            this.clear();
        // Operations
        } else if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') {
            const op = (e.key === '/') ? '÷' : e.key; // Map '/' to '÷'
            this.chooseOperation(op);
        }
        this.updateDisplay();
    }
}


// --- DOM Selection and Initialization ---

const numberButtons = document.querySelectorAll('[data-number]');
const operationButtons = document.querySelectorAll('[data-operation]');
const equalsButton = document.querySelector('[data-equals]'); 
const deleteButton = document.querySelector('[data-delete]');
const allClearButton = document.querySelector('[data-all-clear]');
const previousOperandTextElement = document.querySelector('[data-previous-operand]');
const currentOperandTextElement = document.querySelector('[data-current-operand]');

const calculator = new Calculator(previousOperandTextElement, currentOperandTextElement);

// --- Event Listeners for Buttons ---

// Numbers
numberButtons.forEach(button => {
    button.addEventListener('click', () => {
        calculator.appendNumber(button.innerText);
        calculator.updateDisplay();
    });
});

// Operations
operationButtons.forEach(button => {
    button.addEventListener('click', () => {
        calculator.chooseOperation(button.innerText);
        calculator.updateDisplay();
    });
});

// Equals Button
equalsButton.addEventListener('click', () => {
    calculator.compute();
    calculator.updateDisplay();
});

// All Clear
allClearButton.addEventListener('click', () => {
    calculator.clear();
    calculator.updateDisplay();
});

// Delete
deleteButton.addEventListener('click', () => {
    calculator.delete();
    calculator.updateDisplay();
});