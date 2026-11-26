document.addEventListener("DOMContentLoaded", () => {
    // ===== Spinner =====
    const spinner = document.getElementById('spinner');
    if (spinner) {
        setTimeout(() => spinner.classList.remove('show'), 1);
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

    // ===== Chart instances =====
    let subjectScoresChart, passRateChart, submissionHeatmap;

    function initCharts() {
        // Subject Scores Chart
        const ctx1 = document.getElementById('subjectScoresChart');
        if (ctx1) {
            subjectScoresChart = new Chart(ctx1, {
                type: 'bar',
                data: {
                    labels: ['Math', 'Science', 'English', 'History', 'Local Language'],
                    datasets: [{
                        label: 'Average Scores',
                        data: [72, 85, 68, 79, 82],
                        backgroundColor: 'rgba(54, 162, 235, 0.7)',
                        borderColor: 'rgba(54, 162, 235, 1)',
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            beginAtZero: true,
                            max: 100,
                            title: { display: true, text: 'Score (%)' }
                        }
                    },
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            callbacks: {
                                label: (context) => `${context.dataset.label}: ${context.raw}%`
                            }
                        }
                    }
                }
            });
        }

        // Pass Rate Chart
        const ctx2 = document.getElementById('passRateChart');
        if (ctx2) {
            passRateChart = new Chart(ctx2, {
                type: 'line',
                data: {
                    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                    datasets: [{
                        label: 'District Pass Rate',
                        data: [82, 85, 87, 84, 88, 90],
                        fill: false,
                        backgroundColor: 'rgba(75, 192, 192, 0.7)',
                        borderColor: 'rgba(75, 192, 192, 1)',
                        tension: 0.4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            beginAtZero: false,
                            min: 70,
                            max: 100,
                            title: { display: true, text: 'Pass Rate (%)' }
                        }
                    },
                    plugins: {
                        annotation: {
                            annotations: {
                                line1: {
                                    type: 'line',
                                    yMin: 85,
                                    yMax: 85,
                                    borderColor: 'rgb(255, 99, 132)',
                                    borderWidth: 2,
                                    borderDash: [6, 6],
                                    label: { content: 'Target: 85%', enabled: true, position: 'left' }
                                }
                            }
                        }
                    }
                }
            });
        }

        // Submission Heatmap
        const ctx3 = document.getElementById('submissionHeatmap');
        if (ctx3) {
            submissionHeatmap = new Chart(ctx3, {
                type: 'bar',
                data: {
                    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
                    datasets: [
                        { label: 'On Time', data: [28, 32, 35, 38], backgroundColor: 'rgba(75, 192, 192, 0.7)' },
                        { label: 'Late', data: [5, 3, 2, 1], backgroundColor: 'rgba(255, 99, 132, 0.7)' }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        x: { stacked: true },
                        y: { stacked: true, title: { display: true, text: 'Number of Schools' } }
                    }
                }
            });
        }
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
            alert("Error fetching events");
        }
    }


    function formatTime(timeStr) {
        // Split by ":" → ["03","10","00"]
        const [hours, minutes] = timeStr.split(":");
        return `${hours}:${minutes}hrs`;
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



    function renderUpcomingMonitoring(data) {
        const tbody = document.querySelector('.monitoring_schedule tbody');

        if (data.length > 0) {
            tbody.innerHTML = data.map(element => {
                const statusCfg = getStatusConfig(element.status); // 🔹 get config
                const date = element.scheduled_date
                    ? new Date(element.scheduled_date).toLocaleDateString()
                    : 'NA';

                const type = element.assignment_type_name || 'NA';

                const time = element.scheduled_time
                    ? formatTime(element.scheduled_time)
                    : 'NA';

                return `
                <tr>
                    <td>${date}</td>
                    <td>${type}</td>
                    <td>${time}</td>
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
            `;
            }).join('');

            // Attach click listeners AFTER rendering
            tbody.querySelectorAll('.monitoring-details-btn').forEach(btn => {
                if (!btn.classList.contains('disabled')) {
                    btn.addEventListener('click', () => {
                        const { schedule_id, status } = btn.dataset;
                        openMonitoringSchedulePlanModal(schedule_id, status);
                    });
                }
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

                    handleScheduleStatusAction_1(data.assignment_type_name, data.schedule_id)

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

        if (!newDate || !newTime) {
            alert("Please select both date and time.");
            return;
        }

        try {
            // Example API call (adjust URL to your backend route)
            const response = await fetch(`/api/assignments/${scheduleId}/reschedule`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ newDate, newTime })
            });

            if (response.ok) {
                alert("Schedule rescheduled successfully!");
                rescheduleModal.hide();
                // Reload table or refresh UI
                loadSchedules();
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

    const reportRoutes = {
        emergency: (id) => id ? `/api/reports/${id}/emergency-monitoring` : "/api/reports/emergency-monitoring",
        routine: (id) => id ? `/api/reports/${id}/routine-monitoring` : "/api/reports/routine-monitoring",
        special: (id) => id ? `/api/reports/${id}/special-monitoring` : "/api/reports/special-monitoring",
        "intervention monitoring": (id) => id ? `/api/reports/intervention-monitoring/${id}` : "/api/reports/intervention-monitoring",
        monitoring: (id) => id ? `/api/reports/generate?schedule_id=${id}` : "/api/reports/generate"
    };


    // Action handler
    async function handleScheduleStatusAction_1(action, schedule_id) {
        const routeFn = reportRoutes[action];
        if (routeFn) {
            window.location.href = routeFn(schedule_id);
        } else {
            Swal.fire("Error", "Unknown action", "error");
        }
    }


    // Handle tab changes for charts
    const tabs = document.querySelectorAll('a[data-bs-toggle="tab"]');
    tabs.forEach(tab => {
        tab.addEventListener('shown.bs.tab', (e) => {
            const target = e.target.getAttribute('href');
            switch (target) {
                case '#scores-tab': subjectScoresChart?.update(); break;
                case '#passrate-tab': passRateChart?.update(); break;
                case '#submissions-tab': submissionHeatmap?.update(); break;
            }
        });
    });

    // Handle tab changes for upcoming events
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

    // ===== Dashboard button =====
    const dashboardBtn = document.getElementById('viewPerformanceDashboardBtn');
    if (dashboardBtn) {
        dashboardBtn.addEventListener('click', (e) => {
            e.preventDefault();
            window.location.href = '/api/reports/generate';
        });
    }

    //load function on page load
    initCharts();
    UpcomingEvents('monitoring')

});



