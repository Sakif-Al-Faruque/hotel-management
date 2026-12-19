import { useEffect, useRef, useState } from 'react';
import { api } from '../api.js';
import { shrinkPhoto } from './photo.js';

function PhotoField({ url, file, onPick }) {
  const [preview, setPreview] = useState('');
  useEffect(() => {
    if (!file) return setPreview('');
    const address = URL.createObjectURL(file);
    setPreview(address);
    return () => URL.revokeObjectURL(address);
  }, [file]);

  return (
    <div className="photo-field">
      {(preview || url) && <img src={preview || url} alt="Chosen photo" />}
      <input type="file" aria-label="Photo" accept="image/jpeg,image/png,image/webp" required={!url && !file} onChange={(e) => onPick(e.target.files[0] ?? null)} />
    </div>
  );
}

function Field({ field, value, onChange }) {
  const { name, label, type = 'text', max, min, step, rows, options, optional, half } = field;
  const common = { name, value, required: !optional, onChange: (e) => onChange(e.target.value) };
  return (
    <label className={half ? 'half' : ''}>
      {label}
      {type === 'textarea' && <textarea {...common} rows={rows} maxLength={max} />}
      {type === 'select' && <select {...common}>{Object.entries(options).map(([v, text]) => <option key={v} value={v}>{text}</option>)}</select>}
      {type === 'number' && <input {...common} type="number" inputMode="decimal" min={min} max={max} step={step ?? 1} />}
      {type === 'text' && <input {...common} maxLength={max} />}
    </label>
  );
}

// Adds an entry, or changes one that has an id
export default function EditDialog({ collection, config, entry, onSaved, onClose, onError }) {
  const dialog = useRef(null);
  const [form, setForm] = useState(entry);
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const d = dialog.current;
    d.showModal();
    return () => d.close();
  }, []);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      let values = form;
      if (file) {
        const { url } = await api.uploadPhoto(await shrinkPhoto(file));
        values = { ...form, image_url: url };
        // If saving fails now, the next try doesn't upload the photo again
        setForm(values);
        setFile(null);
      }
      await api.saveContent(collection, values);
      onSaved();
    } catch (err) {
      setBusy(false);
      if (!onError(err)) setError(err.message);
    }
  }

  return (
    <dialog ref={dialog} className="edit" aria-labelledby="edit-title" onCancel={(e) => { e.preventDefault(); if (!busy) onClose(); }}>
      <form onSubmit={submit}>
        <h2 id="edit-title">{entry.id ? 'Edit' : 'Add'} {config.one}</h2>
        <div className="fields">
          {config.fields.map((f) => (f.type === 'photo'
            ? <div key={f.name} className="field"><span>{f.label}</span><PhotoField url={form.image_url} file={file} onPick={setFile} /></div>
            : <Field key={f.name} field={f} value={form[f.name]} onChange={(value) => setForm({ ...form, [f.name]: value })} />))}
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="edit-buttons">
          <button type="button" className="plain-button" disabled={busy} onClick={onClose}>Cancel</button>
          <button className="button small" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
        </div>
      </form>
    </dialog>
  );
}
