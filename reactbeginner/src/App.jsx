import { useCallback, useState } from 'react'
import React from 'react';
import './App.css'

import DeleteNote from "./assets/DeleteNote.png"
import SelectColour from "./assets/SelectColour.png"
import EditNote from "./assets/edit.png"

const COLOURS = ['#E1F5EE', '#E6F1FB', '#FAEEDA', '#FBEAF0', '#EEEDFE', '#F1EFE8'];
const today = new Date().toISOString().split('T')[0];

function isUnlocked(note) { return today >= note.unlockDate; }

function daysUntil(dateStr) {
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
            min={today}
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

function NoteCard({ note, isSelected, onSelect, onDelete, onColourChange }) {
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
          <img src={SelectColour} alt='Colour' className='noteCardIcon' />
        </button>
        <button
          className='noteCardIconBtn'
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          aria-label='Delete note'
        >
          <img src={DeleteNote} alt='Delete' className='noteCardIcon' />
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
              <img src={EditNote} alt='Edit' style={{ width: '1em' }} />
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

function DeletedNotesSection({ deletedNotes, onRestore }) {
  const [isOpen, setIsOpen] = useState(false);
  if (deletedNotes.length === 0) return null;
  return (
    <div className='deletedSection'>
      <div className='deletedHeader' onClick={() => setIsOpen(p => !p)}>
        <span>Deleted notes</span>
        <span className='deletedHeaderRight'>
          <img src={DeleteNote} alt='Deleted' style={{ width: '1em', opacity: 0.5 }} />
          <span className='chevron'>{isOpen ? '▲' : '▼'}</span>
        </span>
      </div>
      {isOpen && deletedNotes.map(n => (
        <div key={n.id} className='deletedItem' style={{ borderLeft: `3px solid ${n.colour}` }}>
          <span>{n.title}</span>
          <button className='restoreBtn' onClick={() => onRestore(n.id)}>↩ Restore</button>
        </div>
      ))}
    </div>
  );
}

function App() {
  const [notes, setNotes] = useState([]);
  const [deletedNotes, setDeletedNotes] = useState([]);
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [unlockDate, setUnlockDate] = useState('');
  const [noteColour, setNoteColour] = useState(COLOURS[0]);
  const [selectedId, setSelectedId] = useState(null);

  const selectedNote = notes.find(n => n.id === selectedId) ?? null;
  const lockedCount = notes.filter(n => !isUnlocked(n)).length;

  const handleAddNote = useCallback(() => {
    if (!title.trim() || !note.trim() || !unlockDate) return;
    setNotes(prev => [...prev, { id: Date.now(), title, note, unlockDate, colour: noteColour, created: today }]);
    setTitle('');
    setNote('');
    setUnlockDate('');
    setNoteColour(COLOURS[0]);
  }, [title, note, unlockDate, noteColour]);

  const handleClear = useCallback(() => {
    setTitle('');
    setNote('');
    setUnlockDate('');
    setNoteColour(COLOURS[0]);
  }, []);

  const handleDeleteNote = useCallback((id) => {
    const idx = notes.findIndex(n => n.id === id);
    const noteToDelete = notes[idx];
    if (noteToDelete) setDeletedNotes(prev => [...prev, { ...noteToDelete, originalIndex: idx }]);
    setNotes(prev => prev.filter(n => n.id !== id));
    setSelectedId(prev => prev === id ? null : prev);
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

  return (
    <div className='appLayout'>
      {/* Left column — compose */}
      <div className='leftPanel'>
        <div className='appHeader'>
          <h1>⏱ Time Capsule</h1>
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
      </div>

      {/* Right column — capsules */}
      <div className='rightPanel'>
        <div className='sectionHead'>
          <h2>Your capsules</h2>
          {notes.length > 0 && (
            <span className={`badge ${lockedCount > 0 ? 'badgeLocked' : 'badgeOpen'}`}>
              {lockedCount > 0 ? `${lockedCount} sealed` : 'all open'}
            </span>
          )}
        </div>

        {notes.length === 0 ? (
          <div className='emptyNotes'>⏸ No capsules yet — seal your first note above</div>
        ) : (
          notes.map(n => (
            <NoteCard
              key={n.id}
              note={n}
              isSelected={n.id === selectedId}
              onSelect={() => setSelectedId(prev => prev === n.id ? null : n.id)}
              onDelete={() => handleDeleteNote(n.id)}
              onColourChange={(c) => handleColourChange(n.id, c)}
            />
          ))
        )}

        <PreviewPanel
          note={selectedNote}
          onEdit={handleEditNote}
          onClose={() => setSelectedId(null)}
        />

        <DeletedNotesSection deletedNotes={deletedNotes} onRestore={handleRestoreNote} />
      </div>
    </div>
  );
}

export default App
