        document.addEventListener('DOMContentLoaded', function () {
            // Filter functionality
            document.getElementById('applyFilters').addEventListener('click', function () {
            });

            document.getElementById('resetFilters').addEventListener('click', function () {
                document.getElementById('filterType').value = '';
                document.getElementById('filterSeverity').value = '';
                // Implement reset logic here
            });

            // Export functionality
            document.getElementById('exportBtn').addEventListener('click', function () {
            });

            // View details modal
            document.querySelectorAll('.view-details').forEach(button => {
                button.addEventListener('click', async function () {
                    const issueId = this.getAttribute('data-id');
                    const modal = new bootstrap.Modal(document.getElementById('issueModal'));
                    const loadingSpinner = `
            <div class="text-center py-4">
                <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">Loading...</span>
                </div>
                <p class="mt-2">Loading issue details...</p>
            </div>
        `;

                    // Show loading state
                    document.getElementById('issueDetailsContent').innerHTML = loadingSpinner;
                    modal.show();

                    try {
                        // Fetch data from API
                        const response = await fetch(`/api/school/dataIssues/${issueId}`);
                        if (!response.ok) {
                            throw new Error(`HTTP error! status: ${response.status}`);
                        }
                        const issueData = await response.json();

                        // Format the modal content with the fetched data
                        const modalContent = `
                <div class="modal-header">
                    <h5 class="modal-title">Issue #${issueId}: ${escapeHtml(issueData.issue_type)}</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body">
                    <div class="row mb-3">
                        <div class="col-md-6">
                            <p class="mb-2"><strong class="text-muted">School:</strong><br> ${escapeHtml(issueData.school_name || 'N/A')}</p>
                            <p class="mb-2"><strong class="text-muted">Number Of Teachers:</strong><br> ${escapeHtml(issueData.teacher_count != null ? issueData.teacher_count : 'Missing')}</p>
                            <p class="mb-2"><strong class="text-muted">Attendance Records:</strong><br> ${escapeHtml(issueData.attendance_count != null ? issueData.attendance_count : 'Missing')}</p>
                            <p class="mb-2"><strong class="text-muted">School Reports:</strong><br> ${escapeHtml(issueData.report_count != null ? issueData.report_count : 'Missing')}</p>
                        </div>
                        <div class="col-md-6">
                            <p class="mb-2"><strong class="text-muted">Status:</strong><br> <span class="badge ${getStatusBadgeClass(issueData.status)}">${escapeHtml(issueData.status || 'Unknown')}</span></p>
                            <p class="mb-2"><strong class="text-muted">Severity:</strong><br> <span class="badge ${getSeverityBadgeClass(issueData.severity)}">${escapeHtml(issueData.severity || 'Unknown')}</span></p>
                            <p class="mb-2"><strong class="text-muted">Date Reported:</strong><br> ${issueData.date_reported ? new Date(issueData.date_reported).toLocaleDateString() : 'N/A'}</p>
                        </div>
                    </div>
                    <div class="mb-3">
                        <h6 class="text-muted">Description</h6>
                        <div class="card bg-light">
                            <div class="card-body">
                                <p class="card-text">${escapeHtml(issueData.description || issueData.issue_type || 'No description available')}</p>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                    ${issueData.status !== 'Resolved' ? `
                    <button type="button" class="btn btn-primary resolve-btn" data-id="${issueId}">Mark as Resolved</button>
                    <button type="button" class="btn btn-outline-danger escalate-btn" data-id="${issueId}">Escalate</button>
                    ` : ''}
                </div>
            `;

                        document.getElementById('issueDetailsContent').innerHTML = modalContent;

                        // Add event listeners to dynamically created buttons
                        document.querySelectorAll('.resolve-btn').forEach(btn => {
                            btn.addEventListener('click', handleResolve);
                        });

                        document.querySelectorAll('.escalate-btn').forEach(btn => {
                            btn.addEventListener('click', handleEscalate);
                        });

                    } catch (error) {
                        document.getElementById('issueDetailsContent').innerHTML = `
                <div class="alert alert-danger" role="alert">
                    <h4 class="alert-heading">Error Loading Details</h4>
                    <p>Failed to load details for issue #${issueId}.</p>
                    <hr>
                    <p class="mb-0">${escapeHtml(error.message)}</p>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                    <button type="button" class="btn btn-primary" onclick="window.location.reload()">Try Again</button>
                </div>
            `;
                    }
                });
            });

            // Helper functions
            function escapeHtml(unsafe) {
                if (!unsafe) return '';
                return unsafe.toString()
                    .replace(/&/g, "&amp;")
                    .replace(/</g, "&lt;")
                    .replace(/>/g, "&gt;")
                    .replace(/"/g, "&quot;")
                    .replace(/'/g, "&#039;");
            }

            function getIssueTypeBadgeClass(type) {
                const types = {
                    'Missing Data': 'bg-info text-dark',
                    'Incorrect Data': 'bg-warning text-dark',
                    'System Error': 'bg-danger text-white',
                    'Feature Request': 'bg-success text-white'
                };
                return types[type] || 'bg-secondary text-white';
            }

            function getSeverityBadgeClass(severity) {
                const severities = {
                    'Low': 'bg-light text-dark',
                    'Medium': 'bg-primary text-white',
                    'High': 'bg-warning text-dark',
                    'Critical': 'bg-danger text-white'
                };
                return severities[severity] || 'bg-secondary text-white';
            }

            function getStatusBadgeClass(status) {
                const statuses = {
                    'Open': 'bg-primary text-white',
                    'In Progress': 'bg-info text-dark',
                    'Resolved': 'bg-success text-white',
                    'Closed': 'bg-secondary text-white',
                    'Rejected': 'bg-dark text-white'
                };
                return statuses[status] || 'bg-light text-dark';
            }

            // Button handlers
            function handleResolve() {
                const issueId = this.getAttribute('data-id');
                if (confirm(`Are you sure you want to mark issue #${issueId} as resolved?`)) {
                    fetch(`/api/school/dataIssues/${issueId}/resolve`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        }
                    })
                        .then(response => {
                            if (!response.ok) {
                                throw new Error('Failed to resolve issue');
                            }
                            return response.json();
                        })
                        .then(data => {
                            this.innerHTML = '<i class="fas fa-check-circle me-1"></i> Resolved';
                            this.classList.remove('btn-primary');
                            this.classList.add('btn-success');
                            this.disabled = true;
                            // Optionally refresh the modal or show success message
                        })
                        .catch(error => {
                            alert('Failed to resolve issue: ' + error.message);
                        });
                }
            }

            function handleEscalate() {
                const issueId = this.getAttribute('data-id');
                if (confirm(`Are you sure you want to escalate issue #${issueId}?`)) {
                    fetch(`/api/school/dataIssues/${issueId}/escalate`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        }
                    })
                        .then(response => {
                            if (!response.ok) {
                                throw new Error('Failed to escalate issue');
                            }
                            return response.json();
                        })
                        .then(data => {
                            this.innerHTML = '<i class="fas fa-exclamation-triangle me-1"></i> Escalated';
                            this.classList.remove('btn-outline-danger');
                            this.classList.add('btn-danger');
                            this.disabled = true;
                            // Optionally refresh the modal or show success message
                        })
                        .catch(error => {
                            alert('Failed to escalate issue: ' + error.message);
                        });
                }
            }

        });