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
    {id: crypto.randomUUID(), area:'Supplier', description:'End Ring Window tool correction may miss trial slot.', probability:'High', impact:'High', owner:'S. Keller', mitigation:'Daily supplier calls and alternate machining slot.', escalation:'Yes', status:'Open'},
    {id: crypto.randomUUID(), area:'Quality', description:'Sleeve 30 CpK below release target.', probability:'Medium', impact:'High', owner:'M. Singh', mitigation:'DOE on cooling and hold pressure.', escalation:'Yes', status:'In progress'},
    {id: crypto.randomUUID(), area:'Capacity', description:'Outer Body cycle time above ramp-up takt.', probability:'Medium', impact:'Medium', owner:'A. Rossi', mitigation:'Parameter optimization workshop.', escalation:'No', status:'In progress'}
  ],
  actions: [
    {id: crypto.randomUUID(), action:'Confirm End Ring Window recovery plan', owner:'S. Keller', due:daysFromNow(-1), status:'Open', comment:'Escalation pack prepared.'},
    {id: crypto.randomUUID(), action:'Run Sleeve 30 capability study', owner:'M. Singh', due:daysFromNow(3), status:'In progress', comment:'Night shift samples included.'},
    {id: crypto.randomUUID(), action:'Approve Cartridge Holder pilot checklist', owner:'L. Chen', due:daysFromNow(5), status:'Open', comment:'Waiting for maintenance sign-off.'}
  ],
  decisions: [
    {id: crypto.randomUUID(), decision:'Release budget for supplier weekend work?', owner:'Plant Manager', needed:daysFromNow(1), status:'Open', impact:'Tool correction delayed by one week.', comment:'Linked to End Ring Window.'},
    {id: crypto.randomUUID(), decision:'Accept temporary Outer Body cycle-time deviation?', owner:'Operations Lead', needed:daysFromNow(8), status:'In progress', impact:'Ramp-up volume may be constrained.', comment:'Needs customer alignment.'}
  ]
};
let data = load();
let editing = {};
function load(){ return JSON.parse(localStorage.getItem(STORE_KEY) || 'null') || structuredClone(demoData); }
function save(){ localStorage.setItem(STORE_KEY, JSON.stringify(data)); render(); }
function riskScore(r){ return {Low:1, Medium:2, High:3}[r.probability] * {Low:1, Medium:2, High:3}[r.impact]; }
function isOverdue(a){ return a.status !== 'Closed' && a.due < today(); }
function badge(text){ return `<span class="badge ${slug(text)} status-${String(text).toLowerCase()}">${text}</span>`; }

