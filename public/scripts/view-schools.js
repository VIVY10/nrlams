$(document).ready(function () {
    const roleSelector = $('#userRole');
    const provinceSelector = $('#province_id');
    const districtSelector = $('#district_id');
    const zoneSelector = $('#zone_id');
    const formGuidance = $('#form-guidance');
    // const user_id = document.getElementById("user_id");

    const provinceWrapper = $('#province-wrapper');
    const districtWrapper = $('#district-wrapper');
    const zoneWrapper = $('#zone-wrapper');

    const schoolContainer = document.getElementById('school-container')

    const mainContainer = document.getElementById('school-table-container');
    const viewBtn = document.getElementById('view-schools-btn');
    const school_main_container = document.getElementById('view-school-main-container');

    const enableField = (field) => field.prop('disabled', false);
    const showGuidance = (msg) => formGuidance.text(msg);

    const clearAndHideFields = () => {
        provinceSelector.val('');
        districtSelector.empty().append('<option selected disabled value="">Choose district</option>');
        provinceWrapper.hide();
        districtWrapper.hide();
        zoneWrapper.hide()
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
        });
    };


    const loadZones = (districtId) => {
        $.get(`/getZonesByDistrictId/${districtId}`, function (data) {
            const options = data.map(z => `<option value=${z.zone_id}>${z.zone_name}</option>`);
            zoneSelector.html('<option selected disabled value="">Choose school</option>' + options.join(''));
            enableField(zoneSelector);
            zoneWrapper.show();
        });
    };

    const loadSchools = async (zoneId) => {
        const rsp = await fetch(`/zoneSchools/${zoneId}`)
        const data = await rsp.json()
        renderSchools(data)
    };


    function renderSchools(data) {
        const tbody = document.querySelector('#list-zones tbody');
        tbody.innerHTML = '';

        if (data.length > 0) {
            tbody.innerHTML = data.map(s => `
            <tr>
                <td>${s.school_name}</td>
                <td>${s.school_code}</td>
                <td>${s.zone_name || ''}</td>
                <td class="text-center">
                    <button class="btn btn-sm btn-outline-primary me-2 edit_school"
                            data-school_id="${s.school_id}">
                        Edit
                    </button>

                    <button class="btn btn-sm btn-outline-danger delete_school"
                            data-school_id="${s.school_id}">
                        Delete
                    </button>
                </td>
            </tr>
        `).join('');
        } else {
            tbody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center">No schools available</td>
            </tr>
        `;
        }
    }

    clearAndHideFields();
    showGuidance('');
    provinceSelector.off('change');
    districtSelector.off('change');
    zoneSelector.off('change');

    loadProvinces();
    provinceWrapper.show();
    showGuidance('Select a province → district → zone');

    provinceSelector.on('change', function () {
        const provinceId = $(this).val();
        loadDistricts(provinceId);
    });

    districtSelector.on('change', function () {
        const districtId = $(this).val();
        loadZones(districtId);
    });


    viewBtn.addEventListener('click', async (e) => {
        e.preventDefault();

        const province_id = document.getElementById('province_id').value;
        const district_id = document.getElementById('district_id').value;
        const zone_id = document.getElementById('zone_id').value;

        if (!province_id) {
            alert("Please choose a province first.");
            return;
        }

        if (!district_id) {
            alert("Please choose a district first.")
        }

        if (!zone_id) {
            alert("Please choose a zone first.")
        }

        // hide the filter form
        school_main_container.hidden = true;

        //load district for title display
        const resp = await fetch(`/zone/${zone_id}`)
        const data = await resp.json()

        schoolContainer.innerHTML = data[0].zone_name

        // show the district results container
        mainContainer.hidden = false;

        // load districts for this province
        loadSchools(zone_id);
    });


    // Run once on load to handle any pre-selected value
    roleSelector.trigger('change');




    document.querySelector('#school-table-container tbody').addEventListener('click', async (e) => {
        if (e.target.classList.contains('edit_school')) {
            const school_id = e.target.dataset.school_id
            editSchool(school_id)
        }

        if (e.target.classList.contains('delete_school')) {
            const school_id = e.target.dataset.school_id
            deleteSchool(school_id)
        }
    })


    // Bootstrap modal reference
    const editModal = new bootstrap.Modal(document.getElementById('editSchoolModal'));

    async function editSchool(id) {
        // Get the zone from your loaded data array
        const data = await fetch(`/school-details/${id}`)

        const school = await data.json()

        if (!school) return;

        // // Fill modal fields
        document.getElementById('edit_school_id').value = Array.isArray(school) ? school[0].school_id : school.school_id
        document.getElementById('edit_school_name').value = Array.isArray(school) ? school[0].school_name : school.school_name;
        document.getElementById('edit_school_code').value = Array.isArray(school) ? school[0].school_code : school.school_code;
        document.getElementById('edit_zone_id').value = Array.isArray(school) ? school[0].zone_id : school.zone_id;

        // Show modal
        editModal.show();
    }


    document.getElementById('btnUpdateSchool').addEventListener('click', async () => {

        const id = document.getElementById('edit_school_id').value;
        const name = document.getElementById('edit_school_name').value;
        const code = document.getElementById('edit_school_code').value;
        const zone_id = document.getElementById('edit_zone_id').value;

        const updated = { school_name: name, school_id: id, school_code: code };

        // Make PUT request to your backend
        await fetch(`/update`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(updated)
        });

        editModal.hide();

        // refresh table after updating
        loadSchools(zone_id)

    });


    async function deleteSchool(id) {
        try {
            // Fetch the school first
            const resSchool = await fetch(`/school-details/${id}`);
            if (!resSchool.ok) throw new Error("Failed to load school details");

            const school = await resSchool.json();
            const zone_id = Array.isArray(school) ? school[0].zone_id : school.zone_id;

            // Confirm deletion
            const userConfirmed = confirm("Are you sure you want to proceed?");
            if (!userConfirmed) return;

            // Proceed with deletion
            const resDelete = await fetch(`/delete/${id}`, {
                method: "DELETE"
            });

            const deletedMsg = await resDelete.json();

            if (!resDelete.ok) {
                alert("Please try again.")
                return;
            }

            // Success Alert
            alert("Deleted successfully!")

            // Refresh table after delete
            loadSchools(zone_id);

        } catch (err) {
            alert("An unexpected error occurred during deletion.")
            window.location.href = '/view-schools';
        }
    }
});