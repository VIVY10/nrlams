$(document).ready(function () {
    const roleSelector = $('#userRole');
    const provinceSelector = $('#province_id');
    const districtSelector = $('#district_id');
    const formGuidance = $('#form-guidance');
    const user_id = $('#user_id').val()
    const user_role_name = $('#user_role_name').val()

    const provinceWrapper = $('#province-wrapper');
    const districtWrapper = $('#district-wrapper');

    const districtContainer = document.getElementById('district-container')

    const mainContainer = document.getElementById('zone-table-container');
    const viewBtn = document.getElementById('view-zone-btn');
    const zone_main_container = document.getElementById('view-zone-main-container');

    const enableField = (field) => field.prop('disabled', false);
    const showGuidance = (msg) => formGuidance.text(msg);

    const clearAndHideFields = () => {
        provinceSelector.val('');
        districtSelector.empty().append('<option selected disabled value="">Choose district</option>');
        provinceWrapper.hide();
        districtWrapper.hide();
    };

    const ROLES = {
        system: ['Super Admin'],
        provincial: ['Provincial Admin', 'SESO', 'PESO'],
        district: ['District Admin', 'DESO', 'ESO GI', 'ESO ODL'],
        school: ['School Admin', 'Teacher', 'HOD']
    };

    // Define hierarchy for picking lower-level roles
    const HIERARCHY = {
        'SYSTEM': ['Super Admin'],
        'PROVINCIAL': ['Provincial Admin', 'SESO', 'PESO'],
        'DISTRICT': ['District Admin', 'DESO', 'ESO GI', 'ESO ODL'],
        'SCHOOL': ['School Admin', 'Teacher', 'HOD']
    };


    const loadProvinces = () => {
        let apiURL = ''
        provinceSelector.html('<option selected disabled value="">Loading provinces...</option>');
        if (ROLES.system.includes(user_role_name)) {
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

        if (ROLES.system.includes(user_role_name)) {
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
        });
    };

    const loadZones = async (districtId) => {
        const rsp = await fetch(`/getZonesByDistrictId/${districtId}`)
        const data = await rsp.json()
        renderZones(data)
    };


    function renderZones(data) {
        const tbody = document.querySelector('#list-zones tbody');
        tbody.innerHTML = '';

        if (data.length > 0) {
            tbody.innerHTML = data.map(d => `
            <tr>
                <td>${d.zone_name}</td>
                <td>${d.zone_id}</td>
                <td>${d.district_id || ''}</td>
                <td class="text-center">
                    <button class="btn btn-sm btn-outline-primary me-2 edit_zone"
                            data-zone_id="${d.zone_id}">
                        Edit
                    </button>

                    <button class="btn btn-sm btn-outline-danger delete_zone"
                            data-zone_id="${d.zone_id}">
                        Delete
                    </button>
                </td>
            </tr>
        `).join('');
        } else {
            tbody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center">No zones available</td>
            </tr>
        `;
        }
    }

    clearAndHideFields();
    showGuidance('');
    provinceSelector.off('change');
    districtSelector.off('change');

    loadProvinces();
    provinceWrapper.show();
    showGuidance('Select a province → district');

    provinceSelector.on('change', function () {
        const provinceId = $(this).val();
        loadDistricts(provinceId);
    });


    viewBtn.addEventListener('click', async (e) => {
        e.preventDefault();

        const province_id = document.getElementById('province_id').value;
        const district_id = document.getElementById('district_id').value;

        if (!province_id) {
            alert("Please choose a province first.");
            return;
        }

        if (!district_id) {
            alert('Please choose a district first.')
        }

        // hide the filter form
        zone_main_container.hidden = true;

        //load district for title display
        const resp = await fetch(`/districts/${district_id}`)
        const data = await resp.json()

        districtContainer.innerHTML = data[0].district_name

        // show the district results container
        mainContainer.hidden = false;

        // load districts for this province
        loadZones(district_id);
    });


    // Run once on load to handle any pre-selected value
    roleSelector.trigger('change');




    document.querySelector('#zone-table-container tbody').addEventListener('click', async (e) => {
        if (e.target.classList.contains('edit_zone')) {
            const zone_id = e.target.dataset.zone_id
            editZone(zone_id)
        }

        if (e.target.classList.contains('delete_zone')) {
            const zone_id = e.target.dataset.zone_id
            deleteZone(zone_id)
        }
    })


    // Bootstrap modal reference
    const editModal = new bootstrap.Modal(document.getElementById('editZoneModal'));

    async function editZone(id) {
        // Get the distrits from your loaded data array
        const data = await fetch(`/zone/${id}`)

        const zone = await data.json()

        if (!zone) return;

        // Fill modal fields
        document.getElementById('edit_zone_id').value = zone[0].zone_id;
        document.getElementById('edit_zone_name').value = zone[0].zone_name;
        document.getElementById('edit_district_id').value = zone[0].district_id;

        // Show modal
        editModal.show();
    }


    document.getElementById('btnUpdateZone').addEventListener('click', async () => {

        const id = document.getElementById('edit_zone_id').value;
        const name = document.getElementById('edit_zone_name').value;
        const district_id = document.getElementById('edit_district_id').value;

        const updated = { zone_name: name, zone_id: id };

        // Make PUT request to your backend
        await fetch(`/edit`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(updated)
        });

        editModal.hide();

        // refresh table after updating
        loadZones(district_id)

    });


    async function deleteZone(id) {
        try {
            // Fetch the zone first
            const resZone = await fetch(`/zone/${id}`);
            if (!resZone.ok) throw new Error("Failed to load zone details");

            const zone = await resZone.json();
            const district_id = zone[0]?.district_id;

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
            loadZones(district_id);

        } catch (err) {
            alert("An unexpected error occurred during deletion.")
            window.location.href = '/view-zones';
        }
    }
});