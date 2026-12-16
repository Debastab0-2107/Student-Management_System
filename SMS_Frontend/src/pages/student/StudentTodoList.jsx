import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CalendarDays, CheckCircle2, Circle, Clock3, ListTodo, LoaderCircle, Pencil, Plus, RotateCcw, Save, Search, Trash2, X } from 'lucide-react';
import api from '../../services/api';

const EMPTY = { title:'', description:'', priority:'MEDIUM', status:'PENDING', dueDate:'' };
const fmtDate = (v) => { if(!v) return 'No due date'; const d=new Date(v+'T00:00:00'); return Number.isNaN(d.getTime())?v:d.toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}); };
const fmtDT = (v) => { if(!v) return '-'; const d=new Date(v); return Number.isNaN(d.getTime())?v:d.toLocaleString('en-IN',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}); };

export default function StudentTodoList(){
  const navigate = useNavigate();
  const location = useLocation();
  const base = '/student';
  const [items,setItems]=useState([]); const [summary,setSummary]=useState({total:0,pending:0,inProgress:0,completed:0});
  const [loading,setLoading]=useState(true); const [saving,setSaving]=useState(false);
  const [notice,setNotice]=useState({type:'',text:''}); const [q,setQ]=useState(''); const [status,setStatus]=useState('ALL');
  const [priority,setPriority]=useState('ALL'); const [sort,setSort]=useState('newest');
  const [form,setForm]=useState(EMPTY); const [editingId,setEditingId]=useState(null); const [showForm,setShowForm]=useState(false);

  async function load(){
    setLoading(true);
    try{
      const params={}; if(status!=='ALL') params.status=status; if(priority!=='ALL') params.priority=priority; if(q.trim()) params.q=q.trim(); if(sort) params.sort=sort;
      const [listRes,sumRes]=await Promise.all([api.get('/student/todos',{params}), api.get('/student/todos/summary')]);
      setItems(Array.isArray(listRes.data)?listRes.data:[]);
      setSummary(sumRes.data || {total:0,pending:0,inProgress:0,completed:0});
    }catch(e){ setNotice({type:'error',text:e?.response?.data?.message || 'Could not load your tasks.'}); }
    finally{ setLoading(false); }
  }
  useEffect(()=>{ load(); /* eslint-disable-next-line */ },[status,priority,sort]);

  const visible = useMemo(()=>items, [items]);
  function reset(){ setForm(EMPTY); setEditingId(null); setShowForm(false); }
  function openCreate(){ reset(); setShowForm(true); setNotice({type:'',text:''}); }
  function openEdit(t){ setEditingId(t.todoId); setForm({title:t.title||'',description:t.description||'',priority:t.priority||'MEDIUM',status:t.status||'PENDING',dueDate:t.dueDate||''}); setShowForm(true); setNotice({type:'',text:''}); window.scrollTo({top:0,behavior:'smooth'}); }

  async function submit(e){
    e.preventDefault(); if(!form.title.trim()){ setNotice({type:'error',text:'Title is required.'}); return; }
    setSaving(true); setNotice({type:'',text:''});
    const payload={title:form.title.trim(), description:form.description.trim(), priority:form.priority, status:form.status, dueDate:form.dueDate||null};
    try{
      if(editingId){ await api.put(`/student/todos/${editingId}`, payload); setNotice({type:'success',text:'Task updated successfully.'}); }
      else { await api.post('/student/todos', payload); setNotice({type:'success',text:'Task created successfully.'}); }
      reset(); await load();
    }catch(err){ setNotice({type:'error',text:err?.response?.data?.message || 'Could not save task.'}); }
    finally{ setSaving(false); }
  }
  async function remove(id){ if(!window.confirm('Delete this task? This cannot be undone.')) return; try{ await api.delete(`/student/todos/${id}`); if(editingId===id) reset(); setNotice({type:'success',text:'Task deleted.'}); await load(); }catch(e){ setNotice({type:'error',text:e?.response?.data?.message||'Could not delete task.'}); } }
  async function complete(id){ try{ await api.patch(`/student/todos/${id}/complete`); setNotice({type:'success',text:'Task marked as completed.'}); await load(); }catch(e){ setNotice({type:'error',text:e?.response?.data?.message||'Could not complete task.'}); } }
  async function reopen(id){ try{ await api.patch(`/student/todos/${id}/reopen`); setNotice({type:'success',text:'Task reopened.'}); await load(); }catch(e){ setNotice({type:'error',text:e?.response?.data?.message||'Could not reopen task.'}); } }

  return (
    <div className="st-page">
      <style>{`
        .st-page{min-height:100vh;padding:28px;background:#f5f6fa;color:#202945;font-family:Inter,"Segoe UI",Roboto,Arial,sans-serif;}
        .st-page *{box-sizing:border-box;} .st-wrap{max-width:1500px;margin:0 auto;}
        .st-top{display:flex;justify-content:space-between;gap:16px;align-items:flex-start;flex-wrap:wrap;margin-bottom:20px;}
        .st-back{display:inline-flex;align-items:center;gap:8px;border:1px solid #d8c397;background:#fff;color:#202945;padding:10px 14px;border-radius:10px;font-weight:700;cursor:pointer;}
        .st-kicker{margin:10px 0 6px;color:#7a5a14;font-size:13px;font-weight:900;letter-spacing:1.8px;display:flex;gap:8px;align-items:center;}
        .st-top h1{margin:0;font-size:clamp(30px,4vw,46px);color:#141d38;} .st-top p{margin:8px 0 0;color:#55607a;font-size:16px;line-height:1.7;max-width:760px;}
        .st-actions{display:flex;gap:10px;flex-wrap:wrap;} .st-btn{display:inline-flex;align-items:center;gap:8px;border:1px solid #d8c397;background:#fff;color:#202945;padding:12px 16px;border-radius:12px;font-weight:700;cursor:pointer;font-size:15px;}
        .st-btn.primary{background:#202945;color:#fff;border-color:#202945;} .st-btn:disabled{opacity:.65;cursor:not-allowed;}
        .st-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin:20px 0;}
        .st-stat{background:#fff;border:1px solid #d8c397;border-radius:16px;padding:18px 20px;box-shadow:0 10px 24px #2029450d;}
        .st-stat-label{color:#7a5a14;font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:1px;} .st-stat-value{margin-top:8px;font-size:34px;font-weight:850;color:#141d38;}
        .st-grid{display:grid;grid-template-columns:minmax(340px,480px) minmax(0,1fr);gap:20px;align-items:start;}
        .st-card{background:#fff;border:1px solid #d8c397;border-radius:18px;box-shadow:0 10px 28px #2029450d;overflow:hidden;}
        .st-card-head{padding:20px 22px;border-bottom:1px solid #efe3c8;background:linear-gradient(180deg,#fffaf0,#fff);} .st-card-head h2{margin:0;font-size:22px;color:#202945;display:flex;gap:10px;align-items:center;}
        .st-card-head p{margin:6px 0 0;color:#667085;font-size:14px;line-height:1.6;} .st-card-body{padding:20px;}
        .st-form{display:grid;gap:14px;} .st-field label{display:block;margin-bottom:6px;font-size:14px;font-weight:700;color:#202945;}
        .st-field input,.st-field select,.st-field textarea{width:100%;border:1px solid #d6dbea;border-radius:10px;padding:12px 14px;font-size:15px;color:#202945;background:#fff;min-height:48px;}
        .st-field textarea{min-height:130px;resize:vertical;line-height:1.7;} .st-row{display:grid;grid-template-columns:1fr 1fr;gap:12px;}
        .st-toolbar{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px;align-items:center;} .st-search{position:relative;flex:1;min-width:220px;}
        .st-search input{width:100%;padding:12px 14px 12px 40px;border:1px solid #d6dbea;border-radius:10px;font-size:15px;min-height:48px;}
        .st-search svg{position:absolute;left:12px;top:50%;transform:translateY(-50%);color:#7a849c;}
        .st-toolbar select{border:1px solid #d6dbea;border-radius:10px;padding:12px 14px;font-size:14px;min-height:48px;background:#fff;color:#202945;}
        .st-list{display:grid;gap:14px;max-height:min(72vh,860px);overflow-y:auto;padding-right:8px;align-content:start;}
        .st-item{border:1px solid #e6dcc7;border-radius:14px;padding:18px;background:#fffdf9;} .st-item.completed{background:#f8fbf9;border-color:#d7e8dc;}
        .st-item-top{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;} .st-title{display:flex;gap:10px;align-items:flex-start;}
        .st-title h3{margin:0;font-size:20px;color:#202945;line-height:1.35;} .st-item.completed .st-title h3{text-decoration:line-through;color:#5f7a6a;}
        .st-badges{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;} .st-badge{padding:6px 10px;border-radius:999px;font-size:12px;font-weight:800;}
        .st-badge.pending{background:#fff4dd;color:#9a6700;} .st-badge.progress{background:#eef2ff;color:#4453a8;} .st-badge.completed{background:#eaf6ee;color:#246747;}
        .st-badge.high{background:#fdebec;color:#ad4146;} .st-badge.medium{background:#eef2ff;color:#4453a8;} .st-badge.low{background:#f3f4f6;color:#5f6677;}
        .st-desc{margin:10px 0 0;color:#55607a;font-size:15px;line-height:1.7;white-space:pre-wrap;}
        .st-meta{display:flex;gap:14px;flex-wrap:wrap;margin-top:12px;color:#6b7280;font-size:13px;} .st-meta span{display:inline-flex;align-items:center;gap:6px;}
        .st-item-actions{display:flex;gap:8px;flex-wrap:wrap;} .st-icon{width:42px;height:42px;border-radius:10px;border:1px solid #ddd6c7;background:#fff;color:#202945;display:grid;place-items:center;cursor:pointer;}
        .st-icon.danger{color:#ad4146;} .st-notice{display:flex;gap:10px;align-items:flex-start;padding:14px 16px;border-radius:12px;margin-bottom:16px;font-size:15px;}
        .st-notice.error{background:#fff5f5;color:#ad4146;border:1px solid #f0d6d7;} .st-notice.success{background:#eef8f2;color:#246747;border:1px solid #cfe7d8;}
        .st-empty,.st-loading{padding:34px 18px;text-align:center;color:#667085;font-size:16px;} .st-loading{display:flex;justify-content:center;align-items:center;gap:10px;}
        .spin{animation:spin 1s linear infinite;} @keyframes spin{to{transform:rotate(360deg);}}
        @media (max-width:1100px){.st-grid{grid-template-columns:1fr;}} @media (max-width:800px){.st-stats{grid-template-columns:repeat(2,minmax(0,1fr));}.st-row{grid-template-columns:1fr;}.st-item-top{flex-direction:column;}}
        @media (max-width:520px){.st-stats{grid-template-columns:1fr;}.st-page{padding:18px;}}
      `}</style>
      <div className="st-wrap">
        <div className="st-top">
          <div>
            <button className="st-back" onClick={() => navigate(`${base}/dashboard`)}><ArrowLeft size={16}/> Back to Dashboard</button>
            <p className="st-kicker"><ListTodo size={14}/> STUDENT WORKSPACE</p>
            <h1>My To-Do List</h1>
            <p>Create and manage your personal tasks. Tasks are private to your student account.</p>
          </div>
          <div className="st-actions">
            <button className="st-btn" onClick={load} disabled={loading}><RotateCcw size={16}/> Refresh</button>
            <button className="st-btn primary" onClick={openCreate}><Plus size={16}/> Add Task</button>
          </div>
        </div>

        {notice.text && <div className={`st-notice ${notice.type}`}>{notice.type==='error'?<AlertCircle size={18}/>:<CheckCircle2 size={18}/>}<span>{notice.text}</span></div>}

        <div className="st-stats">
          <div className="st-stat"><div className="st-stat-label">Total</div><div className="st-stat-value">{summary.total}</div></div>
          <div className="st-stat"><div className="st-stat-label">Pending</div><div className="st-stat-value">{summary.pending}</div></div>
          <div className="st-stat"><div className="st-stat-label">In Progress</div><div className="st-stat-value">{summary.inProgress}</div></div>
          <div className="st-stat"><div className="st-stat-label">Completed</div><div className="st-stat-value">{summary.completed}</div></div>
        </div>

        <div className="st-grid">
          <div className="st-card">
            <div className="st-card-head"><h2>{editingId ? <><Pencil size={18}/> Edit Task</> : <><Plus size={18}/> Create Task</>}</h2><p>{editingId ? 'Update your task details.' : 'Add a new personal task.'}</p></div>
            <div className="st-card-body">
              {showForm || editingId ? (
              <form className="st-form" onSubmit={submit}>
                <div className="st-field"><label>Title *</label><input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="Task title" maxLength={255} required /></div>
                <div className="st-field"><label>Description</label><textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Optional details" maxLength={5000} /></div>
                <div className="st-row">
                  <div className="st-field"><label>Priority</label><select value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})}><option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option></select></div>
                  <div className="st-field"><label>Status</label><select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}><option value="PENDING">Pending</option><option value="IN_PROGRESS">In Progress</option><option value="COMPLETED">Completed</option></select></div>
                </div>
                <div className="st-field"><label>Due Date</label><input type="date" value={form.dueDate} onChange={e=>setForm({...form,dueDate:e.target.value})} /></div>
                <div className="st-actions">
                  <button className="st-btn primary" type="submit" disabled={saving}>{saving?<LoaderCircle size={16} className="spin"/>:<Save size={16}/>} {editingId?'Update Task':'Create Task'}</button>
                  <button type="button" className="st-btn" onClick={reset}><X size={16}/> Cancel</button>
                </div>
              </form>
              ) : (
                <div className="st-empty"><p style={{marginTop:0}}>Click <strong>Add Task</strong> to create a new task, or select a task to edit.</p><button className="st-btn primary" onClick={openCreate}><Plus size={16}/> Add Task</button></div>
              )}
            </div>
          </div>

          <div className="st-card">
            <div className="st-card-head"><h2><ListTodo size={18}/> Your Tasks</h2><p>Search, filter, complete, reopen, edit, or delete your tasks.</p></div>
            <div className="st-card-body">
              <div className="st-toolbar">
                <div className="st-search"><Search size={16}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search title/description..." onKeyDown={e=>{ if(e.key==='Enter'){ e.preventDefault(); load(); } }} /></div>
                <button className="st-btn" onClick={load}>Search</button>
                <select value={status} onChange={e=>setStatus(e.target.value)}><option value="ALL">All Status</option><option value="PENDING">Pending</option><option value="IN_PROGRESS">In Progress</option><option value="COMPLETED">Completed</option></select>
                <select value={priority} onChange={e=>setPriority(e.target.value)}><option value="ALL">All Priority</option><option value="HIGH">High</option><option value="MEDIUM">Medium</option><option value="LOW">Low</option></select>
                <select value={sort} onChange={e=>setSort(e.target.value)}><option value="newest">Newest</option><option value="oldest">Oldest</option><option value="due_asc">Due Date (Soonest)</option><option value="due_desc">Due Date (Latest)</option><option value="priority">Priority</option><option value="status">Status</option></select>
              </div>

              {loading ? <div className="st-loading"><LoaderCircle size={18} className="spin"/> Loading tasks...</div> : visible.length===0 ? (
                <div className="st-empty">No tasks found. Create your first task.</div>
              ) : (
                <div className="st-list">
                  {visible.map(t => (
                    <div className={`st-item ${t.status==='COMPLETED'?'completed':''}`} key={t.todoId}>
                      <div className="st-item-top">
                        <div className="st-title">
                          {t.status==='COMPLETED' ? <CheckCircle2 size={20} color="#246747"/> : <Circle size={20} color="#9a6700"/>}
                          <div>
                            <h3>{t.title}</h3>
                            <div className="st-badges">
                              <span className={`st-badge ${t.status==='COMPLETED'?'completed':t.status==='IN_PROGRESS'?'progress':'pending'}`}>{t.status.replace('_',' ')}</span>
                              <span className={`st-badge ${(t.priority||'medium').toLowerCase()}`}>{t.priority || 'MEDIUM'}</span>
                            </div>
                          </div>
                        </div>
                        <div className="st-item-actions">
                          {t.status==='COMPLETED' ? (
                            <button className="st-icon" title="Reopen" onClick={()=>reopen(t.todoId)}><RotateCcw size={16}/></button>
                          ) : (
                            <button className="st-icon" title="Mark completed" onClick={()=>complete(t.todoId)}><CheckCircle2 size={16}/></button>
                          )}
                          <button className="st-icon" title="Edit" onClick={()=>openEdit(t)}><Pencil size={16}/></button>
                          <button className="st-icon danger" title="Delete" onClick={()=>remove(t.todoId)}><Trash2 size={16}/></button>
                        </div>
                      </div>
                      {t.description && <p className="st-desc">{t.description}</p>}
                      <div className="st-meta">
                        <span><CalendarDays size={14}/> Due: {fmtDate(t.dueDate)}</span>
                        <span><Clock3 size={14}/> Updated: {fmtDT(t.updatedAt)}</span>
                        {t.completedAt && <span><CheckCircle2 size={14}/> Completed: {fmtDT(t.completedAt)}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}