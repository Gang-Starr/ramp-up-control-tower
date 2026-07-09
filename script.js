const STORE_KEY = 'rampUpControlTowerDataV1';
const gates = ['Technical feasibility confirmed','Tool available','Machine and periphery ready','Process parameters available','First samples produced','Quality release completed','Ramp-up production started'];
const today = () => new Date().toISOString().slice(0, 10);
const daysFromNow = d => { const x = new Date(); x.setDate(x.getDate() + d); return x.toISOString().slice(0, 10); };
const slug = text => String(text).toLowerCase().replace(/\s+/g, '-');

const demoData = {
  projects: [
    {id: crypto.randomUUID(), project:'Sleeve 30', part:'Sleeve 30', machine:'IMM-220', supplier:'Meyer Plastics', status:'Amber', milestone:'Tool trial T2 - '+daysFromNow(7), comment:'Cooling loop validation open.', gates:{'Technical feasibility confirmed':'Completed','Tool available':'Completed','Machine and periphery ready':'In progress','Process parameters available':'In progress','First samples produced':'Completed','Quality release completed':'Blocked','Ramp-up production started':'Not started'}},
    {id: crypto.randomUUID(), project:'End Ring Window', part:'End Ring Window', machine:'CNC Cell 4', supplier:'Nova Components', status:'Red', milestone:'Supplier recovery review - '+daysFromNow(2), comment:'Material delivery and dimensional capability escalated.', gates:{'Technical feasibility confirmed':'Completed','Tool available':'Blocked','Machine and periphery ready':'In progress','Process parameters available':'Not started','First samples produced':'Not started','Quality release completed':'Not started','Ramp-up production started':'Not started'}},
    {id: crypto.randomUUID(), project:'Cartridge Holder', part:'Cartridge Holder', machine:'Assembly Line A', supplier:'In-house', status:'Green', milestone:'Pilot run - '+daysFromNow(14), comment:'On track for controlled pilot build.', gates:{'Technical feasibility confirmed':'Completed','Tool available':'Completed','Machine and periphery ready':'Completed','Process parameters available':'Completed','First samples produced':'Completed','Quality release completed':'In progress','Ramp-up production started':'Not started'}},
    {id: crypto.randomUUID(), project:'Outer Body', part:'Outer Body', machine:'IMM-450', supplier:'Helios Tooling', status:'Amber', milestone:'Process freeze - '+daysFromNow(10), comment:'Cycle time improvement needed before release.', gates:{'Technical feasibility confirmed':'Completed','Tool available':'Completed','Machine and periphery ready':'Completed','Process parameters available':'In progress','First samples produced':'Completed','Quality release completed':'In progress','Ramp-up production started':'Not started'}}
  ],
  risks: [
    {id: crypto.randomUUID(), project:'End Ring Window', area:'Supplier', description:'End Ring Window tool correction may miss trial slot.', probability:'High', impact:'High', owner:'S. Keller', mitigation:'Daily supplier calls and alternate machining slot.', escalation:'Yes', status:'Open'},
    {id: crypto.randomUUID(), project:'Sleeve 30', area:'Quality', description:'Sleeve 30 CpK below release target.', probability:'Medium', impact:'High', owner:'M. Singh', mitigation:'DOE on cooling and hold pressure.', escalation:'Yes', status:'In progress'},
    {id: crypto.randomUUID(), project:'Outer Body', area:'Capacity', description:'Outer Body cycle time above ramp-up takt.', probability:'Medium', impact:'Medium', owner:'A. Rossi', mitigation:'Parameter optimization workshop.', escalation:'No', status:'In progress'}
  ],
  actions: [
    {id: crypto.randomUUID(), project:'End Ring Window', action:'Confirm End Ring Window recovery plan', owner:'S. Keller', due:daysFromNow(-1), status:'Open', comment:'Escalation pack prepared.'},
    {id: crypto.randomUUID(), project:'Sleeve 30', action:'Run Sleeve 30 capability study', owner:'M. Singh', due:daysFromNow(3), status:'In progress', comment:'Night shift samples included.'},
    {id: crypto.randomUUID(), project:'Cartridge Holder', action:'Approve Cartridge Holder pilot checklist', owner:'L. Chen', due:daysFromNow(5), status:'Open', comment:'Waiting for maintenance sign-off.'}
  ],
  decisions: [
    {id: crypto.randomUUID(), project:'End Ring Window', decision:'Release budget for supplier weekend work?', owner:'Plant Manager', needed:daysFromNow(1), status:'Open', impact:'Tool correction delayed by one week.', comment:'Linked to End Ring Window.'},
    {id: crypto.randomUUID(), project:'Outer Body', decision:'Accept temporary Outer Body cycle-time deviation?', owner:'Operations Lead', needed:daysFromNow(8), status:'In progress', impact:'Ramp-up volume may be constrained.', comment:'Needs customer alignment.'}
  ]
};
let data = load();
let editing = {};
let filters = {project:'All', status:'All', owner:'All'};
function load(){ return JSON.parse(localStorage.getItem(STORE_KEY) || 'null') || structuredClone(demoData); }
function save(){ localStorage.setItem(STORE_KEY, JSON.stringify(data)); render(); }
function riskScore(r){ return {Low:1, Medium:2, High:3}[r.probability] * {Low:1, Medium:2, High:3}[r.impact]; }
function isOverdue(a){ return a.status !== 'Closed' && a.due < today(); }
function badge(text){ return `<span class="badge ${slug(text)} status-${String(text).toLowerCase()}"><span class="rag-dot"></span>${text}</span>`; }
function itemProject(item){ return item.project || item.part || ''; }
function itemStatus(item){ return item.status || ''; }
function itemOwner(item){ return item.owner || ''; }
function matchesFilters(item){ return (filters.project === 'All' || itemProject(item) === filters.project) && (filters.status === 'All' || itemStatus(item) === filters.status) && (filters.owner === 'All' || itemOwner(item) === filters.owner); }
function byDate(value){ const match = String(value || '').match(/\d{4}-\d{2}-\d{2}/); return match ? match[0] : value || '9999-12-31'; }
function filteredData(){ return { projects:data.projects.filter(matchesFilters), risks:data.risks.filter(matchesFilters), actions:data.actions.filter(matchesFilters), decisions:data.decisions.filter(matchesFilters) }; }

