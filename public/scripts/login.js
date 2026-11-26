// const form = document.getElementById('loginForm');

const form = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');
const submitBtn = form.querySelector('button');

let captchaRequired = false;

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginError.textContent = '';
  submitBtn.disabled = true;

  try {
    const payload = {
      email: form.email.value.trim(),
      password: form.password.value
    };

    // If CAPTCHA already required, do NOT submit yet
    if (captchaRequired) {
      grecaptcha.execute();
      submitBtn.disabled = false;
      return;
    }

    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await res.json();

    if (data.captchaRequired) {
      captchaRequired = true;
      grecaptcha.execute(); // 🔐 trigger invisible CAPTCHA
      submitBtn.disabled = false;
      return;
    }

    if (!res.ok) {
      loginError.textContent = data.message || 'Login failed';
      submitBtn.disabled = false;
      return;
    }

    // ✅ Login success
    window.location.href = '/api/dashboard/home';

  } catch (err) {
    loginError.textContent = 'Login error. Please try again.';
    submitBtn.disabled = false;
  }
});

// Called ONLY when Google completes CAPTCHA
window.onRecaptchaSuccess = async function (token) {
  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: form.email.value.trim(),
        password: form.password.value,
        'g-recaptcha-response': token
      })
    });

    const data = await res.json();

    if (!res.ok) {
      loginError.textContent = data.message || 'Login failed';
      return;
    }

    window.location.href = '/api/dashboard/home';

  } catch {
    loginError.textContent = 'Login error. Please try again.';
  }
};
