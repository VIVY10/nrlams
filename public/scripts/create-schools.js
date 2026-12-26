$(document).ready(function () {
    const provinceSelector = $('#province_id');
    const districtSelector = $('#district_id');
    const zoneSelector = $('#zone_id');
    // const schoolSelector = $('#school_id');
    // const schoolCodeSelector = $('#school_code');
    const formGuidance = $('#form-guidance');
    // const user_id = document.getElementById("user_id");

    const provinceWrapper = $('#province-wrapper');
    const districtWrapper = $('#district-wrapper');
    const zoneWrapper = $('#zone-wrapper');
    const schoolWrapper = $('#school-wrapper');
    const schoolCodeWrapper = $('#school-code-wrapper');

    const enableField = (field) => field.prop('disabled', false);
    const showGuidance = (msg) => formGuidance.text(msg);

    const clearAndHideFields = () => {
        provinceSelector.val('');
        districtSelector.empty().append('<option selected disabled value="">Choose district</option>');
        zoneSelector.empty().append('<option selected disabled value="">Choose zone</option>');
        provinceWrapper.hide();
        districtWrapper.hide();
        zoneWrapper.hide();
        schoolWrapper.hide();
        schoolCodeWrapper.hide();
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
            //   schoolWrapper.hide();
        });
    };

      const loadZones = (districtId) => {
        // schoolSelector.html('<option selected disabled value="">Loading...</option>');
        $.get(`/getZonesByDistrictId/${districtId}`, function (data) {
          const options = data.map(z => `<option value=${z.zone_id}>${z.zone_name}</option>`);
          zoneSelector.html('<option selected disabled value="">Choose school</option>' + options.join(''));
          enableField(zoneSelector);
          zoneWrapper.show();
          schoolWrapper.hide()
          schoolCodeWrapper.hide()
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
        loadZones(districtId)
        zoneWrapper.show();
    });

      zoneSelector.on('change', function () {
        const zoneId = $(this).val();
        schoolWrapper.show();
        schoolCodeWrapper.show();
      });

    // Run once on load to handle any pre-selected value
    //   roleSelector.trigger('change');
});


//register user function
document.getElementById('save-school-btn').addEventListener('click', async (e) => {
    e.preventDefault();

    try {
        const form = document.getElementById('school-registration-form');
        const formData = Object.fromEntries(new FormData(form).entries());

        const res = await fetch('/create-school', {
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
          window.location.href = '/view-zone-schools';
    } catch (err) {
        alert('An unexpected error occurred during registration.')
        window.location.href = '/view-zone-schools'
    }
});