const fields = {
  projectForm:[['project','Project name'],['part','Part name'],['machine','Machine'],['supplier','Supplier'],['status','Current status','select',['Green','Amber','Red']],['milestone','Next milestone'],['comment','Comment','textarea']],
  riskForm:[['project','Project / part'],['area','Area'],['description','Risk description','textarea'],['probability','Probability','select',['Low','Medium','High']],['impact','Impact','select',['Low','Medium','High']],['owner','Owner'],['mitigation','Mitigation','textarea'],['escalation','Escalation required','select',['Yes','No']],['status','Status','select',['Open','In progress','Closed']]],
  actionForm:[['project','Project / part'],['action','Action','textarea'],['owner','Owner'],['due','Due date','date'],['status','Status','select',['Open','In progress','Closed']],['comment','Comment','textarea']],
  decisionForm:[['project','Project / part'],['decision','Decision needed','textarea'],['owner','Decision owner'],['needed','Needed by date','date'],['status','Status','select',['Open','In progress','Closed']],['impact','Impact if delayed','textarea'],['comment','Comment','textarea']]
};
const map = {projectForm:'projects', riskForm:'risks', actionForm:'actions', decisionForm:'decisions'};
function buildForms(){ Object.entries(fields).forEach(([id, fs]) => { const form = document.getElementById(id); form.innerHTML = fs.map(([name,label,type='text',opts]) => `<label>${label}${type==='select'?`<select name="${name}">${opts.map(o=>`<option>${o}</option>`).join('')}</select>`: type==='textarea'?`<textarea name="${name}"></textarea>`:`<input name="${name}" type="${type}">`}</label>`).join('') + document.getElementById('formActions').innerHTML; form.addEventListener('submit', e => submitForm(e,id)); }); }
function submitForm(e,id){ e.preventDefault(); const collection = map[id]; const values = Object.fromEntries(new FormData(e.target)); if(editing[id]){ data[collection] = data[collection].map(x => x.id === editing[id] ? {...x, ...values} : x); } else { data[collection].push({id: crypto.randomUUID(), ...values, ...(id==='projectForm'?{gates:Object.fromEntries(gates.map(g=>[g,'Not started']))}:{})}); } editing[id]=null; e.target.classList.add('hidden'); save(); }
function openForm(id, item={}){ const f=document.getElementById(id); f.reset(); Object.entries(item).forEach(([k,v])=>{ if(f.elements[k]) f.elements[k].value=v; }); editing[id]=item.id; f.classList.remove('hidden'); f.scrollIntoView({behavior:'smooth',block:'center'}); }
function remove(collection,id){ if(confirm('Delete this entry?')){ data[collection]=data[collection].filter(x=>x.id!==id); save(); } }
function table(id, headers, rows){ document.getElementById(id).innerHTML = `<thead><tr>${headers.map(h=>`<th>${h}</th>`).join('')}<th>Actions</th></tr></thead><tbody>${rows.join('') || `<tr><td colspan="${headers.length + 1}" class="empty-state">No items match the current filters.</td></tr>`}</tbody>`; }
function actionsHtml(form, collection, item){ return `<div class="row-actions"><button onclick='openForm("${form}", ${JSON.stringify(item)})'>Edit</button><button class="danger" onclick='remove("${collection}", "${item.id}")'>Delete</button></div>`; }
function updateFilters(){ ['project','status','owner'].forEach(key => filters[key] = document.getElementById(`${key}Filter`)?.value || 'All'); render(); }
function renderFilterOptions(){
  const options = {
    project: [...new Set(data.projects.map(p=>p.project).filter(Boolean))],
    status: [...new Set([...data.projects, ...data.risks, ...data.actions, ...data.decisions].map(itemStatus).filter(Boolean))],
    owner: [...new Set([...data.risks, ...data.actions, ...data.decisions].map(itemOwner).filter(Boolean))]
  };
  Object.entries(options).forEach(([key, values]) => { const el = document.getElementById(`${key}Filter`); if(!el) return; const current = filters[key]; el.innerHTML = '<option>All</option>' + values.sort().map(v=>`<option>${v}</option>`).join(''); el.value = values.includes(current) ? current : 'All'; filters[key] = el.value; });
}
function renderMeetingView(view){
  const redRisks = view.risks.filter(r=>riskScore(r)>=6 && r.status!=='Closed').sort((a,b)=>riskScore(b)-riskScore(a)).slice(0,5);
  const overdueActions = view.actions.filter(isOverdue).sort((a,b)=>a.due.localeCompare(b.due));
  const openDecisions = view.decisions.filter(d=>d.status!=='Closed').sort((a,b)=>byDate(a.needed).localeCompare(byDate(b.needed)));
  const milestones = view.projects.filter(p=>p.milestone).sort((a,b)=>byDate(a.milestone).localeCompare(byDate(b.milestone))).slice(0,3);
  const list = items => items.length ? items.join('') : '<li class="empty-state">No matching items.</li>';
  document.getElementById('meetingView').innerHTML = `
    <article class="meeting-card red-focus"><h3>Top 5 red risks</h3><ul>${list(redRisks.map(r=>`<li><strong>${r.project || r.area}</strong><span>${r.description}</span><small>${badge('Red')} Score ${riskScore(r)} · ${r.owner}</small></li>`))}</ul></article>
    <article class="meeting-card"><h3>Overdue actions</h3><ul>${list(overdueActions.map(a=>`<li><strong>${a.project || 'Action'}</strong><span>${a.action}</span><small>${badge('Overdue')} Due ${a.due} · ${a.owner}</small></li>`))}</ul></article>
    <article class="meeting-card"><h3>Open decisions requiring management attention</h3><ul>${list(openDecisions.map(d=>`<li><strong>${d.project || d.owner}</strong><span>${d.decision}</span><small>${badge(d.status)} Needed ${d.needed} · ${d.owner}</small></li>`))}</ul></article>
    <article class="meeting-card"><h3>Next 3 milestones</h3><ul>${list(milestones.map(p=>`<li><strong>${p.project}</strong><span>${p.milestone}</span><small>${badge(p.status)} ${p.part} · ${p.supplier}</small></li>`))}</ul></article>`;
}
function render(){
  renderFilterOptions(); const view = filteredData();
  const overdue=view.actions.filter(isOverdue).length, red=view.risks.filter(r=>riskScore(r)>=6 && r.status!=='Closed').length;
  const next=view.projects.map(p=>p.milestone).filter(Boolean).sort((a,b)=>byDate(a).localeCompare(byDate(b)))[0] || '—';
  document.getElementById('summaryCards').innerHTML = [['Projects in focus',view.projects.length,'green'],['Red risks',red,'red'],['Open actions',view.actions.filter(a=>a.status!=='Closed').length,'amber'],['Overdue actions',overdue,'red'],['Open decisions',view.decisions.filter(d=>d.status!=='Closed').length,'amber'],['Next milestone',next,'green']].map(c=>`<article class="card ${c[2]}"><span>${c[0]}</span><strong>${c[1]}</strong></article>`).join('');
  renderMeetingView(view);
  table('projectsTable',['Project','Part','Machine','Supplier','Status','Next milestone','Comment'], view.projects.map(p=>`<tr><td>${p.project}</td><td>${p.part}</td><td>${p.machine}</td><td>${p.supplier}</td><td>${badge(p.status)}</td><td>${p.milestone}</td><td>${p.comment}</td><td>${actionsHtml('projectForm','projects',p)}</td></tr>`));
  table('risksTable',['Project','Area','Risk','Probability','Impact','Score','Owner','Mitigation','Escalation','Status'], view.risks.map(r=>`<tr><td>${r.project || ''}</td><td>${r.area}</td><td>${r.description}</td><td>${badge(r.probability)}</td><td>${badge(r.impact)}</td><td><strong>${riskScore(r)}</strong></td><td>${r.owner}</td><td>${r.mitigation}</td><td>${badge(r.escalation)}</td><td>${badge(r.status)}</td><td>${actionsHtml('riskForm','risks',r)}</td></tr>`));
  table('actionsTable',['Project','Action','Owner','Due date','Status','Comment'], view.actions.map(a=>`<tr class="${isOverdue(a)?'overdue-row':''}"><td>${a.project || ''}</td><td>${a.action}</td><td>${a.owner}</td><td>${isOverdue(a)?badge('Overdue'):''} ${a.due}</td><td>${badge(a.status)}</td><td>${a.comment}</td><td>${actionsHtml('actionForm','actions',a)}</td></tr>`));
  table('decisionsTable',['Project','Decision needed','Decision owner','Needed by','Status','Impact if delayed','Comment'], view.decisions.map(d=>`<tr><td>${d.project || ''}</td><td>${d.decision}</td><td>${d.owner}</td><td>${d.needed}</td><td>${badge(d.status)}</td><td>${d.impact}</td><td>${d.comment}</td><td>${actionsHtml('decisionForm','decisions',d)}</td></tr>`));
  document.getElementById('gateCards').innerHTML = view.projects.map(p=>`<article class="gate-card"><h3>${p.project} / ${p.part}</h3>${gates.map(g=>`<div class="gate-row"><span>${g}</span><select onchange="updateGate('${p.id}','${g}',this.value)">${['Not started','In progress','Blocked','Completed','Not applicable'].map(o=>`<option ${p.gates[g]===o?'selected':''}>${o}</option>`).join('')}</select></div>`).join('')}</article>`).join('') || '<p class="empty-state">No projects match the current filters.</p>';
}
function updateGate(id, gate, value){ data.projects.find(p=>p.id===id).gates[gate]=value; save(); }
function csv(rows){ return rows.map(r=>r.map(v=>`"${String(v ?? '').replaceAll('"','""')}"`).join(',')).join('\n'); }
function download(name, text){ const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([text],{type:'text/csv'})); a.download=name; a.click(); URL.revokeObjectURL(a.href); }
function exportAll(){ download('ramp-up-control-tower.csv', csv([['Type','Field 1','Field 2','Field 3','Field 4','Field 5'], ...data.projects.map(p=>['Project',p.project,p.part,p.status,p.milestone,p.comment]), ...data.risks.map(r=>['Risk',r.area,r.description,riskScore(r),r.owner,r.status]), ...data.actions.map(a=>['Action',a.action,a.owner,a.due,a.status,a.comment]), ...data.decisions.map(d=>['Decision',d.decision,d.owner,d.needed,d.status,d.impact])])); }
function exportGates(){ download('readiness-gates.csv', csv([['Project','Part','Gate','Status'], ...data.projects.flatMap(p=>gates.map(g=>[p.project,p.part,g,p.gates[g]]))])); }

document.addEventListener('DOMContentLoaded', () => { buildForms(); render(); document.querySelectorAll('.tab').forEach(t=>t.onclick=()=>{document.querySelectorAll('.tab,.panel').forEach(x=>x.classList.remove('active')); t.classList.add('active'); document.getElementById(t.dataset.tab).classList.add('active');}); document.querySelectorAll('[data-open-form]').forEach(b=>b.onclick=()=>openForm(b.dataset.openForm)); document.querySelectorAll('.cancel-form').forEach(b=>b.onclick=()=>b.closest('form').classList.add('hidden')); document.querySelectorAll('.tower-filter').forEach(f=>f.onchange=updateFilters); document.getElementById('resetFiltersBtn').onclick=()=>{ filters={project:'All',status:'All',owner:'All'}; render(); }; document.getElementById('resetBtn').onclick=()=>{ if(confirm('Reset all local data to demo data?')){ localStorage.removeItem(STORE_KEY); data=structuredClone(demoData); save(); }}; document.getElementById('exportAllBtn').onclick=exportAll; document.getElementById('exportGatesBtn').onclick=exportGates; });
