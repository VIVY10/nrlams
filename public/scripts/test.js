// public/js/app.js
const state = {
  level: 'provinces', // provinces, districts, zones, schools
  provinces: [],
  districts: [],
  zones: [],
  schools: [],
  filters: { province: '', district: '', zone: '', q: '' }
}

// utility fetch wrapper
async function apiGET(path){
  const res = await fetch(path);
  if(!res.ok) throw new Error(await res.text());
  return res.json();
}

// initialize
document.addEventListener('DOMContentLoaded', async() => {
  setupNav();
//   setupFilters();
  await loadAllCounts();
  await loadAndRender('provinces');
});

function setupNav(){
  document.querySelectorAll('#nav-levels a').forEach(a=>{
    a.addEventListener('click', async e=>{
      e.preventDefault();
      const target = a.dataset.target;
      selectLevel(target);
    })
  });

  document.getElementById('btn-add').addEventListener('click', ()=>openCreateModal());
  document.getElementById('btn-refresh').addEventListener('click', ()=>loadAndRender(state.level));
  document.getElementById('search').addEventListener('input', (e)=>{
    state.filters.q = e.target.value;
    debounce(()=>renderTable(), 250)();
  });
}

function selectLevel(level){
  state.level = level;
  document.querySelectorAll('#nav-levels a').forEach(a=> a.classList.toggle('active', a.dataset.target===level));
  document.getElementById('main-title').textContent = capitalize(level);
  loadAndRender(level);
}

// Populate filters and counts
async function loadAllCounts(){
  try{
    const [pv, dt, zn, sc] = await Promise.all([
      apiGET('/api/province/provinces'),
      apiGET('/api/districts/districts'),
      apiGET('/api/zone/zones'),
      apiGET('/api/school/schools')
    ]);
    state.provinces = pv;
    state.districts = dt;
    state.zones = zn;
    state.schools = sc;

    document.getElementById('count-provinces').textContent = pv.length;
    document.getElementById('count-districts').textContent = dt.length;
    document.getElementById('count-zones').textContent = zn.length;
    document.getElementById('count-schools').textContent = sc.length;

    // populate filter selects
    populateSelect('filter-province', pv, 'province_name');
    populateSelect('filter-district', dt, 'district_name');
    populateSelect('filter-zone', zn, 'zone_name');

    // set change handlers for cascading
    document.getElementById('filter-province').addEventListener('change', async (e)=>{
      state.filters.province = e.target.value;
      // load districts filtered by province
      const districts = state.filters.province ? state.districts.filter(d=>d.province_id==state.filters.province) : state.districts;
      populateSelect('filter-district', districts, 'district_name');
      state.filters.district = '';
      state.filters.zone = '';
      populateSelect('filter-zone', state.zones, 'zone_name');
      renderTable();
    });

    document.getElementById('filter-district').addEventListener('change', (e)=>{
      state.filters.district = e.target.value;
      const zones = state.filters.district ? state.zones.filter(z=>z.district_id==state.filters.district) : state.zones;
      populateSelect('filter-zone', zones, 'zone_name');
      state.filters.zone = '';
      renderTable();
    });

    document.getElementById('filter-zone').addEventListener('change', (e)=>{
      state.filters.zone = e.target.value;
      renderTable();
    });

  }catch(err){
    alert('Failed to load counts');
  }
}

function populateSelect(id, items, labelKey){
  const sel = document.getElementById(id);
  sel.innerHTML = '<option value="">All</option>';
  items.forEach(it=>{
    const opt = document.createElement('option');
    opt.value = it.id;
    opt.textContent = it[labelKey] || it.name || it.title || `#${it.id}`;
    sel.appendChild(opt);
  });
}

async function loadAndRender(level){
  try{
    // ensure latest for the active level
    if(level==='provinces') state.provinces = await apiGET('/api/provinces');
    if(level==='districts') state.districts = await apiGET('/api/districts');
    if(level==='zones') state.zones = await apiGET('/api/zones');
    if(level==='schools') state.schools = await apiGET('/api/schools');

    renderTable();
  }catch(err){
    document.getElementById('table-container').innerHTML = `<div class="alert alert-danger">Failed to load data</div>`;
  }
}

