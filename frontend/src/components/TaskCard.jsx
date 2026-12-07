import { Pencil, Trash2, Check } from 'lucide-react';
import Plant from './Plant';
import Spinner from './Spinner';
import './TaskCard.css';

export default function TaskCard({ task, onOpen, onEdit, onDelete, onComplete, isCompleting }) {
  const total = task.steps.length;
  const stop = (fn) => (e) => { e.stopPropagation(); fn?.(task); };
  const isDone = task.isCompleted || task.status === 'COMPLETED';

  return (
    <article
      className={`task-card${isDone ? ' is-done' : ''}`}
      role="button"
      tabIndex={0}
      onClick={() => onOpen(task)}
      onKeyDown={(e) => e.key === 'Enter' && onOpen(task)}
    >
      <div className="task-card__art" style={{ '--accent': task.accent }}>
        <Plant variant={task.plant ?? task.id} size={130} />
      </div>

      <div className="task-card__top">
        <span className="chip task-card__cat">{task.category}</span>
        <div className="task-card__actions">
          <button
            className="task-card__complete"
            aria-label={isDone ? 'Task completed' : 'Mark task complete'}
            onClick={stop(onComplete)}
            disabled={isDone || isCompleting}
          >
            {isCompleting ? <Spinner size={14} /> : <Check size={15} />}
          </button>
          <button aria-label="Edit task" onClick={stop(onEdit)}><Pencil size={15} /></button>
          <button aria-label="Delete task" onClick={stop(onDelete)}><Trash2 size={15} /></button>
        </div>
      </div>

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
    </article>
  );
}