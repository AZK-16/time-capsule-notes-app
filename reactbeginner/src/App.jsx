import { useCallback, useState } from 'react'
import React from 'react';
import './App.css'
// import { SketchPicker } from 'react-color';

// Icons
import OpenNote from "./assets/OpenNote.png"
import DeleteNote from "./assets/DeleteNote.png"
import SelectColour from "./assets/SelectColour.png"

const COLOURS = ['#ffffff', '#fef9c3', '#fce7f3', '#dbeafe', '#dcfce7', '#ede9fe', '#ffedd5'];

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

function Note({ title, note, noteColour, setTitle, setNote, setNoteColour }) {
  return (
    <div id='newNote'>
      <div>
        <input
          name='title'
          id='title'
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder='Enter a title...'
        />
      </div>

      <div>
        <textarea
          name="notes"
          id="notes"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder='Write a note...'
        />
      </div>

      <ColourSwatches selectedColour={noteColour} onSelect={setNoteColour} />
    </div>
  );
}

function Buttons({ handleAddNote, handleClearNote }) {
  return (
    <>
      <AddNote handleAddNote={handleAddNote} />
      <ClearNote handleClearNote={handleClearNote} />
    </>
  );
}

function AddNote({ handleAddNote }) {
  return (
    <div>
      <button onClick={handleAddNote} type='submit' id='addNote' aria-label='Add Note'>Add Note</button>
    </div>
  );
}

function ClearNote({ handleClearNote }) {
  return (
    <div>
      <button onClick={handleClearNote} type='submit' id='clearNote' aria-label='Clear Note'>Clear Note</button>
    </div>
  );
}

function SmallNote({ title, colour, onOpen, onDelete, onColourChange }) {
  const [pickerOpen, setPickerOpen] = useState(false);

  return (
    <div className='smallNote' style={{ backgroundColor: colour }}>
      <div>
        <h3>{title}</h3>
      </div>

      <div>
        <button onClick={() => setPickerOpen(p => !p)} aria-label='Select Colour' className='smallNoteBtn'>
          <img className='smallNoteImg' src={SelectColour} alt="Select Colour" />
        </button>

        <button onClick={onOpen} aria-label='Open Note' className='smallNoteBtn'>
          <img className='smallNoteImg' src={OpenNote} alt="Open Note" />
        </button>

        <button onClick={onDelete} aria-label='Delete Note' className='smallNoteBtn'>
          <img className='smallNoteImg' src={DeleteNote} alt="Delete Note" />
        </button>
      </div>

      {pickerOpen && (
        <div className='swatchPopover'>
          <ColourSwatches
            selectedColour={colour}
            onSelect={(c) => { onColourChange(c); setPickerOpen(false); }}
          />
        </div>
      )}
    </div>
  );
}

function NotePanel({ note, onClose }) {
  return (
    <div id='notePanel' style={{ backgroundColor: note.colour }}>
      <button id='closePanelBtn' onClick={onClose}>✕</button>
      <h3 id='panelTitle'>{note.title}</h3>
      <p id='panelContent'>{note.note}</p>
    </div>
  );
}

function DeletedNotesSection({ deletedNotes, onRestore }) {
  const [isOpen, setIsOpen] = useState(false);

  if (deletedNotes.length === 0) return null;
  return (
    <div id='deletedNotesList'>
      <div id='deletedNotesHeader' onClick={() => setIsOpen(p => !p)}>
        <h2>DELETED NOTE</h2>
        <div id='deletedNotesHeaderRight'>
          <img src={DeleteNote} alt="Deleted Notes" id='deletedNotesIcon' />
          <span id='deletedNotesChevron'>{isOpen ? '▲' : '▼'}</span>
        </div>
      </div>
      {isOpen && (
        <div>
          {deletedNotes.map(n => (
            <div key={n.id} className='deletedNoteItem' style={{ backgroundColor: n.colour }}>
              <h3>{n.title}</h3>
              <button onClick={() => onRestore(n.id)} className='restoreBtn'>↩ Restore</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function App() {
  const [notes, setNotes] = useState([]);
  const [deletedNotes, setDeletedNotes] = useState([]);
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [noteColour, setNoteColour] = useState(COLOURS[0]);
  const [openNoteId, setOpenNoteId] = useState(null);
  const openNote = notes.find(n => n.id === openNoteId) ?? null;

  const handleAddNote = useCallback(() => {
    if (!title.trim()) return;
    setNotes(prev => [...prev, { id: Date.now(), title, note, colour: noteColour }]);
    setTitle("");
    setNote("");
    setNoteColour(COLOURS[0]);
  }, [title, note, noteColour]);

  const handleClearNote = useCallback(() => {
    setTitle("");
    setNote("");
    setNoteColour(COLOURS[0]);
  }, []);

  const handleDeleteNote = useCallback((id) => {
    const originalIndex = notes.findIndex(n => n.id === id);
    const noteToDelete = notes[originalIndex];
    if (noteToDelete) setDeletedNotes(prev => [...prev, { ...noteToDelete, originalIndex }]);
    setNotes(prev => prev.filter(n => n.id !== id));
    setOpenNoteId(prev => prev === id ? null : prev);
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

  return (
    <div id='appLayout'>
      <div id='mainContent'>
        <div>
          <h1>My Notes</h1>
        </div>

        <div>
          <Note
            title={title}
            note={note}
            noteColour={noteColour}
            setTitle={setTitle}
            setNote={setNote}
            setNoteColour={setNoteColour}
          />
        </div>

        <div id='buttons'>
          <Buttons handleAddNote={handleAddNote} handleClearNote={handleClearNote} />
        </div>

        <div id='notesList'>
          <h2>Notes List</h2>
          <div>
            {notes.map(n => (
              <SmallNote
                key={n.id}
                title={n.title}
                colour={n.colour}
                onOpen={() => setOpenNoteId(n.id)}
                onDelete={() => handleDeleteNote(n.id)}
                onColourChange={(c) => handleColourChange(n.id, c)}
              />
            ))}
          </div>
        </div>

        <DeletedNotesSection deletedNotes={deletedNotes} onRestore={handleRestoreNote} />
      </div>

      <div id='notePanelContainer'>
        {openNote ? (
          <NotePanel note={openNote} onClose={() => setOpenNoteId(null)} />
        ) : (
          <div id='notePanelPlaceholder'>
            <p id='notePanelPlaceholderText'>Open a note to see its contents</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App

/**
 * functions i need to do
 *
 * press clear note --> are you sure you want to clear title and note? --> confirm to set values of title and note to ''
 *
 * press delete icon --> are you sure you want to delete <title>? --> confirm to remove note from list + move other notes up (use array? animate going up?)
 *
 * dark mode / customise background?
 *
 * to do list on left and whiteboard on right?
 */
