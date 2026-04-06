import { useState, useEffect, useRef, useCallback } from "react";

const FONTS = `@import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&display=swap');`;

const initialTasks = [
  { id: 1, text: "Welcome to Dayflow!", time: "Today", priority: "high", completed: false },
  { id: 2, text: "Try the AI assistant", time: "Today", priority: "medium", completed: false }
];

const initialExpenses = [
  { id: 1, name: "Coffee", amount: 5.50, category: "Food", date: "2024-01-01", icon: "☕", bg: "#FDF3E7" },
  { id: 2, name: "Gas", amount: 45.00, category: "Transportation", date: "2024-01-01", icon: "🚗", bg: "#EBF0FB" }
];

const initialTimeline = [
  { id: 1, time: "9:00 AM", title: "Started Dayflow project", tag: "Milestone", done: false },
  { id: 2, time: "10:00 AM", title: "Added AI assistant", tag: "Feature", done: false }
];

const reminders = [
  { text: "Internet bill due", when: "Tomorrow", urgent: true },
  { text: "Dentist appointment", when: "Thu, Apr 10", urgent: false },
  { text: "Gym membership renewal", when: "Apr 15", urgent: false },
  { text: "Team standup call", when: "Mon, 9:00 AM", urgent: false },
];

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
const apiUrl = (path) => `${API_BASE_URL}${path}`;

function getGreeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

// ── MODALS ────────────────────────────────────────────────────────────────────
function ConfirmModal({ onClose, onConfirm }) {
  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 340 }} onClick={e => e.stopPropagation()}>
        <div className="modal-title">Delete this item?</div>
        <div className="modal-sub">This action cannot be undone.</div>
        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-danger" onClick={() => { onConfirm(); onClose(); }}>Delete</button>
        </div>
      </div>
    </div>
  );
}

function TaskModal({ onClose, onSave, initial = null }) {
  const [text, setText] = useState(initial?.text || "");
  const [time, setTime] = useState(initial?.time || "30m");
  const [priority, setPriority] = useState(initial?.priority || "mid");

  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-title">{initial ? "Edit Task" : "Add Task"}</div>
        <div className="modal-sub">{initial ? "Update task details." : "What needs to get done?"}</div>

        <div className="form-row">
          <label className="form-label">Task</label>
          <input className="input" placeholder="e.g. Finish report draft" value={text} onChange={e => setText(e.target.value)} autoFocus />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div className="form-row">
            <label className="form-label">Duration</label>
            <select className="input" value={time} onChange={e => setTime(e.target.value)}>
              {["15m", "30m", "45m", "1h", "1.5h", "2h", "3h"].map(t => <option key={t}>{t}</option>)}
            </select>
          </div>

          <div className="form-row">
            <label className="form-label">Priority</label>
            <select className="input" value={priority} onChange={e => setPriority(e.target.value)}>
              <option value="high">High</option>
              <option value="mid">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>

        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={() => {
            if (text.trim()) { onSave({ text, time, priority }); onClose(); }
          }}>
            {initial ? "Save Changes" : "Add Task"}
          </button>
        </div>
      </div>
    </div>
  );
}

function ExpenseModal({ onClose, onSave, initial = null }) {
  const [name, setName] = useState(initial?.name || "");
  const [amount, setAmount] = useState(initial?.amount?.toString() || "");
  const [category, setCategory] = useState(initial?.category || "Food");

  const CAT_ICONS = { Food: "🛒", Transport: "🚗", Subscriptions: "🎵", Health: "💊", Entertainment: "🎬", Other: "📦" };
  const CAT_BG = { Food: "#FDF3E7", Transport: "#EBF0FB", Subscriptions: "#E6F7EF", Health: "#FDECEC", Entertainment: "#F0EBF8", Other: "#F5F5F5" };

  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-title">{initial ? "Edit Expense" : "Add Expense"}</div>
        <div className="modal-sub">{initial ? "Update expense details." : "Track what you spent."}</div>

        <div className="form-row">
          <label className="form-label">Description</label>
          <input className="input" placeholder="e.g. Coffee at Starbucks" value={name} onChange={e => setName(e.target.value)} autoFocus />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div className="form-row">
            <label className="form-label">Amount ($)</label>
            <input className="input" type="number" placeholder="0.00" value={amount} onChange={e => setAmount(e.target.value)} />
          </div>

          <div className="form-row">
            <label className="form-label">Category</label>
            <select className="input" value={category} onChange={e => setCategory(e.target.value)}>
              {Object.keys(CAT_ICONS).map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={() => {
            if (name.trim() && amount) {
              onSave({
                name,
                amount: parseFloat(amount),
                category,
                icon: CAT_ICONS[category],
                bg: CAT_BG[category]
              });
              onClose();
            }
          }}>
            {initial ? "Save Changes" : "Add Expense"}
          </button>
        </div>
      </div>
    </div>
  );
}

function TimelineModal({ onClose, onSave, initial = null }) {
  const [time, setTime] = useState(initial?.time || "9:00 AM");
  const [title, setTitle] = useState(initial?.title || "");
  const [tag, setTag] = useState(initial?.tag || "");

  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-title">{initial ? "Edit Block" : "Add Schedule Block"}</div>
        <div className="modal-sub">{initial ? "Update this time block." : "Add a new block to your day."}</div>

        <div className="form-row">
          <label className="form-label">Time</label>
          <input className="input" placeholder="e.g. 2:00 PM" value={time} onChange={e => setTime(e.target.value)} />
        </div>

        <div className="form-row">
          <label className="form-label">Title</label>
          <input className="input" placeholder="e.g. Deep work session" value={title} onChange={e => setTitle(e.target.value)} autoFocus />
        </div>

        <div className="form-row">
          <label className="form-label">Tag / Duration (optional)</label>
          <input className="input" placeholder="e.g. Work · 2h" value={tag} onChange={e => setTag(e.target.value)} />
        </div>

        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={() => {
            if (title.trim() && time.trim()) { onSave({ time, title, tag }); onClose(); }
          }}>
            {initial ? "Save Changes" : "Add Block"}
          </button>
        </div>
      </div>
    </div>
  );
}

