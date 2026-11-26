$(document).ready(function () {
    const provinceSelector = $('#province_id');
    const districtSelector = $('#district_id');
    // const zoneSelector = $('#zone_id');
    const formGuidance = $('#form-guidance');
    // const user_id = document.getElementById("user_id");

    const provinceWrapper = $('#province-wrapper');
    const districtWrapper = $('#district-wrapper');
    const zoneWrapper = $('#zone-wrapper');

    const enableField = (field) => field.prop('disabled', false);
    const showGuidance = (msg) => formGuidance.text(msg);

    const clearAndHideFields = () => {
        provinceSelector.val('');
        districtSelector.empty().append('<option selected disabled value="">Choose district</option>');
        provinceWrapper.hide();
        districtWrapper.hide();
        zoneWrapper.hide();
    };

    const loadProvinces = () => {
        provinceSelector.html('<option selected disabled value="">Loading provinces...</option>');
        $.get('/provinces', function (data) {
            const options = data.map(p => `<option value=${p.province_id}>${p.province_name}</option>`);
            provinceSelector.html('<option selected disabled value="">Choose province</option>' + options.join(''));
            enableField(provinceSelector);
        });
    };

    const loadDistricts = (provinceId) => {
        districtSelector.html('<option selected disabled value="">Loading...</option>');
        $.get(`/districtsByProvinceId/${provinceId}`, function (data) {
            const options = data.map(d => `<option value=${d.district_id}>${d.district_name}</option>`);
            districtSelector.html('<option selected disabled value="">Choose district</option>' + options.join(''));
            enableField(districtSelector);
            districtWrapper.show();
            zoneWrapper.hide();
        });
    };


    clearAndHideFields();
    showGuidance('');
    provinceSelector.off('change');
    districtSelector.off('change');
    loadProvinces();
    provinceWrapper.show();
    showGuidance('Select a province → district → Enter zone');

    provinceSelector.on('change', function () {
        const provinceId = $(this).val();
        loadDistricts(provinceId);
    });

    districtSelector.on('change', function () {
        const districtId = $(this).val();
        zoneWrapper.show();
    });
});


//register user function
document.getElementById('zone-btn').addEventListener('click', async (e) => {
    e.preventDefault();

    try {
        const form = document.getElementById('zone-registration-form');
        const formData = Object.fromEntries(new FormData(form).entries());

        const res = await fetch('/create-zone', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(formData),
        });

        const data = await res.json();

        if (!res.ok) {
          if (data.error) {
            alert('Please check your input and try again.')
            return;
          }
          throw new Error(data.message || 'Registration failed');
        }

        alert('Registration successful!')
          window.location.href = '/dashboard';
    } catch (err) {
        alert('An unexpected error occurred during registration.')
        window.location.href = '/create-zone';
    }
});

