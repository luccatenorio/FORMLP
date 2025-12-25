const WEBHOOK_URL = 'https://grupovip-n8n.fcr6i4.easypanel.host/webhook/7ffc11c4-8095-4f78-9e2f-d0213c055921';
let currentStep = 1;
const totalSteps = 4;

// Initialize form
document.addEventListener('DOMContentLoaded', () => {
    updateProgress();
    setupMasks();
});

// Navigation Functions
function nextStep(targetStep) {
    if (!validateStep(currentStep)) return;

    goToStep(targetStep);
}

function prevStep(targetStep) {
    goToStep(targetStep);
}

function goToStep(step) {
    // Hide all steps
    document.querySelectorAll('.form-step').forEach(el => {
        el.classList.remove('active');
    });

    // Show target step
    document.getElementById(`step-${step}`).classList.add('active');

    currentStep = step;
    updateProgress();
}

function updateProgress() {
    // Update progress bar width
    const progressBar = document.getElementById('progress-bar'); // The line
    const afterElement = document.querySelector('.progress-bar');

    // Calculate percentage based on (step-1) / (total-1)
    const percent = ((currentStep - 1) / (totalSteps - 1)) * 100;

    // We need to inject the width into the ::after css or just style the element itself if we restructure
    // Easier way with the current CSS structure:
    const styleElem = document.head.appendChild(document.createElement("style"));
    styleElem.innerHTML = `.progress-bar::after { width: ${percent}%; }`;

    // Update numbers
    document.querySelectorAll('.step').forEach(el => {
        const stepNum = parseInt(el.getAttribute('data-step'));
        if (stepNum <= currentStep) {
            el.classList.add('active');
        } else {
            el.classList.remove('active');
        }

        // Mark completed previous steps
        if (stepNum < currentStep) {
            el.classList.add('completed');
            el.innerHTML = '✓';
        } else {
            el.classList.remove('completed');
            el.innerHTML = stepNum;
        }
    });
}

// Validation
function validateStep(step) {
    const currentStepEl = document.getElementById(`step-${step}`);
    const requiredInputs = currentStepEl.querySelectorAll('[required]');
    let isValid = true;
    let firstError = null;

    requiredInputs.forEach(input => {
        if (!input.value.trim() || (input.type === 'radio' && !currentStepEl.querySelector(`input[name="${input.name}"]:checked`))) {
            isValid = false;
            highlightError(input);
            if (!firstError) firstError = input;
        } else {
            removeError(input);
        }

        // Specific checks
        if (input.id === 'whatsapp' && input.value.length < 14) {
            isValid = false;
            highlightError(input);
            if (!firstError) firstError = input;
        }
    });

    if (firstError) {
        firstError.focus();
        // Optional: Shake animation or toast
    }

    return isValid;
}

function highlightError(input) {
    if (input.type === 'radio') {
        const container = input.closest('.radio-options') || input.closest('.radio-group');
        container.style.border = '1px solid var(--error-color)';
        container.style.borderRadius = '8px';
        container.style.padding = '5px';
    } else {
        input.style.borderColor = 'var(--error-color)';
    }
}

function removeError(input) {
    if (input.type === 'radio') {
        const container = input.closest('.radio-options') || input.closest('.radio-group');
        container.style.border = 'none';
        container.style.padding = '0';
    } else {
        input.style.borderColor = 'var(--border-color)';
    }
}

// Masks
function setupMasks() {
    const phoneInput = document.getElementById('whatsapp');

    phoneInput.addEventListener('input', function (e) {
        let value = e.target.value.replace(/\D/g, '');

        if (value.length > 11) value = value.slice(0, 11);

        if (value.length > 10) {
            // (11) 9 9999-9999
            value = value.replace(/^(\d{2})(\d{1})(\d{4})(\d{4})$/, '($1) $2 $3-$4');
        } else if (value.length > 6) {
            // (11) 9999-9999
            value = value.replace(/^(\d{2})(\d{4})(\d{0,4})$/, '($1) $2-$3');
        } else if (value.length > 2) {
            // (11) 999...
            value = value.replace(/^(\d{2})(\d{0,5})$/, '($1) $2');
        } else {
            if (value.length > 0) value = `(${value}`;
        }

        e.target.value = value;
    });
}

// Submission
async function submitForm() {
    if (!validateStep(4)) return;

    const btn = document.getElementById('submit-btn');
    const originalText = btn.innerText;
    btn.innerText = 'Enviando...';
    btn.disabled = true;

    // Collect Data
    const formData = new FormData(document.getElementById('briefing-form'));
    const data = {};
    formData.forEach((value, key) => {
        if (key === 'whatsapp') {
            // Format: +55ddd9number
            const cleanNumber = value.replace(/\D/g, ''); // Removes all non-numeric chars
            data[key] = `+55${cleanNumber}`;
        } else {
            data[key] = value;
        }
    });

    try {
        const response = await fetch(WEBHOOK_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });

        if (response.ok) {
            showSuccess();
        } else {
            console.error('Submission failed', response.statusText);
            alert('Erro ao enviar. Tente novamente.');
            btn.innerText = originalText;
            btn.disabled = false;
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Erro de conexão. Verifique sua internet.');
        btn.innerText = originalText;
        btn.disabled = false;
    }
}

function showSuccess() {
    const form = document.getElementById('briefing-form');
    const successMsg = document.getElementById('success-message');

    successMsg.classList.remove('hidden');
    // Confetti or visual flair could go here
}