const fields = {
  projectForm:[['project','Project name'],['part','Part name'],['machine','Machine'],['supplier','Supplier'],['status','Current status','select',['Green','Amber','Red']],['milestone','Next milestone'],['comment','Comment','textarea']],
  riskForm:[['area','Area'],['description','Risk description','textarea'],['probability','Probability','select',['Low','Medium','High']],['impact','Impact','select',['Low','Medium','High']],['owner','Owner'],['mitigation','Mitigation','textarea'],['escalation','Escalation required','select',['Yes','No']],['status','Status','select',['Open','In progress','Closed']]],
  actionForm:[['action','Action','textarea'],['owner','Owner'],['due','Due date','date'],['status','Status','select',['Open','In progress','Closed']],['comment','Comment','textarea']],
  decisionForm:[['decision','Decision needed','textarea'],['owner','Decision owner'],['needed','Needed by date','date'],['status','Status','select',['Open','In progress','Closed']],['impact','Impact if delayed','textarea'],['comment','Comment','textarea']]
};
const map = {projectForm:'projects', riskForm:'risks', actionForm:'actions', decisionForm:'decisions'};
function buildForms(){ Object.entries(fields).forEach(([id, fs]) => { const form = document.getElementById(id); form.innerHTML = fs.map(([name,label,type='text',opts]) => `<label>${label}${type==='select'?`<select name="${name}">${opts.map(o=>`<option>${o}</option>`).join('')}</select>`: type==='textarea'?`<textarea name="${name}"></textarea>`:`<input name="${name}" type="${type}">`}</label>`).join('') + document.getElementById('formActions').innerHTML; form.addEventListener('submit', e => submitForm(e,id)); }); }
function submitForm(e,id){ e.preventDefault(); const collection = map[id]; const values = Object.fromEntries(new FormData(e.target)); if(editing[id]){ data[collection] = data[collection].map(x => x.id === editing[id] ? {...x, ...values} : x); } else { data[collection].push({id: crypto.randomUUID(), ...values, ...(id==='projectForm'?{gates:Object.fromEntries(gates.map(g=>[g,'Not started']))}:{})}); } editing[id]=null; e.target.classList.add('hidden'); save(); }
function openForm(id, item={}){ const f=document.getElementById(id); f.reset(); Object.entries(item).forEach(([k,v])=>{ if(f.elements[k]) f.elements[k].value=v; }); editing[id]=item.id; f.classList.remove('hidden'); f.scrollIntoView({behavior:'smooth',block:'center'}); }
function remove(collection,id){ if(confirm('Delete this entry?')){ data[collection]=data[collection].filter(x=>x.id!==id); save(); } }
function table(id, headers, rows){ document.getElementById(id).innerHTML = `<thead><tr>${headers.map(h=>`<th>${h}</th>`).join('')}<th>Actions</th></tr></thead><tbody>${rows.join('')}</tbody>`; }
function actionsHtml(form, collection, item){ return `<div class="row-actions"><button onclick='openForm("${form}", ${JSON.stringify(item)})'>Edit</button><button class="danger" onclick='remove("${collection}", "${item.id}")'>Delete</button></div>`; }
function render(){
  const overdue=data.actions.filter(isOverdue).length, red=data.risks.filter(r=>riskScore(r)>=6 && r.status!=='Closed').length;
  const next=[...data.projects.map(p=>p.milestone),...data.actions.map(a=>a.due),...data.decisions.map(d=>d.needed)].filter(Boolean).sort()[0] || '—';
  document.getElementById('summaryCards').innerHTML = [['Total projects',data.projects.length,'green'],['Red risks',red,'red'],['Open actions',data.actions.filter(a=>a.status!=='Closed').length,'amber'],['Overdue actions',overdue,'red'],['Open decisions',data.decisions.filter(d=>d.status!=='Closed').length,'amber'],['Next milestone',next,'green']].map(c=>`<article class="card ${c[2]}"><span>${c[0]}</span><strong>${c[1]}</strong></article>`).join('');
  table('projectsTable',['Project','Part','Machine','Supplier','Status','Next milestone','Comment'], data.projects.map(p=>`<tr><td>${p.project}</td><td>${p.part}</td><td>${p.machine}</td><td>${p.supplier}</td><td>${badge(p.status)}</td><td>${p.milestone}</td><td>${p.comment}</td><td>${actionsHtml('projectForm','projects',p)}</td></tr>`));
  table('risksTable',['Area','Risk','Probability','Impact','Score','Owner','Mitigation','Escalation','Status'], data.risks.map(r=>`<tr><td>${r.area}</td><td>${r.description}</td><td>${badge(r.probability)}</td><td>${badge(r.impact)}</td><td><strong>${riskScore(r)}</strong></td><td>${r.owner}</td><td>${r.mitigation}</td><td>${badge(r.escalation)}</td><td>${badge(r.status)}</td><td>${actionsHtml('riskForm','risks',r)}</td></tr>`));
  table('actionsTable',['Action','Owner','Due date','Status','Comment'], data.actions.map(a=>`<tr class="${isOverdue(a)?'overdue-row':''}"><td>${a.action}</td><td>${a.owner}</td><td>${isOverdue(a)?badge('Overdue'):''} ${a.due}</td><td>${badge(a.status)}</td><td>${a.comment}</td><td>${actionsHtml('actionForm','actions',a)}</td></tr>`));
  table('decisionsTable',['Decision needed','Decision owner','Needed by','Status','Impact if delayed','Comment'], data.decisions.map(d=>`<tr><td>${d.decision}</td><td>${d.owner}</td><td>${d.needed}</td><td>${badge(d.status)}</td><td>${d.impact}</td><td>${d.comment}</td><td>${actionsHtml('decisionForm','decisions',d)}</td></tr>`));
  document.getElementById('gateCards').innerHTML = data.projects.map(p=>`<article class="gate-card"><h3>${p.project} / ${p.part}</h3>${gates.map(g=>`<div class="gate-row"><span>${g}</span><select onchange="updateGate('${p.id}','${g}',this.value)">${['Not started','In progress','Blocked','Completed','Not applicable'].map(o=>`<option ${p.gates[g]===o?'selected':''}>${o}</option>`).join('')}</select></div>`).join('')}</article>`).join('');
}
function updateGate(id, gate, value){ data.projects.find(p=>p.id===id).gates[gate]=value; save(); }
function csv(rows){ return rows.map(r=>r.map(v=>`"${String(v ?? '').replaceAll('"','""')}"`).join(',')).join('\n'); }
function download(name, text){ const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([text],{type:'text/csv'})); a.download=name; a.click(); URL.revokeObjectURL(a.href); }
function exportAll(){ download('ramp-up-control-tower.csv', csv([['Type','Field 1','Field 2','Field 3','Field 4','Field 5'], ...data.projects.map(p=>['Project',p.project,p.part,p.status,p.milestone,p.comment]), ...data.risks.map(r=>['Risk',r.area,r.description,riskScore(r),r.owner,r.status]), ...data.actions.map(a=>['Action',a.action,a.owner,a.due,a.status,a.comment]), ...data.decisions.map(d=>['Decision',d.decision,d.owner,d.needed,d.status,d.impact])])); }
function exportGates(){ download('readiness-gates.csv', csv([['Project','Part','Gate','Status'], ...data.projects.flatMap(p=>gates.map(g=>[p.project,p.part,g,p.gates[g]]))])); }

document.addEventListener('DOMContentLoaded', () => { buildForms(); render(); document.querySelectorAll('.tab').forEach(t=>t.onclick=()=>{document.querySelectorAll('.tab,.panel').forEach(x=>x.classList.remove('active')); t.classList.add('active'); document.getElementById(t.dataset.tab).classList.add('active');}); document.querySelectorAll('[data-open-form]').forEach(b=>b.onclick=()=>openForm(b.dataset.openForm)); document.querySelectorAll('.cancel-form').forEach(b=>b.onclick=()=>b.closest('form').classList.add('hidden')); document.getElementById('resetBtn').onclick=()=>{ if(confirm('Reset all local data to demo data?')){ localStorage.removeItem(STORE_KEY); data=structuredClone(demoData); save(); }}; document.getElementById('exportAllBtn').onclick=exportAll; document.getElementById('exportGatesBtn').onclick=exportGates; });
