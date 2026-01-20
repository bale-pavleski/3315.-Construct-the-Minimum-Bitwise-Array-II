const NUM_BITS = 10;
const MAX_VALUE = Math.pow(2, NUM_BITS) - 1; // 1023

// Current interactive value
let interactiveValue = 0;
let referenceValue = null; // nums[i] value

// DOM Elements
const referenceInput = document.getElementById('reference-input');
const referenceBitsContainer = document.getElementById('reference-bits');
const interactiveBitsContainer = document.getElementById('interactive-bits');
const interactiveValueDisplay = document.getElementById('interactive-value');
const plusOneBitsContainer = document.getElementById('plus-one-bits');
const plusOneValueDisplay = document.getElementById('plus-one-value');
const orBitsContainer = document.getElementById('or-bits');
const orValueDisplay = document.getElementById('or-value');
const orSection = document.getElementById('or-section');
const clearReferenceBtn = document.getElementById('clear-reference');
const clearInteractiveBtn = document.getElementById('clear-interactive');

// Convert decimal to binary array (10 bits)
function decimalToBinaryArray(num) {
    const binary = [];
    for (let i = NUM_BITS - 1; i >= 0; i--) {
        binary.push((num >> i) & 1);
    }
    return binary;
}

// Convert binary array to decimal
function binaryArrayToDecimal(binaryArray) {
    let decimal = 0;
    for (let i = 0; i < binaryArray.length; i++) {
        decimal = decimal * 2 + binaryArray[i];
    }
    return decimal;
}

// Create bit squares for a container
function createBitSquares(container, binaryArray, interactive = false, toggleCallback = null) {
    container.innerHTML = '';
    
    binaryArray.forEach((bit, index) => {
        const square = document.createElement('div');
        square.className = `bit-square ${bit === 1 ? 'one' : 'zero'}`;
        square.textContent = bit;
        square.setAttribute('data-position', NUM_BITS - 1 - index);
        square.setAttribute('data-index', index);
        
        if (interactive && toggleCallback) {
            square.addEventListener('click', () => toggleCallback(index));
        }
        
        container.appendChild(square);
    });
}

// Toggle a bit at the given index for interactive section
function toggleBit(index) {
    const binaryArray = decimalToBinaryArray(interactiveValue);
    binaryArray[index] = binaryArray[index] === 0 ? 1 : 0;
    interactiveValue = binaryArrayToDecimal(binaryArray);
    
    updateInteractiveDisplay();
    updatePlusOneDisplay();
    updateOrDisplay();
}

// Toggle a bit for reference section
function toggleReferenceBit(index) {
    const currentValue = referenceValue || 0;
    const binaryArray = decimalToBinaryArray(currentValue);
    binaryArray[index] = binaryArray[index] === 0 ? 1 : 0;
    const newValue = binaryArrayToDecimal(binaryArray);
    
    referenceInput.value = newValue;
    updateReferenceDisplay(newValue);
}

// Update the interactive section display
function updateInteractiveDisplay() {
    const binaryArray = decimalToBinaryArray(interactiveValue);
    createBitSquares(interactiveBitsContainer, binaryArray, true, toggleBit);
    interactiveValueDisplay.textContent = interactiveValue;
}

// Update the +1 section display
function updatePlusOneDisplay() {
    const plusOneValue = (interactiveValue + 1) % (MAX_VALUE + 1); // Wrap around at 1024
    const binaryArray = decimalToBinaryArray(plusOneValue);
    createBitSquares(plusOneBitsContainer, binaryArray, false);
    plusOneValueDisplay.textContent = plusOneValue;
}

// Update the X | (X + 1) section display
function updateOrDisplay() {
    const plusOneValue = (interactiveValue + 1) % (MAX_VALUE + 1);
    const orValue = interactiveValue | plusOneValue;
    const binaryArray = decimalToBinaryArray(orValue);
    createBitSquares(orBitsContainer, binaryArray, false);
    orValueDisplay.textContent = orValue;
    
    // Check if matches reference value
    orSection.classList.remove('match', 'no-match');
    if (referenceValue !== null) {
        if (orValue === referenceValue) {
            orSection.classList.add('match');
        } else {
            orSection.classList.add('no-match');
        }
    }
}

// Update reference section display
function updateReferenceDisplay(value) {
    referenceValue = value;
    const binaryArray = decimalToBinaryArray(value);
    createBitSquares(referenceBitsContainer, binaryArray, true, toggleReferenceBit);
    updateOrDisplay(); // Re-check match status
}

// Initialize the displays
function init() {
    // Initialize reference with interactive bits
    updateReferenceDisplay(0);
    
    // Initialize interactive display
    updateInteractiveDisplay();
    
    // Initialize +1 display
    updatePlusOneDisplay();
    
    // Initialize OR display
    updateOrDisplay();
    
    // Set up reference input listener
    referenceInput.addEventListener('input', (e) => {
        let value = parseInt(e.target.value);
        
        if (isNaN(value) || e.target.value === '') {
            referenceValue = null;
            const emptyBinary = decimalToBinaryArray(0);
            createBitSquares(referenceBitsContainer, emptyBinary, false);
            orSection.classList.remove('match', 'no-match');
            return;
        }
        
        // Clamp value to valid range
        if (value < 0) value = 0;
        if (value > MAX_VALUE) value = MAX_VALUE;
        
        updateReferenceDisplay(value);
    });
    
    // Clear button for reference section
    clearReferenceBtn.addEventListener('click', () => {
        referenceInput.value = '';
        referenceValue = 0;
        updateReferenceDisplay(0);
    });
    
    // Clear button for interactive section
    clearInteractiveBtn.addEventListener('click', () => {
        interactiveValue = 0;
        updateInteractiveDisplay();
        updatePlusOneDisplay();
        updateOrDisplay();
    });
}

// Start the app
init();
