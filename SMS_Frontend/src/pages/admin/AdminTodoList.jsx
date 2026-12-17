import { useEffect, useMemo, useState } from "react";
import api from "../../services/api";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock3,
  ListTodo,
  LoaderCircle,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  X,
} from "lucide-react";

const EMPTY_FORM = {
  title: "",
  description: "",
  priority: "MEDIUM",
  status: "PENDING",
  dueDate: "",
};

function formatDate(value) {
  if (!value) return "No due date";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function formatDateTime(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminTodoList() {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState({ type: "", text: "" });
  const [filter, setFilter] = useState("ALL");
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);

  async function loadTodos() {
    setLoading(true);
    try {
      const params = filter === "ALL" ? {} : { status: filter };
      const response = await api.get("/admin/todos", { params });
      setTodos(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      setNotice({
        type: "error",
        text:
          error?.response?.data?.message ||
          "Could not load to-do tasks. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTodos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const stats = useMemo(() => {
    const total = todos.length;
    const completed = todos.filter((t) => t.status === "COMPLETED").length;
    const pending = todos.filter((t) => t.status === "PENDING").length;
    return { total, completed, pending };
  }, [todos]);

  function resetForm() {
    setForm(EMPTY_FORM);
    setEditingId(null);
  }

  function startEdit(todo) {
    setEditingId(todo.todoId);
    setForm({
      title: todo.title || "",
      description: todo.description || "",
      priority: todo.priority || "MEDIUM",
      status: todo.status || "PENDING",
      dueDate: todo.dueDate || "",
    });
    setNotice({ type: "", text: "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.title.trim()) {
      setNotice({ type: "error", text: "Title is required." });
      return;
    }

    setSaving(true);
    setNotice({ type: "", text: "" });
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      priority: form.priority,
      status: form.status,
      dueDate: form.dueDate || null,
    };

    try {
      if (editingId) {
        await api.put(`/admin/todos/${editingId}`, payload);
        setNotice({ type: "success", text: "Task updated successfully." });
      } else {
        await api.post("/admin/todos", payload);
        setNotice({ type: "success", text: "Task created successfully." });
      }
      resetForm();
      await loadTodos();
    } catch (error) {
      setNotice({
        type: "error",
        text:
          error?.response?.data?.message ||
          (editingId ? "Could not update task." : "Could not create task."),
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(todoId) {
    const ok = window.confirm("Delete this task? This action cannot be undone.");
    if (!ok) return;
    try {
      await api.delete(`/admin/todos/${todoId}`);
      setNotice({ type: "success", text: "Task deleted." });
      if (editingId === todoId) resetForm();
      await loadTodos();
    } catch (error) {
      setNotice({
        type: "error",
        text: error?.response?.data?.message || "Could not delete task.",
      });
    }
  }

  async function handleToggleStatus(todo) {
    const nextStatus = todo.status === "COMPLETED" ? "PENDING" : "COMPLETED";
    try {
      await api.patch(`/admin/todos/${todo.todoId}/status`, { status: nextStatus });
      setNotice({
        type: "success",
        text: nextStatus === "COMPLETED" ? "Task marked as completed." : "Task marked as pending.",
      });
      await loadTodos();
    } catch (error) {
      setNotice({
        type: "error",
        text: error?.response?.data?.message || "Could not update task status.",
      });
    }
  }

  return (
    <div className="atl-page">
      <style>{`
        .atl-page { width: 100%; animation: ad-enter .28s ease-out both; }
        @keyframes ad-enter {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .atl-page * { box-sizing: border-box; font-family: Inter, "Segoe UI", Roboto, Arial, sans-serif; }
        .atl-head { display:flex; justify-content:space-between; gap:20px; align-items:flex-start; flex-wrap:wrap; margin-bottom:28px; }
        .atl-kicker { display:flex; align-items:center; gap:10px; margin:0 0 10px; color:#7a5a14; font-size:14px; font-weight:900; letter-spacing:2px; }
        .atl-kicker svg { width: 18px; height: 18px; }
        .atl-head h1 { margin:0; color:#141d38; font-size:clamp(36px,3.6vw,52px); line-height:1.15; }
        .atl-head p { margin:10px 0 0; color:#44506a; font-size:18px; line-height:1.75; max-width:900px; }
        .atl-head-actions { display:flex; gap:12px; align-items:center; }
        .atl-btn { display:inline-flex; align-items:center; gap:10px; border:1px solid #d8c397; background:#fff; color:#202945; padding:14px 20px; border-radius:12px; font-size:16px; font-weight:700; cursor:pointer; }
        .atl-btn svg { width: 18px; height: 18px; }
        .atl-btn:hover { background:#fbf4e7; }
        .atl-btn.primary { background:#202945; color:#fff; border-color:#202945; }
        .atl-btn.primary:hover { background:#303b5d; }
        .atl-btn:disabled { opacity:.65; cursor:not-allowed; }
        .atl-stats { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:18px; margin-bottom:26px; }
        .atl-stat { background:#fff; border:1px solid #d8c397; border-radius:18px; padding:22px 24px; box-shadow:0 10px 24px #2029450d; }
        .atl-stat-label { color:#7a5a14; font-size:14px; font-weight:800; letter-spacing:1px; text-transform:uppercase; }
        .atl-stat-value { margin-top:10px; color:#141d38; font-size:38px; font-weight:850; }
        .atl-grid { display:grid; grid-template-columns:minmax(380px, 520px) minmax(0,1fr); gap:24px; align-items:stretch; }
        .atl-card { background:#fff; border:1px solid #d8c397; border-radius:20px; box-shadow:0 10px 28px #2029450d; overflow:hidden; min-width:0; }
        .atl-card.tasks-card { display:flex; flex-direction:column; }
        .atl-card.tasks-card .atl-card-body { display:flex; flex-direction:column; min-height: 0; overflow: hidden; }
        .atl-card-head { padding:22px 24px; border-bottom:1px solid #efe3c8; background:linear-gradient(180deg,#fffaf0,#fff); }
        .atl-card-head h2 { margin:0; color:#202945; font-size:24px; display:flex; align-items:center; gap:12px; }
        .atl-card-head p { margin:8px 0 0; color:#667085; font-size:15px; line-height:1.7; }
        .atl-card-body { padding:24px; }
        .atl-form { display:grid; gap:18px; }
        .atl-field label { display:block; margin-bottom:8px; color:#202945; font-size:15px; font-weight:700; }
        .atl-field input, .atl-field select, .atl-field textarea { width:100%; border:1px solid #d6dbea; border-radius:12px; padding:14px 16px; font-size:16px; color:#202945; background:#fff; outline:none; min-height:52px; }
        .atl-field input:focus, .atl-field select:focus, .atl-field textarea:focus { border-color:#c19a52; box-shadow:0 0 0 4px #fbf4e7; }
        .atl-field textarea { min-height:150px; resize:vertical; line-height:1.7; }
        .atl-row { display:grid; grid-template-columns:1fr 1fr; gap:16px; }
        .atl-form-actions { display:flex; gap:12px; flex-wrap:wrap; margin-top:6px; }
        .atl-notice { display:flex; align-items:flex-start; gap:12px; padding:16px 18px; border-radius:14px; margin-bottom:20px; font-size:16px; line-height:1.7; }
        .atl-notice.success { background:#eef8f2; color:#246747; border:1px solid #cfe7d8; }
        .atl-notice.error { background:#fff5f5; color:#ad4146; border:1px solid #f0d6d7; }
        .atl-toolbar { display:flex; justify-content:space-between; gap:14px; align-items:center; flex-wrap:wrap; margin-bottom:18px; }
        .atl-filters { display:flex; gap:10px; flex-wrap:wrap; }
        .atl-filter { border:1px solid #d8c397; background:#fff; color:#5a647d; padding:10px 18px; border-radius:999px; font-size:15px; font-weight:700; cursor:pointer; }
        .atl-filter.active { background:#202945; color:#fff; border-color:#202945; }
        .atl-list { display:grid; gap:16px; max-height: min(72vh, 860px); overflow-y: auto; padding-right: 10px; align-content: start; overscroll-behavior: contain; }
        .atl-list::-webkit-scrollbar { width: 10px; }
        .atl-list::-webkit-scrollbar-track { background: #f3eee4; border-radius: 999px; }
        .atl-list::-webkit-scrollbar-thumb { background: #d2be93; border-radius: 999px; border: 2px solid #f3eee4; }
        .atl-list::-webkit-scrollbar-thumb:hover { background: #bfa36a; }
        .atl-item { border:1px solid #e6dcc7; border-radius:16px; padding:22px; background:#fffdf9; }
        .atl-item.completed { background:#f8fbf9; border-color:#d7e8dc; }
        .atl-item-top { display:flex; justify-content:space-between; gap:16px; align-items:flex-start; }
        .atl-item-title { display:flex; gap:14px; align-items:flex-start; }
        .atl-item-title h3 { margin:0; color:#202945; font-size:22px; line-height:1.4; }
        .atl-item.completed .atl-item-title h3 { text-decoration: line-through; color:#5f7a6a; }
        .atl-badges { display:flex; gap:10px; flex-wrap:wrap; margin-top:10px; }
        .atl-badge { display:inline-flex; align-items:center; gap:8px; padding:7px 12px; border-radius:999px; font-size:13px; font-weight:800; letter-spacing:.3px; }
        .atl-badge.pending { background:#fff4dd; color:#9a6700; }
        .atl-badge.completed { background:#eaf6ee; color:#246747; }
        .atl-badge.high { background:#fdebec; color:#ad4146; }
        .atl-badge.medium { background:#eef2ff; color:#4453a8; }
        .atl-badge.low { background:#f3f4f6; color:#5f6677; }
        .atl-desc { margin:14px 0 0; color:#55607a; font-size:16px; line-height:1.8; white-space:pre-wrap; }
        .atl-meta { display:flex; gap:18px; flex-wrap:wrap; margin-top:16px; color:#6b7280; font-size:14px; }
        .atl-meta span { display:inline-flex; align-items:center; gap:8px; }
        .atl-actions { display:flex; gap:10px; flex-wrap:wrap; }
        .atl-icon-btn { width:46px; height:46px; border-radius:12px; border:1px solid #ddd6c7; background:#fff; color:#202945; display:grid; place-items:center; cursor:pointer; }
        .atl-icon-btn:hover { background:#fbf4e7; }
        .atl-icon-btn.danger { color:#ad4146; }
        .atl-icon-btn.danger:hover { background:#fff5f5; }
        .atl-empty, .atl-loading { padding:40px 20px; text-align:center; color:#667085; font-size:18px; }
        .atl-loading { display:flex; align-items:center; justify-content:center; gap:12px; }
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (max-width: 1100px) { .atl-grid { grid-template-columns:1fr; } }
        @media (max-width: 700px) { .atl-stats { grid-template-columns:1fr; } .atl-row { grid-template-columns:1fr; } .atl-item-top { flex-direction:column; } }
      `}</style>

      <div className="atl-head">
        <div>
          <p className="atl-kicker"><ListTodo size={14} /> ADMIN WORKSPACE</p>
          <h1>To-Do List</h1>
          <p>Manage your personal admin tasks. Tasks are saved to your account and are only visible to the logged-in admin.</p>
        </div>
        <div className="atl-head-actions">
          <button type="button" className="atl-btn" onClick={loadTodos} disabled={loading}>
            <RefreshCw size={15} className={loading ? "spin" : ""} /> Refresh
          </button>
        </div>
      </div>

      {notice.text && (
        <div className={`atl-notice ${notice.type}`}>
          {notice.type === "error" ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
          <span>{notice.text}</span>
        </div>
      )}

      <div className="atl-stats">
        <div className="atl-stat"><div className="atl-stat-label">Total Tasks</div><div className="atl-stat-value">{stats.total}</div></div>
        <div className="atl-stat"><div className="atl-stat-label">Pending</div><div className="atl-stat-value">{stats.pending}</div></div>
        <div className="atl-stat"><div className="atl-stat-label">Completed</div><div className="atl-stat-value">{stats.completed}</div></div>
      </div>

      <div className="atl-grid">
        <div className="atl-card">
          <div className="atl-card-head">
            <h2>{editingId ? <><Pencil size={18} /> Edit Task</> : <><Plus size={18} /> Add New Task</>}</h2>
            <p>{editingId ? "Update the selected task. Changes are saved for your admin account only." : "Create a task to track admin work. Title is required."}</p>
          </div>
          <div className="atl-card-body">
            <form className="atl-form" onSubmit={handleSubmit}>
              <div className="atl-field">
                <label htmlFor="todo-title">Title *</label>
                <input id="todo-title" maxLength={255} value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} placeholder="e.g. Review semester result uploads" />
              </div>
              <div className="atl-field">
                <label htmlFor="todo-desc">Description</label>
                <textarea id="todo-desc" maxLength={5000} value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} placeholder="Add details, notes, or steps..." />
              </div>
              <div className="atl-row">
                <div className="atl-field">
                  <label htmlFor="todo-priority">Priority</label>
                  <select id="todo-priority" value={form.priority} onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))}>
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>
                <div className="atl-field">
                  <label htmlFor="todo-status">Status</label>
                  <select id="todo-status" value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}>
                    <option value="PENDING">Pending</option>
                    <option value="COMPLETED">Completed</option>
                  </select>
                </div>
              </div>
              <div className="atl-field">
                <label htmlFor="todo-due">Due Date</label>
                <input id="todo-due" type="date" value={form.dueDate} onChange={(e) => setForm((p) => ({ ...p, dueDate: e.target.value }))} />
              </div>
              <div className="atl-form-actions">
                <button type="submit" className="atl-btn primary" disabled={saving}>
                  {saving ? <LoaderCircle size={15} className="spin" /> : <Save size={15} />}
                  {editingId ? "Save Changes" : "Add Task"}
                </button>
                {editingId && (
                  <button type="button" className="atl-btn" onClick={resetForm} disabled={saving}>
                    <X size={15} /> Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        <div className="atl-card tasks-card">
          <div className="atl-card-head">
            <h2><ListTodo size={18} /> Your Tasks</h2>
            <p>View, update, complete, or delete your tasks. Only your own tasks are shown.</p>
          </div>
          <div className="atl-card-body">
            <div className="atl-toolbar">
              <div className="atl-filters">
                {["ALL", "PENDING", "COMPLETED"].map((value) => (
                  <button key={value} type="button" className={`atl-filter ${filter === value ? "active" : ""}`} onClick={() => setFilter(value)}>
                    {value === "ALL" ? "All" : value === "PENDING" ? "Pending" : "Completed"}
                  </button>
                ))}
              </div>
              <div style={{ color: "#667085", fontSize: 12, fontWeight: 700 }}>{todos.length} task(s)</div>
            </div>

            {loading ? (
              <div className="atl-loading"><LoaderCircle size={18} className="spin" /> Loading tasks...</div>
            ) : todos.length === 0 ? (
              <div className="atl-empty">No tasks found. Create your first admin to-do task.</div>
            ) : (
              <div className="atl-list">
                {todos.map((todo) => (
                  <div key={todo.todoId} className={`atl-item ${todo.status === "COMPLETED" ? "completed" : ""}`}>
                    <div className="atl-item-top">
                      <div className="atl-item-title">
                        <button type="button" className="atl-icon-btn" title={todo.status === "COMPLETED" ? "Mark as pending" : "Mark as completed"} onClick={() => handleToggleStatus(todo)}>
                          {todo.status === "COMPLETED" ? <CheckCircle2 size={18} color="#246747" /> : <Circle size={18} />}
                        </button>
                        <div>
                          <h3>{todo.title}</h3>
                          <div className="atl-badges">
                            <span className={`atl-badge ${todo.status === "COMPLETED" ? "completed" : "pending"}`}>{todo.status}</span>
                            <span className={`atl-badge ${(todo.priority || "MEDIUM").toLowerCase()}`}>{todo.priority || "MEDIUM"} PRIORITY</span>
                          </div>
                        </div>
                      </div>
                      <div className="atl-actions">
                        <button type="button" className="atl-icon-btn" title="Edit task" onClick={() => startEdit(todo)}><Pencil size={16} /></button>
                        <button type="button" className="atl-icon-btn danger" title="Delete task" onClick={() => handleDelete(todo.todoId)}><Trash2 size={16} /></button>
                      </div>
                    </div>
                    {todo.description && <p className="atl-desc">{todo.description}</p>}
                    <div className="atl-meta">
                      <span><CalendarDays size={14} /> {formatDate(todo.dueDate)}</span>
                      <span><Clock3 size={14} /> Updated {formatDateTime(todo.updatedAt)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}



