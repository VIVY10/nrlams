// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', function () {
    // Initialize signature pads
    const officerCanvas = document.getElementById('officerSignature');
    const schoolCanvas = document.getElementById('schoolSignature');

    const officerSigPad = new SignaturePad(officerCanvas, {
        backgroundColor: 'rgb(255,255,255)',
        penColor: 'rgb(0,0,0)'
    });

    const schoolSigPad = new SignaturePad(schoolCanvas, {
        backgroundColor: 'rgb(255,255,255)',
        penColor: 'rgb(0,0,0)'
    });

    // Signature pad controls
    document.getElementById('clearOfficerSig').addEventListener('click', function () {
        officerSigPad.clear();
    });

    document.getElementById('clearSchoolSig').addEventListener('click', function () {
        schoolSigPad.clear();
    });

    // Tab navigation
    document.querySelectorAll('.next-tab-btn').forEach(btn => {
        btn.addEventListener('click', function () {
            // Validate current tab before proceeding
            const currentTab = this.closest('.tab-pane');
            if (validateTab(currentTab)) {
                const nextTabId = this.dataset.nextTab;
                const nextTab = new bootstrap.Tab(document.getElementById(nextTabId));
                nextTab.show();
            }
        });
    });

    document.querySelectorAll('.prev-tab-btn').forEach(btn => {
        btn.addEventListener('click', function () {
            const prevTabId = this.dataset.prevTab;
            const prevTab = new bootstrap.Tab(document.getElementById(prevTabId));
            prevTab.show();
        });
    });

    // Set today's date as default visit date
    const today = new Date().toISOString().split('T')[0];
    const year = new Date().getFullYear();
    document.getElementById('visitDate').value = today;
    document.getElementById('monitorind-dashboard-date').textContent = year;

    // Auto-calculate total enrollment
    const enrollmentGirls = document.getElementById('enrollmentGirls');
    const enrollmentBoys = document.getElementById('enrollmentBoys');
    const totalEnrollment = document.getElementById('totalEnrollment');

    [enrollmentGirls, enrollmentBoys].forEach(input => {
        input.addEventListener('input', calculateTotalEnrollment);
    });

    function calculateTotalEnrollment() {
        const girls = parseInt(enrollmentGirls.value) || 0;
        const boys = parseInt(enrollmentBoys.value) || 0;
        totalEnrollment.value = girls + boys;
    }

    // Form submission handler
    document.getElementById('monitoring-form').addEventListener('submit', async function (e) {
        e.preventDefault();

        // Validate all tabs before submission
        const allTabsValid = Array.from(document.querySelectorAll('.tab-pane')).every(tab => validateTab(tab));

        if (!allTabsValid) {
            // alert('Please complete all required fields before submitting.');
            Swal.fire('Required Fields', 'Please complete all required fields before submitting.', 'warning');
            return;
        }

        //Validate signatures
        if (officerSigPad.isEmpty() || schoolSigPad.isEmpty()) {
            alert('Please provide both signatures before submitting.');
            return;
        }

        // Collect form data
        const formData = collectFormData();

        try {
            // Show loading indicator
            const submitBtn = document.querySelector('#monitoring-form button[type="submit"]');
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Submitting...';

            // Submit to server
            const response = await submitFormData(formData);

            if (response.success) {
                alert('Form submitted successfully!');
                //Optionally redirect or reset the form
                window.location.href = '/api/reports/generate';
                this.reset();
            } else {
                throw new Error(response.message || 'Submission failed');
            }
        } catch (error) {
            alert(`Error submitting form: ${error.message}`);
        } finally {
            // Reset submit button
            const submitBtn = document.querySelector('#monitoring-form button[type="submit"]');
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="bi bi-check-circle"></i> Submit Report';
        }
    });

    // Function to validate a tab
    function validateTab(tab) {
        const requiredFields = tab.querySelectorAll('[required]');
        let isValid = true;

        requiredFields.forEach(field => {
            if (!field.value.trim()) {
                isValid = false;
                field.classList.add('is-invalid');

                // Add error message if not already present
                if (!field.nextElementSibling || !field.nextElementSibling.classList.contains('invalid-feedback')) {
                    const errorDiv = document.createElement('div');
                    errorDiv.className = 'invalid-feedback';
                    errorDiv.textContent = 'This field is required';
                    field.after(errorDiv);
                }
            } else {
                field.classList.remove('is-invalid');
                const errorDiv = field.nextElementSibling;
                if (errorDiv && errorDiv.classList.contains('invalid-feedback')) {
                    errorDiv.remove();
                }
            }
        });

        // Special validation for radio groups
        const requiredRadioGroups = tab.querySelectorAll('.rating-options [required]');
        requiredRadioGroups.forEach(group => {
            const name = group.name;
            const checked = tab.querySelector(`input[name="${name}"]:checked`);

            if (!checked) {
                isValid = false;
                const groupContainer = group.closest('.rating-options');
                if (groupContainer && !groupContainer.querySelector('.invalid-feedback')) {
                    const errorDiv = document.createElement('div');
                    errorDiv.className = 'invalid-feedback';
                    errorDiv.textContent = 'Please select a rating';
                    groupContainer.appendChild(errorDiv);
                }
            } else {
                const errorDiv = group.closest('.rating-options').querySelector('.invalid-feedback');
                if (errorDiv) {
                    errorDiv.remove();
                }
            }
        });

        if (!isValid) {
            // Scroll to first error
            const firstError = tab.querySelector('.is-invalid');
            if (firstError) {
                firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
                firstError.focus();
            }
        }

        return isValid;
    }

    // Function to collect all form data
    function collectFormData() {
        const formData = new FormData();

        // General Information
        formData.append('schedule_id', document.getElementById('schedule_id').value);
        formData.append('province', document.getElementById('province').value);
        formData.append('district', document.getElementById('district').value);
        formData.append('schoolName', document.getElementById('schoolName').value);
        formData.append('zone', document.getElementById('zone').value);
        formData.append('teacherName', document.getElementById('teacherName').value);
        formData.append('gender', document.getElementById('gender').value);
        formData.append('tsNumber', document.getElementById('tsNumber').value);
        formData.append('dob', document.getElementById('dob').value);
        formData.append('maritalStatus', document.getElementById('maritalStatus').value);
        formData.append('dofa', document.getElementById('dofa').value);
        formData.append('highestQualification', document.getElementById('highestQualification').value);
        formData.append('currentAppointment', document.getElementById('currentAppointment').value);
        formData.append('additionalResponsibility', document.getElementById('additionalResponsibility').value);
        formData.append('lastVisitDate', document.getElementById('lastVisitDate').value);
        formData.append('visitDate', document.getElementById('visitDate').value);

        // Lesson Particulars
        formData.append('classTaught', document.getElementById('classTaught').value);
        formData.append('grade', document.getElementById('grade').value);
        formData.append('enrollmentGirls', document.getElementById('enrollmentGirls').value);
        formData.append('enrollmentBoys', document.getElementById('enrollmentBoys').value);
        formData.append('totalEnrollment', document.getElementById('totalEnrollment').value);
        formData.append('subject', document.getElementById('subject').value);
        formData.append('topic', document.getElementById('topic').value);
        formData.append('lessonObjectives', document.getElementById('lessonObjectives').value);

        // Lesson Presentation (ratings)
        const ratingFields = [
            'personalAppearance', 'punctuality', 'teacherPreparedness', 'lessonIntroduction',
            'voiceProjection', 'wholeClassActivities', 'groupActivities', 'pupilsWrittenWork',
            'knowledgeSubjectMatter', 'availabilityResources', 'appropriatenessMaterials',
            'knowledgeSEN', 'classManagement', 'teacherPupilRelationship',
            'schemesOfWork', 'recordsOfWork', 'individualWorkPlan', 'lessonPlan',
            'timeTable', 'pupilsAssessmentRecords', 'classRegister', 'individualSetGoals'
        ];

        ratingFields.forEach(field => {
            const selected = document.querySelector(`input[name="${field}"]:checked`);
            formData.append(field, selected ? selected.value : '');
            //const comments = document.getElementById(`${field}Comments`);
            //if (comments) formData.append(`${field}Comments`, comments.value);
        });

        // Working Documents (file uploads)
        const fileFields = [
            'sowUpload', 'rowUpload', 'iwpUpload', 'lpUpload',
            'ttUpload', 'parUpload', 'crUpload', 'isgUpload'
        ];

        fileFields.forEach(field => {
            const fileInput = document.getElementById(field);
            if (fileInput.files.length > 0) {
                formData.append(field, fileInput.files[0]);
            }
        });

        // Observations
        formData.append('strengths', document.getElementById('strengths').value);
        formData.append('weaknesses', document.getElementById('weaknesses').value);
        formData.append('recommendations', document.getElementById('recommendations').value);
        // formData.append('followupDate', document.getElementById('followupDate').value);
        // formData.append('officerName', document.getElementById('officerName').value);
        // formData.append('monitorPosition', document.getElementById('monitorPosition').value);

        // Add signatures as data URLs
        if (!officerSigPad.isEmpty()) {
            formData.append('officerSignature', officerSigPad.toDataURL());
        }
        if (!schoolSigPad.isEmpty()) {
            formData.append('schoolSignature', schoolSigPad.toDataURL());
        }

        return formData;
    }

    // Function to submit form data to server
    async function submitFormData(formData) {
        const apiUrl = '/api/school/monitoring';

        try {
            const response = await fetch(apiUrl, {
                method: 'POST',
                body: formData,
                // Don't set Content-Type header when using FormData,
                // the browser will set it automatically with the correct boundary
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            throw error;
        }
    }


    //Initialize any other needed functionality
    // initializeForm();

    function initializeForm() {
        ('/api/province/provinces', 'fetchAndPopulateprovince', 'province_id', 'province_name');

        document.getElementById('province').addEventListener('change', function () {
            clearAndDisable(['district', 'zone', 'schoolName', 'teacherName']);
            showLoading('district');
            fetchAndPopulate(`/api/districts/districtsByProvinceId/${this.value}`, 'district', 'district_id', 'district_name');
        });

        document.getElementById('district').addEventListener('change', function () {
            clearAndDisable(['zone', 'schoolName', 'teacherName']);
            showLoading('zone');
            fetchAndPopulate(`/api/zone/getZonesByDistrictId/${this.value}`, 'zone', 'zone_id', 'zone_name');
        });

        document.getElementById('zone').addEventListener('change', function () {
            clearAndDisable(['schoolName', 'teacherName']);
            showLoading('schoolName');
            fetchAndPopulate(`/api/school/zoneSchools/${this.value}`, 'schoolName', 'school_id', 'school_name');
        });

        document.getElementById('schoolName').addEventListener('change', function () {
            clearAndDisable(['teacherName']);
            showLoading('teacherName');
            fetchAndPopulate(`/api/users/schoolTeachers/${this.value}`, 'teacherName', 'user_id', 'fname');
        });
    }

    const lookupScheduleBtn = document.getElementById('lookupSchedule');
    lookupScheduleBtn.addEventListener('click', setupScheduleLookup)

    async function setupScheduleLookup() {
        const scheduleIdElement = document.getElementById('schedule_id');
        const scheduleId = scheduleIdElement?.value?.trim();

        if (!scheduleId) {
            Swal.fire({
                title: 'Missing Schedule ID',
                text: 'Please enter a valid schedule ID to monitor.',
                icon: 'info'
            });
            return;
        }

        // Validate schedule ID (e.g., ensure it's numeric if required)
        if (!/^\d+$/.test(scheduleId)) {
            Swal.fire({
                title: 'Invalid Schedule ID',
                text: 'Schedule ID must be a valid number.',
                icon: 'warning'
            });
            return;
        }

        try {
            const response = await fetch(`/api/assignments/monitoringGeneralInfo/${encodeURIComponent(scheduleId)}`);
            if (!response.ok) {
                throw new Error(`HTTP error ${response.status}: Schedule not found`);
            }

            const data = await response.json();

            // Handle case where data is not an array or is empty
            if (!data || (Array.isArray(data) && data.length === 0)) {
                throw new Error('No schedule data returned');
            }

            // If data is an array, take the first element; otherwise, use the object
            const scheduleData = Array.isArray(data) ? data[0] : data;

            // Helper function to update <select> elements safely
            const updateSelectElement = (id, value, text) => {
                const selectElement = document.getElementById(id);
                if (!selectElement) {
                    alert(`Select element with ID "${id}" not found`);
                    return;
                }

                // Check if the option exists; if not, create it
                let optionExists = Array.from(selectElement.options).some(option => option.value == value);
                if (!optionExists && value && text) {
                    const option = document.createElement('option');
                    option.value = value;
                    option.text = text;
                    selectElement.appendChild(option);
                }

                // Set the selected value
                selectElement.value = value || '';
                if (selectElement.value !== value && value) {
                    alert(`Option with value "${value}" not found in select element "${id}"`);
                }
            };

            // Update select elements
            updateSelectElement('province', scheduleData.province_id, scheduleData.province_name);
            updateSelectElement('district', scheduleData.district_id, scheduleData.district_name);
            updateSelectElement('zone', scheduleData.zone_id, scheduleData.zone_name);
            updateSelectElement('schoolName', scheduleData.school_id, scheduleData.school_name);
            updateSelectElement('teacherName', scheduleData.user_id, `${scheduleData.fname} ${scheduleData.lname}`);
            updateSelectElement('gender', scheduleData.gender, `${scheduleData.gender}`);

            // Uncomment if needed
            // displayPlanDetails(scheduleData);

        } catch (error) {
            Swal.fire({
                title: 'Schedule Lookup Failed',
                text: `Unable to fetch schedule details: ${error.message}. Please try again later.`,
                icon: 'error'
            });
        }
    }

    async function fetchAndPopulate(url, selectId, valueKey, textKey) {
        const select = document.getElementById(selectId);
        try {
            select.disabled = true;
            select.innerHTML = '<option value="" disabled selected>⏳ Loading...</option>';

            const response = await fetch(url);
            const data = await response.json();

            select.innerHTML = ''; // Clear any loading message

            if (Array.isArray(data) && data.length > 0) {
                select.innerHTML = '<option value="" disabled selected>🔽 Choose ...</option>';
                data.forEach(item => {
                    const option = document.createElement('option');
                    option.value = item[valueKey];
                    option.textContent = item[textKey];
                    select.appendChild(option);
                });
            } else {
                select.innerHTML = '<option value="" disabled selected>❌ No records found</option>';
            }

        } catch (error) {
            select.innerHTML = '<option value="" disabled selected>⚠️ Failed to load data</option>';
        } finally {
            select.disabled = false;
        }
    }


    function clearAndDisable(fieldIds) {
        fieldIds.forEach(id => {
            const select = document.getElementById(id);
            if (select) {
                select.innerHTML = '<option value="" selected disabled>Choose ...</option>';
                select.disabled = true;
            }
        });
    }

    function showLoading(selectId) {
        const select = document.getElementById(selectId);
        select.innerHTML = `
            <option class="loading" disabled selected>
                <i class="fas fa-spinner fa-spin"></i> Loading...
            </option>`;
        select.disabled = true;
    }


    ////////////////////////////////////////form action ends here/////////////////////////
    // View management functions
    function showView(viewId) {
        const views = ['dashboard-overview', 'visits-view', 'new-visit-view', 'intervention-view', 'reports-view', 'intervention-reports-view'];

        views.forEach(id => {
            document.getElementById(id).classList.toggle('hidden', id !== viewId);
        });
    }

    function hideView(viewId) {
        ['dashboard-overview'].
            forEach(id => {
                if (id === viewId) {
                    document.getElementById(id).style.display = 'none';
                }
            })
    }

    // Navigation between views
    // document.getElementById('new-visit-btn').addEventListener('click', () => showView('new-visit-view'));
    document.getElementById('second-new-visit-btn').addEventListener('click', () => showView('new-visit-view'));
    document.getElementById('visits-view-btn').addEventListener('click', () => {
        hideView('dashboard-overview')
        showView('visits-view')
    });

    const params = new URLSearchParams(window.location.search);
    const scheduleId = params.get("schedule_id");

    if (scheduleId) {
        // Set the hidden input
        document.getElementById('schedule_id').value = scheduleId;

        // Show the new visit view directly
        showView('new-visit-view');
    }

    const btn1 = document.getElementById('intervention-view-btn2');
    btn1.addEventListener('click', interventionsHandlerFunction);

    async function interventionsHandlerFunction() {
        hideView('dashboard-overview')
        showView('intervention-view');
        try {
            const response = await fetch('/api/reports/getInterventionPlans');
            if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
            const reports = await response.json();
            renderInterventionPlans(Array.isArray(reports) ? reports : [reports]);
        } catch (error) {
            alert('Failed to load plans. Please try again.');
            window.location.href = '/api/reports/generate';
        }
    }


    document.getElementById('in-progress-intervention-plans-btn').addEventListener('click', () => {
        hideView('dashboard-overview')
        showView('intervention-view');
        loadPlans('in progress');
    });

    document.getElementById('needs-review-intervention-plans-btn').addEventListener('click', () => {
        hideView('dashboard-overview')
        showView('intervention-view');
        loadPlans('needs review');
    });

    document.getElementById('completed-intervention-plans-btn').addEventListener('click', () => {
        hideView('dashboard-overview')
        showView('intervention-view');
        loadPlans('completed');
    });

    scheduleBtn1 = document.getElementById('new-schedule')
    scheduleBtn2 = document.getElementById('new-schedule2')

    scheduleBtn1.addEventListener('click', newSchedulaModal);
    scheduleBtn2.addEventListener('click', newSchedulaModal);

    async function newSchedulaModal() {
        populateAssignmentTypes()
        populateZones()
        // const modal = new bootstrap.Modal(document.getElementById('assignmentModal'));
        // modal.show();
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

    async function loadPlans(status) {
        try {
            const response = await fetch(`/api/reports/interventionplans/${status}`)
            if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
            const reports = await response.json();
            renderInterventionPlans(Array.isArray(reports) ? reports : [reports]);
        } catch (error) {
            alert('Failed to load plans. Please try again.');
            window.location.href = '/api/reports/generate';
        }
    }

    const reportBtnIds = [
        'scheduledReportsBtn',
        'completedReportsBtn',
        'scheduledReportsBtn',
        'all_reportsReportsBtn',
        'awaiting_followupReportsBtn',
        'resolvedReportsBtn',
        'escalatedReportsBtn'
    ];

    // Add event listeners to dropdown items
    reportBtnIds.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener('click', async function (e) {
                e.preventDefault(); // Prevent default link behavior
                // Get status from data-status or data-resolved
                const status = this.dataset.status || this.dataset.resolved;

                // Hide dashboard and show reports view
                hideView('dashboard-overview');
                showView('reports-view');

                try {
                    const response = await fetch(`/api/reports/history/${status}`);
                    if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
                    const data = await response.json();
                    const reports = Array.isArray(data) ? data : [data];

                    renderReports(reports);

                    // Programmatically switch to the corresponding tab
                    const statusToTabMap = {
                        scheduled: 'scheduledReportsBtn',
                        awaiting_followupReportsBtn: 'awaiting_followup',
                        all_reportsReportsBtn: 'all_reports',
                        completed: 'completedReports',
                        flagged: 'flaggedReports',
                        resolved: 'resolvedReports',
                        escalated: 'escalatedReports'
                    };
                    const tabId = statusToTabMap[status] || 'completedReports'; // Fallback to completedReports
                    const tabButton = document.querySelector(`button[data-bs-target="#${tabId}"]`);
                    if (tabButton) {
                        new bootstrap.Tab(tabButton).show(); // Switch to the corresponding tab
                    }
                } catch (error) {
                    alert('Failed to load reports. Please try again.');
                }
            });
        } else {
            alert(`Element with ID ${id} not found.`);
        }
    });


    document.getElementById('interventionReportsViewBtn').addEventListener('click', async () => {
        const res = await fetch('/api/reports/intervention-monitoring-report')

        const data = await res.json()

        if (!res.ok) throw new Error(data.message || 'Assignment failed.');

        renderInterventionMonitoringReports(data)
    })

    function renderInterventionMonitoringReports(reports) {
        hideView('dashboard-overview')
        showView('intervention-reports-view');
        const tbody = document.querySelector('#intervention-reports-view tbody');
        tbody.innerHTML = ''; // Clear existing rows
        if (reports.length === 0) {
            const noRow = document.createElement('tr');
            noRow.innerHTML = `<td colspan="9" class="text-center py-3">No files found</td>`;
            tbody.appendChild(noRow);

        } else {
            reports.forEach(report => {
                const tr = document.createElement('tr');

                // Report Number
                const rnSchool = document.createElement('td');
                rnSchool.textContent = report.intervention_monitoring_id || 'N/A';
                tr.appendChild(rnSchool);

                // School Name
                const tdSchool = document.createElement('td');
                tdSchool.textContent = report.school_name || 'N/A';
                tr.appendChild(tdSchool);

                // Teacher
                const tdTeacher = document.createElement('td');
                tdTeacher.textContent = `${report.teacherFname || 'N/A'} ${report.teacherLname || 'N/A'}`;
                tr.appendChild(tdTeacher);

                // Monitor
                const mfMonitor = document.createElement('td');
                mfMonitor.textContent = `${report.first_monitor_fname || 'N/A'} ${report.first_monitor_lname || 'N/A'}`
                tr.appendChild(mfMonitor);

                // Monitor
                const tdMonitor = document.createElement('td');
                tdMonitor.textContent = `${report.monitor_fname || 'N/A'} ${report.monitor_lname || 'N/A'}`
                tr.appendChild(tdMonitor);

                // Monitoring Round
                const mrMonitor = document.createElement('td');
                mrMonitor.textContent = `${report.monitoring_round || 'N/A'}`
                tr.appendChild(mrMonitor);

                // Visit Date
                const tdDate = document.createElement('td');
                tdDate.textContent = report.visit_date ? new Date(report.monitoring_date).toLocaleDateString() : 'N/A';
                tr.appendChild(tdDate);

                // Performance Score with Progress Bar
                const tdScore = document.createElement('td');
                const progressDiv = document.createElement('div');
                progressDiv.className = 'progress';
                progressDiv.style.height = '15px';


                const progressBar = document.createElement('div');
                progressBar.className = `progress-bar ${getProgressBarClass(report.performance_score)}`;
                progressBar.style.width = `${report.progress_score || 0}%`;

                progressDiv.appendChild(progressBar);
                tdScore.appendChild(progressDiv);

                const small = document.createElement('small');
                small.textContent = `${report.progress_score || 0}%`;
                tdScore.appendChild(small);

                tr.appendChild(tdScore);

                // commmets
                const tdComment = document.createElement('td');
                tdComment.textContent = report.comments || 'N/A'
                tr.appendChild(tdComment);

                // flag status
                const tdFlag = document.createElement('td');
                tdFlag.textContent = report.performance_flag || 'N/A'
                tr.appendChild(tdFlag);

                // resolution status
                const tdResolution = document.createElement('td');
                tdResolution.textContent = report.resolution_status || 'N/A'
                tr.appendChild(tdResolution);

                // View Comment Button
                const tdButton = document.createElement('td');
                const button = document.createElement('button');
                button.className = 'btn btn-sm btn-outline-primary view-comment';
                button.setAttribute('data-comment', report.recommendations || 'No comments');
                button.setAttribute('data-teacher', report.teacher || 'Unknown');
                button.textContent = 'View';
                tdButton.appendChild(button);   // append View button to td
                tr.appendChild(tdButton);       // add td to row

                // Download Button
                const dwnButton = document.createElement('td');
                const dbutton = document.createElement('button');
                dbutton.className = 'btn btn-sm btn-outline-primary downloads';
                dbutton.setAttribute('data-downloads', report.intervention_monitoring_id || 'No report found');
                dbutton.textContent = 'Downloads';
                dwnButton.appendChild(dbutton); // append Download button to td
                tr.appendChild(dwnButton);      // add td to row

                // Delete Button
                const deleteButton = document.createElement('td');
                const dltbutton = document.createElement('button');
                dltbutton.className = 'btn btn-sm btn-outline-danger delete';
                dltbutton.setAttribute('data-delete', report.intervention_monitoring_id || 'No report found');
                dltbutton.textContent = 'Delete';
                deleteButton.appendChild(dltbutton); // append Download button to td
                tr.appendChild(deleteButton);      // add td to row


                tbody.appendChild(tr);
            });

        }
    }

    document.querySelector('#intervention-reports-view').addEventListener('click', async (e) => {
        if (!e.target.classList.contains('downloads')) return;

        const monitoringId = e.target.getAttribute('data-downloads');
        const tableBody = document.getElementById('intervetionFileTable');

        try {
            // Fetch documents from API
            const response = await fetch(`/api/reports/intervention-monitoring-documents/${monitoringId}`);
            if (!response.ok) throw new Error('Failed to fetch documents');

            const data = await response.json();

            // Clear existing table rows
            tableBody.innerHTML = '';

            // Add monitoring report download row            
            const reportRow = document.createElement('tr');
            const reportDownloadCell = document.createElement('td');
            reportDownloadCell.setAttribute('colspan', '3');
            const downloadLink = document.createElement('a');
            downloadLink.href = `/api/reports/download-intervention-report/${monitoringId}`;
            downloadLink.className = 'btn btn-sm btn-primary w-100';
            downloadLink.textContent = 'Download Report';
            downloadLink.setAttribute('role', 'button');
            downloadLink.setAttribute('aria-label', 'Download Report');
            reportDownloadCell.appendChild(downloadLink);
            reportRow.appendChild(reportDownloadCell);
            tableBody.appendChild(reportRow);

            // Handle no files case
            if (data.length === 0) {
                const noRow = document.createElement('tr');
                noRow.innerHTML = `<td colspan="3" class="text-center py-3">No files found</td>`;
                tableBody.appendChild(noRow);
            } else {
                // Populate table with document rows
                data.forEach(file => {
                    const row = document.createElement('tr');

                    // File Type
                    const fileTypeCell = document.createElement('td');
                    fileTypeCell.textContent = file.evidence || 'Unknown';
                    fileTypeCell.className = 'align-middle';
                    row.appendChild(fileTypeCell);

                    // Download Button
                    const downloadCell = document.createElement('td');
                    downloadCell.className = 'text-center align-middle';
                    const downloadBtn = document.createElement('a');
                    downloadBtn.href = `/api/reports/download/intervention-document/${file.intervention_monitoring_id}`;
                    downloadBtn.className = 'btn btn-sm btn-outline-primary';
                    downloadBtn.textContent = 'Download';
                    downloadBtn.setAttribute('role', 'button');
                    downloadBtn.setAttribute('aria-label', `Download ${file.evidence}`);
                    downloadCell.appendChild(downloadBtn);
                    row.appendChild(downloadCell);

                    tableBody.appendChild(row);
                });
            }

            // Initialize and show modal
            const modal = new bootstrap.Modal(document.getElementById('interventionDocumentsModal'), {
                backdrop: 'static',
                keyboard: false
            });
            modal.show();

        } catch (err) {
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: err.message,
                confirmButtonText: 'OK'
            });
        }
    });
    //////////////////////////////////////////////////////////////////////////////////////////////////////////
    const flaggedPerformance1 = document.getElementById('flaggedPerformance-btn');
    const flaggedPerformance2 = document.getElementById('flaggedPerformance-btn2');

    flaggedPerformance1.addEventListener('click', showFlaggedPerformance)
    flaggedPerformance2.addEventListener('click', showFlaggedPerformance)

    async function showFlaggedPerformance() {
        hideView('dashboard-overview')
        // showView('intervention-container');
        try {
            const response = await fetch('/api/reports/lowPerformingTeachers');
            if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
            const data = await response.json();
            const reports = Array.isArray(data) ? data : [data];
            renderLowPerformingteachers(reports);
        } catch (error) {
            alert('Failed to load reports. Please try again.');
        }
    };


    // Dynamic action options
    function getStatusActions(status) {
        const actions = {
            'needs review': [
                '<option value="">Choose...</option>',
                '<option value="assign_reviewer">Re Assign Monitor</option>',
                '<option value="request_info">Request Info</option>',
                '<option value="cancel">Cancel Plan</option>',
                '<option value="intervention Monitoring">Monitor</option>',
            ],
            'in progress': [
                '<option value="">Choose...</option>',
                '<option value="log_progress">Log Progress</option>',
                '<option value="request_extension">Extend Deadline</option>',
                '<option value="cancel">Cancel Plan</option>',
                '<option value="complete">Mark Complete</option>'
            ],
            'missed': [
                '<option value="">Choose...</option>',
                '<option value="intervention Monitoring">Monitor</option>',
                '<option value="re-assign_reviewer">Re-Assign Monitor</option>',
                '<option value="log_progress">Log Progress</option>',
                '<option value="request_extension">Extend Deadline</option>',
                '<option value="complete">Mark Complete</option>'
            ],
            'cancelled': [
                '<option value="">Choose...</option>',
                '<option value="intervention Monitoring">Monitor</option>',
                '<option value="assign_reviewer">Assign Monitor</option>',
                '<option value="log_progress">Log Progress</option>',
                '<option value="request_extension">Extend Deadline</option>',
                '<option value="complete">Mark Complete</option>'
            ],
            'completed': [
                '<option value="">Choose...</option>',
                '<option value="view_results">View Results</option>',
                '<option value="generate_report">Export Report</option>',
                '<option value="reopen">Reopen Plan</option>'
            ]
        };
        return actions[status] || ['<option>No actions available</option>'];
    }

    // Action handler
    async function handleStatusAction(selectElement, planId, currentStatus) {
        const action = selectElement.value;
        if (!action) return;

        let confirmationMsg = '';
        let apiEndpoint = '';
        let method = '';

        switch (action) {
            case 'assign_reviewer':
                //confirmationMsg = `Assign reviewer to Plan #${planId}?`;
                apiEndpoint = `/api/reports/${planId}/assign-reviewer`;
                method = 'get';
                break;
            case 'request_extension':
                const newDate = prompt("Enter new deadline (YYYY-MM-DD):");
                if (newDate) {
                    apiEndpoint = `/api/reports/${planId}/extend?date=${newDate}`;
                    method = 'post';
                }
                break;
            case 'complete':
                confirmationMsg = `Mark Plan #${planId} as completed?`;
                apiEndpoint = `/api/reports/${planId}/complete`;
                method = 'post';
                break;
            case 'reopen':
                confirmationMsg = `Reopen Plan #${planId}?`;
                apiEndpoint = `/api/reports/${planId}/reopen`;
                method = 'post';
                break;
            case 'intervention Monitoring':
                window.location.href = `/api/reports/intervention-monitoring/${planId}`;
                return;
            default:
                alert(`Unknown action`);
        }

        if (apiEndpoint && (confirmationMsg ? confirm(confirmationMsg) : true)) {
            const response = await fetch(apiEndpoint, {
                method: method,
                headers: {
                    'Content-Type': 'application/json'
                }
            })

            if (!response.ok) throw new Error('Action failed');

            const data = await response.json()

            // Handle response based on action
            switch (action) {
                case 'assign_reviewer':
                    populateMonitorModal(data);
                    const modal = new bootstrap.Modal(document.getElementById('monitorModal'), {
                        backdrop: 'static', // Optional: Prevent closing by clicking outside
                        keyboard: false // Optional: Prevent closing with ESC key
                    });
                    modal.show();
                    break;
                case 'request_extension':
                    Swal.fire('Deadline Extended', `New deadline: ${data.new_deadline}`, 'info');
                    break;
                case 'complete':
                    Swal.fire('Completed', `Plan #${planId} has been marked as complete.`, 'success');
                    break;
                case 'reopen':
                    Swal.fire('Reopened', `Plan #${planId} is now open.`, 'warning');
                    break;
                default:
                    populateMonitorModal(data);
                    // new bootstrap.Modal(document.getElementById('monitorModal')).show();

                    // const modal = new bootstrap.Modal(document.getElementById('monitorModal'), {
                    //     backdrop: 'static', // Optional: Prevent closing by clicking outside
                    //     keyboard: false // Optional: Prevent closing with ESC key
                    // });
                    modal.show();
            }

            //     // alert('Action successful!');
            //     document.getElementById('intervention-view-btn').click(); // Refresh
        }

        selectElement.value = ''; // Reset dropdown
    }

    function populateMonitorModal(data) {
        const plan = data.planDetails;

        // Set Plan ID (readonly)
        document.getElementById('modalPlanId').value = plan.schedule_id || '';

        // Populate assigned_to dropdown
        const assignedToSelect = document.getElementById('modalAssignedTo');
        assignedToSelect.innerHTML = '<option value="">Choose...</option>';
        data.monitors.forEach(monitor => {
            const option = document.createElement('option');
            option.value = monitor.user_id;
            option.textContent = `${monitor.monitor_fname} ${monitor.monitor_lname} - (${monitor.role_name})`;
            assignedToSelect.appendChild(option);
        });
        // Reset date
        document.getElementById('modalCompletionDate').value = '';
    }


    document.getElementById('monitorModalForm').addEventListener('submit', async function (e) {
        e.preventDefault();

        const formData = {
            schedule_id: this.report_id.value,
            monitor_id: this.monitor_id.value,
            scheduled_date: this.target_completion_date.value,
            scheduled_time: this.target_completion_time.value
        };

        try {
            const res = await fetch('/api/reports/assign-reviewer', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (!res.ok) throw new Error('Assignment failed.');
            Swal.fire('Success', 'Monitor assignment saved!', 'success');
            const modal = bootstrap.Modal.getInstance(document.getElementById('monitorModal'));
            modal.hide();
            document.getElementById('intervention-view-btn2').click(); // Refresh
        } catch (err) {
            Swal.fire('Error', err.message, 'error');
        }
    });


    function getStatusConfig(status) {
        const configs = {
            'needs review': { class: 'btn-danger', icon: 'fas fa-search' },
            'in progress': { class: 'btn-warning', icon: 'fas fa-spinner' },
            'completed': { class: 'btn-success', icon: 'fas fa-check' },
            'default': { class: 'btn-secondary', icon: 'fas fa-question' }
        };
        return configs[status] || configs.default;
    }



    // Render plans with status-based actions
    function renderInterventionPlans(reports) {
        const tbody = document.querySelector('#intervention-view tbody');
        if (reports.length > 0) {
            tbody.innerHTML = reports.map(report => {
                const status = (report.status || '').toLowerCase();
                const statusConfig = getStatusConfig(status);
                return `
                <tr>
                    <td>${report.teacher_fname || 'N/A'} ${report.teacher_lname || 'N/A'}</td>
                    <td>${report.school_name || 'N/A'}</td>
                    <td>${report.monitoring_focus || 'N/A'}</td>
                    <td>${report.notes || 'N/A'}</td>
                    <td>${report.scheduled_date ? new Date(report.scheduled_date).toLocaleDateString() : 'N/A'}</td>
                    <td>${report.scheduled_time || 'N/A'}</td>
                    <td>${report.monitor_fname || 'N/A'} ${report.monitor_lname || 'N/A'}</td>
                    <td>${report.created_at ? new Date(report.created_at).toLocaleDateString() : 'N/A'}</td>
                    <td>
                        <button class="btn btn-sm status-btn ${statusConfig.class}">
                            <i class="${statusConfig.icon}"></i> ${report.status || 'N/A'}
                        </button>
                    </td>
                    <td>
                        <select class="form-select action-dropdown" 
                                data-planid="${report.schedule_id}" 
                                data-current-status="${status}">
                            ${getStatusActions(status).join('')}
                        </select>
                    </td>
                </tr>
            `;
            }).join('');
        } else {
            tbody.innerHTML = `
            <tr>
                <td colspan="10" id = "no-plans">
                    No plans available
                </td>
            </tr>
        `;
        }
    }

    // Render plans with status-based actions
    function renderFiteredInterventionPlans(reports) {
        const tbody = document.querySelector('#intervention-view tbody');
        if (reports.length > 0) {
            tbody.innerHTML = reports.map(report => {
                const status = (report.status || '').toLowerCase();
                const assignment_status = (report.assignment_status || 'Not Assigned').toLowerCase();

                const statusConfig = getStatusConfig(status);
                return `
                <tr>
                    <td>${report.teacher || 'N/A'}</td>
                    <td>${report.school_name || 'N/A'}</td>
                    <td>${report.problem_areas || 'N/A'}</td>
                    <td>${report.strategies || 'N/A'}</td>
                    <td>${report.expected_outcomes || 'N/A'}</td>
                    <td>${report.monitoring_schedule || 'N/A'}</td>
                    <td>${report.target_completion_date ? new Date(report.target_completion_date).toLocaleDateString() : 'N/A'}</td>
                    <td>${report.monitor || 'N/A'}</td>
                    <td>${report.created_at ? new Date(report.created_at).toLocaleDateString() : 'N/A'}</td>
                    <td>
                        <button class="btn btn-sm status-btn ${statusConfig.class}">
                            <i class="${statusConfig.icon}"></i> ${report.status || 'N/A'}
                        </button>
                    </td>
                    <td>
                        <select class="form-select action-dropdown" 
                                data-plan-id="${report.plan_id}" 
                                data-current-status="${status}">
                            ${getStatusActions(assignment_status).join('')}
                        </select>
                    </td>
                    <td>
                        <button class="btn btn-sm btn-outline-primary view-comment"
                                data-report="${report || 'No report'}">
                            View
                        </button>
                    </td>
                </tr>
            `;
            }).join('');
        } else {
            tbody.innerHTML = `
            <tr>
                <td colspan="10" id = "no-plans">
                    No plans available
                </td>
            </tr>
        `;
        }
    }


    function renderReports(reports) {
        const tbody = document.querySelector('#reports-view tbody');
        tbody.innerHTML = ''; // Clear existing rows
        if (reports.length > 0) {
            reports.forEach(report => {
                const tr = document.createElement('tr');

                // Teacher
                const tdTeacher = document.createElement('td');
                tdTeacher.textContent = `${report.teacherFname || 'N/A'} ${report.teacherLname || 'N/A'}`;
                tr.appendChild(tdTeacher);

                // Monitor
                const tdMonitor = document.createElement('td');
                tdMonitor.textContent = `${report.monitor_fname || 'N/A'} ${report.monitor_lname || 'N/A'}`
                tr.appendChild(tdMonitor);

                // School Name
                const tdSchool = document.createElement('td');
                tdSchool.textContent = report.school_name || 'N/A';
                tr.appendChild(tdSchool);

                // Visit Date
                const tdDate = document.createElement('td');
                tdDate.textContent = report.visit_date ? new Date(report.visit_date).toLocaleDateString() : 'N/A';
                tr.appendChild(tdDate);

                // Performance Score with Progress Bar
                const tdScore = document.createElement('td');
                const progressDiv = document.createElement('div');
                progressDiv.className = 'progress';
                progressDiv.style.height = '15px';


                const progressBar = document.createElement('div');
                progressBar.className = `progress-bar ${getProgressBarClass(report.performance_score)}`;
                progressBar.style.width = `${report.performance_score || 0}%`;

                progressDiv.appendChild(progressBar);
                tdScore.appendChild(progressDiv);

                const small = document.createElement('small');
                small.textContent = `${report.performance_score || 0}%`;
                tdScore.appendChild(small);

                tr.appendChild(tdScore);

                // commmets
                const tdComment = document.createElement('td');
                tdComment.textContent = report.performance_band || 'N/A'
                tr.appendChild(tdComment);

                // flag status
                const tdFlag = document.createElement('td');
                tdFlag.textContent = report.performance_flag || 'N/A'
                tr.appendChild(tdFlag);

                // resolution status
                const tdResolution = document.createElement('td');
                tdResolution.textContent = report.resolution_status || 'N/A'
                tr.appendChild(tdResolution);

                // View Comment Button
                const tdButton = document.createElement('td');
                const button = document.createElement('button');
                button.className = 'btn btn-sm btn-outline-primary view-comment';
                button.setAttribute('data-comment', report.recommendations || 'No comments');
                button.setAttribute('data-teacher', report.teacher || 'Unknown');
                button.textContent = 'View';
                tdButton.appendChild(button);   // append View button to td
                tr.appendChild(tdButton);       // add td to row

                // Download Button
                const dwnButton = document.createElement('td');
                const dbutton = document.createElement('button');
                dbutton.className = 'btn btn-sm btn-outline-primary downloads';
                dbutton.setAttribute('data-downloads', report.monitoring_id || 'No report found');
                dbutton.textContent = 'Downloads';
                dwnButton.appendChild(dbutton); // append Download button to td
                tr.appendChild(dwnButton);      // add td to row

                // Delete Button
                const deleteButton = document.createElement('td');
                const dltbutton = document.createElement('button');
                dltbutton.className = 'btn btn-sm btn-outline-danger delete-btn';
                dltbutton.setAttribute('data-id', report.monitoring_id || 'No report found');
                dltbutton.setAttribute('data-school', report.school_name || 'No school found');
                dltbutton.textContent = 'Delete';
                deleteButton.appendChild(dltbutton); // append Delete button to td
                tr.appendChild(deleteButton);      // add td to row


                tbody.appendChild(tr);
            });
        } else {
            const noRow = document.createElement('tr');
            noRow.innerHTML = `<td colspan="9" class="text-center py-3">No files found</td>`;
            tbody.appendChild(noRow);
        }
    }

    function renderLowPerformingteachers(reports) {
        const contentDiv = document.getElementById('intervention-content');
        contentDiv.innerHTML = ''; // Clear existing content

        if (reports.length > 0) {
            const card = document.createElement('div');
            card.className = 'card shadow-sm border-0';

            // Card Header
            const cardHeader = document.createElement('div');
            cardHeader.className = 'card-header bg-primary text-white py-3';
            cardHeader.innerHTML = `
            <div class="d-flex justify-content-between align-items-center">
                <h5 class="mb-0">Active Intervention Cases</h5>
                <span class="badge bg-white text-primary">${reports.length} cases</span>
            </div>`;
            card.appendChild(cardHeader);

            // Card Body
            const cardBody = document.createElement('div');
            cardBody.className = 'card-body p-0';
            const tableResponsive = document.createElement('div');
            tableResponsive.className = 'table-responsive';
            const table = document.createElement('table');
            table.className = 'table table-hover align-middle mb-0';
            table.innerHTML = `
            <thead class="table-light">
                <tr>
                <th class="ps-4">School Name</th>
                <th>Teacher Name</th>
                <th>Teacher Email</th>
                <th>Supervising Officer</th>
                <th>Target Areas</th>
                <th class="text-end pe-4">Actions</th>
                </tr>
            </thead>
            <tbody id="intervention-container"></tbody>
            `;
            tableResponsive.appendChild(table);
            cardBody.appendChild(tableResponsive);
            card.appendChild(cardBody);

            // Card Footer
            const cardFooter = document.createElement('div');
            cardFooter.className = 'card-footer bg-light py-3';
            cardFooter.innerHTML = `
            <div class="d-flex justify-content-between align-items-center">
                <small class="text-muted">Last updated: ${new Date().toLocaleString()}</small>
                <button class="btn btn-sm btn-outline-primary">
                <i class="fas fa-download me-1"></i> Export Data
                </button>
            </div>`;
            card.appendChild(cardFooter);

            contentDiv.appendChild(card);

            const tbody = table.querySelector('#intervention-container');
            reports.forEach(report => {
                const tr = document.createElement('tr');
                tr.className = 'intervention-row';

                // School Name
                const tdSchool = document.createElement('td');
                tdSchool.className = 'ps-4 fw-semibold';
                tdSchool.textContent = report.school_name || 'N/A';
                tdSchool.setAttribute('data-school-id', report.school_id || 'N/A');
                tr.appendChild(tdSchool);

                // Teacher
                const tdTeacher = document.createElement('td');
                const initials = (`${report.teacher_fname || 'N/A'} ${report.teacher_lname || 'N/A'}`)
                    .split(' ')
                    .map(n => n[0] || '')
                    .join('')
                    .toUpperCase();
                tdTeacher.innerHTML = `
                <div class="d-flex align-items-center">
                <div class="avatar-sm me-2 bg-light">
                    <span class="avatar-initials text-primary">${initials}</span>
                </div>
                ${report.teacher_fname || 'N/A'} ${report.teacher_lname || 'N/A'}
                </div>`;
                tr.appendChild(tdTeacher);

                // Email
                const tdEmail = document.createElement('td');
                tdEmail.innerHTML = `<a href="mailto:${report.teacher_email || '#'}" class="text-decoration-none">${report.teacher_email || 'N/A'}</a>`;
                tr.appendChild(tdEmail);

                // Supervisor
                const tdSupervisor = document.createElement('td');
                tdSupervisor.innerHTML = `<span class="badge bg-light text-dark">${report.officer_fname || 'N/A'} ${report.officer_lname || 'N/A'}</span>`;
                tr.appendChild(tdSupervisor);

                // Target Areas
                const tdTargetAreas = document.createElement('td');
                tdTargetAreas.innerHTML = `<span class="badge bg-light text-dark">${report.comments || 'N/A'}</span>`;
                tr.appendChild(tdTargetAreas);

                // Actions
                const tdActions = document.createElement('td');
                tdActions.className = 'text-end pe-4';
                tdActions.innerHTML = `
                <button class="btn btn-sm btn-primary rounded-pill px-3 py-1 generatePlanBtn" data-report_id = "${report.monitoring_id || 'null'}">
                <i class="fas fa-file-contract me-1"></i> Generate Plan
                </button>`;
                tr.appendChild(tdActions);

                tbody.appendChild(tr);
            });
        } else {
            const emptyState = document.createElement('div');
            emptyState.className = 'empty-state text-center py-5';
            emptyState.innerHTML = `
            <div class="empty-state-icon mb-4">
                <i class="fas fa-check-circle fa-4x text-success"></i>
            </div>
            <h3 class="h4 text-success mb-3">No intervention needed!</h3>
            <p class="text-muted mb-4">All teachers have assigned plans or are currently meeting performance expectations. 🎉</p>
            <a class="btn btn-outline-primary" id="viewPerformanceDashboardBtn" href="/api/reports/generate">
                <i class="fas fa-chart-line me-1"></i> View Performance Dashboard
            </a>`;
            contentDiv.appendChild(emptyState);
        }

        // Attach modal openers to all buttons with the class
        document.querySelectorAll('.generatePlanBtn').forEach(btn => {
            btn.addEventListener('click', async () => {
                const report_id = btn.dataset.report_id;

                try {
                    const response = await fetch(`/api/reports/generateinterventionplan/${report_id}`);
                    // if (!response.ok) throw new Error('Failed to load intervention plan details');
                    if (!response.ok) {
                        const errorData = await response.json();
                        throw new Error(errorData.error || 'Failed to load intervention plan details');
                    }

                    const data = await response.json();

                    // Inject form into modal
                    renderPlanForm(data);

                } catch (err) {
                    Swal.fire('Error', err.message, 'error');
                }
            });
        });
    }


    function renderPlanForm(data) {
        const performance = data.performance;

        // Initialize the modal
        const modal = new bootstrap.Modal(document.getElementById('planModal'), {
            backdrop: 'static', // Optional: Prevent closing by clicking outside
            keyboard: false // Optional: Prevent closing with ESC key
        });

        // Show the modal
        modal.show();

        // Set modal title
        const planModal = document.getElementById('planModalTitle');
        planModal.textContent = `Create Intervention Plan for ${performance.fname} ${performance.lname}`;

        // Inject form into modal body
        document.getElementById('planModalBody').innerHTML = `
        <form action="" method="POST" id="saveInterventionPlanForm">
            <input type="hidden" name="report_id" value="${performance.monitoring_id}">
            <input type="hidden" name="teacher_id" value="${performance.teacher_id}">
            <input type="hidden" name="school_id" value="${performance.school_id}">
            <div class="mb-3">
                <label class="form-label">Problem Areas</label>
                <textarea name="problem_areas" class="form-control" rows="3" required readonly>${performance.weaknesses || ''}</textarea>
            </div>
            <div class="mb-3">
                <label class="form-label">Monitoring Focus Area</label>
                <textarea name="focus_area" class="form-control" rows="2" placeholder="E.g. Improved student engagement..." required></textarea>
            </div>
            <div class="mb-3">
                <label class="form-label">Brief Notes</label>
                <textarea name="notes" class="form-control" rows="3" placeholder="E.g. Key points to remember..." required></textarea>
            </div>
            <div class="mb-3">
                <label class="form-label">Monitoring Date</label>
                <input type="date" name="scheduled_date" class="form-control" required>
            </div>
            <div class="mb-3">
                <label class="form-label">Monitoring Time</label>
                <input type="time" name="scheduled_time" class="form-control" required>
            </div>
            <div class="mb-3">
                <label for="modalschedule_type" class="form-label">Monitoring Type</label>
                <select id="modalschedule_type" name="schedule_type" class="form-select" required>
                    <option value="">Choose...</option>
                </select>
            </div>
            <div class="mb-3">
                <label for="modalAssignedTo" class="form-label">Assigned Monitor</label>
                <select id="modalAssignedTo" name="monitor" class="form-select" required>
                    <option value="">choose...</option>
                </select>
            </div>
            <div class="d-grid">
                <button type="submit" class="btn btn-primary" id="saveInterventionPlanForm-btn">Save Intervention Plan</button>
            </div>
        </form>
    `;

        // Populate monitors select
        const monitorsSelect = document.getElementById("modalAssignedTo");
        if (Array.isArray(data.monitors)) {
            data.monitors.forEach(officer => {
                const opt = document.createElement("option");
                opt.value = officer.user_id;
                opt.textContent = `${officer.fname} ${officer.lname}`;
                monitorsSelect.appendChild(opt);
            });
        }

        // Populate schedule type select
        const scheduleTypeSelect = document.getElementById("modalschedule_type");
        if (Array.isArray(data.schedule_type)) {
            data.schedule_type.forEach(schedule => {
                if (schedule.assignment_type_name === 'intervention monitoring') {
                    const opt = document.createElement("option");
                    opt.value = schedule.assignment_types_id;
                    opt.textContent = schedule.assignment_type_name;
                    scheduleTypeSelect.appendChild(opt);
                }
            });
        }

        document.getElementById('saveInterventionPlanForm').addEventListener('submit', async function (event) {
            event.preventDefault();

            const submitBtn = document.getElementById('saveInterventionPlanForm-btn');

            // Disable button and show loading text
            submitBtn.disabled = true;
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Saving...';

            // Validate required fields
            let isValid = true;
            this.querySelectorAll('[required]').forEach(field => {
                if (!field.value.trim()) {
                    isValid = false;
                    field.classList.add('is-invalid');
                } else {
                    field.classList.remove('is-invalid');
                }
            });

            if (!isValid) {
                Swal.fire('Missing Fields', 'Please fill in all required fields.', 'warning');
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
                return;
            }

            // Collect form data
            const formData = {
                report_id: this.report_id.value,
                school_id: this.school_id.value,
                teacher_id: this.teacher_id.value,
                focus_area: this.focus_area.value,
                notes: this.notes.value,
                scheduled_date: this.scheduled_date.value,
                scheduled_time: this.scheduled_time.value,
                monitor_id: this.monitor.value,
                schedule_type: this.schedule_type.value
            };

            try {
                const res = await fetch('/api/reports/saveinterventionplan', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData)
                });

                const response = await res.json();

                if (!res.ok) throw new Error(`${response.message} || Assignment failed.`);

                this.reset();
                modal.hide(); // Close the modal on success
                Swal.fire('Success', `${response.message}`, 'success');
                // Optional: Refresh the table
                document.getElementById('flaggedPerformance-btn').click();
            } catch (err) {
                Swal.fire('Error', 'Error generating schedule. Try again.', 'error');
            } finally {
                // Re-enable button and restore text
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            }
        });

    }




    function showCommentModal(teacher, comment) {
        const modal = bootstrap.Modal.getOrCreateInstance('#commentModal');
        document.getElementById('commentModalLabel').textContent = `Comments for ${teacher}`;
        document.getElementById('commentModalBody').textContent = comment;
        modal.show();
    }

    // Progress bar color function
    function getProgressBarClass(score) {
        score = score || 0;
        if (score >= 75) return 'bg-success';
        if (score <= 40) return 'bg-warning';
        return 'bg-danger';
    }

    // Event delegation for action dropdowns
    document.addEventListener('change', function (e) {
        if (e.target.classList.contains('action-dropdown')) {
            const select = e.target;
            handleStatusAction(
                select,
                select.dataset.planid,
                select.dataset.currentStatus
            );
        }
    });

    // Event delegation for comment buttons
    document.querySelector('#reports-view').addEventListener('click', (e) => {
        if (e.target.classList.contains('view-comment')) {
            const comment = e.target.getAttribute('data-comment');
            const teacher = e.target.getAttribute('data-teacher');
            showCommentModal(teacher, comment);
        }
    });

    /**
 * Handles the display of monitoring documents in a modal.
 * Fetches documents from the API and populates a table dynamically.
 */
    document.querySelector('#reports-view').addEventListener('click', async (e) => {
        if (!e.target.classList.contains('downloads')) return;

        const monitoringId = e.target.getAttribute('data-downloads');
        const tableBody = document.getElementById('fileTable');
        const DOC_LABEL = {
            sow: 'Scheme of Work',
            row: 'Record of Work',
            iwp: 'Individual Work Plan',
            lp: 'Lesson Plan',
            tt: 'Time Table',
            par: 'Pupils Assessment Records',
            cr: 'Class Register',
            isg: 'Individual Set Goals'
        };

        try {
            // Fetch documents from API
            const response = await fetch(`/api/reports/monitoring-documents/${monitoringId}`);
            if (!response.ok) throw new Error('Failed to fetch documents');

            const data = await response.json();

            // Clear existing table rows
            tableBody.innerHTML = '';

            // Add monitoring report download row
            const reportRow = document.createElement('tr');
            const reportDownloadCell = document.createElement('td');
            reportDownloadCell.setAttribute('colspan', '3');
            const downloadLink = document.createElement('a');
            downloadLink.href = `/api/reports/download-report/${monitoringId}`;
            downloadLink.className = 'btn btn-sm btn-primary w-100';
            downloadLink.textContent = 'Download Monitoring Report';
            downloadLink.setAttribute('role', 'button');
            downloadLink.setAttribute('aria-label', 'Download Monitoring Report');
            reportDownloadCell.appendChild(downloadLink);
            reportRow.appendChild(reportDownloadCell);
            tableBody.appendChild(reportRow);

            // Handle no files case
            if (data.length === 0) {
                const noRow = document.createElement('tr');
                noRow.innerHTML = `<td colspan="3" class="text-center py-3">No files found</td>`;
                tableBody.appendChild(noRow);
            } else {
                // Populate table with document rows
                data.forEach(file => {
                    const row = document.createElement('tr');

                    // File Type
                    const fileTypeCell = document.createElement('td');
                    fileTypeCell.textContent = DOC_LABEL[file.document_type] || 'Unknown';
                    fileTypeCell.className = 'align-middle';
                    row.appendChild(fileTypeCell);

                    // File Name
                    // const fileNameCell = document.createElement('td');
                    // fileNameCell.textContent = file.original_name;
                    // fileNameCell.className = 'align-middle';
                    // row.appendChild(fileNameCell);

                    // Download Button
                    const downloadCell = document.createElement('td');
                    downloadCell.className = 'text-center align-middle';
                    const downloadBtn = document.createElement('a');
                    downloadBtn.href = `/api/reports/download/${file.monitoring_documents_id}`;
                    downloadBtn.className = 'btn btn-sm btn-outline-primary';
                    downloadBtn.textContent = 'Download';
                    downloadBtn.setAttribute('role', 'button');
                    downloadBtn.setAttribute('aria-label', `Download ${file.original_name}`);
                    downloadCell.appendChild(downloadBtn);
                    row.appendChild(downloadCell);

                    tableBody.appendChild(row);
                });
            }

            // Initialize and show modal
            const modal = new bootstrap.Modal(document.getElementById('documentsModal'), {
                backdrop: 'static',
                keyboard: false
            });
            modal.show();

        } catch (err) {
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: err.message,
                confirmButtonText: 'OK'
            });
        }
    });



    // Initialize with visits view shown by default
    //fetch monitoring visits
    async function fetchTableData() {
        try {
            const response = await fetch('/api/school/getAllMonitoring');
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

            const data = await response.json();

            const tbody = document.querySelector('.monitoring-table tbody');
            tbody.innerHTML = ''; // Clear existing content

            // Check if data.monitoringData exists and is an array
            if (!data || !Array.isArray(data.monitoringData)) {
                tbody.innerHTML = '<tr><td colspan="6">No data available</td></tr>';
                return;
            }

            if (data.monitoringData.length === 0) {
                tbody.innerHTML = '<tr><td colspan="6">No monitoring records found.</td></tr>';
                return;
            }

            data.monitoringData.forEach(item => {
                const visitDate = new Date(item.visit_date).toLocaleDateString();
                const lastVisitDate = item.last_visit_date ? new Date(item.last_visit_date).toLocaleDateString() : '';
                const teacherName = `${item.fname} ${item.lname}` ?? `Teacher ID: ${item.teacher_id ?? 'Unknown'}`;
                const performanceBand = item.performance_band || 'N/A';
                const performanceScore = item.performance_score || '';

                const row = document.createElement('tr');
                row.innerHTML = `
                <td>${item.school_name || item.school_id}</td>
                <td>${visitDate}</td>
                <td>${teacherName}</td>
                <td>${item.recommendations || 'N/A'}</td>
                <td>${performanceBand} (${performanceScore})</td>
                <td>
                    <button class="btn btn-sm btn-primary edit-btn" data-id="${item.monitoring_id}" data-school="${item.school_id}">Edit</button>
                    <button class="btn btn-sm btn-danger delete-btn" data-id="${item.monitoring_id}" data-school="${item.school_id}">Delete</button>
                </td>
            `;
                tbody.appendChild(row);
            });

        } catch (error) {
            const tbody = document.querySelector('.monitoring-table tbody');
            tbody.innerHTML = '<tr><td colspan="6">Error loading data</td></tr>';
        }
    }

    // async function teacherPerformanceDashboard() {
    //     try {
    //         const response = await fetch('/api/reports/teacher-Performance-dashboard-data');
    //         if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    //         const data = await response.json();
    //         // document.getElementById('schools-count').textContent = data.schools;
    //         // document.getElementById('teachers-count').textContent = data.teachers;
    //         // document.getElementById('visits-count').textContent = data.visits;
    //         document.getElementById('interventions-active-count').textContent = data.interventionsActiveCount.activeInterventionCases;
    //         document.getElementById('best-performing-teachers-count').textContent = data.topPerformersCount.topPerformers;
    //         document.getElementById('flagged-performance-count').textContent = data.flaggedPerformanceCount.flaggedPerformance
    //     } catch (error) {
    //         console.error('Fetch error:', error);
    //     }
    // }

    // Call this function on page load
    // async function teacherPerformanceDashboard() {
    //     try {
    //         const response = await fetch('/api/reports/teacher-Performance-dashboard-data');
    //         if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    //         const data = await response.json();
    //         // document.getElementById('schools-count').textContent = data.schools;
    //         // document.getElementById('teachers-count').textContent = data.teachers;
    //         // document.getElementById('visits-count').textContent = data.visits; unmonitoredTeachersCount
    //         // document.getElementById('interventions-active-count').textContent = data.interventionsActiveCount.activeInterventionCases;
    //         // document.getElementById('best-performing-teachers-count').textContent = data.topPerformersCount.topPerformers;
    //         // document.getElementById('flagged-performance-count').textContent = data.flaggedPerformanceCount.flaggedPerformance

    //         //call distint elements
    //         document.getElementById('unmonitored-teachers-count').textContent = data.unmonitoredTeachersCount.unmonitoredTeachers
    //     } catch (error) {
    //         console.error('Fetch error:', error);
    //     }
    // }

    // teacherPerformanceDashboard()
    fetchTableData();


    const deleteBtn = document.querySelector('.monitoring-table');
    const deleteReportsBtn = document.querySelector('#reports-view')

    deleteBtn.addEventListener('click', function (e) {
        if (e.target.classList.contains('edit-btn')) {
            const id = e.target.getAttribute('data-id');
            const school = e.target.getAttribute('data-school');
            alert('Edit record for ' + school + ' (ID: ' + id + ')');
            // Call your edit function here
        }

        if (e.target.classList.contains('delete-btn')) {
            const id = e.target.getAttribute('data-id');
            const school = e.target.getAttribute('data-school');

            if (confirm('Are you sure you want to delete record for ' + school + ' (ID: ' + id + ')?')) {
                fetch('/api/school/delete/monitoring', {
                    method: 'POST', // or 'DELETE' if your server supports it
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ id }) // send the ID to the server
                })
                    .then(response => {
                        if (!response.ok) {
                            throw new Error('Network response was not ok');
                        }
                        return response.json();
                    })
                    .then(data => {
                        if (data.success) {
                            alert('Deleted ' + school + ' (ID: ' + id + ')');
                            // Optionally remove the row from the DOM
                            const row = e.target.closest('tr');
                            if (row) row.remove();
                        } else {
                            alert('Failed to delete record: ' + (data.message || 'Unknown error'));
                        }
                    })
                    .catch(error => {
                        alert('An error occurred while deleting the record.');
                    });
            }
        }

    });

    deleteReportsBtn.addEventListener('click', function (e) {
        if (e.target.classList.contains('edit-btn')) {
            const id = e.target.getAttribute('data-id');
            const school = e.target.getAttribute('data-school');
            alert('Edit record for ' + school + ' (ID: ' + id + ')');
            // Call your edit function here
        }

        if (e.target.classList.contains('delete-btn')) {
            const id = e.target.getAttribute('data-id');
            const school = e.target.getAttribute('data-school');

            if (confirm('Are you sure you want to delete record for ' + school + ' (ID: ' + id + ')?')) {
                fetch('/api/school/delete/monitoring', {
                    method: 'POST', // or 'DELETE' if your server supports it
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ id }) // send the ID to the server
                })
                    .then(response => {
                        if (!response.ok) {
                            throw new Error('Network response was not ok');
                        }
                        return response.json();
                    })
                    .then(data => {
                        if (data.success) {
                            alert('Deleted ' + school + ' (ID: ' + id + ')');
                            // Optionally remove the row from the DOM
                            const row = e.target.closest('tr');
                            if (row) row.remove();
                        } else {
                            alert('Failed to delete record: ' + (data.message || 'Unknown error'));
                        }
                    })
                    .catch(error => {
                        alert('An error occurred while deleting the record.');
                    });
            }
        }

    });
});