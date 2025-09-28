// Tip Calculator JavaScript
class TipCalculator {
    constructor() {
        this.billAmount = '';
        this.tipPercentage = '';
        this.numberOfPeople = '';
        this.roundingOption = 'nearest';
        this.selectedTipButton = null;
        this.result = null;
        this.errors = {};

        this.init();
    }

    init() {
        this.bindEvents();
        this.updateCalculateButton();
    }

    bindEvents() {
        // Input elements
        const billAmountInput = document.getElementById('billAmount');
        const tipPercentageInput = document.getElementById('tipPercentage');
        const numberOfPeopleInput = document.getElementById('numberOfPeople');
        const roundingSelect = document.getElementById('roundingOption');

        // Button elements
        const calculateBtn = document.getElementById('calculateBtn');
        const resetBtn = document.getElementById('resetBtn');
        const downloadBtn = document.getElementById('downloadBtn');
        const tipButtons = document.querySelectorAll('.tip-btn');

        // Input event listeners
        billAmountInput.addEventListener('input', (e) => this.handleBillAmountChange(e.target.value));
        tipPercentageInput.addEventListener('input', (e) => this.handleTipPercentageChange(e.target.value));
        numberOfPeopleInput.addEventListener('input', (e) => this.handleNumberOfPeopleChange(e.target.value));
        roundingSelect.addEventListener('change', (e) => this.handleRoundingChange(e.target.value));

        // Button event listeners
        calculateBtn.addEventListener('click', () => this.calculateTip());
        resetBtn.addEventListener('click', () => this.resetCalculator());
        downloadBtn.addEventListener('click', () => this.downloadPDF());

        // Tip shortcut buttons
        tipButtons.forEach(btn => {
            btn.addEventListener('click', () => this.handleTipShortcut(parseInt(btn.dataset.tip)));
        });

        // Real-time validation
        billAmountInput.addEventListener('blur', () => this.validateInput('billAmount'));
        tipPercentageInput.addEventListener('blur', () => this.validateInput('tipPercentage'));
        numberOfPeopleInput.addEventListener('blur', () => this.validateInput('numberOfPeople'));
    }

    handleBillAmountChange(value) {
        this.billAmount = value;
        this.clearError('billAmount');
        this.updateCalculateButton();
    }

    handleTipPercentageChange(value) {
        this.tipPercentage = value;
        this.clearError('tipPercentage');
        
        // Clear selected button if user types custom value
        if (value !== this.selectedTipButton?.toString()) {
            this.clearSelectedTipButton();
        }
        
        this.updateCalculateButton();
    }

    handleNumberOfPeopleChange(value) {
        this.numberOfPeople = value;
        this.clearError('numberOfPeople');
        this.updateCalculateButton();
    }

    handleRoundingChange(value) {
        this.roundingOption = value;
    }

    handleTipShortcut(percentage) {
        this.tipPercentage = percentage.toString();
        this.selectedTipButton = percentage;
        
        // Update input field
        document.getElementById('tipPercentage').value = percentage;
        
        // Update button states
        this.updateTipButtons();
        
        // Clear any existing tip percentage errors
        this.clearError('tipPercentage');
        this.updateCalculateButton();
    }

