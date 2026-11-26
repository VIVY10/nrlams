document.addEventListener("DOMContentLoaded", () => {
    // Select all file-upload divs
    const fileUploadDivs = document.querySelectorAll(".file-upload");

    fileUploadDivs.forEach(div => {
        const fileInput = div.querySelector("input[type=file]");

        // Create a container inside each upload div to show file info
        const fileInfo = document.createElement("div");
        fileInfo.className = "file-info mt-2";
        div.appendChild(fileInfo);

        // Make the whole div clickable
        div.addEventListener("click", (e) => {
            // prevent re-click on remove button from triggering input
            if (!e.target.closest("button")) {
                fileInput.click();
            }
        });

        // Handle file selection
        fileInput.addEventListener("change", () => {
            fileInfo.innerHTML = ""; // clear previous
            if (fileInput.files.length > 0) {
                const file = fileInput.files[0];

                // Validate file
                if (!validateFile(file)) {
                    fileInput.value = ""; // clear invalid file
                    return;
                }

                // Show file with remove button
                fileInfo.innerHTML = `
          <div class="d-flex justify-content-between align-items-center border p-2 rounded">
            <span><i class="bi bi-file-earmark-text me-2"></i>${file.name} (${formatFileSize(file.size)})</span>
            <button type="button" class="btn btn-sm btn-outline-danger">
              <i class="bi bi-trash"></i>
            </button>
          </div>
        `;

                // Remove handler
                fileInfo.querySelector("button").addEventListener("click", () => {
                    fileInput.value = ""; // clear input
                    fileInfo.innerHTML = ""; // clear display
                    div.querySelector("p").innerText = "Click to upload files"; // reset label
                });

                // Replace text with selected file info
                div.querySelector("p").innerText = "";
            }
        });
    });

    // Reuse your existing helpers
    function validateFile(file) {
        const validTypes = [
            "application/pdf", "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "application/vnd.ms-excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            "image/jpeg", "image/png"
        ];
        const maxSize = 1 * 1024 * 1024; // 1 MB

        if (!validTypes.includes(file.type)) {
            Swal.fire("File Upload", `Invalid type: ${file.name}`, "warning");
            return false;
        }

        if (file.size > maxSize) {
            Swal.fire("Too Large", `Too large: ${file.name}`, "warning");
            return false;
        }

        return true;
    }

    function formatFileSize(bytes) {
        if (bytes === 0) return "0 Bytes";
        const k = 1024, sizes = ["Bytes", "KB", "MB", "GB"];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
    }



    // ===== Back to top button =====
    const backToTop = document.querySelector('.back-to-top');
    if (backToTop) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 300) {
                backToTop.style.display = 'block';
                backToTop.style.opacity = 1;
            } else {
                backToTop.style.opacity = 0;
                setTimeout(() => backToTop.style.display = 'none', 300);
            }
        });

        backToTop.addEventListener('click', (e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // ===== Sidebar toggler =====
    const sidebarToggler = document.querySelector('.sidebar-toggler');
    const sidebar = document.querySelector('.sidebar');
    const content = document.querySelector('.content');
    if (sidebarToggler && sidebar && content) {
        sidebarToggler.addEventListener('click', (e) => {
            e.preventDefault();
            sidebar.classList.toggle('open');
            content.classList.toggle('open');
        });
    }


    async function UpcomingEvents(type) {
        try {
            const res = await fetch(`/api/assignments/getAssignment`);
            if (!res.ok) throw new Error("Cannot fetch files");

            const data = await res.json();

            // Render only the active tab
            if (type === 'monitoring') {
                renderUpcomingMonitoring(data.scheduledMonitoring);
            } else if (type === 'intervention') {
                renderUpcomingInterventionplans(data.interventionplans);
            }

        } catch (err) {
            throw new Error("Error fetching events");
        }
    }


    function formatTime(timeStr) {
        // Split by ":" → ["03","10","00"]
        const [hours, minutes] = timeStr.split(":");
        return `${hours}:${minutes}hrs`;
    }


    function renderUpcomingMonitoring(data) {
        const tbody = document.querySelector('.monitoring_schedule tbody')

        if (data.length > 0) {
            tbody.innerHTML = data.map(element => {
                const statusCfg = getStatusConfig(element.status); // 🔹 get config
                return `
                <tr>
                    <td>${element.scheduled_date
                        ? new Date(element.scheduled_date).toLocaleDateString()
                        : 'NA'} </td>

                    <td>${element.scheduled_time
                        ? formatTime(element.scheduled_time)
                        : 'NA'} 
                    </td>

                    <td>${element.assignment_type_name || 'NA'} </td>

                    <td>${element.monitor_fname || 'NA'} ${element.monitor_lname || 'NA'} </td>
                                      
                     <td>
                        <button class="btn btn-sm ${statusCfg.class}">
                            <i class="${statusCfg.icon} me-1"></i> ${element.status || 'Unknown'}
                        </button>
                    </td>
                        
                    <td>
                        <button class="btn btn-sm btn-primary monitoring-details-btn" 
                                data-schedule_id="${element.schedule_id}",
                                 data-status="${element.status}">
                            <i class="fa fa-info-circle me-1"></i> Details
                        </button>
                    </td>
                </tr>
            `
            }).join('');
            // Attach click listeners AFTER rendering
            tbody.querySelectorAll('.monitoring-details-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const { schedule_id, status } = btn.dataset;
                    openMonitoringSchedulePlanModal(schedule_id, status);
                });
            });
        } else {
            tbody.innerHTML = `
            <tr>
                <td colspan="5" id="no-plans" class="text-center text-muted py-3">
                    <button class="btn btn-outline-secondary btn-sm" disabled>
                        No schedule available
                    </button>
                </td>
            </tr>
        `;
        }
    }

    function getStatusConfig(status) {
        const configs = {
            'needs review': { class: 'btn-danger', icon: 'fas fa-search' },
            'in progress': { class: 'btn-warning', icon: 'fas fa-spinner' },
            'completed': { class: 'btn-success', icon: 'fas fa-check' },
            'missed': { class: 'btn-secondary', icon: 'fas fa-exclamation-circle' },
            'default': { class: 'btn-secondary', icon: 'fas fa-question' }
        };
        return configs[status] || configs.default;
    }

    function renderUpcomingInterventionplans(data) {
        const tbody = document.querySelector('.intervention_plans tbody')

        if (data.length > 0) {
            tbody.innerHTML = data.map(element => {
                const statusCfg = getStatusConfig(element.status); // 🔹 get config
                return `
                <tr>
                    <td>${element.target_completion_date
                        ? new Date(element.target_completion_date).toLocaleDateString()
                        : 'NA'} </td>

                    <td>${element.teacher || 'NA'} </td>

                    <td>${element.problem_areas || 'NA'} </td>

                    <td>
                        <button class="btn btn-sm ${statusCfg.class}">
                            <i class="${statusCfg.icon} me-1"></i> ${element.status || 'Unknown'}
                        </button>
                    </td>

                    <td>
                        <button class="btn btn-sm btn-primary intervention-plans-details-btn" 
                                data-plan_id="${element.plan_id}">
                            <i class="fa fa-info-circle me-1"></i> Details
                        </button>
                    </td>
                </tr>
            `
            }).join('');

            // Attach click listeners AFTER rendering
            tbody.querySelectorAll('.intervention-plans-details-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const planId = btn.dataset.plan_id;
                    //Open a modal or fetch plan details here
                    openInterventionPlanModal(planId);
                });
            });

        } else {
            tbody.innerHTML = `
            <tr>
                <td colspan="5" id="no-plans" class="text-center text-muted py-3">
                    <button class="btn btn-outline-secondary btn-sm" disabled>
                        No schedule available
                    </button>
                </td>
            </tr>
        `;
        }
    }

    //modal for upcoming intervetion plan events
    async function openMonitoringSchedulePlanModal(scheduleId, status) {
        const modalEl = document.getElementById('scheduledMonitoringModal');
        const modalBody = document.getElementById('monitoring-schedule-content');

        // Show a loading state
        modalBody.innerHTML = '<p class="text-center text-muted">Loading...</p>';

        // Initialize Bootstrap modal
        const modal = new bootstrap.Modal(modalEl, {
            backdrop: 'static', // Optional: Prevent closing by clicking outside
            keyboard: false // Optional: Prevent closing with ESC key
        })
        modal.show();

        try {
            // Fetch plan details from your API
            const res = await fetch(`/api/assignments/getAssignmentById/${scheduleId}`);
            if (!res.ok) throw new Error('Failed to fetch plan details');

            const data = await res.json();

            // Decide if button should be disabled
            const isMissed = status === 'missed';
            const disabledClass = isMissed ? 'disabled' : '';

            // Inject HTML into modal
            modalBody.innerHTML = `
            <div class="card mb-3">
                <div class="card-header"><h6>Schedule Details</h6></div>
                <div class="card-body">
                    <p><strong>Plan ID:</strong> ${data.schedule_id}</p>
                    <p><strong>Teacher:</strong> ${data.fname || 'NA'} ${data.lname || 'NA'}</p>
                    <p><strong>School:</strong> ${data.school_name}</p>
                    <p><strong>Status:</strong> ${data.status || 'Unknown'}</p>
                    <p><strong>Scheduled On:</strong> ${data.created_at ? new Date(data.created_at).toLocaleDateString()
                    : 'NA'}</p>
                    <p><strong>Due Date:</strong> ${data.scheduled_date ? new Date(data.scheduled_date).toLocaleDateString()
                    : 'NA'}</p>
                    <p><strong>Focus Area:</strong> ${data.monitoring_focus}</p>
                    <p><strong>Monitoring Type:</strong> ${data.assignment_type_name}</p>
                </div>
            </div>
            <div class="d-flex gap-2 mb-4">
                <button class="btn btn-primary btn-sm monitor-schedule-btn ${disabledClass}" data-schedule_id="${data.schedule_id}">Monitor</button>
                <button class="btn btn-success btn-sm cancel-btn" data-schedule_id="${data.schedule_id}">Cancel</button>
                <button class="btn btn-danger btn-sm reschedule-btn" data-schedule_id="${data.schedule_id}">Re Schedule</button>
            </div>
        `;

            // 🔹 Attach event listeners AFTER content is injected
            document.querySelectorAll('.monitor-schedule-btn').forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    e.preventDefault();
                    handleScheduleStatusAction_2(data.assignment_type_name, data.schedule_id)
                    // Hide modal just before redirect
                    const modalInstance = bootstrap.Modal.getInstance(modalEl);
                    if (modalInstance) modalInstance.hide();
                });
            });

            document.querySelectorAll('.reschedule-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    // Hide modal just before redirect
                    const modalInstance = bootstrap.Modal.getInstance(modalEl);
                    if (modalInstance) modalInstance.hide();
                    const schedule_id = btn.dataset.schedule_id;
                    openRescheduleModal(schedule_id);
                });
            });

            document.querySelectorAll('.complete-late-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const schedule_id = btn.dataset.schedule_id;
                    completeLate(schedule_id);
                });
            });

            document.querySelectorAll('.cancel-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const modalInstance = bootstrap.Modal.getInstance(modalEl);
                    if (modalInstance) modalInstance.hide();
                    const schedule_id = btn.dataset.schedule_id;
                    cancelSchedule(schedule_id)
                });
            });

        } catch (err) {
            modalBody.innerHTML = `<p class="text-danger text-center">Error loading schedule: ${err.message}</p>`;
        }
    }

    let rescheduleModal;
    rescheduleModal = new bootstrap.Modal(document.getElementById('rescheduleModal'), {
        backdrop: 'static', // Optional: Prevent closing by clicking outside
        keyboard: false // Optional: Prevent closing with ESC key
    });

    // Handle form submit
    document.getElementById("rescheduleForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const scheduleId = document.getElementById("rescheduleScheduleId").value;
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
                rescheduleModal.hide();
                // Reload table or refresh UI
                // loadSchedules();
                window.location.href = '/api/reports/generate';
            } else {
                alert("Failed to reschedule.");
            }
        } catch (err) {
            alert("An error occurred while rescheduling.");
        }
    });

    // Function to open the modal
    function openRescheduleModal(scheduleId) {
        document.getElementById("rescheduleScheduleId").value = scheduleId;
        document.getElementById("newDate").value = "";
        document.getElementById("newTime").value = "";
        rescheduleModal.show();
    }

    function cancelSchedule(schedule_id) {
        document.getElementById("cancelScheduleId").value = schedule_id;
        document.getElementById("cancelReason").value = "";
        const modal = new bootstrap.Modal(document.getElementById("cancelModal"), {
            backdrop: 'static', // Optional: Prevent closing by clicking outside
            keyboard: false // Optional: Prevent closing with ESC key
        })
        modal.show();
    }

    // Handle Cancel Form Submit
    document.getElementById("cancelForm").addEventListener("submit", async function (e) {
        e.preventDefault();
        const id = document.getElementById("cancelScheduleId").value;
        const reason = document.getElementById("cancelReason").value;

        try {
            const res = await fetch(`/api/assignments/${id}/cancel`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ reason })
            });

            if (!res.ok) throw new Error("Failed to cancel schedule");

            Swal.fire("Cancelled!", `Schedule #${id} has been cancelled.`, "success");
            bootstrap.Modal.getInstance(document.getElementById("cancelModal")).hide();
            // Optional: reload schedules table/cards
        } catch (err) {
            Swal.fire("Error", "Could not cancel. Please try again.", "error");
        }
    });



    function showView(viewId) {
        const views = ['dashboard-overview', 'new-visit-view', 'intervention-view', 'reports-view'];

        views.forEach(id => {
            document.getElementById(id).classList.toggle('hidden', id !== viewId);
        });
    }

    // Action handler
    async function handleScheduleStatusAction_2(action, schedule_id) {
        switch (action) {
            case 'emergency':
                window.location.href = `/api/reports/${schedule_id}/emergency-monitoring`;
                break;
            case 'monitoring':
                document.getElementById('schedule_id').value = schedule_id;
                showView('new-visit-view')
                break;
            case 'routine':
                window.location.href = `/api/reports/${schedule_id}/routine-monitoring`;
                break;
            case 'special':
                window.location.href = `/api/reports/${schedule_id}/special-monitoring`;
                break;
            case 'intervention monitoring':
                window.location.href = `/api/reports/intervention-monitoring/${schedule_id}`;
                return;
            default:
                alert(`Unknown action`);
        }
    }


    const upcominEventstabs = document.querySelectorAll('a[data-bs-toggle="tab"]');
    upcominEventstabs.forEach(tab => {
        tab.addEventListener('shown.bs.tab', (e) => {
            const target = e.target.getAttribute('href');
            switch (target) {
                case '#monitoring_schedule': UpcomingEvents('monitoring');
                    break;
                case '#intervention_plans': UpcomingEvents('intervention');
                    break;
            }
        });
    });


    // ===== Mobile responsive table labels =====
    const ths = document.querySelectorAll('thead th');
    const tds = document.querySelectorAll('tbody td');
    tds.forEach((td, index) => {
        const thIndex = index % ths.length;
        if (ths[thIndex]) td.setAttribute('data-label', ths[thIndex].textContent);
    });

    // Init calendar
    var calendarEl = document.getElementById("calendar");
    var calendar = new FullCalendar.Calendar(calendarEl, {
        initialView: "dayGridMonth",
        height: 500,
        events: "/api/assignments/calendar-events",
        eventClick: function (info) {
            Swal.fire("Upcoming Event", `Monitoring schedule for ${info.event.title}`, "info");
        }
    });

    async function teacherPerformanceDashboard() {
        try {
            const response = await fetch('/api/reports/teacher-Performance-dashboard-data');
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            const data = await response.json();
            // document.getElementById('schools-count').textContent = data.schools;
            // document.getElementById('teachers-count').textContent = data.teachers;
            // document.getElementById('visits-count').textContent = data.visits; unmonitoredTeachersCount
            document.getElementById('interventions-active-count').textContent = data.interventionsActiveCount.activeInterventionCases;
            document.getElementById('best-performing-teachers-count').textContent = data.topPerformersCount.topPerformers;
            document.getElementById('flagged-performance-count').textContent = data.flaggedPerformanceCount.flaggedPerformance
            document.getElementById('unmonitored-teachers-count').textContent = data.unmonitoredTeachersCount.unmonitoredTeachers
        } catch (error) {
            throw new Error('Fetch error');
        }
    }

    calendar.render();
    UpcomingEvents('monitoring')
    teacherPerformanceDashboard();

});