const css = `
  ${FONTS}

  :root {
    --cream: #FAF7F2;
    --paper: #F4F0E8;
    --paper-dark: #EDE8DE;
    --ink: #1C1714;
    --ink-soft: #6B6359;
    --ink-faint: #A89F93;
    --amber: #B87333;
    --amber-light: rgba(184, 115, 51, 0.10);
    --amber-border: rgba(184, 115, 51, 0.25);
    --sage: #4A7B59;
    --sage-light: rgba(74, 123, 89, 0.10);
    --rose: #B84949;
    --rose-light: rgba(184, 73, 73, 0.10);
    --gold: #C9963A;
    --border-color: rgba(28, 23, 20, 0.10);
    --border: 1px solid var(--border-color);
    --shadow-sm: 0 1px 2px rgba(28,23,20,0.06);
    --shadow: 0 2px 8px rgba(28,23,20,0.08), 0 1px 2px rgba(28,23,20,0.04);
    --shadow-lg: 0 8px 32px rgba(28,23,20,0.12), 0 2px 8px rgba(28,23,20,0.06);
    --radius: 10px;
    --radius-lg: 14px;
    --radius-xl: 18px;
  }

  [data-theme="dark"] {
    --cream: #171410;
    --paper: #211D18;
    --paper-dark: #2A2520;
    --ink: #F0EBE3;
    --ink-soft: #A89F93;
    --ink-faint: #6B6359;
    --amber: #D4924A;
    --amber-light: rgba(212, 146, 74, 0.12);
    --amber-border: rgba(212, 146, 74, 0.25);
    --sage: #5A9B6E;
    --sage-light: rgba(90, 155, 110, 0.12);
    --rose: #D46060;
    --rose-light: rgba(212, 96, 96, 0.12);
    --border-color: rgba(240, 235, 227, 0.08);
    --shadow-sm: 0 1px 2px rgba(0,0,0,0.2);
    --shadow: 0 2px 8px rgba(0,0,0,0.25), 0 1px 2px rgba(0,0,0,0.15);
    --shadow-lg: 0 8px 32px rgba(0,0,0,0.4), 0 2px 8px rgba(0,0,0,0.2);
  }

  * { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    background: var(--cream);
    color: var(--ink);
    font-size: 14px;
    line-height: 1.55;
    -webkit-font-smoothing: antialiased;
  }

  /* ── LAYOUT ── */
  .app { display: flex; flex-direction: column; min-height: 100vh; }

  .topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 28px;
    height: 58px;
    background: var(--cream);
    border-bottom: var(--border);
    position: sticky;
    top: 0;
    z-index: 100;
    gap: 16px;
  }

  .topbar-left { display: flex; align-items: center; gap: 24px; flex-shrink: 0; }
  .topbar-right { display: flex; align-items: center; gap: 6px; }

  .topbar-logo {
    font-family: 'DM Serif Display', Georgia, serif;
    font-size: 22px;
    color: var(--ink);
    letter-spacing: -0.5px;
    white-space: nowrap;
  }
  .topbar-logo em { color: var(--amber); font-style: italic; }

  /* ── HORIZONTAL NAV PILLS ── */
  .nav-pills { display: flex; align-items: center; gap: 2px; }

  .nav-pill {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 14px;
    background: transparent;
    border: none;
    border-radius: 20px;
    cursor: pointer;
    font-size: 13.5px;
    font-weight: 500;
    color: var(--ink-soft);
    font-family: 'DM Sans', sans-serif;
    transition: all 0.18s ease;
    white-space: nowrap;
  }
  .nav-pill:hover { background: var(--paper); color: var(--ink); }
  .nav-pill.active {
    background: var(--ink);
    color: var(--cream);
  }
  [data-theme="dark"] .nav-pill.active { background: var(--amber); color: #fff; }

  /* ── SEARCH ── */
  .search-wrap { position: relative; }
  .search-wrap .search-icon {
    position: absolute;
    left: 10px;
    top: 50%;
    transform: translateY(-50%);
    color: var(--ink-faint);
    font-size: 13px;
    pointer-events: none;
  }
  .search-input {
    padding: 7px 12px 7px 32px;
    background: var(--paper);
    border: var(--border);
    border-radius: 20px;
    font-size: 13px;
    color: var(--ink);
    font-family: 'DM Sans', sans-serif;
    width: 190px;
    outline: none;
    transition: all 0.2s;
  }
  .search-input::placeholder { color: var(--ink-faint); }
  .search-input:focus { border-color: var(--amber-border); width: 220px; background: var(--cream); }

  /* ── TOPBAR BUTTONS ── */
  .icon-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: 8px;
    background: transparent;
    border: none;
    cursor: pointer;
    font-size: 15px;
    color: var(--ink-soft);
    transition: all 0.15s;
  }
  .icon-btn:hover { background: var(--paper); color: var(--ink); }
  .icon-btn:disabled { opacity: 0.35; cursor: not-allowed; }

  .sync-dot {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 11.5px;
    color: var(--ink-faint);
    padding: 0 4px;
  }
  .sync-dot-circle {
    width: 7px; height: 7px; border-radius: 50%;
    flex-shrink: 0;
  }

  .assistant-trigger {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 7px 14px;
    background: var(--ink);
    color: var(--cream);
    border: none;
    border-radius: 20px;
    cursor: pointer;
    font-size: 13px;
    font-weight: 500;
    font-family: 'DM Sans', sans-serif;
    transition: all 0.2s;
    white-space: nowrap;
  }
  .assistant-trigger:hover { background: var(--amber); transform: translateY(-1px); }
  .assistant-trigger.active { background: var(--amber); }
  [data-theme="dark"] .assistant-trigger { background: var(--amber); }

  .avatar-chip {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 4px 10px 4px 4px;
    background: var(--paper);
    border: var(--border);
    border-radius: 20px;
    margin-left: 4px;
  }
  .avatar {
    width: 28px; height: 28px; border-radius: 50%;
    background: var(--amber);
    color: white;
    display: flex; align-items: center; justify-content: center;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.5px;
    flex-shrink: 0;
  }
  .avatar-name { font-size: 13px; font-weight: 500; color: var(--ink); }

  /* ── MAIN CONTENT ── */
  .main {
    flex: 1;
    padding: 36px 32px;
    max-width: 1100px;
    margin: 0 auto;
    width: 100%;
    transition: none;
  }
  .main.assistant-open { margin-right: 400px; }

  /* ── PAGE HEADER ── */
  .page-header { margin-bottom: 32px; }
  .greeting {
    font-family: 'DM Serif Display', Georgia, serif;
    font-size: 38px;
    letter-spacing: -1px;
    color: var(--ink);
    line-height: 1.15;
  }
  .greeting em { color: var(--amber); font-style: italic; }
  .subheading { font-size: 14px; color: var(--ink-faint); margin-top: 5px; letter-spacing: 0.1px; }

  /* ── GRIDS ── */
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px; }
  .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 20px; }

  /* ── STAT CARDS ── */
  .stat-card {
    background: var(--paper);
    border: var(--border);
    border-radius: var(--radius-lg);
    padding: 20px 22px;
    position: relative;
    overflow: hidden;
  }
  .stat-card::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 3px;
    background: var(--amber);
    opacity: 0.5;
    border-radius: var(--radius-lg) var(--radius-lg) 0 0;
  }
  .stat-label {
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.8px;
    color: var(--ink-faint);
    margin-bottom: 8px;
  }
  .stat-value {
    font-family: 'DM Serif Display', Georgia, serif;
    font-size: 36px;
    color: var(--ink);
    line-height: 1;
    letter-spacing: -1px;
    margin-bottom: 8px;
  }
  .stat-sub { font-size: 12.5px; color: var(--ink-soft); }

  /* ── CARDS ── */
  .card {
    background: var(--paper);
    border: var(--border);
    border-radius: var(--radius-lg);
    overflow: hidden;
    box-shadow: var(--shadow-sm);
  }
  .card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 20px;
    border-bottom: var(--border);
  }
  .card-title {
    font-size: 13.5px;
    font-weight: 600;
    color: var(--ink);
    letter-spacing: 0.1px;
  }
  .card-body { padding: 16px 20px; }

  /* ── BADGES ── */
  .badge {
    display: inline-flex;
    align-items: center;
    padding: 2px 8px;
    border-radius: 20px;
    font-size: 11.5px;
    font-weight: 500;
  }
  .badge-green { background: var(--sage-light); color: var(--sage); }
  .badge-amber { background: var(--amber-light); color: var(--amber); }
  .badge-red { background: var(--rose-light); color: var(--rose); }

  /* ── PROGRESS ── */
  .progress-track {
    height: 5px;
    background: var(--paper-dark);
    border-radius: 99px;
    overflow: hidden;
  }
  .progress-fill {
    height: 100%;
    border-radius: 99px;
    background: var(--amber);
    transition: width 0.4s ease;
  }

  /* ── TASK ITEMS ── */
  .task-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 0;
    border-bottom: var(--border);
    group: task;
  }
  .task-item:last-child { border-bottom: none; }

  .task-priority {
    width: 4px;
    height: 28px;
    border-radius: 2px;
    flex-shrink: 0;
  }
  .priority-high { background: var(--rose); }
  .priority-mid { background: var(--gold); }
  .priority-low { background: var(--sage); }

  .task-check {
    width: 18px; height: 18px;
    border-radius: 5px;
    border: 1.5px solid var(--border-color);
    cursor: pointer;
    flex-shrink: 0;
    transition: all 0.18s;
    display: flex; align-items: center; justify-content: center;
    background: var(--cream);
  }
  .task-check:hover { border-color: var(--amber); }
  .task-check.done {
    background: var(--sage);
    border-color: var(--sage);
  }
  .task-check.done::after {
    content: '✓';
    color: white;
    font-size: 10px;
    font-weight: 700;
  }

  .task-text {
    flex: 1;
    font-size: 13.5px;
    color: var(--ink);
    transition: all 0.2s;
  }
  .task-text.done { text-decoration: line-through; color: var(--ink-faint); }
  .task-time {
    font-size: 11.5px;
    color: var(--ink-faint);
    background: var(--paper-dark);
    padding: 2px 7px;
    border-radius: 20px;
    white-space: nowrap;
  }

  /* ── EXPENSE ITEMS ── */
  .expense-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 10px 0;
    border-bottom: var(--border);
  }
  .expense-item:last-child { border-bottom: none; }
  .expense-cat { display: flex; align-items: center; gap: 10px; }
  .expense-icon {
    width: 36px; height: 36px;
    border-radius: 9px;
    display: flex; align-items: center; justify-content: center;
    font-size: 16px;
    flex-shrink: 0;
  }
  .expense-name { font-size: 13.5px; font-weight: 500; color: var(--ink); }
  .expense-date { font-size: 11.5px; color: var(--ink-faint); margin-top: 1px; }
  .expense-amount { font-size: 14px; font-weight: 600; color: var(--ink); }

  /* ── TIMELINE ── */
  .timeline-wrap { display: flex; flex-direction: column; }
  .timeline-item {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 10px 0;
    position: relative;
  }
  .timeline-item:not(:last-child)::after {
    content: '';
    position: absolute;
    left: 14px;
    top: 32px;
    bottom: -10px;
    width: 1px;
    background: var(--border-color);
  }
  .timeline-dot {
    width: 28px; height: 28px;
    border-radius: 50%;
    background: var(--paper-dark);
    border: 2px solid var(--border-color);
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
    margin-top: 2px;
    transition: all 0.2s;
  }
  .timeline-dot.done {
    background: var(--sage);
    border-color: var(--sage);
  }
  .timeline-dot.done::after {
    content: '✓';
    color: white;
    font-size: 11px;
    font-weight: 700;
  }
  .timeline-time {
    font-size: 11px;
    font-weight: 600;
    color: var(--ink-faint);
    width: 64px;
    flex-shrink: 0;
    padding-top: 6px;
    letter-spacing: 0.3px;
  }
  .timeline-row {
    flex: 1;
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 8px;
  }
  .timeline-title {
    font-size: 13.5px;
    font-weight: 500;
    color: var(--ink);
    padding-top: 4px;
    transition: all 0.2s;
  }
  .timeline-tag {
    font-size: 11.5px;
    color: var(--ink-faint);
    margin-top: 2px;
    background: var(--paper-dark);
    display: inline-block;
    padding: 1px 7px;
    border-radius: 20px;
    margin-top: 4px;
  }

  /* ── REMINDERS ── */
  .reminder-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 9px 0;
    border-bottom: var(--border);
  }
  .reminder-item:last-child { border-bottom: none; }
  .reminder-dot {
    width: 8px; height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
  }
  .reminder-text { flex: 1; font-size: 13px; color: var(--ink); }
  .reminder-when { font-size: 11.5px; color: var(--ink-faint); white-space: nowrap; }

  /* ── ITEM ACTIONS ── */
  .item-actions {
    display: flex;
    align-items: center;
    gap: 2px;
    opacity: 0;
    transition: opacity 0.15s;
    flex-shrink: 0;
  }
  .task-item:hover .item-actions,
  .expense-item:hover .item-actions,
  .timeline-row:hover .item-actions,
  .reminder-item:hover .item-actions { opacity: 1; }

  .btn-icon {
    width: 26px; height: 26px;
    border-radius: 6px;
    border: none;
    background: transparent;
    cursor: pointer;
    color: var(--ink-faint);
    font-size: 13px;
    display: flex; align-items: center; justify-content: center;
    transition: all 0.15s;
  }
  .btn-icon.edit:hover { background: var(--amber-light); color: var(--amber); }
  .btn-icon.delete:hover, .btn-icon.check:hover { background: var(--rose-light); color: var(--rose); }
  .btn-icon.check:hover { background: var(--sage-light); color: var(--sage); }

  /* ── MINI BAR CHART ── */
  .mini-bars {
    display: flex;
    align-items: flex-end;
    gap: 6px;
    height: 90px;
  }
  .mini-bar-wrap { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; height: 100%; justify-content: flex-end; }
  .mini-bar {
    width: 100%;
    background: var(--paper-dark);
    border-radius: 4px 4px 0 0;
    transition: height 0.4s ease;
    min-height: 4px;
  }
  .mini-bar.active { background: var(--amber); }
  .mini-bar-label { font-size: 10px; color: var(--ink-faint); text-align: center; }

  /* ── INSIGHT CARDS ── */
  .insight-card {
    padding: 12px 14px;
    background: var(--cream);
    border-radius: var(--radius);
    border: var(--border);
    margin-bottom: 10px;
  }
  .insight-card:last-child { margin-bottom: 0; }
  .insight-label { font-size: 12px; font-weight: 600; color: var(--ink); margin-bottom: 5px; }
  .insight-text { font-size: 13px; color: var(--ink-soft); line-height: 1.5; }

  /* ── BUTTONS ── */
  .btn {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 7px 14px;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    font-size: 13px;
    font-weight: 500;
    font-family: 'DM Sans', sans-serif;
    transition: all 0.18s;
  }
  .btn:disabled { opacity: 0.45; cursor: not-allowed; }
  .btn-primary { background: var(--ink); color: var(--cream); }
  .btn-primary:hover { background: var(--amber); }
  .btn-ghost { background: transparent; color: var(--ink-soft); }
  .btn-ghost:hover { background: var(--paper-dark); color: var(--ink); }
  .btn-danger { background: var(--rose); color: white; }
  .btn-danger:hover { opacity: 0.88; }
  .btn-sm { padding: 5px 11px; font-size: 12px; }
  .btn-full { width: 100%; justify-content: center; }

  /* ── INPUT ── */
  .input {
    width: 100%;
    padding: 9px 12px;
    background: var(--cream);
    border: var(--border);
    border-radius: var(--radius);
    font-size: 13.5px;
    color: var(--ink);
    font-family: 'DM Sans', sans-serif;
    outline: none;
    transition: border-color 0.18s;
    appearance: none;
  }
  .input:focus { border-color: var(--amber); box-shadow: 0 0 0 3px var(--amber-light); }

  input[type="date"].input,
  input[type="time"].input {
    appearance: auto;
    color-scheme: light;
    color: var(--ink);
  }
  [data-theme="dark"] input[type="date"].input,
  [data-theme="dark"] input[type="time"].input {
    color-scheme: dark;
  }

  /* ── MODALS ── */
  .modal-bg {
    position: fixed; inset: 0;
    background: rgba(28,23,20,0.45);
    backdrop-filter: blur(3px);
    display: flex; align-items: center; justify-content: center;
    z-index: 1000;
    animation: fadeIn 0.15s ease;
  }
  .modal {
    background: var(--paper);
    border: var(--border);
    border-radius: var(--radius-xl);
    padding: 28px;
    max-width: 480px;
    width: 90%;
    box-shadow: var(--shadow-lg);
    animation: slideUp 0.2s ease;
  }
  .modal-title {
    font-family: 'DM Serif Display', Georgia, serif;
    font-size: 22px;
    color: var(--ink);
    margin-bottom: 5px;
  }
  .modal-sub { font-size: 13px; color: var(--ink-soft); margin-bottom: 22px; }
  .modal-actions { display: flex; gap: 10px; justify-content: flex-end; margin-top: 24px; }
  .form-row { margin-bottom: 14px; }
  .form-label { display: block; font-size: 12px; font-weight: 600; color: var(--ink-soft); margin-bottom: 5px; text-transform: uppercase; letter-spacing: 0.5px; }

  /* ── ASSISTANT PANEL ── */
  .assistant-panel {
    position: fixed;
    top: 0; right: 0;
    width: 400px;
    height: 100vh;
    background: var(--paper);
    border-left: var(--border);
    transform: translateX(100%);
    transition: transform 0.28s cubic-bezier(0.4, 0, 0.2, 1);
    z-index: 300;
    display: flex;
    flex-direction: column;
    box-shadow: -4px 0 24px rgba(28,23,20,0.08);
  }
  .assistant-panel.open { transform: translateX(0); }

  .assistant-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 18px 20px;
    border-bottom: var(--border);
  }
  .assistant-title {
    font-family: 'DM Serif Display', Georgia, serif;
    font-size: 18px;
    color: var(--ink);
  }
  .assistant-sub { font-size: 11.5px; color: var(--ink-faint); margin-top: 2px; }

  .assistant-messages {
    flex: 1;
    padding: 20px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .assistant-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    gap: 10px;
    color: var(--ink-soft);
    font-size: 13.5px;
    text-align: center;
    padding: 20px;
  }

  .msg-row { display: flex; gap: 10px; align-items: flex-start; }
  .msg-row.user { flex-direction: row-reverse; }

  .msg-avatar {
    width: 30px; height: 30px;
    border-radius: 50%;
    background: var(--ink);
    color: var(--cream);
    display: flex; align-items: center; justify-content: center;
    font-size: 13px;
    flex-shrink: 0;
  }

  .msg-bubble-wrap { max-width: 290px; }

  .msg-bubble {
    padding: 10px 14px;
    border-radius: 12px;
    font-size: 13.5px;
    line-height: 1.5;
  }
  .msg-bubble.user {
    background: var(--ink);
    color: var(--cream);
    border-bottom-right-radius: 4px;
  }
  .msg-bubble.assistant {
    background: var(--cream);
    border: var(--border);
    color: var(--ink);
    border-bottom-left-radius: 4px;
  }

  @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.45} }
  .loading-pulse { animation: pulse 1.4s ease-in-out infinite; }

  .action-log { margin-top: 6px; display: flex; flex-direction: column; gap: 3px; }
  .action-log-item {
    font-size: 11.5px;
    color: var(--sage);
    background: var(--sage-light);
    padding: 3px 8px;
    border-radius: 6px;
  }

  .assistant-input-area { padding: 16px 20px; border-top: var(--border); }
  .assistant-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }
  .chip {
    padding: 5px 11px;
    background: var(--cream);
    border: var(--border);
    border-radius: 20px;
    font-size: 12px;
    cursor: pointer;
    color: var(--ink-soft);
    font-family: 'DM Sans', sans-serif;
    transition: all 0.15s;
  }
  .chip:hover { background: var(--amber-light); color: var(--amber); border-color: var(--amber-border); }

  .assistant-input-row { display: flex; gap: 8px; }
  .assistant-input-row .input { border-radius: 20px; }

  /* ── NOTIFICATIONS ── */
  .notif {
    padding: 11px 16px;
    border-radius: 10px;
    margin-bottom: 8px;
    font-size: 13px;
    font-weight: 500;
    box-shadow: var(--shadow-lg);
    animation: slideUpFade 0.25s ease;
    border: var(--border);
  }
  .notif-success { background: var(--sage); color: white; border-color: transparent; }
  .notif-error { background: var(--rose); color: white; border-color: transparent; }
  .notif-info { background: var(--paper); color: var(--ink); }

  /* ── ANIMATIONS ── */
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  @keyframes slideUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes slideUpFade { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes fadeUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

  .fade-up { animation: fadeUp 0.35s ease both; }
  .fade-up-1 { animation: fadeUp 0.35s 0.07s ease both; }
  .fade-up-2 { animation: fadeUp 0.35s 0.14s ease both; }

  /* ── FOCUS INSIGHT ── */
  .focus-box {
    margin-top: 12px;
    padding: 10px 14px;
    background: var(--amber-light);
    border: 1px solid var(--amber-border);
    border-radius: var(--radius);
    font-size: 13px;
    color: var(--amber);
    font-weight: 500;
  }

  /* ── WEEKLY PAGE ── */
  .next-week-item {
    padding: 11px 0;
    border-bottom: var(--border);
  }
  .next-week-item:last-child { border-bottom: none; }
  .next-week-suggestion { font-size: 13.5px; font-weight: 500; color: var(--ink); }
  .next-week-why { font-size: 12px; color: var(--ink-faint); margin-top: 2px; }

  @media (max-width: 960px) {
    .topbar {
      flex-direction: column;
      align-items: stretch;
      gap: 10px;
      padding: 10px 12px;
    }

    .topbar-left,
    .topbar-right {
      width: 100%;
      flex-wrap: wrap;
      gap: 8px;
    }

    .search-wrap {
      flex: 1 1 100%;
      min-width: 0;
    }

    .search-input,
    .search-input:focus {
      width: 100%;
    }

    .nav-pills {
      width: 100%;
      overflow-x: auto;
      padding-bottom: 4px;
      scrollbar-width: thin;
    }

    .main {
      padding: 16px 12px;
    }

    .main.assistant-open {
      margin-right: 0;
    }

    .grid-2,
    .grid-3 {
      grid-template-columns: 1fr;
    }

    .greeting {
      font-size: 30px;
    }

    .assistant-panel {
      width: 100%;
      max-width: 100%;
    }

    .msg-bubble-wrap {
      max-width: min(78vw, 340px);
    }
  }

  /* ── BLUE-SOFT (keep for compat) ── */
  .blue-soft { background: var(--amber-light); }
`;