    updateTipButtons() {
        const tipButtons = document.querySelectorAll('.tip-btn');
        tipButtons.forEach(btn => {
            if (parseInt(btn.dataset.tip) === this.selectedTipButton) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    clearSelectedTipButton() {
        this.selectedTipButton = null;
        this.updateTipButtons();
    }

    validateInput(field) {
        const value = this[field];
        let isValid = true;
        let errorMessage = '';

        switch (field) {
            case 'billAmount':
                if (!value || isNaN(Number(value)) || Number(value) <= 0) {
                    isValid = false;
                    errorMessage = 'Bill amount must be greater than 0';
                }
                break;
            case 'tipPercentage':
                if (!value || isNaN(Number(value)) || Number(value) < 0) {
                    isValid = false;
                    errorMessage = 'Tip percentage must be 0 or greater';
                }
                break;
            case 'numberOfPeople':
                if (!value || isNaN(Number(value)) || Number(value) < 1 || !Number.isInteger(Number(value))) {
                    isValid = false;
                    errorMessage = 'Number of people must be at least 1';
                }
                break;
        }

        if (!isValid) {
            this.showError(field, errorMessage);
        } else {
            this.clearError(field);
        }

        return isValid;
    }

    validateAllInputs() {
        const fields = ['billAmount', 'tipPercentage', 'numberOfPeople'];
        let allValid = true;

        fields.forEach(field => {
            if (!this.validateInput(field)) {
                allValid = false;
            }
        });

        return allValid;
    }

    isFormValid() {
        return this.billAmount !== '' && 
               !isNaN(Number(this.billAmount)) && 
               Number(this.billAmount) > 0 &&
               this.tipPercentage !== '' && 
               !isNaN(Number(this.tipPercentage)) && 
               Number(this.tipPercentage) >= 0 &&
               this.numberOfPeople !== '' && 
               !isNaN(Number(this.numberOfPeople)) && 
               Number(this.numberOfPeople) >= 1 && 
               Number.isInteger(Number(this.numberOfPeople));
    }

    updateCalculateButton() {
        const calculateBtn = document.getElementById('calculateBtn');
        const isValid = this.isFormValid();
        
        calculateBtn.disabled = !isValid;
        
        if (isValid) {
            calculateBtn.style.background = 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)';
            calculateBtn.style.opacity = '1';
            calculateBtn.style.cursor = 'pointer';
        } else {
            calculateBtn.style.background = '#4b5563';
            calculateBtn.style.opacity = '0.5';
            calculateBtn.style.cursor = 'not-allowed';
        }
    }

    showError(field, message) {
        this.errors[field] = message;
        const errorElement = document.getElementById(`${field}Error`);
        const inputElement = document.getElementById(field);
        
        errorElement.textContent = message;
        errorElement.classList.add('show');
        inputElement.classList.add('error');
    }

    clearError(field) {
        if (this.errors[field]) {
            delete this.errors[field];
            const errorElement = document.getElementById(`${field}Error`);
            const inputElement = document.getElementById(field);
            
            errorElement.textContent = '';
            errorElement.classList.remove('show');
            inputElement.classList.remove('error');
        }
    }

    clearAllErrors() {
        const fields = ['billAmount', 'tipPercentage', 'numberOfPeople'];
        fields.forEach(field => this.clearError(field));
    }

    applyRounding(amount, option) {
        switch (option) {
            case 'up':
                return Math.ceil(amount * 100) / 100;
            case 'down':
                return Math.floor(amount * 100) / 100;
            case 'nearest':
            default:
                return Math.round(amount * 100) / 100;
        }
    }

    calculateTip() {
        if (!this.validateAllInputs()) return;

        const bill = Number(this.billAmount);
        const tip = Number(this.tipPercentage);
        const people = Number(this.numberOfPeople);

        const tipAmount = (bill * tip) / 100;
        const totalBill = bill + tipAmount;
        const perPersonRaw = totalBill / people;
        const perPerson = this.applyRounding(perPersonRaw, this.roundingOption);

        this.result = {
            tipAmount: Math.round(tipAmount * 100) / 100,
            totalBill: Math.round(totalBill * 100) / 100,
            perPerson
        };

        this.displayResults();
    }

    displayResults() {
        if (!this.result) return;

        const resultsContainer = document.getElementById('results');
        const tipAmountElement = document.getElementById('tipAmount');
        const totalBillElement = document.getElementById('totalBill');
        const perPersonElement = document.getElementById('perPerson');

        tipAmountElement.textContent = `$${this.result.tipAmount.toFixed(2)}`;
        totalBillElement.textContent = `$${this.result.totalBill.toFixed(2)}`;
        perPersonElement.textContent = `$${this.result.perPerson.toFixed(2)}`;

        resultsContainer.style.display = 'block';
    }

    resetCalculator() {
        // Reset all values
        this.billAmount = '';
        this.tipPercentage = '';
        this.numberOfPeople = '';
        this.roundingOption = 'nearest';
        this.selectedTipButton = null;
        this.result = null;
        this.errors = {};

        // Reset form elements
        document.getElementById('billAmount').value = '';
        document.getElementById('tipPercentage').value = '';
        document.getElementById('numberOfPeople').value = '';
        document.getElementById('roundingOption').value = 'nearest';

        // Clear errors and button states
        this.clearAllErrors();
        this.clearSelectedTipButton();
        this.updateCalculateButton();

        // Hide results
        document.getElementById('results').style.display = 'none';
    }

    downloadPDF() {
        if (!this.result) return;

        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        const currentDate = new Date().toLocaleDateString();
        
        // Set font and colors
        doc.setFontSize(20);
        doc.setTextColor(0, 0, 0);
        
        // Title
        doc.text('Tip Calculator Receipt', 20, 30);
        
        // Date
        doc.setFontSize(12);
        doc.text(`Date: ${currentDate}`, 20, 45);
        
        // Divider line
        doc.line(20, 50, 190, 50);
        
        // Input details
        doc.setFontSize(14);
        doc.text('Bill Details:', 20, 65);
        
        doc.setFontSize(12);
        doc.text(`Bill Amount: $${Number(this.billAmount).toFixed(2)}`, 30, 80);
        doc.text(`Tip Percentage: ${this.tipPercentage}%`, 30, 95);
        doc.text(`Number of People: ${this.numberOfPeople}`, 30, 110);
        doc.text(`Rounding Option: ${this.roundingOption.charAt(0).toUpperCase() + this.roundingOption.slice(1)}`, 30, 125);
        
        // Results
        doc.setFontSize(14);
        doc.text('Calculation Results:', 20, 145);
        
        doc.setFontSize(12);
        doc.text(`Tip Amount: $${this.result.tipAmount.toFixed(2)}`, 30, 160);
        doc.text(`Total Bill: $${this.result.totalBill.toFixed(2)}`, 30, 175);
        
        // Highlight per person amount
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.text(`Amount Per Person: $${this.result.perPerson.toFixed(2)}`, 30, 195);
        
        // Footer
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text('Generated by Tip Calculator App', 20, 270);
        
        // Save the PDF
        doc.save(`tip-calculation-${currentDate.replace(/\//g, '-')}.pdf`);
    }
}

// Initialize the calculator when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new TipCalculator();
});

