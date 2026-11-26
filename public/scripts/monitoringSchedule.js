document.addEventListener('DOMContentLoaded', async () => {
    try {
        const res = await fetch('/api/assignments/getMySchedules');
        const data = await res.json();

        const cardsContainer = document.getElementById('cards-container');
        cardsContainer.innerHTML = '';

        if (!data.length) {
            const emptyDiv = document.createElement('div');
            emptyDiv.className = 'col-12 text-center text-muted fst-italic py-4';
            emptyDiv.textContent = 'No schedules available';
            cardsContainer.appendChild(emptyDiv);
            return;
        }

        // Sort by priority then by date/time
        const priority = ['in progress', 'missed', 'scheduled', 'completed', 'cancelled'];
        data.sort((a, b) => {
            const pDiff = priority.indexOf(a.status) - priority.indexOf(b.status);
            if (pDiff !== 0) return pDiff;
            const aTime = new Date(a.scheduled_date + 'T' + a.scheduled_time);
            const bTime = new Date(b.scheduled_date + 'T' + b.scheduled_time);
            return aTime - bTime;
        });

        data.forEach(schedule => createScheduleCard(schedule, cardsContainer));

    } catch (err) {
        alert("Failed to load schedules");
    }

    scheduleBtn = document.getElementById('new-schedule')
    scheduleBtn.addEventListener('click', newSchedulaModal);
});

async function newSchedulaModal() {
    populateAssignmentTypes()
    populateZones()
    const modal = new bootstrap.Modal(document.getElementById('assignmentModal'), {
        backdrop: 'static', // Optional: Prevent closing by clicking outside
        keyboard: false // Optional: Prevent closing with ESC key
    });
    modal.show();
}



document.getElementById('zone_id').addEventListener('change', function (event) {
    zone_id = event.target.value
    populateSchools(zone_id)

})

document.getElementById('school_id').addEventListener('change', function (event) {
    school_id = event.target.value
    populateTeachers(school_id)
    populateMonitors(school_id)
})


//populate assugnment types for schedule monitoring modal
async function populateAssignmentTypes() {
    const response = await fetch('/api/assignments/getAssignmentTypes')
    if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
    const data = await response.json();

    // Populate assigned_to dropdown
    const assignmentTypeSelect = document.getElementById('modalAssignmentType');
    assignmentTypeSelect.innerHTML = '<option value="">Choose...</option>';
    data.forEach(assignmentType => {
        if (assignmentType.assignment_type_name === 'intervention monitoring') {
            return; // skip intervention monitoring
        }
        const option = document.createElement('option');
        option.value = assignmentType.assignment_types_id;
        option.textContent = assignmentType.assignment_type_name;
        assignmentTypeSelect.appendChild(option)
    })
}


//populate zones for schedule monitoring modal
async function populateZones() {
    const response = await fetch('/api/zone/getZonesByDistrictId')
    if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
    const data = await response.json();

    // Populate assigned_to dropdown
    const zoneSelect = document.getElementById('zone_id');
    zoneSelect.innerHTML = '<option value="">Choose...</option>';
    data.forEach(zone => {
        const option = document.createElement('option');
        option.value = zone.zone_id;
        option.textContent = zone.zone_name;
        zoneSelect.appendChild(option)
    })
}

//populate school for schedule monitoring modal
async function populateSchools(zone_id) {
    const response = await fetch(`/api/school/zoneSchools/${zone_id}`)
    if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
    const data = await response.json();
    
    // Populate assigned_to dropdown
    const schoolSelect = document.getElementById('school_id');
    schoolSelect.innerHTML = '<option value="">Choose...</option>';
    data.forEach(zone => {
        const option = document.createElement('option');
        option.value = zone.school_id;
        option.textContent = zone.school_name;
        schoolSelect.appendChild(option)
    })
}

//populate school for schedule monitoring modal
async function populateTeachers(school_id) {
    const response = await fetch(`/api/users/schoolTeachers/${school_id}`)
    if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
    const data = await response.json();

    // Populate assigned_to dropdown
    const teacherSelect = document.getElementById('teacher_id');
    teacherSelect.innerHTML = '<option value="">Choose...</option>';
    data.forEach(teacher => {
        const option = document.createElement('option');
        option.value = teacher.user_id;
        option.textContent = `${teacher.fname} ${teacher.lname} - ${teacher.role_name}`
        teacherSelect.appendChild(option)
    })
}


