const fileDropArea = document.getElementById('fileDropArea');
const fileInput = document.getElementById('evidence');
const fileList = document.getElementById('fileList');
const lookupPlanBtn = document.getElementById('lookupPlan');
const monitoringForm = document.getElementById('monitoringForm');

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("selectFileBtn").addEventListener("click", () => {
    document.getElementById("evidence").click();
  });
});


document.getElementById('monitoring_date').valueAsDate = new Date();

// Unified setup for file drop area 
function setupFileDropArea() {
  const events = ['dragenter', 'dragover', 'dragleave', 'drop'];

  events.forEach(eventName => {
    fileDropArea.addEventListener(eventName, preventDefaults, false);
  });

  ['dragenter', 'dragover'].forEach(eventName => {
    fileDropArea.addEventListener(eventName, () => toggleHighlight(true), false);
  });

  ['dragleave', 'drop'].forEach(eventName => {
    fileDropArea.addEventListener(eventName, () => toggleHighlight(false), false);
  });

  // fileDropArea.addEventListener('drop', e => {
  //   handleFiles(e.dataTransfer.files);
  // });

  fileDropArea.addEventListener('drop', e => {
    preventDefaults(e); // ✅ Add this
    const droppedFiles = e.dataTransfer.files; // ✅ define droppedFiles first
    if (droppedFiles.length > 1) {
      Swal.fire('File Upload', 'Please upload only one file.', 'warning');
      return;
    }
    handleFiles(droppedFiles);
  });


  fileInput.addEventListener('change', () => {
    handleFiles(fileInput.files);
  });
}

function preventDefaults(e) {
  e.preventDefault();
  e.stopPropagation();
}

function toggleHighlight(on) {
  fileDropArea.classList.toggle('bg-light', on);
  fileDropArea.classList.toggle('border-primary', on);
}

//multiple files handler
// function handleFiles(files) {
//   fileList.innerHTML = '';
//   const validFiles = Array.from(files).filter(validateFile);
//   const dt = new DataTransfer();

//   validFiles.forEach(file => {
//     dt.items.add(file);
//     displayFile(file);
//   });

//   fileInput.files = dt.files;
// }

function handleFiles(files) {
  fileList.innerHTML = '';
  const file = files[0]; // Get the first file only

  const dt = new DataTransfer();

  if (file && validateFile(file)) {
    dt.items.add(file);
    displayFile(file);
  }
  fileInput.files = dt.files;
}


function validateFile(file) {
  const validTypes = ['application/pdf', 'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'image/jpeg', 'image/png'];
  const maxSize = 1 * 1024 * 1024;

  if (!validTypes.includes(file.type)) {
     Swal.fire('File Upload', `Invalid type: ${file.name}`, 'warning');
    return false;
  }

  if (file.size > maxSize) {
    Swal.fire('Too Large file', `Too large: ${file.name}`, 'warning');
    return false;
  }

  return true;
}

function displayFile(file) {
  const fileItem = document.createElement('div');
  fileItem.className = 'd-flex justify-content-between align-items-center mb-2';
  fileItem.innerHTML = `
        <span><i class="bi bi-file-earmark-text me-2"></i>${file.name} (${formatFileSize(file.size)})</span>
        <button class="btn btn-sm btn-outline-danger" onclick="removeFile(this, '${file.name}')">
          <i class="bi bi-trash"></i>
        </button>
      `;
  fileList.appendChild(fileItem);
}

function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024, sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
}

window.removeFile = function (btn, filename) {
  const dt = new DataTransfer();
  Array.from(fileInput.files).forEach(file => {
    if (file.name !== filename) dt.items.add(file);
  });
  fileInput.files = dt.files;
  btn.parentNode.remove();
};

