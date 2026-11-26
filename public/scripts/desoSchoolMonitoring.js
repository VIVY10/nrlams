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
            alert('Please complete all required fields before submitting.');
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
    initializeForm();

    function initializeForm() {
        fetchAndPopulate('/api/province/provinces', 'province', 'province_id', 'province_name');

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
        ['visits-view', 'new-visit-view', 'intervention-view', 'reports-view'].
            forEach(id => {
                document.getElementById(id).style.display = id === viewId ? 'block' : 'none';
            });
    }

//     function showView(viewId) {
//     const views = ['dashboard-overview', 'visits-view', 'new-visit-view', 'intervention-view', 'reports-view' ];

//     views.forEach(id => {
//         document.getElementById(id).classList.toggle('hidden', id !== viewId);
//     });
// }
    function hideView(viewId) {
        ['dashboard-overview'].
            forEach(id => {
                if (id === viewId) {
                    document.getElementById(id).style.display = 'none';
                }
            })
    }

    // Navigation between views
    document.getElementById('new-visit-btn').addEventListener('click', () => showView('new-visit-view'));
    document.getElementById('second-new-visit-btn').addEventListener('click', () => showView('new-visit-view'));
    document.getElementById('visits-view-btn').addEventListener('click', () => {
        hideView('dashboard-overview')
        showView('visits-view')
    });

    const btn1 = document.getElementById('intervention-view-btn');
    const btn2 = document.getElementById('intervention-view-btn2');

    btn1.addEventListener('click', interventionsHandlerFunction);
    btn2.addEventListener('click', interventionsHandlerFunction);

    async function interventionsHandlerFunction() {
        hideView('dashboard-overview')
        showView('intervention-view');
        try {
            const response = await fetch('/api/reports/getInterventionPlans');
            if (response.status === 404) {
                alert('No plans available yet.');
                return window.location.href = '/api/Reports/lowPerformingTeachers';
            }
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

    document.getElementById('assigned').addEventListener('click', () => {
        hideView('dashboard-overview')
        showView('intervention-view');
        loadFilteredPlans('assigned');
    });

    document.getElementById('not-assigned').addEventListener('click', () => {
        hideView('dashboard-overview')
        showView('intervention-view');
        //showView('filtered-intervention-view-btns')
        loadFilteredPlans('not-assigned');
    });


    document.getElementById('new-schedule').addEventListener('click', async () => {
        populateAssignmentTypes()
        populateZones()
        const modal = new bootstrap.Modal(document.getElementById('assignmentModal'));
        modal.show();
    });


    const assignmentTypeSelect = document.getElementById('modalAssignmentType');
    const planIdInput = document.getElementById('modalPlanId');
    const msgSpan = document.getElementById('msg');

    assignmentTypeSelect.addEventListener('change', function (event) {
        const selectedText = event.target.options[event.target.selectedIndex].text;

        if (selectedText.toLowerCase() === 'intervention monitoring') {
            planIdInput.required = true; // use property
            msgSpan.textContent = '*';
            msgSpan.style.color = 'red';
        } else {
            planIdInput.required = false; // remove required
            msgSpan.textContent = '';
            planIdInput.textContent = ''
        }
    });


    document.getElementById('zone_id').addEventListener('change', function (event) {
        zone_id = event.target.value
        populateSchools(zone_id)

    })

    document.getElementById('school_id').addEventListener('change', function (event) {
        school_id = event.target.value
        populateTeachers(school_id)
        populateMonitors(school_id)
    })

    // document.getElementById('assigned').addEventListener('change', () => loadPlans());
    // document.getElementById('search').addEventListener('input', () => loadPlans());

    async function loadschoolAdminAssignedPlans() {
        try {
            const response = await fetch(`/api/reports/schoolAdminAssignedPlans`)
            if (response.status === 404) {
                alert(`No Assigned plans available yet.`);
                return window.location.href = '/api/Reports/generate';
            }
            if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
            const reports = await response.json();
            renderFiteredInterventionPlans(Array.isArray(reports) ? reports : [reports]);
        } catch (error) {
            alert('Failed to load plans. Please try again.');
            window.location.href = '/api/reports/generate';
        }
    }

    //populate assugnment types for schedule monitoring modal
    async function populateAssignmentTypes() {
        const response = await fetch('/api/assignments/getAssignmentTypes')
        if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
        const data = await response.json();

        // Populate assigned_to dropdown
        const assignmentTypeSelect = document.getElementById('modalAssignmentType');
        assignmentTypeSelect.innerHTML = '<option value="">Choose...</option>';
        data.forEach(assignmentType => {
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
            option.textContent = `${teacher.fname}  ${teacher.lname} + "-" + ${teacher.role_name};`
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
            option.textContent = `${teacher.fname} ${teacher.lname}`;
            monitorSelect.appendChild(option)
        })
    }

    document.getElementById('assignmentModalForm').addEventListener('submit', async function (e) {
        e.preventDefault();

        const planInput = this.modalPlanId;

        const selectedText = this.modalAssignmentType.options[
            this.modalAssignmentType.selectedIndex
        ].text.toLowerCase();

        if (selectedText === 'intervention monitoring') {
            planInput.required = true;
        } else {
            planInput.required = false;
        }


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
            assignment_type: this.modalAssignmentType.value,
            plan_id: this.modalPlanId.value,
            school_id: this.school_id.value,
            teacher_id: this.teacher_id.value,
            monitor: this.monitor.value,
            target_completion_date: this.modalCompletionDate.value,
            target_completion_time: this.modalCompletionTime.value,
            focus_area: this.modalFocusArea.value,
            notes: this.notes.value
        };

        try {
            const res = await fetch('/api/assignments/create-assignment', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (!res.ok) throw new Error('Assignment failed.');
            this.reset();

            const modal = bootstrap.Modal.getInstance(document.getElementById('assignmentModal'));
            modal.hide();
            // document.activeElement.blur();
            Swal.fire('Success', 'Monitor assignment saved!', 'success');
            // window.location.href = '/api/reports/generate';

        } catch (err) {
            Swal.fire('Error', err.message, 'error');
        }
    });
    // document.getElementById('school').addEventListener('change', () => loadPlans());
    // document.getElementById('assigned').addEventListener('change', () => loadPlans());
    // document.getElementById('search').addEventListener('input', () => loadPlans());

    async function loadPlans(status) {
        try {
            const response = await fetch(`/api/reports/interventionplans/${status}`)
            if (response.status === 404) {
                alert(`No plans available yet for status ${status}.`);
                return window.location.href = '/api/Reports/generate';
            }
            if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
            const reports = await response.json();
            renderInterventionPlans(Array.isArray(reports) ? reports : [reports]);
        } catch (error) {
            alert('Failed to load plans. Please try again.');
            window.location.href = '/api/reports/generate';
        }
    }

    async function loadFilteredPlans(status) {
        try {
            const response = await fetch(`/api/reports/filtered-plans/${status}`)
            if (response.status === 404) {
                alert(`No plans available yet for status ${status}.`);
                return window.location.href = '/api/Reports/generate';
            }
            if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
            const reports = await response.json();
            renderFiteredInterventionPlans(Array.isArray(reports) ? reports : [reports]);
        } catch (error) {
            alert('Failed to load plans. Please try again.');
            window.location.href = '/api/reports/generate';
        }
    }




    document.getElementById('reports-view-btn').addEventListener('click', async function () {
        hideView('dashboard-overview')
        showView('reports-view');
        try {
            const response = await fetch('/api/reports/history');
            if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
            const data = await response.json();
            const reports = Array.isArray(data) ? data : [data];
            renderReports(reports);
        } catch (error) {
            alert('Failed to load reports. Please try again.');
        }
    });

    // Status configuration
    function getStatusConfig(status) {
        const configs = {
            'needs review': { class: 'btn-danger', icon: 'fas fa-search' },
            'in progress': { class: 'btn-warning', icon: 'fas fa-spinner' },
            'completed': { class: 'btn-success', icon: 'fas fa-check' },
            'default': { class: 'btn-secondary', icon: 'fas fa-question' }
        };
        return configs[status] || configs.default;
    }

    // Dynamic action options
    function getStatusActions(status) {
        const actions = {
            'needs review': [
                '<option value="">Choose...</option>',
                '<option value="assign_reviewer">Assign Reviewer</option>',
                '<option value="request_info">Request Info</option>',
                '<option value="approve">Approve Plan</option>',
                '<option value="intervention Monitoring">Monitor</option>',
            ],
            'in progress': [
                '<option value="">Choose...</option>',
                '<option value="intervention Monitoring">Monitor</option>',
                '<option value="assign_reviewer">Assign Monitor</option>',
                '<option value="log_progress">Log Progress</option>',
                '<option value="request_extension">Extend Deadline</option>',
                '<option value="complete">Mark Complete</option>'
            ],
            'assigned': [
                '<option value="">Choose...</option>',
                '<option value="intervention Monitoring">Monitor</option>',
                '<option value="re-assign_reviewer">Re-Assign Monitor</option>',
                '<option value="log_progress">Log Progress</option>',
                '<option value="request_extension">Extend Deadline</option>',
                '<option value="complete">Mark Complete</option>'
            ],
            'not assigned': [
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
                    method = post;
                }
                break;
            case 'complete':
                confirmationMsg = `Mark Plan #${planId} as completed?`;
                apiEndpoint = `/api/reports/${planId}/complete`;
                method = post;
                break;
            case 'reopen':
                confirmationMsg = `Reopen Plan #${planId}?`;
                apiEndpoint = `/api/reports/${planId}/reopen`;
                method = post;
                break;
            case 'intervention Monitoring':
                window.location.href = `/api/reports/intervention-monitoring/${planId}`;
                method = get;
                return;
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
                    const modal = new bootstrap.Modal(document.getElementById('monitorModal'));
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
                    new bootstrap.Modal(document.getElementById('monitorModal')).show();
            }

            //     // alert('Action successful!');
            //     document.getElementById('intervention-view-btn').click(); // Refresh
        }

        selectElement.value = ''; // Reset dropdown
    }

    function populateMonitorModal(data) {
        const plan = data.planDetails;

        // Set Plan ID (readonly)
        document.getElementById('modalPlanId').value = plan.plan_id || '';

        // Populate assigned_to dropdown
        const assignedToSelect = document.getElementById('modalAssignedTo');
        assignedToSelect.innerHTML = '<option value="">Choose...</option>';
        data.monitors.forEach(monitor => {
            const option = document.createElement('option');
            option.value = monitor.user_id;
            option.textContent = `${monitor.fname} ${monitor.lname} (${monitor.role_name})`;
            assignedToSelect.appendChild(option);
        });

        // Set assigned_by (readonly current user)
        document.getElementById('modalAssignedBy').value = data.user?.user_id || ' ';

        // Reset date
        document.getElementById('modalCompletionDate').value = '';
    }


    document.getElementById('monitorModalForm').addEventListener('submit', async function (e) {
        e.preventDefault();

        const formData = {
            plan_id: this.plan_id.value,
            assigned_to: this.assigned_to.value,
            assigned_by: this.assigned_by.value,
            target_completion_date: this.target_completion_date.value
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
            document.getElementById('not-assigned').click(); // Refresh
        } catch (err) {
            Swal.fire('Error', err.message, 'error');
        }
    });




    // Render plans with status-based actions
    function renderInterventionPlans(reports) {
        const tbody = document.querySelector('#intervention-view tbody');
        if (reports.length > 0) {
            tbody.innerHTML = reports.map(report => {
                const status = (report.status || '').toLowerCase();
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

        reports.forEach(report => {
            const tr = document.createElement('tr');

            // Teacher
            const tdTeacher = document.createElement('td');
            tdTeacher.textContent = report.teacher || 'N/A';
            tr.appendChild(tdTeacher);

            // Monitor
            const tdMonitor = document.createElement('td');
            tdMonitor.textContent = report.monitor || 'N/A';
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
            progressDiv.style.height = '8px';

            const progressBar = document.createElement('div');
            progressBar.className = `progress-bar ${getProgressBarClass(report.performance_score)}`;
            progressBar.style.width = `${report.performance_score || 0}%`;

            progressDiv.appendChild(progressBar);
            tdScore.appendChild(progressDiv);

            const small = document.createElement('small');
            small.textContent = `${report.performance_score || 0}%`;
            tdScore.appendChild(small);

            tr.appendChild(tdScore);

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

            // Download Button
            const deleteButton = document.createElement('td');
            const dltbutton = document.createElement('button');
            dltbutton.className = 'btn btn-sm btn-outline-danger delete';
            dltbutton.setAttribute('data-delete', report.monitoring_id || 'No report found');
            dltbutton.textContent = 'Delete';
            deleteButton.appendChild(dltbutton); // append Download button to td
            tr.appendChild(deleteButton);      // add td to row


            tbody.appendChild(tr);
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
                select.dataset.planId,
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


    // Event delegation for downloads buttons
document.querySelector('#reports-view').addEventListener('click', async (e) => {
    if (e.target.classList.contains('downloads')) {
        const monitoring_id = e.target.getAttribute('data-downloads');

        try {
            const response = await fetch(`/api/reports/monitoring-documents/${monitoring_id}`);
            if (!response.ok) throw new Error("Cannot fetch files");

            const data = await response.json();

            const tableBody = document.getElementById("fileTable");

            // Clear existing rows
            tableBody.innerHTML = "";

            if (data.length === 0) {
                const noRow = document.createElement("tr");
                noRow.innerHTML = `<td colspan="3" class="text-center">No files found</td>`;
                tableBody.appendChild(noRow);
            } else {
                data.forEach(file => {
                    const tr = document.createElement("tr");

                    const fileTd = document.createElement("td");
                    fileTd.textContent = file.original_name;
                    tr.appendChild(fileTd);

                    const downloadTd = document.createElement("td");
                    const downloadBtn = document.createElement("a");
                    downloadBtn.href = `/api/reports/download/${file.monitoring_documents_id}`;
                    downloadBtn.className = 'btn btn-sm btn-outline-primary';
                    downloadBtn.textContent = 'Download';
                    downloadTd.appendChild(downloadBtn);
                    tr.appendChild(downloadTd);

                    tableBody.appendChild(tr);
                });
            }

            // Show the modal
            const modal = new bootstrap.Modal(document.getElementById('documentsModal'));
            modal.show();

        } catch (err) {
            Swal.fire('Error', err.message, 'error');
        }
    }
});



    // Initialize with visits view shown by default
    //showView('visits-view');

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
                    <button class="btn btn-sm btn-primary edit-btn" data-id="${item.id}" data-school="${item.school_id}">Edit</button>
                    <button class="btn btn-sm btn-danger delete-btn" data-id="${item.id}" data-school="${item.school_id}">Delete</button>
                </td>
            `;
                tbody.appendChild(row);
            });

        } catch (error) {
            const tbody = document.querySelector('.monitoring-table tbody');
            tbody.innerHTML = '<tr><td colspan="6">Error loading data</td></tr>';
        }
    }

    async function teacherPerformanceDashboard() {
        try {
            const response = await fetch('/api/reports/teacher-Performance-dashboard-data');
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            const data = await response.json();
            // document.getElementById('schools-count').textContent = data.schools;
            // document.getElementById('teachers-count').textContent = data.teachers;
            // document.getElementById('visits-count').textContent = data.visits;
            document.getElementById('interventions-active-count').textContent = data.interventionsActiveCount.activeInterventionCases;
            document.getElementById('flagged-performance-count').textContent = data.flaggedPerformanceCount.flaggedPerfomance;
        } catch (error) {
            throw new Error('encoutered a problem. contact system admin')
        }
    }

    // Call this function on page load
    fetchTableData();
    teacherPerformanceDashboard();
    // active_intervention_plans()

    document.querySelector('.monitoring-table').addEventListener('click', function (e) {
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