export default function App() {
  const normalizeReminder = (r, i) => ({
    id: r?.id ?? Date.now() + i,
    text: r?.text ?? "Reminder",
    dueAt: r?.dueAt ?? "",
    when: r?.when ?? (r?.dueAt || "Soon"),
    urgent: !!r?.urgent,
    done: !!r?.done,
    alerted: !!r?.alerted,
    lastAlarmAt: r?.lastAlarmAt ?? null
  });

  const [page, setPage] = useState("dashboard");
  const [tasks, setTasks] = useState(initialTasks);
  const [expenses, setExpenses] = useState(initialExpenses);
  const [timeline, setTimeline] = useState(initialTimeline);
  const [reminderItems, setReminderItems] = useState(() => {
    try {
      const raw = localStorage.getItem("reminderItems");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.map((r, i) => normalizeReminder(r, i));
      }
    } catch {
      // ignore malformed local cache and fall back to defaults
    }
    return reminders.map((r, i) => normalizeReminder({ ...r, id: i + 1, dueAt: "" }, i));
  });
  const [showAssistant, setShowAssistant] = useState(false);
  const [syncStatus, setSyncStatus] = useState("Loading…");
  const [storageLoaded, setStorageLoaded] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "light");
  const [currency, setCurrency] = useState(() => localStorage.getItem("currency") || "$ ".trim());
  const [weeklyBudget, setWeeklyBudget] = useState(() => Number(localStorage.getItem("weeklyBudget") || 200));
  const [aiBrain, setAiBrain] = useState(() => localStorage.getItem("aiBrain") || "analysis");
  const [searchQuery, setSearchQuery] = useState("");
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [notifications, setNotifications] = useState([]);
  const alarmCtxRef = useRef(null);
  const historyRef = useRef([]);
  const historyIndexRef = useRef(-1);

  useEffect(() => {
    historyRef.current = history;
  }, [history]);

  useEffect(() => {
    historyIndexRef.current = historyIndex;
  }, [historyIndex]);

  const nav = [
    { id: "dashboard", icon: "◈", label: "Dashboard" },
    { id: "planner", icon: "◷", label: "Planner" },
    { id: "money", icon: "◈", label: "Money" },
    { id: "weekly", icon: "◎", label: "Weekly" }
  ];

  const snapshotClone = (value) => {
    if (typeof structuredClone === "function") return structuredClone(value);
    return JSON.parse(JSON.stringify(value));
  };

  const applySnapshot = useCallback((snapshot) => {
    setTasks(snapshotClone(snapshot.tasks));
    setExpenses(snapshotClone(snapshot.expenses));
    setTimeline(snapshotClone(snapshot.timeline));
    const nextReminders = Array.isArray(snapshot.reminders)
      ? snapshot.reminders.map((r, i) => normalizeReminder(r, i))
      : reminderItems;
    setReminderItems(snapshotClone(nextReminders));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveToHistory = useCallback((newTasks, newExpenses, newTimeline, newReminders = reminderItems) => {
    const snapshot = {
      tasks: snapshotClone(newTasks),
      expenses: snapshotClone(newExpenses),
      timeline: snapshotClone(newTimeline),
      reminders: snapshotClone(newReminders)
    };

    setHistory((prev) => {
      const next = [...prev.slice(0, historyIndexRef.current + 1), snapshot];
      const nextIndex = next.length - 1;
      historyRef.current = next;
      historyIndexRef.current = nextIndex;
      setHistoryIndex(nextIndex);
      return next;
    });
  }, [reminderItems]);

  const undo = useCallback(() => {
    const currentIndex = historyIndexRef.current;
    if (currentIndex <= 0) return;
    const prevState = historyRef.current[currentIndex - 1];
    if (!prevState) return;
    applySnapshot(prevState);
    historyIndexRef.current = currentIndex - 1;
    setHistoryIndex(currentIndex - 1);
  }, [applySnapshot]);

  const redo = useCallback(() => {
    const currentIndex = historyIndexRef.current;
    if (currentIndex >= historyRef.current.length - 1) return;
    const nextState = historyRef.current[currentIndex + 1];
    if (!nextState) return;
    applySnapshot(nextState);
    historyIndexRef.current = currentIndex + 1;
    setHistoryIndex(currentIndex + 1);
  }, [applySnapshot]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("currency", currency);
    localStorage.setItem("weeklyBudget", String(weeklyBudget));
    localStorage.setItem("aiBrain", aiBrain);
  }, [currency, weeklyBudget, aiBrain]);

  useEffect(() => {
    try {
      localStorage.setItem("reminderItems", JSON.stringify(reminderItems));
    } catch {
      // localStorage may be unavailable; backend save still runs
    }
  }, [reminderItems]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 'z':
            if (e.shiftKey) { e.preventDefault(); redo(); }
            else { e.preventDefault(); undo(); }
            break;
          case 'y': e.preventDefault(); redo(); break;
          case '/': e.preventDefault(); setShowAssistant(v => !v); break;
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  const toggleTheme = () => setTheme(t => t === "light" ? "dark" : "light");

  const exportData = () => {
    const html = `
      <html><head><title>Dayflow Report</title>
      <style>
        body{font-family:DM Sans,Segoe UI,sans-serif;background:#FAF7F2;color:#1C1714;padding:28px}
        h1{font-family:DM Serif Display,Georgia,serif;color:#B87333;margin:0 0 14px}
        .card{background:#F4F0E8;border:1px solid rgba(28,23,20,.10);border-radius:12px;padding:12px;margin:10px 0}
        .muted{color:#6B6359;font-size:12px}
      </style></head><body>
      <h1>Dayflow Export</h1>
      <div class="muted">Generated ${new Date().toLocaleString()}</div>
      <div class="card"><strong>Weekly Budget:</strong> ${currency}${weeklyBudget.toFixed(2)}</div>
      <div class="card"><strong>Tasks (${tasks.length})</strong><br/>${tasks.map(t => `${t.completed ? "✓" : "○"} ${t.text} (${t.priority}, ${t.time})`).join("<br/>")}</div>
      <div class="card"><strong>Expenses (${expenses.length})</strong><br/>${expenses.map(e => `${e.name}: ${currency}${Number(e.amount).toFixed(2)} (${e.category})`).join("<br/>")}</div>
      <div class="card"><strong>Timeline (${timeline.length})</strong><br/>${timeline.map(t => `${t.time} - ${t.title}`).join("<br/>")}</div>
      </body></html>`;

    const w = window.open("", "_blank", "width=1000,height=700");
    if (!w) {
      showNotification("Popup blocked. Allow popups to export PDF.", "error");
      return;
    }
    w.document.write(html);
    w.document.close();
    setTimeout(() => w.print(), 250);
  };

  const importData = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (data.tasks && data.expenses && data.timeline) {
          const importedReminders = Array.isArray(data.reminders) ? data.reminders.map((r, i) => normalizeReminder(r, i)) : reminderItems;
          saveToHistory(data.tasks, data.expenses, data.timeline, importedReminders);
          setTasks(data.tasks);
          setExpenses(data.expenses);
          setTimeline(data.timeline);
          setReminderItems(importedReminders);
          showNotification("Data imported successfully!", "success");
        } else {
          showNotification("Invalid file format", "error");
        }
      } catch (error) {
        showNotification("Error importing data: " + error.message, "error");
      }
    };
    reader.readAsText(file);
  };

  const showNotification = (message, type = "info") => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 3000);
  };

  const ensureAlarmContext = useCallback(() => {
    try {
      if (alarmCtxRef.current) return alarmCtxRef.current;
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      alarmCtxRef.current = new Ctx();
      return alarmCtxRef.current;
    } catch {
      return null;
    }
  }, []);

  const playReminderAlarm = useCallback(() => {
    const ctx = ensureAlarmContext();
    if (!ctx) return;

    if (ctx.state === "suspended") {
      ctx.resume().then(() => playReminderAlarm()).catch(() => {});
      return;
    }

    const beepAt = (offset, freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;
      osc.connect(gain);
      gain.connect(ctx.destination);

      const start = ctx.currentTime + offset;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.25, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);

      osc.start(start);
      osc.stop(start + 0.24);
    };

    beepAt(0.00, 880);
    beepAt(0.28, 784);
    beepAt(0.56, 988);

    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate([180, 80, 180]);
    }
  }, [ensureAlarmContext]);

  const filteredTasks = tasks.filter(t =>
    searchQuery === "" ||
    t.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.time.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.priority.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredExpenses = expenses.filter(e =>
    searchQuery === "" ||
    e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredTimeline = timeline.filter(item =>
    searchQuery === "" ||
    item.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.time?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const wrappedSetTasks = (newTasks) => {
    const resolved = typeof newTasks === "function" ? newTasks(tasks) : newTasks;
    saveToHistory(resolved, expenses, timeline, reminderItems);
    setTasks(resolved);
    showNotification("Tasks updated", "success");
  };
  const wrappedSetExpenses = (newExpenses) => {
    const resolved = typeof newExpenses === "function" ? newExpenses(expenses) : newExpenses;
    saveToHistory(tasks, resolved, timeline, reminderItems);
    setExpenses(resolved);
    showNotification("Expenses updated", "success");
  };
  const wrappedSetTimeline = (newTimeline) => {
    const resolved = typeof newTimeline === "function" ? newTimeline(timeline) : newTimeline;
    saveToHistory(tasks, expenses, resolved, reminderItems);
    setTimeline(resolved);
    showNotification("Timeline updated", "success");
  };
  const wrappedSetReminders = (newReminders) => {
    const resolved = typeof newReminders === "function" ? newReminders(reminderItems) : newReminders;
    const normalized = resolved.map((r, i) => normalizeReminder(r, i));
    saveToHistory(tasks, expenses, timeline, normalized);
    setReminderItems(normalized);
    showNotification("Reminders updated", "success");
  };

  useEffect(() => {
    if (!storageLoaded) return;
    if (history.length > 0) return;
    setHistory([{ tasks, expenses, timeline, reminders: reminderItems }]);
    setHistoryIndex(0);
  }, [storageLoaded, tasks, expenses, timeline, reminderItems, history.length]);

  useEffect(() => {
    let active = true;
    async function loadData() {
      setSyncStatus("Loading…");
      try {
        const res = await fetch(apiUrl("/api/data"));
        if (!res.ok) throw new Error(`Load failed: ${res.status}`);
        const data = await res.json();
        if (!active) return;
        if (Array.isArray(data.tasks) && data.tasks.length) setTasks(data.tasks);
        if (Array.isArray(data.expenses) && data.expenses.length) setExpenses(data.expenses);
        if (Array.isArray(data.timeline) && data.timeline.length) setTimeline(data.timeline);
        if (Array.isArray(data.reminders)) setReminderItems(data.reminders.map((r, i) => normalizeReminder(r, i)));
        if (active) setSyncStatus("Synced");
      } catch (err) {
        if (active) setSyncStatus("Offline");
        console.error("Failed to load saved app data:", err);
      } finally {
        if (active) setStorageLoaded(true);
      }
    }
    loadData();
    return () => { active = false; };
  }, [ensureAlarmContext]);

  useEffect(() => {
    if (!storageLoaded) return;
    const saveData = async () => {
      setSyncStatus("Saving...");
      try {
        const res = await fetch(apiUrl("/api/data"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ tasks, expenses, timeline, reminders: reminderItems, weeklyBudget, currency })
        });
        if (!res.ok) throw new Error(`Save failed`);
        setSyncStatus("Synced");
      } catch (err) {
        setSyncStatus("Save failed");
        console.error("Failed to save app data:", err);
      }
    };
    const t = setTimeout(saveData, 500);
    return () => clearTimeout(t);
  }, [tasks, expenses, timeline, reminderItems, weeklyBudget, currency, storageLoaded]);

  useEffect(() => {
    if (typeof Notification !== "undefined" && Notification.permission === "default") {
      Notification.requestPermission().catch(() => {});
    }
  }, [ensureAlarmContext]);

  useEffect(() => {
    const unlockAudio = () => {
      const ctx = ensureAlarmContext();
      if (!ctx) return;
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
    };

    window.addEventListener("pointerdown", unlockAudio, { passive: true });
    window.addEventListener("keydown", unlockAudio, { passive: true });
    window.addEventListener("touchstart", unlockAudio, { passive: true });

    return () => {
      window.removeEventListener("pointerdown", unlockAudio);
      window.removeEventListener("keydown", unlockAudio);
      window.removeEventListener("touchstart", unlockAudio);
    };
  }, [ensureAlarmContext]);

  useEffect(() => {
    const REMINDER_REPEAT_MS = 60000;
    const interval = setInterval(() => {
      const now = Date.now();
      reminderItems.forEach((r) => {
        if (r.done || !r.dueAt) return;
        const dueMs = new Date(r.dueAt).getTime();
        const shouldRepeat = !r.lastAlarmAt || now - r.lastAlarmAt >= REMINDER_REPEAT_MS;
        if (!Number.isNaN(dueMs) && dueMs <= now && shouldRepeat) {
          showNotification(`Reminder: ${r.text}`, "info");
          playReminderAlarm();
          if (typeof Notification !== "undefined" && Notification.permission === "granted") {
            new Notification("Dayflow Reminder", { body: r.text });
          }
          setReminderItems((prev) => prev.map((x) => (x.id === r.id ? { ...x, alerted: true, lastAlarmAt: now } : x)));
        }
      });
    }, 15000);

    return () => clearInterval(interval);
  }, [reminderItems, playReminderAlarm]);

  const syncColor = syncStatus === "Synced" ? "var(--sage)" : syncStatus === "Saving..." ? "var(--gold)" : "var(--rose)";

  return (
    <div className="app">
      <style>{css}</style>

      {/* Notifications */}
      <div style={{ position: "fixed", top: 16, right: showAssistant ? 416 : 16, zIndex: 2000, transition: "right 0.28s ease" }}>
        {notifications.map(n => (
          <div key={n.id} className={`notif notif-${n.type}`}>{n.message}</div>
        ))}
      </div>

      <header className="topbar">
        <div className="topbar-left">
          <div className="topbar-logo">day<em>flow</em></div>

          <nav className="nav-pills">
            {nav.map(n => (
              <button
                key={n.id}
                className={`nav-pill ${page === n.id ? "active" : ""}`}
                onClick={() => setPage(n.id)}
              >
                {n.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="topbar-right">
          <div className="search-wrap">
            <span className="search-icon">⌕</span>
            <input
              type="text"
              className="search-input"
              placeholder="Search…"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              aria-label="Search tasks and expenses"
            />
          </div>

          <div className="sync-dot" title={syncStatus}>
            <span className="sync-dot-circle" style={{ background: syncColor }} />
            <span>{syncStatus}</span>
          </div>

          <button className="icon-btn" onClick={toggleTheme} title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}>
            {theme === "light" ? "☾" : "○"}
          </button>
          <button className="icon-btn" onClick={undo} disabled={historyIndex <= 0} title="Undo">↶</button>
          <button className="icon-btn" onClick={redo} disabled={historyIndex >= history.length - 1} title="Redo">↷</button>
          <button className="icon-btn" onClick={exportData} title="Export data">↑</button>
          <label className="icon-btn" title="Import data" style={{ cursor: "pointer" }}>
            ↓
            <input type="file" accept=".json" onChange={importData} style={{ display: "none" }} />
          </label>

          <button
            className={`assistant-trigger ${showAssistant ? "active" : ""}`}
            onClick={() => setShowAssistant(v => !v)}
          >
            ✦ Assistant
          </button>

          <div className="avatar-chip">
            <div className="avatar">JJ</div>
            <span className="avatar-name">Joshua</span>
          </div>
        </div>
      </header>

      <main className={`main ${showAssistant ? "assistant-open" : ""}`}>
        {page === "dashboard" && <Dashboard tasks={filteredTasks} setTasks={wrappedSetTasks} expenses={filteredExpenses} setExpenses={wrappedSetExpenses} setPage={setPage} reminders={reminderItems} setReminders={wrappedSetReminders} currency={currency} />}
        {page === "planner" && <Planner tasks={filteredTasks} setTasks={wrappedSetTasks} timeline={filteredTimeline} setTimeline={wrappedSetTimeline} />}
        {page === "money" && <Money expenses={filteredExpenses} setExpenses={wrappedSetExpenses} weeklyBudget={weeklyBudget} setWeeklyBudget={setWeeklyBudget} currency={currency} setCurrency={setCurrency} aiBrain={aiBrain} />}
        {page === "weekly" && <Weekly tasks={tasks} expenses={expenses} aiBrain={aiBrain} currency={currency} />}
      </main>

      <AssistantPanel
        tasks={tasks} setTasks={wrappedSetTasks}
        expenses={expenses} setExpenses={wrappedSetExpenses}
        timeline={timeline}
        aiBrain={aiBrain} setAiBrain={setAiBrain}
        open={showAssistant}
        onClose={() => setShowAssistant(false)}
      />
    </div>
  );
}

function Dashboard({ tasks, setTasks, expenses, setExpenses, setPage, reminders, setReminders, currency }) {
  const [taskModal, setTaskModal] = useState(null);
  const [expModal, setExpModal] = useState(null);
  const [confirmDel, setConfirmDel] = useState(null);
  const [newReminderText, setNewReminderText] = useState("");
  const [newReminderDate, setNewReminderDate] = useState("");
  const [newReminderTime, setNewReminderTime] = useState("");

  const done = tasks.filter(t => t.completed).length;
  const todaySpend = expenses.filter(e => e.date === new Date().toISOString().split('T')[0]).reduce((s, e) => s + e.amount, 0);

  const ss = todaySpend < 50
    ? { label: "On track", cls: "badge-green" }
    : todaySpend < 80
      ? { label: "Watch it", cls: "badge-amber" }
      : { label: "Over budget", cls: "badge-red" };

  return (
    <div>
      {taskModal && (
        <TaskModal
          onClose={() => setTaskModal(null)}
          initial={taskModal === "add" ? null : taskModal}
          onSave={d =>
            taskModal === "add"
              ? setTasks(p => [...p, { ...d, id: Date.now(), completed: false }])
              : setTasks(p => p.map(t => t.id === taskModal.id ? { ...t, ...d } : t))
          }
        />
      )}
      {expModal && (
        <ExpenseModal
          onClose={() => setExpModal(null)}
          initial={expModal === "add" ? null : expModal}
          onSave={d =>
            expModal === "add"
              ? setExpenses(p => [{ ...d, id: Date.now(), date: new Date().toISOString().split('T')[0] }, ...p])
              : setExpenses(p => p.map(e => e.id === expModal.id ? { ...e, ...d } : e))
          }
        />
      )}
      {confirmDel && (
        <ConfirmModal
          onClose={() => setConfirmDel(null)}
          onConfirm={() =>
            confirmDel.type === "task"
              ? setTasks(p => p.filter(t => t.id !== confirmDel.id))
              : setExpenses(p => p.filter(e => e.id !== confirmDel.id))
          }
        />
      )}

      <div className="page-header fade-up">
        <div className="greeting">{getGreeting()}, <em>Joshua.</em></div>
        <div className="subheading">{new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</div>
      </div>

      <div className="grid-3 fade-up-1">
        <div className="stat-card">
          <div className="stat-label">Tasks Done</div>
          <div className="stat-value">{done}<span style={{ fontSize: 18, color: "var(--ink-faint)", fontFamily: "'DM Sans',sans-serif" }}>/{tasks.length}</span></div>
          <div style={{ marginTop: 10 }}>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${tasks.length ? done / tasks.length * 100 : 0}%` }} />
            </div>
          </div>
          <div className="stat-sub" style={{ marginTop: 6 }}>{tasks.length - done} remaining</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Spent Today</div>
          <div className="stat-value">{currency}{todaySpend.toFixed(0)}</div>
          <div className="stat-sub" style={{ marginTop: 6 }}><span className={`badge ${ss.cls}`}>{ss.label}</span></div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Urgent Reminders</div>
          <div className="stat-value" style={{ color: "var(--rose)" }}>{reminders.filter(r => !r.done).length}</div>
          <div className="stat-sub" style={{ marginTop: 6 }}>{reminders.length} total upcoming</div>
        </div>
      </div>

      <div className="grid-2 fade-up-2">
        <div className="card">
          <div className="card-header">
            <div className="card-title">Today&apos;s Plan</div>
            <button className="btn btn-ghost btn-sm" onClick={() => setTaskModal("add")}>+ Add task</button>
          </div>
          <div className="card-body">
            {tasks.slice(0, 5).map(t => (
              <div className="task-item" key={t.id} style={{ opacity: t.completed ? 0.55 : 1 }}>
                <div className={`task-priority priority-${t.priority}`} />
                <div
                  className={`task-check ${t.completed ? "done" : ""}`}
                  onClick={() => setTasks(p => p.map(x => x.id === t.id ? { ...x, completed: !x.completed } : x))}
                />
                <span className={`task-text ${t.completed ? "done" : ""}`}>{t.text}</span>
                <span className="task-time">{t.time}</span>
                <div className="item-actions">
                  <button className="btn-icon edit" onClick={() => setTaskModal(t)} title="Edit">✎</button>
                  <button className="btn-icon delete" onClick={() => setConfirmDel({ type: "task", id: t.id })} title="Delete">✕</button>
                </div>
              </div>
            ))}
            <button className="btn btn-ghost btn-sm btn-full" style={{ marginTop: 14 }} onClick={() => setPage("planner")}>
              View full planner →
            </button>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div className="card">
            <div className="card-header">
              <div className="card-title">Money Snapshot</div>
              <button className="btn btn-ghost btn-sm" onClick={() => setPage("money")}>View all</button>
            </div>
            <div className="card-body">
              {expenses.slice(0, 3).map(e => (
                <div className="expense-item" key={e.id}>
                  <div className="expense-cat">
                    <div className="expense-icon" style={{ background: e.bg || "#F5F5F5" }}>{e.icon || "📦"}</div>
                    <div>
                      <div className="expense-name">{e.name}</div>
                      <div className="expense-date">{e.date}</div>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div className="expense-amount">−{currency}{e.amount.toFixed(2)}</div>
                    <div className="item-actions">
                      <button className="btn-icon edit" onClick={() => setExpModal(e)} title="Edit">✎</button>
                      <button className="btn-icon delete" onClick={() => setConfirmDel({ type: "expense", id: e.id })} title="Delete">✕</button>
                    </div>
                  </div>
                </div>
              ))}
              <button className="btn btn-ghost btn-sm btn-full" style={{ marginTop: 12 }} onClick={() => setExpModal("add")}>
                + Add expense
              </button>
            </div>
          </div>

          <div className="card">
            <div className="card-header"><div className="card-title">Reminders</div></div>
            <div className="card-body">
              <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr auto", gap: 8, marginBottom: 10 }}>
                <input className="input" placeholder="Add reminder" value={newReminderText} onChange={e => setNewReminderText(e.target.value)} />
                <input className="input" type="date" value={newReminderDate} onChange={e => setNewReminderDate(e.target.value)} />
                <input className="input" type="time" value={newReminderTime} onChange={e => setNewReminderTime(e.target.value)} />
                <button className="btn btn-ghost btn-sm" onClick={() => {
                  if (!newReminderText.trim()) return;
                  const dueAt = newReminderDate && newReminderTime ? `${newReminderDate}T${newReminderTime}` : newReminderDate || "";
                  setReminders(prev => [...prev, { id: Date.now(), text: newReminderText.trim(), dueAt, when: dueAt || "Soon", done: false, alerted: false, lastAlarmAt: null }]);
                  setNewReminderText("");
                  setNewReminderDate("");
                  setNewReminderTime("");
                }}>+ Add</button>
              </div>
              {reminders.map((r) => (
                <div className="reminder-item" key={r.id} style={{ alignItems: "center", gap: 8 }}>
                  <input type="checkbox" checked={!!r.done} onChange={() => setReminders(prev => prev.map(x => x.id === r.id ? { ...x, done: !x.done } : x))} />
                  <input className="input" style={{ height: 30, fontSize: 12 }} value={r.text} onChange={e => setReminders(prev => prev.map(x => x.id === r.id ? { ...x, text: e.target.value } : x))} />
                  <input className="input" type="date" style={{ height: 30, fontSize: 12 }} value={(r.dueAt || "").split("T")[0]} onChange={e => {
                    const time = (r.dueAt || "").split("T")[1] || "";
                    const dueAt = time ? `${e.target.value}T${time}` : e.target.value;
                    setReminders(prev => prev.map(x => x.id === r.id ? { ...x, dueAt, when: dueAt, alerted: false, lastAlarmAt: null } : x));
                  }} />
                  <input className="input" type="time" style={{ height: 30, fontSize: 12 }} value={(r.dueAt || "").split("T")[1] || ""} onChange={e => {
                    const date = (r.dueAt || "").split("T")[0] || "";
                    const dueAt = date ? `${date}T${e.target.value}` : "";
                    setReminders(prev => prev.map(x => x.id === r.id ? { ...x, dueAt, when: dueAt, alerted: false, lastAlarmAt: null } : x));
                  }} />
                  <button className="btn-icon delete" onClick={() => setReminders(prev => prev.filter(x => x.id !== r.id))} title="Delete">✕</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Planner({ tasks, setTasks, timeline, setTimeline }) {
  const [taskModal, setTaskModal] = useState(null);
  const [tlModal, setTlModal] = useState(null);
  const [confirmDel, setConfirmDel] = useState(null);

  const done = tasks.filter(t => t.completed).length;

  return (
    <div>
      {taskModal && (
        <TaskModal
          onClose={() => setTaskModal(null)}
          initial={taskModal === "add" ? null : taskModal}
          onSave={d =>
            taskModal === "add"
              ? setTasks(p => [...p, { ...d, id: Date.now(), completed: false }])
              : setTasks(p => p.map(t => t.id === taskModal.id ? { ...t, ...d } : t))
          }
        />
      )}
      {tlModal && (
        <TimelineModal
          onClose={() => setTlModal(null)}
          initial={tlModal === "add" ? null : tlModal.item}
          onSave={d =>
            tlModal === "add"
              ? setTimeline(p => [...p, { done: false, ...d }])
              : setTimeline(p => p.map((t, i) => i === tlModal.index ? { ...t, ...d } : t))
          }
        />
      )}
      {confirmDel && (
        <ConfirmModal
          onClose={() => setConfirmDel(null)}
          onConfirm={() =>
            confirmDel.type === "task"
              ? setTasks(p => p.filter(t => t.id !== confirmDel.id))
              : setTimeline(p => p.filter((_, i) => i !== confirmDel.index))
          }
        />
      )}

      <div className="page-header fade-up">
        <div className="greeting">Day <em>Planner</em></div>
        <div className="subheading">Your optimized schedule for today</div>
      </div>

      <div className="grid-2 fade-up-1">
        <div className="card">
          <div className="card-header">
            <div className="card-title">Timeline</div>
            <button className="btn btn-ghost btn-sm" onClick={() => setTlModal("add")}>+ Block</button>
          </div>
          <div className="card-body">
            <div className="timeline-wrap">
              {timeline.map((item, i) => (
                <div className="timeline-item" key={i}>
                  <div className={`timeline-dot ${item.done ? "done" : ""}`} />
                  <div className="timeline-time">{item.time}</div>
                  <div className="timeline-row">
                    <div>
                      <div className="timeline-title" style={{ textDecoration: item.done ? "line-through" : "none", opacity: item.done ? 0.5 : 1 }}>
                        {item.title}
                      </div>
                      {item.tag && <div className="timeline-tag">{item.tag}</div>}
                    </div>
                    <div className="item-actions">
                      <button className="btn-icon check" onClick={() => setTimeline(p => p.map((t, idx) => idx === i ? { ...t, done: !t.done } : t))} title={item.done ? "Undo" : "Done"}>
                        {item.done ? "↩" : "✓"}
                      </button>
                      <button className="btn-icon edit" onClick={() => setTlModal({ item, index: i })} title="Edit">✎</button>
                      <button className="btn-icon delete" onClick={() => setConfirmDel({ type: "timeline", index: i })} title="Delete">✕</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div className="card">
            <div className="card-header">
              <div className="card-title">All Tasks</div>
              <button className="btn btn-primary btn-sm" onClick={() => setTaskModal("add")}>+ Task</button>
            </div>
            <div className="card-body">
              <div style={{ marginBottom: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontSize: 12.5, color: "var(--ink-soft)" }}>{done} of {tasks.length} completed</span>
                  <span style={{ fontSize: 12.5, fontWeight: 600, color: "var(--amber)" }}>{tasks.length ? Math.round(done / tasks.length * 100) : 0}%</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${tasks.length ? done / tasks.length * 100 : 0}%` }} />
                </div>
              </div>

              {["high", "mid", "low"].map(p => {
                const pts = tasks.filter(t => t.priority === p);
                if (!pts.length) return null;
                const labels = { high: "High Priority", mid: "Medium", low: "Low" };
                const colors = { high: "var(--rose)", mid: "var(--gold)", low: "var(--sage)" };

                return (
                  <div key={p} style={{ marginBottom: 14 }}>
                    <div style={{ fontSize: 10.5, fontWeight: 700, color: colors[p], letterSpacing: "0.8px", textTransform: "uppercase", marginBottom: 6 }}>
                      {labels[p]}
                    </div>
                    {pts.map(t => (
                      <div className="task-item" key={t.id} style={{ opacity: t.completed ? 0.5 : 1 }}>
                        <div className={`task-check ${t.completed ? "done" : ""}`} onClick={() => setTasks(pr => pr.map(x => x.id === t.id ? { ...x, completed: !x.completed } : x))} />
                        <span className={`task-text ${t.completed ? "done" : ""}`}>{t.text}</span>
                        <span className="task-time">{t.time}</span>
                        <div className="item-actions">
                          <button className="btn-icon edit" onClick={() => setTaskModal(t)} title="Edit">✎</button>
                          <button className="btn-icon delete" onClick={() => setConfirmDel({ type: "task", id: t.id })} title="Delete">✕</button>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card">
            <div className="card-header"><div className="card-title">Focus Insight</div></div>
            <div className="card-body">
              <div style={{ fontSize: 13.5, lineHeight: 1.6, color: "var(--ink-soft)" }}>
                You have <strong style={{ color: "var(--ink)" }}>{tasks.filter(t => !t.completed && t.priority === "high").length} high-priority tasks</strong> remaining. Block focused time to clear these first.
              </div>
              <div className="focus-box" style={{ marginTop: 12 }}>
                Best focus window: <strong>9 AM – 12 PM</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Money({ expenses, setExpenses, weeklyBudget, setWeeklyBudget, currency: currencyProp, setCurrency, aiBrain }) {
  const [expModal, setExpModal] = useState(null);
  const [confirmDel, setConfirmDel] = useState(null);
  const [budgetModal, setBudgetModal] = useState(false);
  const [draftBudget, setDraftBudget] = useState(weeklyBudget);
  const [draftCurrency, setDraftCurrency] = useState(currencyProp);
  const [aiAlerts, setAiAlerts] = useState([]);
  const [loadingAlerts, setLoadingAlerts] = useState(false);
  const currency = currencyProp;

  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];
  const thisMonth = today.toISOString().slice(0, 7);
  const lastMonthDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
  const lastMonth = lastMonthDate.toISOString().slice(0, 7);

  // Mon-based week: daysSinceMonday = 0 on Mon, 6 on Sun
  const daysSinceMonday = (today.getDay() + 6) % 7;
  const weekMonday = new Date(today);
  weekMonday.setDate(today.getDate() - daysSinceMonday);
  weekMonday.setHours(0, 0, 0, 0);
  const weekDates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekMonday); d.setDate(weekMonday.getDate() + i);
    return d.toISOString().split('T')[0];
  });
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const weekData = weekDates.map(date => expenses.filter(e => e.date === date).reduce((s, e) => s + e.amount, 0));
  const todayIdx = daysSinceMonday;

  const thisWeekTotal = weekData.reduce((s, v) => s + v, 0);
  const todayTotal = weekData[todayIdx] || 0;
  const previousTotal = thisWeekTotal - todayTotal;
  const thisMonthTotal = expenses.filter(e => (e.date || "").startsWith(thisMonth)).reduce((s, e) => s + e.amount, 0);
  const lastMonthTotal = expenses.filter(e => (e.date || "").startsWith(lastMonth)).reduce((s, e) => s + e.amount, 0);
  const monthDelta = thisMonthTotal - lastMonthTotal;

  const fmt = d => d.toISOString().split('T')[0];
  const lastWeekMonday = new Date(weekMonday); lastWeekMonday.setDate(weekMonday.getDate() - 7);
  const thisWeekExp = expenses.filter(e => e.date >= fmt(weekMonday));
  const lastWeekExp = expenses.filter(e => e.date >= fmt(lastWeekMonday) && e.date < fmt(weekMonday));

  const byCatThisWeek = thisWeekExp.reduce((acc, e) => { acc[e.category] = (acc[e.category] || 0) + e.amount; return acc; }, {});
  const byCatLastWeek = lastWeekExp.reduce((acc, e) => { acc[e.category] = (acc[e.category] || 0) + e.amount; return acc; }, {});

  const budget = weeklyBudget;
  const maxBar = Math.max(...weekData, 1);

  // Group all transactions by date descending
  const expByDate = expenses.reduce((acc, e) => {
    const d = e.date || "Unknown";
    if (!acc[d]) acc[d] = [];
    acc[d].push(e);
    return acc;
  }, {});
  const sortedDates = Object.keys(expByDate).sort((a, b) => b.localeCompare(a));

  // AI category alerts
  useEffect(() => {
    if (!expenses.length) return;
    let active = true;
    async function runAlerts() {
      setLoadingAlerts(true);
      try {
        const system = `You are a spending coach. Given category spending vs a weekly budget, return strict JSON array of alert objects: [{category, message, severity}] where severity is "warning" or "danger". Only flag categories spending >20% of budget. Max 4 alerts. Keep messages under 12 words.`;
        const weekStart2 = new Date(); weekStart2.setDate(weekStart2.getDate() - weekStart2.getDay());
        const catTotals = expenses.filter(e => e.date >= weekStart2.toISOString().split('T')[0]).reduce((acc, e) => { acc[e.category] = (acc[e.category] || 0) + e.amount; return acc; }, {});
        const messages = [{ role: "user", content: `weeklyBudget=${budget} byCategoryThisWeek=${JSON.stringify(catTotals)}` }];
        const res = await fetch(apiUrl("/api/assistant"), {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ system, messages, taskType: aiBrain })
        });
        const data = await res.json();
        const raw = data?.choices?.[0]?.message?.content || "[]";
        const parsed = JSON.parse(raw.match(/\[[\s\S]*\]/)?.[0] || "[]");
        if (active && Array.isArray(parsed)) setAiAlerts(parsed);
      } catch { /* silently fail */ }
      if (active) setLoadingAlerts(false);
    }
    runAlerts();
    return () => { active = false; };
  }, [expenses, budget, aiBrain]);

  return (
    <div>
      {expModal && (
        <ExpenseModal
          onClose={() => setExpModal(null)}
          initial={expModal === "add" ? null : expModal}
          onSave={d =>
            expModal === "add"
              ? setExpenses(p => [{ ...d, id: Date.now(), date: new Date().toISOString().split('T')[0] }, ...p])
              : setExpenses(p => p.map(e => e.id === expModal.id ? { ...e, ...d } : e))
          }
        />
      )}
      {confirmDel && (
        <ConfirmModal
          onClose={() => setConfirmDel(null)}
          onConfirm={() => setExpenses(p => p.filter(e => e.id !== confirmDel.id))}
        />
      )}

      {budgetModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ background: "var(--paper)", borderRadius: 16, padding: 32, minWidth: 320, boxShadow: "0 8px 40px rgba(0,0,0,0.18)", display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ fontFamily: "'DM Serif Display', serif", fontSize: 22 }}>Edit Budget &amp; Currency</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <label style={{ fontSize: 13, color: "var(--muted)" }}>Weekly Budget</label>
              <input className="input" type="number" min="0" value={draftBudget}
                onChange={e => setDraftBudget(Math.max(0, Number(e.target.value) || 0))}
                style={{ fontSize: 16, padding: "8px 12px" }} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <label style={{ fontSize: 13, color: "var(--muted)" }}>Currency</label>
              <select className="input" value={draftCurrency} onChange={e => setDraftCurrency(e.target.value)}
                style={{ fontSize: 16, padding: "8px 12px" }}>
                <option value="$">$ — US Dollar</option>
                <option value="€">€ — Euro</option>
                <option value="£">£ — British Pound</option>
                <option value="R">R — South African Rand</option>
                <option value="¥">¥ — Japanese Yen</option>
                <option value="₹">₹ — Indian Rupee</option>
                <option value="A$">A$ — Australian Dollar</option>
                <option value="C$">C$ — Canadian Dollar</option>
              </select>
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 4 }}>
              <button className="btn btn-ghost" onClick={() => setBudgetModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={() => {
                setWeeklyBudget(draftBudget);
                if (setCurrency) setCurrency(draftCurrency);
                setBudgetModal(false);
              }}>Save</button>
            </div>
          </div>
        </div>
      )}

      <div className="page-header fade-up">
        <div className="greeting">Money <em>Snapshot</em></div>
        <div className="subheading">Spending trends — calm overview, not stress</div>
      </div>

      <div className="grid-3 fade-up-1">
        <div className="stat-card">
          <div className="stat-label">This Week</div>
          <div className="stat-value">{currency}{thisWeekTotal.toFixed(0)}</div>
          <div style={{ marginTop: 10 }}>
            <div className="progress-track">
              <div className="progress-fill" style={{
                width: `${Math.min(thisWeekTotal / budget * 100, 100)}%`,
                background: thisWeekTotal > budget ? "var(--rose)" : thisWeekTotal > budget * 0.8 ? "var(--gold)" : "var(--sage)"
              }} />
            </div>
          </div>
          <div className="stat-sub" style={{ marginTop: 6, display: "flex", alignItems: "center", gap: 8 }}>
            <span>of {currency}{budget} budget</span>
            <button onClick={() => { setDraftBudget(weeklyBudget); setDraftCurrency(currency); setBudgetModal(true); }}
              title="Edit budget &amp; currency"
              style={{ background: "none", border: "none", cursor: "pointer", color: "var(--muted)", fontSize: 15, padding: "2px 4px", lineHeight: 1, borderRadius: 6 }}
              onMouseEnter={e => e.currentTarget.style.color = "var(--ink)"}
              onMouseLeave={e => e.currentTarget.style.color = "var(--muted)"}
            >✎</button>
          </div>
        </div>

        <div className="stat-card" style={{ background: "var(--amber-light)", borderColor: "var(--amber-border)" }}>
          <div className="stat-label">Today</div>
          <div className="stat-value">{currency}{todayTotal.toFixed(0)}</div>
          <div className="stat-sub" style={{ marginTop: 6 }}>
            <span className={`badge ${todayTotal < 50 ? "badge-green" : todayTotal < 80 ? "badge-amber" : "badge-red"}`}>
              {todayTotal < 50 ? "You're good" : todayTotal < 80 ? "Watch it" : "Slow down"}
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Previous Days</div>
          <div className="stat-value" style={{ color: budget - thisWeekTotal > 0 ? "var(--sage)" : "var(--rose)" }}>
            {currency}{previousTotal.toFixed(0)}
          </div>
          <div className="stat-sub" style={{ marginTop: 6 }}>{currency}{Math.max(budget - thisWeekTotal, 0).toFixed(0)} left in budget</div>
        </div>
      </div>

      <div className="grid-2 fade-up-2">
        <div className="card">
          <div className="card-header"><div className="card-title">Weekly Chart</div></div>
          <div className="card-body">
            <div className="mini-bars">
              {weekData.map((v, i) => (
                <div className="mini-bar-wrap" key={i}>
                  <div className={`mini-bar ${i === todayIdx ? "active" : ""}`} style={{ height: `${Math.max(v / maxBar * 100, 5)}%` }} />
                  <div className="mini-bar-label">{days[i]}</div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 22 }}>
              <div style={{ fontSize: 10.5, fontWeight: 700, color: "var(--ink-faint)", letterSpacing: "0.8px", textTransform: "uppercase", marginBottom: 12 }}>
                By Category — This Week
              </div>
              {Object.keys(byCatThisWeek).length === 0 && (
                <div style={{ color: "var(--ink-faint)", fontSize: 13, textAlign: "center", padding: "8px 0" }}>No spending this week yet</div>
              )}
              {Object.entries(byCatThisWeek).map(([cat, amt]) => (
                <div key={cat} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                  <div style={{ flex: 1, fontSize: 13.5 }}>{expenses.find(e => e.category === cat)?.icon || "📦"} {cat}</div>
                  <div style={{ width: 90 }}>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${thisWeekTotal ? amt / thisWeekTotal * 100 : 0}%` }} />
                    </div>
                  </div>
                  <div style={{ fontSize: 13.5, fontWeight: 600, minWidth: 50, textAlign: "right" }}>
                    {currency}{amt.toFixed(0)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">All Transactions</div>
            <button className="btn btn-primary btn-sm" onClick={() => setExpModal("add")}>+ Add</button>
          </div>
          <div className="card-body">
            {expenses.length === 0 && (
              <div style={{ textAlign: "center", color: "var(--ink-faint)", padding: "24px 0", fontSize: 13.5 }}>
                No transactions yet
              </div>
            )}
            {sortedDates.map(date => (
              <div key={date}>
                <div style={{ fontSize: 11, fontWeight: 700, color: "var(--ink-faint)", letterSpacing: "0.7px", textTransform: "uppercase", padding: "10px 0 6px", borderBottom: "var(--border)", marginBottom: 6 }}>
                  {date === todayStr ? "Today" : date === weekDates[todayIdx > 0 ? todayIdx - 1 : -1] ? "Yesterday" : date}
                </div>
                {expByDate[date].map(e => (
                  <div className="expense-item" key={e.id}>
                    <div className="expense-cat">
                      <div className="expense-icon" style={{ background: e.bg || "#F5F5F5" }}>{e.icon || "📦"}</div>
                      <div>
                        <div className="expense-name">{e.name}</div>
                        <div className="expense-date">{e.category}</div>
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div className="expense-amount">−{currency}{e.amount.toFixed(2)}</div>
                      <div className="item-actions">
                        <button className="btn-icon edit" onClick={() => setExpModal(e)} title="Edit">✎</button>
                        <button className="btn-icon delete" onClick={() => setConfirmDel({ id: e.id })} title="Delete">✕</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Spending Analytics ── */}
      <div className="fade-up-2" style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 20 }}>

        {/* Monthly comparison */}
        <div className="card">
          <div className="card-header"><div className="card-title">Monthly Comparison</div></div>
          <div className="card-body">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div style={{ background: "var(--cream)", borderRadius: 10, padding: "14px 16px" }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: "var(--ink-faint)", letterSpacing: "0.7px", textTransform: "uppercase", marginBottom: 6 }}>This Month</div>
                <div style={{ fontSize: 26, fontWeight: 700, color: "var(--ink)" }}>{currency}{thisMonthTotal.toFixed(0)}</div>
              </div>
              <div style={{ background: "var(--cream)", borderRadius: 10, padding: "14px 16px" }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: "var(--ink-faint)", letterSpacing: "0.7px", textTransform: "uppercase", marginBottom: 6 }}>Last Month</div>
                <div style={{ fontSize: 26, fontWeight: 700, color: "var(--ink)" }}>{currency}{lastMonthTotal.toFixed(0)}</div>
              </div>
            </div>
            <div style={{ marginTop: 14, padding: "10px 14px", borderRadius: 8, background: monthDelta > 0 ? "var(--rose-light)" : "var(--sage-light)", display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 18 }}>{monthDelta > 0 ? "↑" : monthDelta < 0 ? "↓" : "→"}</span>
              <span style={{ fontSize: 13.5, color: "var(--ink)" }}>
                {monthDelta === 0
                  ? "Same spending as last month"
                  : `${monthDelta > 0 ? "Up" : "Down"} ${currency}${Math.abs(monthDelta).toFixed(0)} vs last month (${lastMonthTotal > 0 ? Math.abs(Math.round(monthDelta / lastMonthTotal * 100)) : 0}%)`}
              </span>
            </div>
          </div>
        </div>

        {/* Category week-over-week trends */}
        <div className="card">
          <div className="card-header"><div className="card-title">Category Trends</div><span style={{ fontSize: 12, color: "var(--ink-faint)" }}>This week vs last</span></div>
          <div className="card-body">
            {Object.keys({ ...byCatThisWeek, ...byCatLastWeek }).length === 0 && (
              <div style={{ color: "var(--ink-faint)", fontSize: 13.5, textAlign: "center", padding: "16px 0" }}>No data yet — add some expenses</div>
            )}
            {Object.keys({ ...byCatThisWeek, ...byCatLastWeek }).map(cat => {
              const tw = byCatThisWeek[cat] || 0;
              const lw = byCatLastWeek[cat] || 0;
              const max = Math.max(tw, lw, 1);
              const delta = tw - lw;
              const icon = expenses.find(e => e.category === cat)?.icon || "📦";
              return (
                <div key={cat} style={{ marginBottom: 16 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                    <span style={{ fontSize: 13.5 }}>{icon} {cat}</span>
                    <span style={{ fontSize: 12, color: delta > 0 ? "var(--rose)" : delta < 0 ? "var(--sage)" : "var(--ink-faint)", fontWeight: 600 }}>
                      {delta > 0 ? `+${currency}${delta.toFixed(0)}` : delta < 0 ? `-${currency}${Math.abs(delta).toFixed(0)}` : "no change"}
                    </span>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 11, color: "var(--ink-faint)", width: 70 }}>This week</span>
                      <div style={{ flex: 1, height: 8, background: "var(--paper-dark)", borderRadius: 4, overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${tw / max * 100}%`, background: "var(--amber)", borderRadius: 4, transition: "width 0.4s" }} />
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 600, minWidth: 44, textAlign: "right" }}>{currency}{tw.toFixed(0)}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 11, color: "var(--ink-faint)", width: 70 }}>Last week</span>
                      <div style={{ flex: 1, height: 8, background: "var(--paper-dark)", borderRadius: 4, overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${lw / max * 100}%`, background: "var(--ink-faint)", borderRadius: 4, transition: "width 0.4s" }} />
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 600, minWidth: 44, textAlign: "right" }}>{currency}{lw.toFixed(0)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* AI Category Alerts */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">AI Budget Alerts</div>
            {loadingAlerts && <span style={{ fontSize: 12, color: "var(--ink-faint)" }}>Analysing…</span>}
          </div>
          <div className="card-body">
            {!loadingAlerts && aiAlerts.length === 0 && (
              <div style={{ color: "var(--sage)", fontSize: 13.5, display: "flex", alignItems: "center", gap: 8 }}>
                <span>✓</span> All categories look healthy this week.
              </div>
            )}
            {aiAlerts.map((alert, i) => (
              <div key={i} style={{
                display: "flex", alignItems: "flex-start", gap: 12, padding: "10px 14px", borderRadius: 8, marginBottom: 10,
                background: alert.severity === "danger" ? "var(--rose-light)" : "var(--amber-light)",
                borderLeft: `3px solid ${alert.severity === "danger" ? "var(--rose)" : "var(--gold)"}`
              }}>
                <span style={{ fontSize: 18, marginTop: 1 }}>{alert.severity === "danger" ? "⚠" : "⚡"}</span>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13.5 }}>{alert.category}</div>
                  <div style={{ fontSize: 13, color: "var(--ink-soft)", marginTop: 2 }}>{alert.message}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}

function Weekly({ tasks, expenses, aiBrain, currency }) {
  const done = tasks.filter(t => t.completed).length;
  const missed = tasks.length - done;
  const rate = tasks.length ? Math.round(done / tasks.length * 100) : 0;
  const [aiInsights, setAiInsights] = useState([]);
  const [aiFocus, setAiFocus] = useState([]);
  const [aiTrend, setAiTrend] = useState([]);
  const [loadingAI, setLoadingAI] = useState(false);

  useEffect(() => {
    let active = true;
    async function runWeeklyAI() {
      setLoadingAI(true);
      try {
        const system = "You are a productivity coach. Return strict JSON with keys insights, focus, trend where insights and focus are arrays of 3 short strings and trend is array of 7 numbers from 40 to 100.";
        const messages = [{ role: "user", content: `tasks=${JSON.stringify(tasks)} expenses=${JSON.stringify(expenses)} completionRate=${rate}%` }];
        const res = await fetch(apiUrl("/api/assistant"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ system, messages, taskType: aiBrain })
        });
        const data = await res.json();
        const raw = data?.choices?.[0]?.message?.content || "{}";
        const parsed = JSON.parse(raw);
        if (!active) return;
        setAiInsights(Array.isArray(parsed.insights) ? parsed.insights : []);
        setAiFocus(Array.isArray(parsed.focus) ? parsed.focus : []);
        setAiTrend(Array.isArray(parsed.trend) ? parsed.trend : []);
      } catch {
        if (!active) return;
        setAiInsights([
          `You completed ${done} tasks this week with a ${rate}% completion rate.`,
          `Spending totaled ${currency}${expenses.reduce((s, e) => s + e.amount, 0).toFixed(2)} this week.`,
          "Best productivity window remains morning deep-work blocks."
        ]);
        setAiFocus([
          "Schedule gym before 10 AM.",
          "Create a daily 25-minute focus block.",
          "Do a Sunday review before planning Monday."
        ]);
        setAiTrend([68, 61, 74, 66, 79, 73, rate]);
      } finally {
        if (active) setLoadingAI(false);
      }
    }
    runWeeklyAI();
    return () => { active = false; };
  }, [tasks, expenses, rate, aiBrain, done, currency]);

  return (
    <div>
      <div className="page-header fade-up">
        <div className="greeting">Weekly <em>Reset</em></div>
        <div className="subheading">Every Sunday — reflect, reset, improve.</div>
      </div>

      <div className="grid-3 fade-up-1">
        {[
          { n: done, c: "var(--sage)", l: "Tasks Completed" },
          { n: missed, c: "var(--rose)", l: "Tasks Missed" },
          { n: `${rate}%`, c: "var(--amber)", l: "Completion Rate" }
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div className="stat-label">{s.l}</div>
            <div className="stat-value" style={{ color: s.c }}>{s.n}</div>
          </div>
        ))}
      </div>

      <div className="grid-2 fade-up-2">
        <div className="card">
          <div className="card-header"><div className="card-title">Weekly Insights</div></div>
          <div className="card-body">
            {[
              { label: "What Went Well", text: aiInsights[0] || `You completed ${done} tasks this week.` },
              { label: "What You Skipped", text: aiInsights[1] || "Some planned items were pushed late in the day." },
              { label: "Key Pattern", text: aiInsights[2] || <>You&apos;re most productive between <strong>9 AM – 12 PM</strong>.</> }
            ].map((c, i) => (
              <div key={i} className="insight-card">
                <div className="insight-label">{c.label}</div>
                <div className="insight-text">{c.text}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div className="card">
            <div className="card-header"><div className="card-title">Next Week&apos;s Focus</div></div>
            <div className="card-body">
              {[
                { sug: aiFocus[0] || "Schedule gym before 10 AM", why: loadingAI ? "AI is generating…" : "Based on your weekly behavior." },
                { sug: aiFocus[1] || "Daily 25-min focus block", why: loadingAI ? "AI is generating…" : "Based on your weekly behavior." },
                { sug: aiFocus[2] || "Review tasks every Sunday", why: loadingAI ? "AI is generating…" : "Based on your weekly behavior." }
              ].map((s, i) => (
                <div key={i} className="next-week-item">
                  <div className="next-week-suggestion">→ {s.sug}</div>
                  <div className="next-week-why">{s.why}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-header"><div className="card-title">7-Week Trend</div></div>
            <div className="card-body">
              <div className="mini-bars">
                {(aiTrend.length === 7 ? aiTrend : [72, 58, 81, 65, 90, 74, rate]).map((v, i) => (
                  <div className="mini-bar-wrap" key={i}>
                    <div className={`mini-bar ${i === 6 ? "active" : ""}`} style={{ height: `${v}%` }} />
                    <div className="mini-bar-label">W{i + 1}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AssistantPanel({ tasks, setTasks, expenses, setExpenses, timeline, aiBrain, setAiBrain, open, onClose }) {
  const [messages, setMessages] = useState([
    { role: "assistant", content: `${getGreeting()}! Welcome to Dayflow. How can I help you manage your tasks and expenses today?`, actionLog: [] }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading]);

  const doSend = useCallback(async (userText) => {
    if (!userText?.trim()) return;

    const newMsgs = [...messages, { role: "user", content: userText }];
    setMessages(newMsgs);
    setInput("");
    setLoading(true);

    try {
      const systemPrompt = `You are Dayflow assistant. Respond conversationally. If user requests data updates, propose concise action steps. Context: ${JSON.stringify({ tasks, expenses, timeline })}`;
      const response = await fetch(apiUrl("/api/assistant"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system: systemPrompt,
          messages: newMsgs.map(m => ({ role: m.role, content: m.content })),
          taskType: aiBrain
        })
      });

      const data = await response.json();

      const actions = data.actions || [];
      if (actions.length) {
        for (const action of data.actions) {
          if (action.type === "add_task" && action.task) {
            setTasks([...tasks, { ...action.task, id: Date.now() }]);
          } else if (action.type === "add_expense" && action.expense) {
            setExpenses([...expenses, { ...action.expense, id: Date.now() }]);
          }
        }
      }

      const aiMessage = data.choices?.[0]?.message?.content || data.message || "Action completed.";
      setMessages([...newMsgs, { role: "assistant", content: aiMessage, actionLog: actions.map(a => `✓ ${a.type.replace('_', ' ')}`) }]);
    } catch (error) {
      console.error("Assistant error:", error);
      setMessages([...newMsgs, {
        role: "assistant",
        content: "Something went wrong connecting to the AI service. Make sure the backend is running.",
        actionLog: []
      }]);
    }
    setLoading(false);
  }, [messages, tasks, expenses, timeline, setTasks, setExpenses, aiBrain]);

  const chips = ["What should I focus on?", "How's my spending?", "Mark gym as done", "Add a task for me"];

  return (
    <>
      {open && <div style={{ position: "fixed", inset: 0, zIndex: 90 }} onClick={onClose} />}

      <div className={`assistant-panel ${open ? "open" : ""}`}>
        <div className="assistant-header">
          <div>
            <div className="assistant-title">✦ Dayflow</div>
            <div className="assistant-sub">AI Assistant</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <select
              className="input"
              value={aiBrain}
              onChange={e => setAiBrain(e.target.value)}
              title="AI Brain"
              style={{ height: 30, fontSize: 12, padding: "0 8px", width: 130 }}
            >
              <option value="briefing">✦ Briefing</option>
              <option value="analysis">✦ Analysis</option>
              <option value="planning">✦ Planning</option>
              <option value="general">✦ General</option>
            </select>
            <button className="icon-btn" onClick={onClose}>✕</button>
          </div>
        </div>

        <div className="assistant-messages">
          {messages.map((m, i) => (
            <div key={i} className={`msg-row ${m.role}`}>
              {m.role === "assistant" && <div className="msg-avatar">✦</div>}
              <div className="msg-bubble-wrap">
                <div className={`msg-bubble ${m.role}`}>{m.content}</div>
                {m.actionLog?.length > 0 && (
                  <div className="action-log">
                    {m.actionLog.map((a, j) => (
                      <div key={j} className="action-log-item">{a}</div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="msg-row assistant">
              <div className="msg-avatar">✦</div>
              <div className="msg-bubble assistant loading-pulse" style={{ minWidth: 80 }}>
                Thinking…
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <div className="assistant-input-area">
          <div className="assistant-chips">
            {chips.map(c => (
              <button key={c} className="chip" onClick={() => doSend(c)}>{c}</button>
            ))}
          </div>
          <div className="assistant-input-row">
            <input
              className="input"
              placeholder="Ask or say what to update…"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && doSend(input)}
            />
            <button className="btn btn-primary" onClick={() => doSend(input)} disabled={loading}>↑</button>
          </div>
        </div>
      </div>
    </>
  );
}