function setupPlanLookup() {
  lookupPlanBtn.addEventListener('click', async function () {
    const planId = document.getElementById('plan_id').value;

    if (!planId) {
      Swal.fire('Deadline Extended', 'Please enter an Intervention Plan Number', 'info');
      return;
    }

    try {
      // API call - with actual fetch 
      const response = await fetch(`/api/assignments/getAssignmentById/${planId}`);
      if (!response.ok) throw new Error('Plan not found');


      const planData = await response.json();

      displayPlanDetails(planData);

      // Optionally auto-fill other form fields
      // if (planData.problem_areas) {
      //   document.getElementById('comments').value = `Original problem areas: ${planData.problem_areas}`;
      // }


      if (planData.teacher_id) {
        document.getElementById('teacher_id').value = `${planData.teacher_id}`;
      }

      if (planData.report_id) {
        document.getElementById('report_id').value = `${planData.report_id}`;
      }

    } catch (error) {
      Swal.fire('Plan Details', 'Error fetching plan details. Please check the plan number and try again.', 'warning');
      planDetails.style.display = 'none';
    }
  });
}

function displayPlanDetails(planData) {
  planDetails.innerHTML = `
            <strong>Teacher:</strong> ${planData.fname || 'N/A'} ${planData.lname || 'N/A'}<br>
            <strong>Focus Areas:</strong> ${planData.monitoring_focus}<br>
            <strong>Monitored By:</strong> ${planData.monitor_fname} ${planData.monitor_lname}<br>
            <strong>Created:</strong> ${planData.created_at ? new Date(planData.created_at).toLocaleDateString() : 'N/A'}<br>
            <strong>Status:</strong> ${planData.status || 'N/A'}
        `;
  planDetails.style.display = 'block';
}


// Setup plan lookup functionality
setupPlanLookup();

// Submit handler
monitoringForm.addEventListener('submit', function (e) {
  e.preventDefault();

  const formData = new FormData(this);

  if (!formData.get('progress_score')) {
    return showError('Please provide a progress assessment score');
  }

  const submitBtn = this.querySelector('button[type="submit"]');
  const originalBtnText = submitBtn.innerHTML;
  submitBtn.disabled = true;
  submitBtn.innerHTML = `<span class="spinner-border spinner-border-sm"></span> Submitting...`;

  fetch('/api/reports/interventions-monitoring', {
    method: 'POST',
    body: formData
  })
    .then(res => res.ok ? res.json() : Promise.reject())
    .then(data => {
      Swal.fire('Success', `${data.message}`, 'success').then(() => {
        window.location.href = '/api/Reports/generate';
      });
    })
    .catch(() => showError('Failed to submit monitoring report. Please try again.'))
    .finally(() => {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnText;
    });
});



function showError(msg) {
  showAlert(msg, 'danger', 'bi-exclamation-triangle-fill');
}

function showSuccess(msg) {
  showAlert(msg, 'success', 'bi-check-circle-fill');
}

function showAlert(message, type, icon) {
  const div = document.createElement('div');
  div.className = `alert alert-${type} alert-dismissible fade show mb-3`;
  div.innerHTML = `
        <i class="bi ${icon} me-1"></i> ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
      `;
  document.querySelector('.form-header').insertAdjacentElement('afterend', div);
  setTimeout(() => new bootstrap.Alert(div).close(), 5000);
}

// Progress bar logic
document.getElementById('progress_score').addEventListener('input', function () {
  const score = Math.max(0, Math.min(100, parseInt(this.value) || 0));
  const indicator = document.querySelector('.score-indicator');
  let color = score <= 40 ? '#e74c3c' : score <= 74 ? '#f1c40f' : '#27ae60';
  indicator.style.background = `linear-gradient(90deg, ${color} ${score}%, #eee ${score}%)`;

  document.querySelectorAll('.score-indicator ~ .d-flex.justify-content-between span').forEach((label, i) => {
    label.style.fontWeight = 'normal';
    label.style.color = '';
    if ((score <= 40 && i === 0) || (score <= 74 && i === 1) || (score > 74 && i === 2)) {
      label.style.fontWeight = 'bold';
      label.style.color = color;
    }
  });
});

setupFileDropArea();
