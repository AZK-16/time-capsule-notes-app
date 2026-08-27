import { useCallback, useEffect, useState } from 'react'
import React from 'react';
import './App.css'

import DeleteNote from "./assets/DeleteNote.png"
import SelectColour from "./assets/SelectColour.png"
import EditNote from "./assets/edit.png"

const COLOURS = ['#E1F5EE', '#E6F1FB', '#FAEEDA', '#FBEAF0', '#EEEDFE', '#F1EFE8'];
function getToday() {
  const d = new Date();
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0')
  ].join('-');
}

function isUnlocked(note) { return getToday() >= note.unlockDate; }

function daysUntil(dateStr) {
  const today = getToday();
  const d = new Date(dateStr + 'T00:00:00');
  const now = new Date(today + 'T00:00:00');
  return Math.round((d - now) / 86400000);
}

function fmtDate(dateStr) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

function ColourSwatches({ selectedColour, onSelect }) {
  return (
    <div className='colourSwatches'>
      {COLOURS.map(c => (
        <button
          key={c}
          className={`colourSwatch${selectedColour === c ? ' selectedSwatch' : ''}`}
          style={{ backgroundColor: c }}
          onClick={() => onSelect(c)}
          aria-label={`Select colour ${c}`}
        />
      ))}
    </div>
  );
}

function ComposeCard({ title, note, unlockDate, noteColour, setTitle, setNote, setUnlockDate, setNoteColour, onAdd, onClear }) {
  return (
    <div className='composeCard'>
      <p className='composeHeading'>New note</p>
      <div className='field'>
        <label htmlFor='note-title'>Title</label>
        <input
          id='note-title'
          type='text'
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder='Give your note a name…'
        />
      </div>
      <div className='field'>
        <label htmlFor='note-body'>Message</label>
        <textarea
          id='note-body'
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder='Write something to your future self…'
        />
      </div>
      <div className='composeRow'>
        <div className='field'>
          <label htmlFor='unlock-date'>Unlock date</label>
          <input
            id='unlock-date'
            type='date'
            value={unlockDate}
            min={getToday()}
            onChange={(e) => setUnlockDate(e.target.value)}
          />
        </div>
        <div className='field'>
          <label>Colour tag</label>
          <ColourSwatches selectedColour={noteColour} onSelect={setNoteColour} />
        </div>
      </div>
      <div className='composeActions'>
        <button className='btnPrimary' onClick={onAdd}>🔒 Seal note</button>
        <button className='btnGhost' onClick={onClear}>Clear</button>
      </div>
    </div>
  );
}

function NoteCard({ note, isSelected, onSelect, onDeleteRequest, onColourChange }) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const unlocked = isUnlocked(note);

  return (
    <div
      className={`noteCard${isSelected ? ' noteCardSelected' : ''}`}
      style={{ backgroundColor: note.colour }}
      onClick={onSelect}
      role='button'
      tabIndex={0}
    >
      <div className='noteCardActions'>
        <button
          className='noteCardIconBtn'
          onClick={(e) => { e.stopPropagation(); setPickerOpen(p => !p); }}
          aria-label='Change colour'
        >
          <img src={SelectColour} alt='' className='noteCardIcon' />
          Change Colour
        </button>
        <button
          className='noteCardIconBtn noteCardDeleteBtn'
          onClick={(e) => { e.stopPropagation(); onDeleteRequest(); }}
          aria-label='Delete note'
        >
          <img src={DeleteNote} alt='' className='noteCardIcon' />
          Delete
        </button>
      </div>

      {pickerOpen && (
        <div className='noteCardPickerPopover' onClick={(e) => e.stopPropagation()}>
          <ColourSwatches
            selectedColour={note.colour}
            onSelect={(c) => { onColourChange(c); setPickerOpen(false); }}
          />
        </div>
      )}

      <div className='noteCardInner'>
        <div className='noteCardTitle'>
          <span className='lockIcon'>{unlocked ? '🔓' : '🔒'}</span>
          {note.title}
          <span className={`badge ${unlocked ? 'badgeOpen' : 'badgeLocked'}`}>
            {unlocked ? 'Open' : 'Sealed'}
          </span>
        </div>
        <div className='noteMeta'>
          📅 Unlocks {fmtDate(note.unlockDate)}{!unlocked ? ` · ${daysUntil(note.unlockDate)} days away` : ''}
        </div>
        <div className='notePreview'>
          {unlocked ? note.note : <em>Contents sealed until unlock date…</em>}
        </div>
      </div>
    </div>
  );
}

