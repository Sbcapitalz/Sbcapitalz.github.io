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
            const validatedFields = this.querySelectorAll('[required], input[type="email"]');
            
            // Reset previous error styles
            validatedFields.forEach(field => {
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

    // Reveal optional fields if a filled-in detail fails native validation.
    if (contactForm) {
        contactForm.addEventListener('invalid', function(e) {
            const details = e.target.closest('details');
            if (details) details.open = true;
        }, true);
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

    // Send asynchronously so network and service failures keep the visitor on the form.
    if (contactForm) {
        const submitButton = contactForm.querySelector('button[type="submit"]');
        const status = document.getElementById('form-send-status');
        const emailQuote = document.getElementById('email-quote');
        const copyQuote = document.getElementById('copy-quote');
        const copyStatus = document.getElementById('quote-copy-status');
        const copyFallback = document.getElementById('quote-copy-fallback');
        const copyText = document.getElementById('quote-copy-text');
        const originalLabel = submitButton.innerHTML;
        let sending = false;
        let confirmed = false;
        let activeController = null;

        const setStatus = (message, isError = false) => {
            status.textContent = message;
            status.classList.toggle('is-error', isError);
        };

        const restoreSubmit = () => {
            sending = false;
            confirmed = false;
            submitButton.innerHTML = originalLabel;
            submitButton.disabled = false;
            submitButton.removeAttribute('aria-busy');
        };

        // Create a readable email draft without storing or sending any data automatically.
        const quoteText = () => {
            const field = (name) => {
                const input = contactForm.elements.namedItem(name);
                if (!input || !input.value.trim()) return '';
                return input.tagName === 'SELECT'
                    ? input.options[input.selectedIndex].text
                    : input.value.trim();
            };
            const lines = ['Hei, haluaisin tarjouksen muutosta.', ''];
            const add = (label, name) => {
                const value = field(name);
                if (value) lines.push(label + ': ' + value);
            };
            add('Nimi', 'name');
            add('Puhelin', 'phone');
            add('Lähtökaupunki', 'current-city');
            add('Kohdekaupunki', 'new-city');
            add('Muuttopäivä', 'move-date');
            add('Sähköposti', 'email');
            for (const [prefix, title] of [['current', 'Lähtöasunto'], ['new', 'Kohdeasunto']]) {
                const detailFields = [['Asunnon tyyppi', 'type'], ['Osoite', 'address'],
                    ['Postinumero', 'postal'], ['Kerros', 'floor'], ['Neliöt', 'size'], ['Hissi', 'elevator']];
                if (detailFields.some(([, name]) => field(prefix + '-' + name))) {
                    lines.push('', title);
                    detailFields.forEach(([label, name]) => add(label, prefix + '-' + name));
                }
            }
            if (field('message')) {
                lines.push('');
                add('Lisätiedot', 'message');
            }
            return lines.join('\n');
        };

        const showCopyFallback = (text, message) => {
            copyText.value = text;
            copyFallback.hidden = false;
            copyStatus.textContent = message;
            copyText.focus();
            copyText.select();
        };

        const baseMailto = 'mailto:sbcapitaloy@gmail.com?subject='
            + encodeURIComponent('Tarjouspyyntö - Muuttopalvelu Lehto');

        // A mailto link opens a draft; it does not send an email on behalf of the visitor.
        emailQuote.addEventListener('click', function(e) {
            const text = quoteText();
            const mailto = baseMailto + '&body=' + encodeURIComponent(text.replace(/\n/g, '\r\n'));
            if (mailto.length > 1900) {
                // Very long mailto URLs can be truncated by mail clients. Let the visitor copy all details instead.
                e.preventDefault();
                showCopyFallback(text, 'Tarjouspyyntö on pitkä. Kopioi alla olevat tiedot ja avaa oma sähköpostisi lähetystä varten.');
                return;
            }
            this.href = mailto;
        });

        copyQuote.hidden = false;
        copyQuote.addEventListener('click', async function() {
            const text = quoteText();
            try {
                await navigator.clipboard.writeText(text);
                copyFallback.hidden = true;
                copyText.value = '';
                copyStatus.textContent = 'Lomaketiedot kopioitu. Liitä ne sähköpostiviestiisi.';
            } catch (error) {
                showCopyFallback(text, 'Automaattinen kopiointi ei onnistunut. Kopioi alla olevat tiedot ja liitä ne sähköpostiisi.');
            }
        });

        contactForm.addEventListener('submit', async function(e) {
            // The first listener has already performed custom validation.
            if (e.defaultPrevented) return;
            e.preventDefault();
            if (sending || confirmed) return;

            sending = true;
            submitButton.disabled = true;
            submitButton.setAttribute('aria-busy', 'true');
            submitButton.innerHTML = '<i class="fas fa-spinner loading" aria-hidden="true"></i> Lähetetään...';
            setStatus('Tarjouspyyntöä lähetetään. Odota hetki.');

            let timeout;
            try {
                const controller = new AbortController();
                activeController = controller;
                // Do not automatically retry: a timed-out request may already have reached the service.
                timeout = window.setTimeout(() => controller.abort(), 20000);
                const data = Object.fromEntries(new FormData(contactForm));
                // Keep _next in the HTML for normal form submissions; handle AJAX redirection locally.
                delete data._next;
                // Omit blank optional values from the submitted quote.
                for (const key of Object.keys(data)) {
                    if (!key.startsWith('_') && typeof data[key] === 'string' && !data[key].trim()) delete data[key];
                }
                const response = await fetch('https://formsubmit.co/ajax/sbcapitaloy@gmail.com', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                    body: JSON.stringify(data),
                    signal: controller.signal
                });

                if (!response.ok) throw new Error('FormSubmit HTTP error');
                const result = await response.json();
                if (result?.success !== true && result?.success !== 'true') {
                    throw new Error('FormSubmit did not confirm the submission');
                }

                confirmed = true;
                setStatus('Tarjouspyyntö vastaanotettu.');
                window.location.assign('/kiitos');
            } catch (error) {
                confirmed = false;
                setStatus(
                    'Emme saaneet vahvistusta lähetyksestä. Täyttämäsi tiedot ovat edelleen lomakkeella. '
                    + 'Voit ottaa yhteyttä sähköpostitse tai puhelimitse alla olevilla painikkeilla. '
                    + 'Jos yrität uudelleen, huomioi, että aiempi pyyntö on saattanut mennä perille.',
                    true
                );
                status.focus();
            } finally {
                window.clearTimeout(timeout);
                activeController = null;
                if (!confirmed) restoreSubmit();
            }
        });

        // Reset a completed or interrupted submission when returning via the browser history.
        window.addEventListener('pageshow', function(e) {
            if (!e.persisted) return;
            if (activeController) activeController.abort();
            else restoreSubmit();
        });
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