// Add some additional utility functions for enhanced UX
document.addEventListener('DOMContentLoaded', () => {
    // Add loading animation to buttons when clicked
    const buttons = document.querySelectorAll('button');
    buttons.forEach(button => {
        button.addEventListener('click', function() {
            this.classList.add('loading');
            setTimeout(() => {
                this.classList.remove('loading');
            }, 300);
        });
    });

    // Add keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Enter key to calculate
        if (e.key === 'Enter' && !document.getElementById('calculateBtn').disabled) {
            document.getElementById('calculateBtn').click();
        }
        
        // Escape key to reset
        if (e.key === 'Escape') {
            document.getElementById('resetBtn').click();
        }
        
        // Number keys 1-4 for tip shortcuts
        if (['1', '2', '3', '4'].includes(e.key) && e.ctrlKey) {
            e.preventDefault();
            const tipValues = [5, 10, 15, 20];
            const tipButtons = document.querySelectorAll('.tip-btn');
            tipButtons[parseInt(e.key) - 1].click();
        }
    });

    // Add smooth scrolling to results when they appear
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            if (mutation.type === 'attributes' && mutation.attributeName === 'style') {
                const target = mutation.target;
                if (target.id === 'results' && target.style.display === 'block') {
                    target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                }
            }
        });
    });

    observer.observe(document.getElementById('results'), { attributes: true });
});
