$(document).ready(function () {
  const roleSelector = $('#userRole');
  const provinceSelector = $('#province_id');
  const districtSelector = $('#district_id');
  const zoneSelector = $('#zone_id');
  const schoolSelector = $('#school_id');
  const formGuidance = $('#form-guidance');

  const user_id = $("#user_id").val();
  const registration_officer_role_name = $("#registration_officer_role_name").val()

  const provinceWrapper = $('#province-wrapper');
  const districtWrapper = $('#district-wrapper');
  const zoneWrapper = $('#zone-wrapper');
  const schoolWrapper = $('#school-wrapper');

  const enableField = (field) => field.prop('disabled', false);
  const showGuidance = (msg) => formGuidance.text(msg);

  const clearAndHideFields = () => {
    provinceSelector.val('');
    districtSelector.empty().append('<option selected disabled value="">Choose district</option>');
    schoolSelector.empty().append('<option selected disabled value="">Choose school</option>');
    provinceWrapper.hide();
    districtWrapper.hide();
    zoneWrapper.hide();
    schoolWrapper.hide();
  };

  const ROLES = {
    system: ['Super Admin'],
    provincial: ['Provincial Admin', 'SESO', 'PESO'],
    district: ['District Admin', 'DESO', 'ESO GI', 'ESO ODL'],
    school: ['School Admin', 'Teacher', 'HOD']
  };

  // Define hierarchy for picking lower-level roles
  // const HIERARCHY = {
  //   'Super Admin': ['SYSTEM', 'PROVINCIAL', 'DISTRICT', 'SCHOOL'],
  //   'Provincial Admin': ['DISTRICT', 'SCHOOL'],
  //   'SESO': ['DISTRICT', 'SCHOOL'],
  //   'PESO': ['DISTRICT', 'SCHOOL'],
  //   'District Admin': ['SCHOOL'],
  //   'DESO': ['SCHOOL'],
  //   'ESO GI': ['SCHOOL'],
  //   'ESO ODL': ['SCHOOL'] 
  // };

  const HIERARCHY = {
    'Super Admin': ['Provincial Admin', 'SESO', 'PESO', 'District Admin', 'DESO', 'ESO GI', 'ESO ODL', 'School Admin', 'Teacher', 'HOD'],
    'Provincial Admin': ['District Admin', 'DESO', 'ESO GI', 'ESO ODL', 'School Admin', 'Teacher', 'HOD'],
    'PESO': ['District Admin', 'DESO', 'ESO GI', 'ESO ODL', 'School Admin', 'Teacher', 'HOD'],
    'District Admin': ['School Admin', 'Teacher', 'HOD'],
    'DESO': ['School Admin', 'Teacher', 'HOD'],
  };

  const loadRoles = () => {
    let options = '';
    roleSelector.html('<option selected disabled value="">Loading user roles...</option>');

    $.get('/getRoles', function (data) {
      const userData = Array.isArray(data) ? data : [data];

      // Determine which categories the current user can see
      const allowedCategories = HIERARCHY[registration_officer_role_name] || [];

      // Filter roles by allowed categories
      const filteredRoles = userData.filter(r => allowedCategories.includes(r.role_name));

      // Build the <option> HTML
      options = filteredRoles.map(r => `<option value="${r.role_id}">${r.role_name}</option>`);

      // Update the selector
      roleSelector.html('<option selected disabled value="">Choose role</option>' + options.join(''));
    });
  };

  // call loadRoles on page load
  loadRoles()

  const loadProvinces = () => {
    let apiURL = ''
    provinceSelector.html('<option selected disabled value="">Loading provinces...</option>');
    if (ROLES.system.includes(registration_officer_role_name)) {
      apiURL = '/provinces'
    } else {
      apiURL = `/search/${user_id}`
    }
 
    $.get(apiURL, function (data) {
      const userData = Array.isArray(data) ? data : [data]
      const options = userData.map(p => `<option value=${p.province_id}>${p.province_name}</option>`);
      provinceSelector.html('<option selected disabled value="">Choose province</option>' + options.join(''));
      enableField(provinceSelector);
    });
  };

  const loadDistricts = (provinceId) => {
    let apiURL = ''
    districtSelector.html('<option selected disabled value="">Loading...</option>');

    if (ROLES.system.includes(registration_officer_role_name)) {
      apiURL = `/districtsByProvinceId/${provinceId}`
    } else {
      apiURL = `/search/${user_id}`
    }

    $.get(apiURL, function (data) {
      const userData = Array.isArray(data) ? data : [data]
      const options = userData.map(d => `<option value=${d.district_id}>${d.district_name}</option>`);
      districtSelector.html('<option selected disabled value="">Choose district</option>' + options.join(''));
      enableField(districtSelector);
      districtWrapper.show();
      zoneWrapper.hide();
      schoolWrapper.hide();
    });
  };

  const loadZones = (districtId) => {
    schoolSelector.html('<option selected disabled value="">Loading...</option>');
    $.get(`/getZonesByDistrictId/${districtId}`, function (data) {
      const options = data.map(z => `<option value=${z.zone_id}>${z.zone_name}</option>`);
      zoneSelector.html('<option selected disabled value="">Choose school</option>' + options.join(''));
      enableField(zoneSelector);
      zoneWrapper.show();
      schoolWrapper.hide()
    });
  };

  const loadSchools = (zoneId) => {
    schoolSelector.html('<option selected disabled value="">Loading...</option>');
    $.get(`/zoneSchools/${zoneId}`, function (data) {
      const options = data.map(s => `<option value=${s.school_id}>${s.school_name}</option>`);
      schoolSelector.html('<option selected disabled value="">Choose school</option>' + options.join(''));
      enableField(schoolSelector);
      schoolWrapper.show();
    });
  };

  roleSelector.on('change', function () {
    const selectedRole = $(this).find(':selected').text().trim();
    clearAndHideFields();
    showGuidance('');
    provinceSelector.off('change');
    districtSelector.off('change');

    if (ROLES.provincial.includes(selectedRole)) {
      loadProvinces();
      provinceWrapper.show();
      showGuidance('You can only select a province. Districts and schools are hidden.');

    } else if (ROLES.district.includes(selectedRole)) {
      loadProvinces();
      provinceWrapper.show();
      showGuidance('Select a province first. Then choose your district. Schools are hidden.');

      provinceSelector.on('change', function () {
        const provinceId = $(this).val();
        loadDistricts(provinceId);
      });

    } else if (ROLES.school.includes(selectedRole)) {
      loadProvinces();
      provinceWrapper.show();
      showGuidance('Select a province → district → zone → school.');

      provinceSelector.on('change', function () {
        const provinceId = $(this).val();
        loadDistricts(provinceId);
      });

      districtSelector.on('change', function () {
        const districtId = $(this).val();
        loadZones(districtId);
      });

      zoneSelector.on('change', function () {
        const zoneId = $(this).val();
        loadSchools(zoneId);
      });

    } else {
      showGuidance('');
    }
  });

  // Run once on load to handle any pre-selected value
  roleSelector.trigger('change');
});


//register user function
document.getElementById('register-btn').addEventListener('click', async (e) => {
  e.preventDefault();

  try {
    const form = document.getElementById('user-registration-form');
    const formData = Object.fromEntries(new FormData(form).entries());

    const res = await fetch('/register', {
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
    alert(err.message)
    window.location.href = '/register'
  }
});

