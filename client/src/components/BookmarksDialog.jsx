import { useEffect, useRef } from 'react';
import { money } from '../content.js';
import Icon from './Icon.jsx';

export default function BookmarksDialog({ rooms, onRemove, onClose }) {
  const dialog = useRef(null);
  useEffect(() => {
    const d = dialog.current;
    d.showModal();
    return () => d.close();
  }, []);

  return (
    <dialog ref={dialog} className="bookmarks" aria-labelledby="bookmarks-title" onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => e.target === dialog.current && onClose()}>
      <div className="bookmarks-body">
        <div className="bookmarks-head">
          <h2 id="bookmarks-title">BOOKMARKS</h2>
          <button className="icon-button" aria-label="Close" onClick={onClose}><Icon name="close" /></button>
        </div>
        {rooms.length === 0 && <p>No rooms saved yet. Press the bookmark on a room to keep it here.</p>}
        <ul>
          {rooms.map((room) => (
            <li key={room.id}>
              <img src={room.image_url} alt="" />
              <div><h3>{room.name}</h3><p>{money(room.price)} / night</p></div>
              <button className="icon-button" aria-label={`Remove ${room.name}`} onClick={() => onRemove(room.id)}><Icon name="bookmark" filled /></button>
            </li>
          ))}
        </ul>
        <a className="button" href="#rooms" onClick={onClose}>See all rooms</a>
      </div>
    </dialog>
  );
}
