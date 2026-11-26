// /////////////////////////reset password////////////////////////////////////////////////
// document.getElementById('resetPasswordFormBtn').addEventListener('click', function (event){	
//     event.preventDefault();
// 	const form = $("#resetPasswordForm")[0];
// 	const formData = Object.fromEntries(new FormData(form).entries());

// 	var xmlhttp = new XMLHttpRequest();
// 	var url = "/resetPassword";
// 	xmlhttp.open("post", url, true);
// 	xmlhttp.setRequestHeader("Content-Type", "application/json;charset=UTF-8");
// 	xmlhttp.send(JSON.stringify(formData));
// 	xmlhttp.onreadystatechange = function(data){
// 	    if(this.readyState == 4 && this.status == 200){
          
//             alert(data.message)
// 	    }else if(this.readyState == 4 && this.status == 500){
        
//             alert(data.message)
//         }
// 	}
// });

$(document).ready(function () {
    const $form = $('#resetPasswordForm');
    const $pass1 = $('#password1');
    const $pass2 = $('#password2');
    const $btn = $('#rpBtn');
    const $btnText = $btn.find('.btn-text');
    const $spinner = $btn.find('.spinner-border');
    const $error = $('#clientError');

    // Validate passwords
    function validate() {
        const v1 = $pass1.val();
        const v2 = $pass2.val();

        const longEnough = v1.length >= 8;
        const match = v1 === v2 && v1 !== '';

        $pass1.toggleClass('is-invalid', !longEnough && v1 !== '');
        $pass2.toggleClass('is-invalid', !match && v2 !== '');

        if (!longEnough && v1 !== '') {
            $error.text('Password must be at least 8 characters.').addClass('show d-block');
        } else if (!match && v2 !== '') {
            $error.text('Passwords do not match.').addClass('show d-block');
        } else {
            $error.removeClass('show d-block').text('');
        }

        $btn.prop('disabled', !(longEnough && match));
    }

    $pass1.on('input', validate);
    $pass2.on('input', validate);

    // Loading on submit
    $form.on('submit', function () {
        if ($btn.prop('disabled')) return false;

        $btn.prop('disabled', true);
        $btnText.text('Resetting...');
        $spinner.removeClass('d-none');
    });

    // Toggle visibility
    $('.toggle-password').on('click', function () {
        const $input = $(this).prev('input');
        const type = $input.attr('type') === 'password' ? 'text' : 'password';
        $input.attr('type', type);
        $(this).find('i').toggleClass('bi-eye bi-eye-slash');
    });

    validate(); // Initial
});