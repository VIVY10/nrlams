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

    // // ===== Chart instances =====
    // let subjectScoresChart, passRateChart, submissionHeatmap;

    // function initCharts() {
    //     // Subject Scores Chart
    //     const ctx1 = document.getElementById('subjectScoresChart');
    //     if (ctx1) {
    //         subjectScoresChart = new Chart(ctx1, {
    //             type: 'bar',
    //             data: {
    //                 labels: ['Math', 'Science', 'English', 'History', 'Local Language'],
    //                 datasets: [{
    //                     label: 'Average Scores',
    //                     data: [72, 85, 68, 79, 82],
    //                     backgroundColor: 'rgba(54, 162, 235, 0.7)',
    //                     borderColor: 'rgba(54, 162, 235, 1)',
    //                     borderWidth: 1
    //                 }]
    //             },
    //             options: {
    //                 responsive: true,
    //                 maintainAspectRatio: false,
    //                 scales: {
    //                     y: {
    //                         beginAtZero: true,
    //                         max: 100,
    //                         title: { display: true, text: 'Score (%)' }
    //                     }
    //                 },
    //                 plugins: {
    //                     legend: { display: false },
    //                     tooltip: {
    //                         callbacks: {
    //                             label: (context) => `${context.dataset.label}: ${context.raw}%`
    //                         }
    //                     }
    //                 }
    //             }
    //         });
    //     }

    //     // Pass Rate Chart
    //     const ctx2 = document.getElementById('passRateChart');
    //     if (ctx2) {
    //         passRateChart = new Chart(ctx2, {
    //             type: 'line',
    //             data: {
    //                 labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    //                 datasets: [{
    //                     label: 'District Pass Rate',
    //                     data: [82, 85, 87, 84, 88, 90],
    //                     fill: false,
    //                     backgroundColor: 'rgba(75, 192, 192, 0.7)',
    //                     borderColor: 'rgba(75, 192, 192, 1)',
    //                     tension: 0.4
    //                 }]
    //             },
    //             options: {
    //                 responsive: true,
    //                 maintainAspectRatio: false,
    //                 scales: {
    //                     y: {
    //                         beginAtZero: false,
    //                         min: 70,
    //                         max: 100,
    //                         title: { display: true, text: 'Pass Rate (%)' }
    //                     }
    //                 },
    //                 plugins: {
    //                     annotation: {
    //                         annotations: {
    //                             line1: {
    //                                 type: 'line',
    //                                 yMin: 85,
    //                                 yMax: 85,
    //                                 borderColor: 'rgb(255, 99, 132)',
    //                                 borderWidth: 2,
    //                                 borderDash: [6, 6],
    //                                 label: { content: 'Target: 85%', enabled: true, position: 'left' }
    //                             }
    //                         }
    //                     }
    //                 }
    //             }
    //         });
    //     }

    //     // Submission Heatmap
    //     const ctx3 = document.getElementById('submissionHeatmap');
    //     if (ctx3) {
    //         submissionHeatmap = new Chart(ctx3, {
    //             type: 'bar',
    //             data: {
    //                 labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    //                 datasets: [
    //                     { label: 'On Time', data: [28, 32, 35, 38], backgroundColor: 'rgba(75, 192, 192, 0.7)' },
    //                     { label: 'Late', data: [5, 3, 2, 1], backgroundColor: 'rgba(255, 99, 132, 0.7)' }
    //                 ]
    //             },
    //             options: {
    //                 responsive: true,
    //                 maintainAspectRatio: false,
    //                 scales: {
    //                     x: { stacked: true },
    //                     y: { stacked: true, title: { display: true, text: 'Number of Schools' } }
    //                 }
    //             }
    //         });
    //     }
    // }




    // function formatTime(timeStr) {
    //     // Split by ":" → ["03","10","00"]
    //     const [hours, minutes] = timeStr.split(":");
    //     return `${hours}:${minutes}hrs`;
    // }




    // Action handler



    // Handle tab changes for charts
    // const tabs = document.querySelectorAll('a[data-bs-toggle="tab"]');
    // tabs.forEach(tab => {
    //     tab.addEventListener('shown.bs.tab', (e) => {
    //         const target = e.target.getAttribute('href');
    //         switch (target) {
    //             case '#scores-tab': subjectScoresChart?.update(); break;
    //             case '#passrate-tab': passRateChart?.update(); break;
    //             case '#submissions-tab': submissionHeatmap?.update(); break;
    //         }
    //     });
    // });

    // Handle tab changes for upcoming events
    // const upcominEventstabs = document.querySelectorAll('a[data-bs-toggle="tab"]');
    // upcominEventstabs.forEach(tab => {
    //     tab.addEventListener('shown.bs.tab', (e) => {
    //         const target = e.target.getAttribute('href');
    //         switch (target) {
    //             case '#monitoring_schedule': UpcomingEvents('monitoring');
    //                 break;
    //             case '#intervention_plans': UpcomingEvents('intervention');
    //                 break;
    //         }
    //     });
    // });


    // ===== Mobile responsive table labels =====
    // const ths = document.querySelectorAll('thead th');
    // const tds = document.querySelectorAll('tbody td');
    // tds.forEach((td, index) => {
    //     const thIndex = index % ths.length;
    //     if (ths[thIndex]) td.setAttribute('data-label', ths[thIndex].textContent);
    // });

    // ===== Dashboard button =====
    // const dashboardBtn = document.getElementById('viewPerformanceDashboardBtn');
    // if (dashboardBtn) {
    //     dashboardBtn.addEventListener('click', (e) => {
    //         e.preventDefault();
    //         window.location.href = '/api/reports/generate';
    //     });
    // }

    //load function on page load
    // initCharts();
    // UpcomingEvents('monitoring')


});