function PreviewPanel({ note, onEdit, onClose }) {
  const [editMode, setEditMode] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');

  if (!note) {
    return (
      <div className='previewPanel'>
        <div className='previewEmpty'>📥 Select a note to read it</div>
      </div>
    );
  }

  const unlocked = isUnlocked(note);

  const enterEdit = () => {
    setEditTitle(note.title);
    setEditContent(note.note);
    setEditMode(true);
  };

  const handleSave = () => {
    onEdit(note.id, editTitle, editContent);
    setEditMode(false);
  };

  if (!unlocked) {
    const days = daysUntil(note.unlockDate);
    return (
      <div className='previewPanel' style={{ backgroundColor: note.colour }}>
        <div className='previewPanelHeader'>
          <span />
          <button className='closePanelBtn' onClick={onClose} aria-label='Close'>✕</button>
        </div>
        <div className='lockedOverlay'>
          <div className='lockIconLg'>🔒</div>
          <div className='lockedLabel'>This capsule is still sealed</div>
          <div className='lockedUnlockDate'>Unlocks {fmtDate(note.unlockDate)}</div>
          <div className='lockedCountdown'>{days} day{days !== 1 ? 's' : ''} to go</div>
        </div>
      </div>
    );
  }

  return (
    <div className='previewPanel' style={{ backgroundColor: note.colour }}>
      <div>
        <div className='previewPanelHeader'>
          {editMode ? (
            <button className='btnPrimary btnSmall' onClick={handleSave}>Save</button>
          ) : (
            <button className='iconBtn' onClick={enterEdit} aria-label='Edit note'>
              <img src={EditNote} alt='' style={{ width: '1em' }} />
              Edit Note
            </button>
          )}
          <button className='closePanelBtn' onClick={onClose} aria-label='Close'>✕</button>
        </div>
        {editMode ? (
          <>
            <input className='previewEditTitle' value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
            <textarea className='previewEditBody' value={editContent} onChange={(e) => setEditContent(e.target.value)} />
          </>
        ) : (
          <>
            <div className='previewTitle'>{note.title}</div>
            <div className='previewDate'>📅 Sealed {fmtDate(note.created)} · Opened {fmtDate(note.unlockDate)}</div>
            <div className='previewBody'>{note.note}</div>
          </>
        )}
      </div>
    </div>
  );
}

