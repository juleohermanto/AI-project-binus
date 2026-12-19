import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Plant from '../components/Plant';
import Spinner from '../components/Spinner';
import { PLANTS, COLLECT_GOAL, resolvePlant } from '../data/plants';
import { listTasks } from '../services/tasks';
import { ApiError } from '../services/api';
import './Garden.css';

// Collections in fixed display order.
const COLLECTIONS = [
  'The Little Greens',
  'The Desert Collection',
  'The Blooming Garden',
  'The Enchanted Collection',
];

export default function Garden() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load every completed task; each one grows one plant.
  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await listTasks({ status: 'COMPLETED', limit: '100' });
        if (active) setTasks(data);
      } catch (err) {
        if (active) setError(err instanceof ApiError ? err.message : 'Could not load your garden.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  // Count how many completed tasks map to each plant key.
  const counts = useMemo(() => {
    const map = {};
    for (const t of tasks) {
      const key = resolvePlant(t.plant ?? t.id).key;
      map[key] = (map[key] ?? 0) + 1;
    }
    return map;
  }, [tasks]);

  const discovered = PLANTS.filter((p) => (counts[p.key] ?? 0) > 0).length;

  return (
    <>
      <Header tabs />
      <main className="page garden">
        <div className="garden__head">
          <div>
            <h1 className="serif">My garden</h1>
            <p className="garden__sub">Every plant you’ve grown, and the ones still waiting to be found.</p>
          </div>
          <div className="garden__progress">
            <span>{discovered} of {PLANTS.length} plants discovered</span>
            <div className="progress">
              <span style={{ width: `${(discovered / PLANTS.length) * 100}%` }} />
            </div>
          </div>
        </div>

        {error && <p className="garden__error" role="alert">{error}</p>}

        {loading ? (
          <div className="garden__loading"><Spinner size={22} label="Loading your garden…" /></div>
        ) : (
          COLLECTIONS.map((collection) => {
            const plants = PLANTS.filter((p) => p.collection === collection);
            const ownedInGroup = plants.filter((p) => (counts[p.key] ?? 0) > 0).length;
            return (
              <section key={collection} className="garden__group">
                <div className="garden__group-head">
                  <h2 className="serif">{collection}</h2>
                  <span>{ownedInGroup} / {plants.length}</span>
                </div>
                <div className="garden__grid">
                  {plants.map((p) => {
                    const count = counts[p.key] ?? 0;
                    const owned = count > 0;
                    const pct = Math.min(100, (count / COLLECT_GOAL) * 100);
                    return (
                      <article
                        key={p.key}
                        className={`gcard gcard--${p.collection.toLowerCase().replace(/\s+/g, '-')}${owned ? '' : ' is-locked'}`}
                        role="button"
                        tabIndex={0}
                        aria-label={owned ? `${p.name}, ${count} grown` : 'Undiscovered plant'}
                        onClick={() => owned && navigate(`/garden/${p.key}`)}
                        onKeyDown={(e) => owned && e.key === 'Enter' && navigate(`/garden/${p.key}`)}
                      >
                        <div className="gcard__art">
                          <span className={owned ? '' : 'gcard__silhouette'}>
                            <Plant variant={p.key} size={130} />
                          </span>
                        </div>
                        <h3 className="gcard__name">{owned ? p.name : '? ? ?'}</h3>
                        <div className="gcard__foot">
                          <div className="progress gcard__bar"><span style={{ width: `${pct}%` }} /></div>
                          <span className="gcard__count">x{count}</span>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })
        )}
      </main>
    </>
  );
}
