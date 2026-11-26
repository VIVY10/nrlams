document.addEventListener("DOMContentLoaded", async () => {
  const resp = await fetch("/provinces");
  const data = await resp.json();
  loadProvinces(data);
});

function loadProvinces(data) {
  const tbody = document.querySelector("#list-provinces tbody");
  tbody.innerHTML = "";

  if (data.length > 0) {
    tbody.innerHTML = data
      .map(
        (p) => `
            <tr>
                <td>${p.province_name}</td>
                <td>${p.province_code}</td>
                <td class="text-center">
                    <button class="btn btn-sm btn-outline-primary me-2 edit_province"
                            data-province_id="${p.province_id}">
                        Edit
                    </button>

                    <button class="btn btn-sm btn-outline-danger delete_province"
                            data-province_id="${p.province_id}">
                        Delete
                    </button>
                </td>
            </tr>
        `,
      )
      .join("");
  } else {
    tbody.innerHTML = `
            <tr>
                <td colspan="3" class="text-center">No provinces available</td>
            </tr>
        `;
  }
}

document
  .querySelector("#list-provinces tbody")
  .addEventListener("click", function (e) {
    if (e.target.classList.contains("edit_province")) {
      const id = e.target.dataset.province_id;
      editProvince(id);
    }

    if (e.target.classList.contains("delete_province")) {
      const id = e.target.dataset.province_id;
      deleteProvince(id);
    }
  });

// Bootstrap modal reference
const editModal = new bootstrap.Modal(
  document.getElementById("editProvinceModal"),
);

async function editProvince(id) {
  // Get the province from your loaded data array
  const data = await fetch(`/provinces/${id}`);

  const province = await data.json();

  if (!province) return;

  // Fill modal fields
  document.getElementById("edit_province_id").value = province[0].province_id;
  document.getElementById("edit_province_name").value =
    province[0].province_name;
  document.getElementById("edit_province_code").value =
    province[0].province_code;

  // Show modal
  editModal.show();
}

document
  .getElementById("btnUpdateProvince")
  .addEventListener("click", async () => {
    const id = document.getElementById("edit_province_id").value;
    const name = document.getElementById("edit_province_name").value;
    const code = document.getElementById("edit_province_code").value;

    const updated = {
      province_name: name,
      province_code: code,
      province_id: id,
    };

    // TODO: Make PUT request to your backend
    await fetch(`/provinces`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updated),
    });

    editModal.hide();

    // OPTIONAL: refresh table after updating
    const resp = await fetch("/provinces");
    currentProvinces = await resp.json();
    loadProvinces(currentProvinces);
  });

async function deleteProvince(id) {
  try {
    let userConfirmed = confirm("Are you sure you want to proceed?");
    if (userConfirmed) {
      const data = await fetch(`/provinces/${id}`, {
        method: "delete",
      });

      const provinces = await data.json();

      if (!data.ok) {
        if (data.error) {
          alert("Please check your input and try again.");
          return;
        }
        throw new Error(data.message || "deletion failed");
      }

      alert("deleted successful!");
      // OPTIONAL: refresh table after updating
      const resp = await fetch("/provinces");
      currentProvinces = await resp.json();
      loadProvinces(currentProvinces);
    }
  } catch (err) {
    alert("An unexpected error occurred during deletion.");
  }
}
