import { useState } from 'react';
import { Pencil, Trash2, Check, X } from 'lucide-react';
import Plant from './Plant';
import Spinner from './Spinner';
import './TaskCard.css';

const PRIORITY_SCORE = { high: 80, medium: 50, low: 20 };

function toDateInput(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function TaskCard({ task, onOpen, onEdit, onDelete, onComplete, onSave, isCompleting, isSaving }) {
  const total = task.steps.length;
  const isDone = task.isCompleted || task.status === 'COMPLETED';

  const [editing, setEditing] = useState(false);
  const [confirmingComplete, setConfirmingComplete] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [priority, setPriority] = useState(task.priority ?? 'medium');
  const [deadline, setDeadline] = useState(toDateInput(task.deadline));

  const openEdit = (e) => {
    e.stopPropagation();
    if (!editing) {
      setTitle(task.title);
      setPriority(task.priority ?? 'medium');
      setDeadline(toDateInput(task.deadline));
    }
    setConfirmingComplete(false);
    setConfirmingDelete(false);
    setEditing((v) => !v);
    onEdit?.(task);
  };

  const cancel = (e) => { e.stopPropagation(); setEditing(false); };

  const openConfirmComplete = (e) => {
    e.stopPropagation();
    setEditing(false);
    setConfirmingDelete(false);
    setConfirmingComplete((v) => !v);
  };

  const cancelComplete = (e) => { e.stopPropagation(); setConfirmingComplete(false); };

  const confirmComplete = (e) => {
    e.stopPropagation();
    if (isCompleting) return;
    setConfirmingComplete(false);
    onComplete?.(task);
  };

  const openConfirmDelete = (e) => {
    e.stopPropagation();
    setEditing(false);
    setConfirmingComplete(false);
    setConfirmingDelete((v) => !v);
  };

  const cancelDelete = (e) => { e.stopPropagation(); setConfirmingDelete(false); };

  const confirmDelete = (e) => {
    e.stopPropagation();
    setConfirmingDelete(false);
    onDelete?.(task);
  };

  const save = (e) => {
    e.stopPropagation();
    if (isSaving || !title.trim()) return;
    const fields = {
      title: title.trim(),
      priorityScore: PRIORITY_SCORE[priority],
      deadline: deadline || null,
    };
    Promise.resolve(onSave?.(task, fields)).then((ok) => {
      if (ok !== false) setEditing(false);
    });
  };

  return (
    <article
      className={`task-card${isDone ? ' is-done' : ''}${editing || confirmingComplete || confirmingDelete ? ' is-editing' : ''}`}
      role="button"
      tabIndex={0}
      onClick={() => !editing && !confirmingComplete && !confirmingDelete && !isDone && onOpen(task)}
      onKeyDown={(e) => e.key === 'Enter' && !editing && !confirmingComplete && !confirmingDelete && !isDone && onOpen(task)}
    >
      <div className="task-card__art" style={{ '--accent': task.accent }}>
        <Plant variant={task.plant ?? task.id} size={130} />
      </div>

      <div className="task-card__top">
        <span className="chip task-card__cat">{task.category}</span>
        <div className="task-card__actions">
          {!editing && !confirmingDelete && (
            <button
              className={`task-card__complete${confirmingComplete ? ' is-active' : ''}`}
              aria-label={isDone ? 'Task completed' : 'Mark task complete'}
              aria-pressed={confirmingComplete}
              onClick={openConfirmComplete}
              disabled={isDone || isCompleting}
            >
              {isCompleting ? <Spinner size={14} /> : <Check size={15} />}
            </button>
          )}
          {!confirmingComplete && !confirmingDelete && (
            <button
              className={`task-card__edit${editing ? ' is-active' : ''}`}
              aria-label={editing ? 'Cancel editing' : 'Edit task'}
              aria-pressed={editing}
              onClick={openEdit}
            >
              <Pencil size={15} />
            </button>
          )}
          {!editing && !confirmingComplete && (
            <button
              className={`task-card__delete${confirmingDelete ? ' is-active' : ''}`}
              aria-label={confirmingDelete ? 'Cancel delete' : 'Delete task'}
              aria-pressed={confirmingDelete}
              onClick={openConfirmDelete}
            >
              <Trash2 size={15} />
            </button>
          )}
        </div>
      </div>

      {confirmingDelete ? (
        <div className="task-card__edit-body task-card__confirm" onClick={(e) => e.stopPropagation()}>
          <h3 className="task-card__title">{task.title}</h3>
          <p className="task-card__confirm-text">Delete this task? It and its steps will be permanently removed. This can't be undone.</p>
          <div className="task-card__edit-actions">
            <button className="btn" onClick={cancelDelete}><X size={15} /> Cancel</button>
            <button className="btn task-card__confirm-danger" onClick={confirmDelete}><Trash2 size={15} /> Delete</button>
          </div>
        </div>
      ) : confirmingComplete ? (
        <div className="task-card__edit-body task-card__confirm" onClick={(e) => e.stopPropagation()}>
          <h3 className="task-card__title">{task.title}</h3>
          <p className="task-card__confirm-text">Mark this task as complete? It will move to your completed list and grow a plant in your garden.</p>
          <div className="task-card__edit-actions">
            <button className="btn" onClick={cancelComplete} disabled={isCompleting}><X size={15} /> Cancel</button>
            <button className="btn btn--primary" onClick={confirmComplete} disabled={isCompleting}>
              {isCompleting ? <Spinner size={15} /> : <><Check size={15} /> Complete</>}
            </button>
          </div>
        </div>
      ) : editing ? (
        <div className="task-card__edit-body" onClick={(e) => e.stopPropagation()}>
          <label className="task-card__edit-field">
            <span>Title</span>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Task title" />
          </label>

          <label className="task-card__edit-field">
            <span>Priority</span>
            <div className="task-card__priority">
              {['high', 'medium', 'low'].map((p) => (
                <button
                  key={p}
                  type="button"
                  className={`task-card__prio${priority === p ? ' is-on' : ''}`}
                  onClick={() => setPriority(p)}
                >
                  {p[0].toUpperCase() + p.slice(1)}
                </button>
              ))}
            </div>
          </label>

          <label className="task-card__edit-field">
            <span>Deadline</span>
            <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
          </label>

          <div className="task-card__edit-actions">
            <button className="btn" onClick={cancel} disabled={isSaving}><X size={15} /> Cancel</button>
            <button className="btn btn--primary" onClick={save} disabled={isSaving || !title.trim()}>
              {isSaving ? <Spinner size={15} /> : <><Check size={15} /> Save</>}
            </button>
          </div>
        </div>
      ) : (
        <>
          <h3 className="task-card__title">{task.title}</h3>
          <p className="task-card__desc">{task.desc}</p>

          <div className="task-card__meta">
            <span>{task.minutes} min · {task.due}</span>
            <span>{task.done} / {total} steps</span>
          </div>
          <div className="progress"><span style={{ width: `${total ? (task.done / total) * 100 : 0}%` }} /></div>

          <p className="task-card__next">
            {isDone ? 'Completed 🌱' : `Next: ${task.next}`}
          </p>
        </>
      )}
    </article>
  );
}
