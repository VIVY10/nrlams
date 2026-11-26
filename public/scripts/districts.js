document.getElementById("dist-btn").addEventListener('click', async (e) => {
    e.preventDefault();

    try {
        const form = document.getElementById('district-registration-form');
        const formData = Object.fromEntries(new FormData(form).entries());

        const res = await fetch('/create-district', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData),
        });

        const data = await res.json();

        if (!res.ok) {
            alert('Please check your input and try again.')
            return;
        }

        alert('district saved successfully!')
        window.location.href = '/dashboard';

    } catch (err) {
        alert('An unexpected error occurred. Try again')
    }
});
