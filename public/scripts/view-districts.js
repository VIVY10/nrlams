const provinceSelector = document.getElementById('province_id');
const provinceContainer = document.getElementById('province-container');
const mainContainer = document.getElementById('district-table-container');
const viewBtn = document.getElementById('view-districts-btn');
const districts_main_container = document.getElementById('view-districts-main-container');

document.addEventListener('DOMContentLoaded', async function () {
    loadProvinces();
 
    viewBtn.addEventListener('click', async (e) => {
        e.preventDefault();

        const province_id = document.getElementById('province_id').value;

        if (!province_id) {
            alert("Please choose a province first.")
            return;
        }

        // hide the filter form
        districts_main_container.hidden = true;

        //load province for title display
        const resp = await fetch(`/provinces/${province_id}`)
        const data = await resp.json()

        provinceContainer.innerHTML = data[0].province_name

        // show the district results container
        mainContainer.hidden = false;

        // load districts for this province
        loadDistricts(province_id);
    });
});

const loadProvinces = async () => {
    const resp = await fetch('/provinces'); 
    const data = await resp.json();
    const options = data.map(p => `<option value="${p.province_id}">${p.province_name}</option>`);
    provinceSelector.innerHTML = '<option selected disabled value="">Choose province</option>' + options.join('');
};


const loadDistricts = async (province_id) => {
    const resp = await fetch(`/districtsByProvinceId/${province_id}`);
    const districts = await resp.json();
    renderDistricts(districts)
};


function renderDistricts(data) {
    const tbody = document.querySelector('#list-districts tbody');
    tbody.innerHTML = '';
    if (data.length > 0) {
        // provinceContainer.innerHTML = data
        tbody.innerHTML = data.map(d => `
            <tr>
                <td>${d.district_name}</td>
                <td>${d.district_code}</td>
                <td>${d.education_office_address || ''}</td>
                <td>${d.contact_number || ''}</td>
                <td class="text-center">
                    <button class="btn btn-sm btn-outline-primary me-2 edit_district"
                            data-district_id="${d.district_id}">
                        Edit
                    </button>

                    <button class="btn btn-sm btn-outline-danger delete_district"
                            data-district_id="${d.district_id}">
                        Delete
                    </button>
                </td>
            </tr>
        `).join('');
    } else {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center">No provinces available</td>
            </tr>
        `;
    }
}


document.querySelector('#district-table-container tbody').addEventListener('click', async (e) => {
    if (e.target.classList.contains('edit_district')) {
        const district_id = e.target.dataset.district_id
        editDistrict(district_id)
    }

    if (e.target.classList.contains('delete_district')) {
        const district_id = e.target.dataset.district_id
        deleteDistricts(district_id)
    }
})


// Bootstrap modal reference
const editModal = new bootstrap.Modal(document.getElementById('editDistrictModal'));

async function editDistrict(id) {
    // Get the distrits from loaded data array
    const data = await fetch(`/districts/${id}`)

    const district = await data.json()

    if (!district) return;

    // Fill modal fields
    document.getElementById('edit_district_id').value = district[0].district_id;
    document.getElementById('edit_district_name').value = district[0].district_name;
    document.getElementById('edit_district_code').value = district[0].district_code;
    document.getElementById('edit_education_office_address').value = district[0].education_office_address;
    document.getElementById('edit_contact_number').value = district[0].contact_number;

    // Show modal
    editModal.show();
}


document.getElementById('btnUpdateDistrict').addEventListener('click', async () => {

    const id = document.getElementById('edit_district_id').value;
    const name = document.getElementById('edit_district_name').value;
    const code = document.getElementById('edit_district_code').value;
    const address = document.getElementById('edit_education_office_address').value;
    const phone = document.getElementById('edit_contact_number').value;

    const updated = { district_name: name, district_code: code, district_id: id, education_office_address: address, contact_number: phone };

    // Make PUT request to your backend
    await fetch(`/districts`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated)
    });

    editModal.hide();

    // refresh table after updating
    const data = await fetch(`/districts/${id}`)
    const district = await data.json()
    loadDistricts(district[0].province_id)

});


async function deleteDistricts(id) {
    try {
        let data = await fetch(`/districts/${id}`)
        let district = await data.json()
        let province_id = district[0].province_id

        let userConfirmed = confirm("Are you sure you want to proceed?");

        if (userConfirmed) {
            const data = await fetch(`/delete/${id}`, {
                method: 'delete'
            })

            const districts = await data.json()

            if (!data.ok) {
                if (data.error) {
                    Swal.fire({
                        icon: 'error',
                        title: 'deletion Failed',
                        text: data.message || 'Please check your input and try again.',
                    });
                    return;
                }
                throw new Error(data.message || 'deletion failed');
            }

            Swal.fire({
                icon: 'success',
                title: 'Success!',
                text: data.message || 'deleted successful!',
            }).then( async () => {
                // refresh table after updating
                loadDistricts(province_id)
            });
        }

    } catch (err) {
        Swal.fire({
            icon: 'error',
            title: 'Error!',
            text: err.message || 'An unexpected error occurred during deletion.',
        });

    }

}