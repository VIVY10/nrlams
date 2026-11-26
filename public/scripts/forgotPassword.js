$(document).ready(function () {
    const $form          = $('#forgotPasswordForm');
    const $subtitle      = $('#subtitle')
    const $emailInput    = $('#emailFp');
    const $button        = $('#fpButton');
    const $btnText       = $button.find('.btn-text');
    const $spinner       = $button.find('.spinner-border');
    const $message       = $('#message');
    const $errorFeedback = $emailInput.next('.invalid-feedback');

    // ────────────────────────────────────────────────
    // Enable button only when email appears valid
    // ────────────────────────────────────────────────
    function validateEmail() {
        const email = $emailInput.val().trim();
        const isValid = 
            email.length >= 6 &&
            email.includes('@') &&
            email.includes('.') &&
            email.indexOf('@') > 0 &&
            !email.endsWith('.');

        $button.prop('disabled', !isValid);
    }

    $emailInput.on('input change paste', validateEmail);
    // Handle autofill / browser paste on load
    setTimeout(validateEmail, 150);

    // Hide success message when user starts typing again
    $emailInput.on('input', function () {
        if ($message.is(':visible')) {
            $message.hide();
            $form.css('display', 'flex'); // restore if hidden
        }
        $emailInput.removeClass('is-invalid');
    });

    // ────────────────────────────────────────────────
    // Form submission (using your original endpoint)
    // ────────────────────────────────────────────────
    $form.on('submit', function (e) {
        e.preventDefault();

        if ($button.prop('disabled')) return;

        // ── Loading state ───────────────────────────────
        $button.prop('disabled', true);
        $btnText.text('Sending...');
        $spinner.removeClass('d-none');
        $emailInput.removeClass('is-invalid');
        $errorFeedback.text(''); // clear previous error

        const email = $emailInput.val().trim();

        $.post('/api/passwords/forgot-password', { email: email })
            .done(function (resp) {
                // Success
                $message.show();
                $form.hide();           // Optional: fully hide form after success
                $subtitle.hide()
            })
            .fail(function (jqXHR) {
                // Handle different kinds of errors
                let errorMsg = 'There was an error processing your request. Please try again.';

                if (jqXHR.responseJSON && jqXHR.responseJSON.message) {
                    errorMsg = jqXHR.responseJSON.message;
                } else if (jqXHR.status === 429) {
                    errorMsg = 'Too many requests. Please wait a few minutes.';
                } else if (jqXHR.status >= 500) {
                    errorMsg = 'Server error. Please try again later.';
                }

                $errorFeedback.text(errorMsg);
                $emailInput.addClass('is-invalid');
            })
            .always(function () {
                // ── Reset button ────────────────────────────
                $button.prop('disabled', false);
                $btnText.text('Send Reset Link');
                $spinner.addClass('d-none');
            });
    });
});