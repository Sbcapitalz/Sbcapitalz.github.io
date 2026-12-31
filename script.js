// Simple navigation and form functionality for Muuttopalvelu Lehto
document.addEventListener('DOMContentLoaded', function() {
    // Form validation
    const contactForm = document.getElementById('contact-form');
    const moveDateField = document.getElementById('move-date');
    const localDate = () => {
        const date = new Date();
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return [year, month, day].join('-');
    };
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            let valid = true;
            const requiredFields = this.querySelectorAll('[required]');
            
            // Reset previous error styles
            requiredFields.forEach(field => {
                field.style.borderColor = '';
                field.removeAttribute('aria-invalid');
                field.removeAttribute('aria-describedby');
                const errorMessage = field.parentNode.querySelector('.form-error');
                if (errorMessage) {
                    errorMessage.remove();
                }
            });
            
            // Validate each required field
            requiredFields.forEach(field => {
                if (!field.value.trim()) {
                    valid = false;
                    field.style.borderColor = 'red';
                    field.setAttribute('aria-invalid', 'true');
                    
                    // Add error message
                    const errorMessage = document.createElement('div');
                    errorMessage.className = 'form-error';
                    errorMessage.textContent = 'Tämä kenttä on pakollinen';
                    errorMessage.id = field.id + '-error';
                    field.setAttribute('aria-describedby', errorMessage.id);
                    field.parentNode.appendChild(errorMessage);
                }
            });
            
            // Validate email format
            const emailField = document.getElementById('email');
            if (emailField && emailField.value.trim()) {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(emailField.value)) {
                    valid = false;
                    emailField.style.borderColor = 'red';
                    emailField.setAttribute('aria-invalid', 'true');
                    
                    const errorMessage = document.createElement('div');
                    errorMessage.className = 'form-error';
                    errorMessage.textContent = 'Syötä kelvollinen sähköpostiosoite';
                    errorMessage.id = emailField.id + '-error';
                    emailField.setAttribute('aria-describedby', errorMessage.id);
                    emailField.parentNode.appendChild(errorMessage);
                }
            }
            
            // Validate phone number (basic validation)
            const phoneField = document.getElementById('phone');
            if (phoneField && phoneField.value.trim()) {
                const phoneRegex = /^[\+]?[0-9\s\-\(\)]+$/;
                if (!phoneRegex.test(phoneField.value) || !/\d/.test(phoneField.value)) {
                    valid = false;
                    phoneField.style.borderColor = 'red';
                    phoneField.setAttribute('aria-invalid', 'true');
                    
                    const errorMessage = document.createElement('div');
                    errorMessage.className = 'form-error';
                    errorMessage.textContent = 'Syötä kelvollinen puhelinnumero';
                    errorMessage.id = phoneField.id + '-error';
                    phoneField.setAttribute('aria-describedby', errorMessage.id);
                    phoneField.parentNode.appendChild(errorMessage);
                }
            }
            
            if (moveDateField && moveDateField.value && moveDateField.value < localDate()) {
                valid = false;
                moveDateField.min = localDate();
                moveDateField.reportValidity();
            }

            if (!valid) {
                e.preventDefault();
                
                // Scroll to first error
                const firstError = this.querySelector('[style*="border-color: red"]');
                if (firstError) {
                    firstError.scrollIntoView({
                        behavior: 'smooth',
                        block: 'center'
                    });
                    firstError.focus();
                }
            }
        });
    }

    // Date validation uses the visitor's local calendar date.
    if (moveDateField) {
        const refreshMinimumDate = () => { moveDateField.min = localDate(); };
        refreshMinimumDate();
        moveDateField.addEventListener('focus', refreshMinimumDate);
        window.addEventListener('pageshow', refreshMinimumDate);
    }

    // Real-time input validation
    const formInputs = document.querySelectorAll('#contact-form input, #contact-form select, #contact-form textarea');
    formInputs.forEach(input => {
        input.addEventListener('input', function() {
            // Remove error styling when user starts typing
            if (this.style.borderColor === 'red') {
                this.style.borderColor = '';
                this.removeAttribute('aria-invalid');
                this.removeAttribute('aria-describedby');
                const errorMessage = this.parentNode.querySelector('.form-error');
                if (errorMessage) {
                    errorMessage.remove();
                }
            }
        });
        
        input.addEventListener('blur', function() {
            // Validate on blur
            if (this.hasAttribute('required') && !this.value.trim()) {
                this.style.borderColor = 'red';
            }
        });
    });

    // Disable the button only when validation permits the submission.
    if (contactForm) {
        const submitButton = contactForm.querySelector('button[type="submit"]');
        if (submitButton) {
            const originalLabel = submitButton.innerHTML;
            contactForm.addEventListener('submit', function(e) {
                if (e.defaultPrevented) return;
                if (submitButton.disabled) {
                    e.preventDefault();
                    return;
                }
                submitButton.innerHTML = '<i class="fas fa-spinner loading" aria-hidden="true"></i> Lähetetään...';
                submitButton.disabled = true;
            });
            // Restore the button if the browser returns to the form.
            window.addEventListener('pageshow', function() {
                submitButton.innerHTML = originalLabel;
                submitButton.disabled = false;
            });
        }
    }

    const currentYearElement = document.getElementById('current-year');
    if (currentYearElement) {
        currentYearElement.textContent = new Date().getFullYear();
    }

    console.log('Muuttopalvelu Lehto - Sivusto ladattu onnistuneesti');
});

// Handle page load and ready state
window.addEventListener('load', function() {
    // Page is fully loaded
    document.body.classList.add('loaded');
});

// Error handling for images
document.addEventListener('error', function(e) {
    if (e.target.tagName === 'IMG') {
        console.warn('Kuvaa ei voitu ladata:', e.target.src);
        // Voit lisätä placeholder-kuvan tähän tarvittaessa
        // e.target.src = '/images/placeholder.jpg';
    }
}, true);