function ConfirmModal({ heading, subtitle, confirmLabel, onConfirm, onCancel }) {
  return (
    <div className='modalOverlay'>
      <div className='modal'>
        <p className='modalText'>{heading}</p>
        {subtitle && <p className='modalSub'>{subtitle}</p>}
        <div className='modalActions'>
          <button className='btnGhost' onClick={onCancel}>Cancel</button>
          <button className='btnDanger' onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}

function DeletedNoteCard({ note, onRestore, onPermDeleteRequest }) {
  const unlocked = isUnlocked(note);
  return (
    <div className='noteCard deletedNoteCard' style={{ backgroundColor: note.colour }}>
      <div className='noteCardActions'>
        <button
          className='noteCardIconBtn'
          onClick={(e) => { e.stopPropagation(); onRestore(); }}
          aria-label='Restore note'
        >
          ↩ Restore
        </button>
        <button
          className='noteCardIconBtn noteCardDeleteBtn'
          onClick={(e) => { e.stopPropagation(); onPermDeleteRequest(); }}
          aria-label='Delete forever'
        >
          <img src={DeleteNote} alt='' className='noteCardIcon' />
          Delete Forever
        </button>
      </div>

      <div className='noteCardInner'>
        <div className='noteCardTitle'>
          <span className='lockIcon'>{unlocked ? '🔓' : '🔒'}</span>
          {note.title}
          <span className={`badge ${unlocked ? 'badgeOpen' : 'badgeLocked'}`}>
            {unlocked ? 'Open' : 'Sealed'}
          </span>
        </div>
      </div>
    </div>
  );
}

function DeletedNotesSection({ deletedNotes, onRestore, onPermDeleteRequest }) {
  const [isOpen, setIsOpen] = useState(false);
  if (deletedNotes.length === 0) return null;
  return (
    <div className='deletedSection'>
      <div className='deletedHeader' onClick={() => setIsOpen(p => !p)}>
        <span>Deleted notes</span>
        <span className='deletedHeaderRight'>
          <img src={DeleteNote} alt='Deleted' className='deletedBinIcon' style={{ width: '1em' }} />
          <span className='chevron'>{isOpen ? '▲' : '▼'}</span>
        </span>
      </div>
      {isOpen && deletedNotes.map(n => (
        <DeletedNoteCard
          key={n.id}
          note={n}
          onRestore={() => onRestore(n.id)}
          onPermDeleteRequest={() => onPermDeleteRequest(n.id)}
        />
      ))}
    </div>
  );
}

function App() {
  // ── Persisted state ──
  const [notes, setNotes] = useState(() => {
    try { return JSON.parse(localStorage.getItem('tcNotes') || '[]'); } catch { return []; }
  });
  const [deletedNotes, setDeletedNotes] = useState(() => {
    try { return JSON.parse(localStorage.getItem('tcDeletedNotes') || '[]'); } catch { return []; }
  });
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('tcDark') === 'true');

  // ── UI state ──
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [unlockDate, setUnlockDate] = useState('');
  const [noteColour, setNoteColour] = useState(COLOURS[0]);
  const [selectedId, setSelectedId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [confirmPermDeleteId, setConfirmPermDeleteId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  // ── Persistence effects ──
  useEffect(() => { localStorage.setItem('tcNotes', JSON.stringify(notes)); }, [notes]);
  useEffect(() => { localStorage.setItem('tcDeletedNotes', JSON.stringify(deletedNotes)); }, [deletedNotes]);
  useEffect(() => {
    localStorage.setItem('tcDark', darkMode);
    document.body.style.background = darkMode ? '#0f172a' : '#e8eaed';
  }, [darkMode]);

  // ── Derived values ──
  const selectedNote = notes.find(n => n.id === selectedId) ?? null;
  const lockedCount = notes.filter(n => !isUnlocked(n)).length;
  const confirmNote = confirmDeleteId ? notes.find(n => n.id === confirmDeleteId) : null;
  const confirmPermNote = confirmPermDeleteId ? deletedNotes.find(n => n.id === confirmPermDeleteId) : null;

  const filteredNotes = notes.filter(n => {
    const q = searchQuery.toLowerCase();
    const matchesSearch = !q || n.title.toLowerCase().includes(q) || n.note.toLowerCase().includes(q);
    const matchesFilter =
      filterStatus === 'all' ||
      (filterStatus === 'sealed' && !isUnlocked(n)) ||
      (filterStatus === 'open' && isUnlocked(n));
    return matchesSearch && matchesFilter;
  });

  // ── Handlers ──
  const handleAddNote = useCallback(() => {
    if (!title.trim() || !note.trim() || !unlockDate) return;
    setNotes(prev => [...prev, { id: Date.now(), title, note, unlockDate, colour: noteColour, created: getToday() }]);
    setTitle(''); setNote(''); setUnlockDate(''); setNoteColour(COLOURS[0]);
  }, [title, note, unlockDate, noteColour]);

  const handleClear = useCallback(() => {
    setTitle(''); setNote(''); setUnlockDate(''); setNoteColour(COLOURS[0]);
  }, []);

  const handleDeleteNote = useCallback((id) => {
    const idx = notes.findIndex(n => n.id === id);
    const noteToDelete = notes[idx];
    if (noteToDelete) setDeletedNotes(prev => [...prev, { ...noteToDelete, originalIndex: idx }]);
    setNotes(prev => prev.filter(n => n.id !== id));
    setSelectedId(prev => prev === id ? null : prev);
    setConfirmDeleteId(null);
  }, [notes]);

  const handleRestoreNote = useCallback((id) => {
    const noteToRestore = deletedNotes.find(n => n.id === id);
    if (!noteToRestore) return;
    const { originalIndex, ...noteData } = noteToRestore;
    setNotes(prev => {
      const updated = [...prev];
      updated.splice(Math.min(originalIndex, prev.length), 0, noteData);
      return updated;
    });
    setDeletedNotes(prev => prev.filter(n => n.id !== id));
  }, [deletedNotes]);

  const handleColourChange = useCallback((id, colour) => {
    setNotes(prev => prev.map(n => n.id === id ? { ...n, colour } : n));
  }, []);

  const handleEditNote = useCallback((id, newTitle, newContent) => {
    setNotes(prev => prev.map(n => n.id === id ? { ...n, title: newTitle, note: newContent } : n));
  }, []);

  const handlePermDeleteNote = useCallback((id) => {
    setDeletedNotes(prev => prev.filter(n => n.id !== id));
    setConfirmPermDeleteId(null);
  }, []);

  return (
    <div className={`appLayout${darkMode ? ' dark' : ''}`}>

      {/* Confirm move-to-trash modal */}
      {confirmNote && (
        <ConfirmModal
          heading={<>Delete <strong>"{confirmNote.title}"</strong>?</>}
          subtitle="The note will move to Deleted notes."
          confirmLabel="Delete"
          onConfirm={() => handleDeleteNote(confirmDeleteId)}
          onCancel={() => setConfirmDeleteId(null)}
        />
      )}

      {/* Confirm permanent delete modal */}
      {confirmPermNote && (
        <ConfirmModal
          heading={<>Permanently delete <strong>"{confirmPermNote.title}"</strong>?</>}
          subtitle="This cannot be undone."
          confirmLabel="Delete forever"
          onConfirm={() => handlePermDeleteNote(confirmPermDeleteId)}
          onCancel={() => setConfirmPermDeleteId(null)}
        />
      )}

      {/* Left column — compose */}
      <div className='leftPanel'>
        <div className='appHeader'>
          <div className='appHeaderTitle'>
            <h1>⏱ Time Capsule</h1>
            <button
              className='darkToggle'
              onClick={() => setDarkMode(p => !p)}
              aria-label='Toggle dark mode'
            >
              {darkMode ? '🌙 Dark Mode' : '☀️ Light Mode'}
            </button>
          </div>
          <p>Seal a note — open it only when the time is right</p>
        </div>
        <ComposeCard
          title={title}
          note={note}
          unlockDate={unlockDate}
          noteColour={noteColour}
          setTitle={setTitle}
          setNote={setNote}
          setUnlockDate={setUnlockDate}
          setNoteColour={setNoteColour}
          onAdd={handleAddNote}
          onClear={handleClear}
        />

        <div className='attributions'>
          <a href="https://www.flaticon.com/free-icons/edit" title="edit icons" target="_blank" rel="noopener noreferrer">Edit icons created by Pixel perfect – Flaticon</a>
          <a href="https://www.flaticon.com/free-icons/color" title="color icons" target="_blank" rel="noopener noreferrer">Color icons created by Tanah Basah – Flaticon</a>
          <a href="https://www.flaticon.com/free-icons/trash" title="trash icons" target="_blank" rel="noopener noreferrer">Trash icons created by Freepik – Flaticon</a>
          <a href="https://www.flaticon.com/free-icons/launch" title="launch icons" target="_blank" rel="noopener noreferrer">Launch icons created by Amazona Adorada – Flaticon</a>
          <br />
          <a>App created by Aafreen Zainab Kashif</a>
        </div>
      </div>

      {/* Right column — capsules */}
      <div className='rightPanel'>
        <div className='sectionHead'>
          <h2>Your capsules</h2>
          {notes.length > 0 && (
            <span className={`badge ${lockedCount > 0 ? 'badgeLocked' : 'badgeOpen'}`}>
              {lockedCount > 0 ? `${lockedCount} Sealed` : 'All Open'}
            </span>
          )}
        </div>

        {/* Search + filter */}
        {notes.length > 0 && (
          <div className='searchFilterBar'>
            <input
              className='searchInput'
              type='text'
              placeholder='Search notes…'
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <div className='filterTabs'>
              {['all', 'sealed', 'open'].map(f => (
                <button
                  key={f}
                  className={`filterTab${filterStatus === f ? ' filterTabActive' : ''}`}
                  onClick={() => setFilterStatus(f)}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
          </div>
        )}

        {filteredNotes.length === 0 ? (
          <div className='emptyNotes'>
            {notes.length === 0 ? '⏸ No capsules yet — seal your first note above' : '🔍 No notes match your search'}
          </div>
        ) : (
          filteredNotes.map(n => (
            <NoteCard
              key={n.id}
              note={n}
              isSelected={n.id === selectedId}
              onSelect={() => setSelectedId(prev => prev === n.id ? null : n.id)}
              onDeleteRequest={() => setConfirmDeleteId(n.id)}
              onColourChange={(c) => handleColourChange(n.id, c)}
            />
          ))
        )}

        <PreviewPanel
          note={selectedNote}
          onEdit={handleEditNote}
          onClose={() => setSelectedId(null)}
        />

        <DeletedNotesSection
          deletedNotes={deletedNotes}
          onRestore={handleRestoreNote}
          onPermDeleteRequest={(id) => setConfirmPermDeleteId(id)}
        />
      </div>
    </div>
  );
}

export default App