function renderTable(){
  const container = document.getElementById('table-container');
  const level = state.level;
  let data = [];
  if(level==='provinces') data = state.provinces;
  if(level==='districts') data = state.districts;
  if(level==='zones') data = state.zones;
  if(level==='schools') data = state.schools;

  // apply filters
  if(state.filters.province) {
    if(level==='districts') data = data.filter(d=>d.province_id==state.filters.province);
    if(level==='zones') data = data.filter(z=>{
      const parentDistrict = state.districts.find(d=>d.id==z.district_id);
      return parentDistrict && parentDistrict.province_id==state.filters.province;
    });
    if(level==='schools') data = data.filter(s=>{
      const zone = state.zones.find(z=>z.id==s.zone_id);
      const district = zone && state.districts.find(d=>d.id==zone.district_id);
      return district && district.province_id==state.filters.province;
    });
  }
  if(state.filters.district){
    if(level==='zones') data = data.filter(z=>z.district_id==state.filters.district);
    if(level==='schools') data = data.filter(s=>{
      const z = state.zones.find(z=>z.id==s.zone_id);
      return z && z.district_id==state.filters.district;
    });
  }
  if(state.filters.zone){
    if(level==='schools') data = data.filter(s=>s.zone_id==state.filters.zone);
  }
  if(state.filters.q){
    const q = state.filters.q.toLowerCase();
    data = data.filter(it=> JSON.stringify(it).toLowerCase().includes(q));
  }

  // build table
  let html = `<div class="table-responsive">
    <table class="table table-striped table-hover align-middle">
      <thead class="table-light"><tr>`;

  if(level==='provinces') html += `<th>ID</th><th>Province</th><th>Actions</th>`;
  if(level==='districts') html += `<th>ID</th><th>District</th><th>Province</th><th>#Zones</th><th>#Schools</th><th>Actions</th>`;
  if(level==='zones') html += `<th>ID</th><th>Zone</th><th>District</th><th>#Schools</th><th>Actions</th>`;
  if(level==='schools') html += `<th>ID</th><th>School</th><th>Zone</th><th>District</th><th>Province</th><th>Actions</th>`;

  html += `</tr></thead><tbody>`;

  data.forEach(item=>{
    if(level==='provinces'){
      html+= `<tr><td>${item.id}</td><td>${item.province_name}</td><td>${actionBtns(item.id)}</td></tr>`;
    }
    if(level==='districts'){
      const province = state.provinces.find(p=>p.id==item.province_id);
      const numZones = state.zones.filter(z=>z.district_id==item.id).length;
      const numSchools = state.schools.filter(s=>{
        const zone = state.zones.find(z=>z.id==s.zone_id);
        return zone && zone.district_id==item.id;
      }).length;
      html+= `<tr><td>${item.id}</td><td>${item.district_name}</td><td>${province?province.province_name:''}</td><td>${numZones}</td><td>${numSchools}</td><td>${actionBtns(item.id)}</td></tr>`;
    }
    if(level==='zones'){
      const district = state.districts.find(d=>d.id==item.district_id);
      const numSchools = state.schools.filter(s=>s.zone_id==item.id).length;
      html+= `<tr><td>${item.id}</td><td>${item.zone_name}</td><td>${district?district.district_name:''}</td><td>${numSchools}</td><td>${actionBtns(item.id)}</td></tr>`;
    }
    if(level==='schools'){
      const zone = state.zones.find(z=>z.id==item.zone_id);
      const district = zone && state.districts.find(d=>d.id==zone.district_id);
      const province = district && state.provinces.find(p=>p.id==district.province_id);
      html+= `<tr><td>${item.id}</td><td>${item.school_name}</td><td>${zone?zone.zone_name:''}</td><td>${district?district.district_name:''}</td><td>${province?province.province_name:''}</td><td>${actionBtns(item.id)}</td></tr>`;
    }
  });

  html += `</tbody></table></div>`;
  container.innerHTML = html;
}

function actionBtns(id){
  return `<div class="btn-group">
    <button class="btn btn-sm btn-outline-secondary" onclick="openEdit(${id})">Edit</button>
    <button class="btn btn-sm btn-outline-danger" onclick="confirmDelete(${id})">Delete</button>
  </div>`;
}