//populate school for schedule monitoring modal
async function populateMonitors(school_id) {
    const response = await fetch(`/api/assignments/${school_id}/assign-monitor`)
    if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
    const data = await response.json();

    // Populate assigned_to dropdown
    const monitorSelect = document.getElementById('monitor');
    monitorSelect.innerHTML = '<option value="">Choose...</option>';
    data.forEach(teacher => {
        const option = document.createElement('option');
        option.value = teacher.user_id;
        option.textContent = `${teacher.fname} ${teacher.lname} - ${teacher.role_name}`
        monitorSelect.appendChild(option)
    })
}

document.getElementById('assignmentModalForm').addEventListener('submit', async function (e) {
    e.preventDefault();

    // --- Loop through all required fields and highlight invalid ---
    let isValid = true;
    this.querySelectorAll('[required]').forEach(field => {
        if (!field.value.trim()) {
            isValid = false;
            field.classList.add('is-invalid'); // red border
        } else {
            field.classList.remove('is-invalid');
        }
    });

    if (!isValid) {
        Swal.fire('Missing Fields', 'Please fill in all required fields.', 'warning');
        return; // stop submission
    }

    // --- Collect form data ---
    const formData = {
        schedule_type: this.modalAssignmentType.value,
        // report_id: this.modalReportId.value,
        school_id: this.school_id.value,
        teacher_id: this.teacher_id.value,
        monitor_id: this.monitor.value,
        scheduled_date: this.modalCompletionDate.value,
        scheduled_time: this.modalCompletionTime.value,
        focus_area: this.modalFocusArea.value,
        notes: this.notes.value
    };

    try {
        const res = await fetch('/api/assignments/create-assignment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });

        const data = await res.json();

        if (!res.ok) throw new Error(data.message || 'Assignment failed.');

        const modal = bootstrap.Modal.getInstance(document.getElementById('assignmentModal'));
        modal.hide();
        // document.activeElement.blur();            
        Swal.fire('Success', 'Monitor assignment saved!', 'success').then(() => {
            window.location.href = '/api/Reports/generate';
        });

    } catch (err) {
        Swal.fire('Invalid data', err.message, 'error');
        this.reset();
    }
});


function createScheduleCard(item, container) {
    const col = document.createElement('div');
    col.className = 'col';

    let borderClass = 'border-secondary';
    let statusLabel = '';
    switch (item.status) {
        case 'missed': borderClass = 'border-danger'; statusLabel = 'Missed'; break;
        case 'in progress': borderClass = 'border-primary'; statusLabel = 'In Progress'; break;
        case 'scheduled': borderClass = 'border-secondary'; statusLabel = 'Upcoming'; break;
        case 'completed': borderClass = 'border-success'; statusLabel = 'Completed'; break;
        case 'cancelled': borderClass = 'border-dark'; statusLabel = 'Cancelled'; break;
    }

    const card = document.createElement('div');
    card.className = `card shadow-sm mb-3 ${borderClass}`;

    const cardBody = document.createElement('div');
    cardBody.className = 'card-body';
    cardBody.innerHTML = `
        <div class="schedule-item d-flex justify-content-between align-items-start flex-wrap">
            <div>
                <strong>${item.assignment_type_name}</strong><br>
                <strong>${item.notes || ''}</strong><br>
                <small class="text-muted">${item.scheduled_date} ${item.scheduled_time}</small><br>
                <span class="badge ${getStatusBadge(item.status)}">${statusLabel}</span>
            </div>
            <div class="btn-group btn-group-sm mt-2">
                ${getButtons(item)}
            </div>
        </div>
    `;

    card.appendChild(cardBody);
    col.appendChild(card);
    container.appendChild(col);
}

function getStatusBadge(status) {
    switch (status) {
        case 'missed': return 'bg-danger';
        case 'in progress': return 'bg-primary';
        case 'scheduled': return 'bg-secondary';
        case 'completed': return 'bg-success';
        case 'cancelled': return 'bg-dark';
        default: return 'bg-secondary';
    }
}

function getButtons(item) {
    if (item.status === "missed") {
        return `
            <button class="btn btn-outline-primary action-btn" data-action="acknowledge" data-id="${item.schedule_id}">Acknowledge</button>
            <button class="btn btn-success action-btn" data-action="completeLate" data-id="${item.schedule_id}">Complete Late</button>
            <button class="btn btn-warning reschedule-btn" data-id="${item.schedule_id}">Reschedule</button>
            <button class="btn btn-danger action-btn" data-action="cancel" data-id="${item.schedule_id}">Cancel</button>
        `;
    } else if (item.status === "in progress") {
        return `
            <button class="btn btn-outline-primary monitor-schedule-btn" data-action="monitor" data-id="${item.schedule_id}",
                data-assignment_type_name="${item.assignment_type_name}">Monitor</button>
            <button class="btn btn-success action-btn" data-action="complete" data-id="${item.schedule_id}">Mark Completed</button>
            <button class="btn btn-warning action-btn" data-action="pause" data-id="${item.schedule_id}">Pause</button>
            <button class="btn btn-danger action-btn" data-action="cancel" data-id="${item.schedule_id}">Cancel</button>
        `;
    } else {
        return '';
    }
}

// Event delegation
document.addEventListener('click', function (e) {
    const target = e.target;
    if (target.classList.contains('action-btn')) {
        actionHandler(target.dataset.id, target.dataset.action);
    }
    if (target.classList.contains('reschedule-btn')) {
        openReschedule(target.dataset.id);
    }

    if (target.classList.contains('monitor-schedule-btn')) {
        handleMonitoringScheduleStatusAction_1(target.dataset.assignment_type_name, target.dataset.id)
    }
});

// Actions
function actionHandler(id, action) {
    Swal.fire({
        title: 'Are you sure?',
        text: `You are about to ${action} schedule #${id}`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Yes, do it!',
        cancelButtonText: 'No, cancel'
    }).then(result => {
        if (result.isConfirmed) {
            Swal.fire('Done!', `Schedule #${id} marked as ${action}`, 'success');
        }
    });
}

const reportRoutes = {
    emergency: (id) => id ? `/api/reports/${id}/emergency-monitoring` : "/api/reports/emergency-monitoring",
    routine: (id) => id ? `/api/reports/${id}/routine-monitoring` : "/api/reports/routine-monitoring",
    special: (id) => id ? `/api/reports/${id}/special-monitoring` : "/api/reports/special-monitoring",
    "intervention monitoring": (id) => id ? `/api/reports/intervention-monitoring/${id}` : "/api/reports/intervention-monitoring",
    monitoring: (id) => id ? `/api/reports/generate?schedule_id=${id}` : "/api/reports/generate"
};


// Action handler
async function handleMonitoringScheduleStatusAction_1(action, schedule_id) {
    const routeFn = reportRoutes[action];
    if (routeFn) {
        window.location.href = routeFn(schedule_id);
    } else {
        alert(`Unknown action`);
    }
}


// Reschedule modal
function openReschedule(id) {
    document.getElementById("rescheduleId").value = id;
    document.getElementById("newDate").value = "";
    document.getElementById("newTime").value = "";
    document.getElementById("rescheduleNote").value = "";
    new bootstrap.Modal(document.getElementById("rescheduleModal")).show();
}

// Handle form submit
document.getElementById("rescheduleForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const scheduleId = document.getElementById("rescheduleId").value;
    const newDate = document.getElementById("newDate").value;
    const newTime = document.getElementById("newTime").value;
    const resolution_details = document.getElementById("rescheduleNote").value;

    if (!newDate || !newTime) {
        alert("Please select both date and time.");
        return;
    }

    if (!resolution_details) {
        alert("Please add reason for rescheduling or why you missed the schedule.");
        return;
    }

    try {
        // Example API call (adjust URL to your backend route)
        const response = await fetch(`/api/assignments/${scheduleId}/reschedule`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ newDate, newTime, resolution_details })
        });

        if (response.ok) {
            alert("Schedule rescheduled successfully!");
            let modal = bootstrap.Modal.getInstance(document.getElementById("rescheduleModal"));
            modal.hide();
            window.location.href = '/api/assignments/monitoring_schedule'
        } else {
            alert("Failed to reschedule.");
        }
    } catch (err) {
        alert("An error occurred while rescheduling.");
    }
});
