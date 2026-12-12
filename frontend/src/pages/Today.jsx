import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Flag, Calendar, ChevronDown } from 'lucide-react';
import Header from '../components/Header';
import CalendarPanel from '../components/CalendarPanel';
import AiPanel from '../components/AiPanel';
import TaskCard from '../components/TaskCard';
import Spinner from '../components/Spinner';
import { listTasks, submitBrainDump, completeTask, updateTask, deleteTask } from '../services/tasks';
import { ApiError } from '../services/api';
import './Today.css';

const PRIORITY_RANK = { high: 0, medium: 1, low: 2 };

export default function Today() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('due');

  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);  
  const [completingId, setCompletingId] = useState(null); 
  const [savingId, setSavingId] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await listTasks();
        if (active) setTasks(data);
      } catch (err) {
        if (active) setError(err instanceof ApiError ? err.message : 'Could not load tasks.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const handleBrainDump = async (text) => {
    setSending(true);
    setError(null);
    try {
      const created = await submitBrainDump(text);
      setTasks((prev) => [...created, ...prev]);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not process your brain dump.');
    } finally {
      setSending(false);
    }
  };

  const handleComplete = async (task) => {
    setCompletingId(task.id);
    setError(null);
    try {
      const updated = await completeTask(task.id);
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not complete the task.');
    } finally {
      setCompletingId(null);
    }
  };

  // Section 4: edit a task (title / priority / deadline) → PATCH /tasks/:id.
  // Returns true on success so the card can close edit mode.
  const handleSave = async (task, fields) => {
    setSavingId(task.id);
    setError(null);
    try {
      const updated = await updateTask(task.id, fields);
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      return true;
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save your changes.');
      return false;
    } finally {
      setSavingId(null);
    }
  };

  // Section 4: permanently delete → DELETE /tasks/:id, then remove from view.
  const handleDelete = async (task) => {
    setError(null);
    const prev = tasks;
    setTasks((all) => all.filter((x) => x.id !== task.id)); // optimistic
    try {
      await deleteTask(task.id);
    } catch (err) {
      setTasks(prev); // rollback on failure
      setError(err instanceof ApiError ? err.message : 'Could not delete the task.');
    }
  };

  const counts = {
    all: tasks.length,
    progress: tasks.filter((t) => t.done > 0).length,
    new: tasks.filter((t) => t.done === 0).length,
  };

  const visible = useMemo(() => {
    const list = tasks.filter((t) =>
      filter === 'all' ? true : filter === 'progress' ? t.done > 0 : t.done === 0
    );
    return [...list].sort((a, b) =>
      sort === 'priority' ? PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] : a.dueRank - b.dueRank
    );
  }, [tasks, filter, sort]);

  const tabs = [
    ['all', 'All tasks'],
    ['progress', 'In progress'],
    ['new', 'Not started'],
  ];

  return (
    <>
      <Header />
      <main className="page today">
        <section className="today__hero">
          <h1 className="serif">A little progress, every day.</h1>
          <p>
            {tasks.length > 0 && `${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'}. `}
            One small step at a time. You’ve got this.
          </p>
        </section>

        <div className="today__layout">
          <aside>
            <CalendarPanel plannedCount={tasks.length} />
            <AiPanel onSubmit={handleBrainDump} sending={sending} />
          </aside>

          <section>
            <div className="today__title">
              <h2 className="serif">Your tasks</h2>
              <span>{tasks.length} active</span>
            </div>

            <div className="filters">
              {tabs.map(([key, label]) => (
                <button
                  key={key}
                  className={`filters__tab${filter === key ? ' is-active' : ''}`}
                  onClick={() => setFilter(key)}
                >
                  {label} <span>{counts[key]}</span>
                </button>
              ))}
              <i className="filters__divider" />
              <button className={`filters__tab${sort === 'priority' ? ' is-active' : ''}`} onClick={() => setSort('priority')}>
                <Flag size={14} /> Priority
              </button>
              <button className={`filters__tab${sort === 'due' ? ' is-active' : ''}`} onClick={() => setSort('due')}>
                <Calendar size={14} /> Due date
              </button>
              <label className="filters__sort">
                Sort: {sort === 'due' ? 'Due date' : 'Priority'}
                <ChevronDown size={16} />
                <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort tasks">
                  <option value="due">Due date</option>
                  <option value="priority">Priority</option>
                </select>
              </label>
            </div>

            {error && <p className="today__error" role="alert">{error}</p>}

            {loading ? (
              <div className="today__loading"><Spinner size={22} label="Loading your tasks…" /></div>
            ) : visible.length === 0 ? (
              <p className="today__empty">No tasks yet. Try a brain dump to get started.</p>
            ) : (
              <div className="today__grid">
                {visible.map((t) => (
                  <TaskCard
                    key={t.id}
                    task={t}
                    isCompleting={completingId === t.id}
                    isSaving={savingId === t.id}
                    onOpen={(task) => navigate(`/focus/${task.id}`)}
                    onEdit={() => {}}
                    onSave={handleSave}
                    onDelete={handleDelete}
                    onComplete={handleComplete}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  );
}