// modal logic - opens generic create modal depending on level
function openCreateModal(){
  const level = state.level;
  const form = document.getElementById('entityForm');
  form.innerHTML = '';
  document.getElementById('modalTitle').textContent = `Create ${capitalize(level.slice(0,-1))}`;

  if(level==='provinces'){
    form.innerHTML = `
      <div class="mb-3"><label class="form-label">Province Name</label><input name="province_name" class="form-control" required></div>`;
  }
  if(level==='districts'){
    form.innerHTML = `
      <div class="mb-3"><label class="form-label">District Name</label><input name="district_name" class="form-control" required></div>
      <div class="mb-3"><label class="form-label">Province</label>
        <select name="province_id" class="form-select">${state.provinces.map(p=>`<option value="${p.id}">${p.province_name}</option>`).join('')}</select>
      </div>`;
  }
  if(level==='zones'){
    form.innerHTML = `
      <div class="mb-3"><label class="form-label">Zone Name</label><input name="zone_name" class="form-control" required></div>
      <div class="mb-3"><label class="form-label">Province</label>
        <select id="modal-province" class="form-select">${state.provinces.map(p=>`<option value="${p.id}">${p.province_name}</option>`).join('')}</select>
      </div>
      <div class="mb-3"><label class="form-label">District</label>
        <select name="district_id" id="modal-district" class="form-select">${state.districts.map(d=>`<option value="${d.id}">${d.district_name}</option>`).join('')}</select>
      </div>`;

    document.getElementById('modal-province').addEventListener('change', (e)=>{
      const ds = state.districts.filter(d=>d.province_id==e.target.value);
      const sel = document.getElementById('modal-district');
      sel.innerHTML = ds.map(d=>`<option value="${d.id}">${d.district_name}</option>`).join('');
    });
  }
  if(level==='schools'){
    form.innerHTML = `
      <div class="mb-3"><label class="form-label">School Name</label><input name="school_name" class="form-control" required></div>
      <div class="row">
        <div class="col-md-4 mb-3"><label class="form-label">Province</label>
          <select id="modal-prov" class="form-select">${state.provinces.map(p=>`<option value="${p.id}">${p.province_name}</option>`).join('')}</select>
        </div>
        <div class="col-md-4 mb-3"><label class="form-label">District</label>
          <select id="modal-dist" class="form-select"></select>
        </div>
        <div class="col-md-4 mb-3"><label class="form-label">Zone</label>
          <select name="zone_id" id="modal-zone" class="form-select"></select>
        </div>
      </div>`;

    const provSel = document.getElementById('modal-prov');
    const distSel = document.getElementById('modal-dist');
    const zoneSel = document.getElementById('modal-zone');

    function refillDistricts(){
      const ds = state.districts.filter(d=>d.province_id==provSel.value);
      distSel.innerHTML = ds.map(d=>`<option value="${d.id}">${d.district_name}</option>`).join('');
      refillZones();
    }
    function refillZones(){
      const zones = state.zones.filter(z=>z.district_id==distSel.value);
      zoneSel.innerHTML = zones.map(z=>`<option value="${z.id}">${z.zone_name}</option>`).join('');
    }
    provSel.addEventListener('change', refillDistricts);
    distSel.addEventListener('change', refillZones);
    // initialize
    refillDistricts();
  }

  // attach submit handler
  const modalEl = document.getElementById('entityModal');
  const modal = bootstrap.Modal.getOrCreateInstance(modalEl);

  form.onsubmit = async (e)=>{
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    try{
      await apiPOST(`/api/${state.level}`, data);
      modal.hide();
      await loadAllCounts();
      await loadAndRender(state.level);
    }catch(err){
      alert('Save failed: '+err.message);
    }
  }

  modal.show();
}

async function openEdit(id){
  // For brevity: open modal and populate with current item data.
  // Implementation is similar to create but prefills fields and calls PUT.
  alert('Edit not implemented in this starter. You can implement by fetching the single entity and prefilling the form.');
}

function confirmDelete(id){
  if(!confirm('Delete this item?')) return;
  apiDELETE(`/api/${state.level}/${id}`).then(async ()=>{
    await loadAllCounts();
    await loadAndRender(state.level);
  }).catch(err=>alert('Delete failed: '+err.message));
}

// simple debounce helper
function debounce(fn, ms=200){
  let t; return (...args)=>{ clearTimeout(t); t=setTimeout(()=>fn.apply(this,args), ms); }
}

// small helpers for API POST/DELETE
async function apiPOST(path, body){
  const res = await fetch(path, {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body)});
  if(!res.ok) throw new Error(await res.text());
  return res.json();
}
async function apiDELETE(path){
  const res = await fetch(path, {method:'DELETE'});
  if(!res.ok) throw new Error(await res.text());
  return res.json();
}

function capitalize(s){ return s.charAt(0).toUpperCase()+s.slice(1); }

// load initial
window.openEdit = openEdit;
window.confirmDelete = confirmDelete;



// ===== Mock data (replace these with DB queries) =====
let provinces = [ { id:1, province_name:'Lusaka' }, { id:2, province_name:'Copperbelt' } ];
let districts = [ { id:1, district_name:'Lusaka District', province_id:1 }, { id:2, district_name:'Kabwe District', province_id:2 } ];
let zones = [ { id:1, zone_name:'Zone A', district_id:1 }, { id:2, zone_name:'Zone B', district_id:1 }, { id:3, zone_name:'Zone C', district_id:2 } ];
let schools = [ { id:1, school_name:'St. Mary\'s', zone_id:1 }, { id:2, school_name:'Riverbank High', zone_id:2 } ];

let nextId = { provinces:3, districts:3, zones:4, schools:3 };




