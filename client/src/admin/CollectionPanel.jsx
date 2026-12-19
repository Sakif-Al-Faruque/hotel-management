import { useState } from 'react';
import { api } from '../api.js';
import Icon from '../components/Icon.jsx';
import EditDialog from './EditDialog.jsx';

export default function CollectionPanel({ collection, config, entries, onChanged, onError }) {
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null); // id of the entry waiting for a second press
  const [error, setError] = useState('');

  async function remove(id) {
    setError('');
    try {
      await api.deleteContent(collection, id);
      setDeleting(null);
      onChanged('Deleted');
    } catch (err) {
      if (!onError(err)) setError(err.message);
    }
  }

  return (
    <section aria-labelledby="panel-title">
      <div className="panel-head">
        <div><h1 id="panel-title">{config.tab}</h1><p>{config.intro}</p></div>
        <button className="button small" onClick={() => setEditing(config.empty)}>Add {config.one}</button>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      {entries.length === 0 && <p>Nothing here yet.</p>}
      <ul className="entries">
        {entries.map((entry) => (
          <li key={entry.id}>
            {entry.image_url ? <img src={entry.image_url} alt="" loading="lazy" /> : <span className="entry-icon"><Icon name={entry.icon} size={32} /></span>}
            <div className="entry-text">
              <h2>{config.title(entry)}</h2>
              <p>{config.detail(entry)}</p>
              {config.badge && <span className={config.off(entry) ? 'badge off' : 'badge'}>{config.badge(entry)}</span>}
            </div>
            <div className="entry-buttons">
              {deleting === entry.id ? (
                <>
                  <button className="plain-button danger" onClick={() => remove(entry.id)}>Yes, delete</button>
                  <button className="plain-button" onClick={() => setDeleting(null)}>Keep</button>
                </>
              ) : (
                <>
                  {config.link && <a className="plain-button" href={config.link(entry)}>View</a>}
                  <button className="plain-button" aria-label={`Edit ${config.title(entry)}`} onClick={() => setEditing(entry)}>Edit</button>
                  <button className="plain-button" aria-label={`Delete ${config.title(entry)}`} onClick={() => setDeleting(entry.id)}>Delete</button>
                </>
              )}
            </div>
          </li>
        ))}
      </ul>
      {editing && (
        <EditDialog collection={collection} config={config} entry={editing} onError={onError} onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); onChanged('Saved'); }} />
      )}
    </section>
  );
}
