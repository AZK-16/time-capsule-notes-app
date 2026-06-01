import { useCallback, useState } from 'react'
import React from 'react';
import './App.css'
// import { SketchPicker } from 'react-color';

// Icons
import OpenNote from "./assets/OpenNote.png"
import DeleteNote from "./assets/DeleteNote.png"
import SelectColour from "./assets/SelectColour.png"

function Note({ title, note, setTitle, setNote }) {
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

function SmallNote({ title, onDelete }) {
  return (
    <div id='smallNote'>
      <div>
        <h3>{title}</h3>
      </div>

      <div>
        <button aria-label='Select Colour' className='smallNoteBtn' id='selectColourBtn'>
          <img className='smallNoteImg' id='selectColour' src={SelectColour} alt="Select Colour" />
        </button>

        <button aria-label='Open Note' className='smallNoteBtn' id='openNoteBtn'>
          <img className='smallNoteImg' id='openNote' src={OpenNote} alt="Open Note" />
        </button>

        <button onClick={onDelete} aria-label='Delete Note' className='smallNoteBtn' id='deleteNoteBtn'>
          <img className='smallNoteImg' id='deleteNote' src={DeleteNote} alt="Delete Note" />
        </button>
      </div>
    </div>
  );
}

function App() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");

  const handleAddNote = useCallback(() => {
    if (!title.trim()) return;
    setNotes(prev => [...prev, { id: Date.now(), title, note }]);
    setTitle("");
    setNote("");
  }, [title, note]);

  const handleClearNote = useCallback(() => {
    setTitle("");
    setNote("");
  }, []);

  const handleDeleteNote = useCallback((id) => {
    setNotes(prev => prev.filter(n => n.id !== id));
  }, []);

  return (
    <>
      <div>
        <h1>My Notes</h1>
      </div>

      <div>
        <Note title={title} note={note} setTitle={setTitle} setNote={setNote} />
      </div>

      <div id='buttons'>
        <Buttons handleAddNote={handleAddNote} handleClearNote={handleClearNote} />
      </div>

      <div id='notesList'>
        <h2>Notes List</h2>
        <div>
          {notes.map(n => (
            <SmallNote key={n.id} title={n.title} onDelete={() => handleDeleteNote(n.id)} />
          ))}
        </div>
      </div>
    </>
  )
}

export default App

/**
 * functions i need to do
 *
 * press clear note --> are you sure you want to clear title and note? --> confirm to set values of title and note to ''
 *
 * add note --> add new div with value of title to left, open and delete icons
 *
 * press open icon --> box on side with title and note (has X in corner to close box)
 *
 * press delete icon --> are you sure you want to delete <title>? --> confirm to remove note from list + move other notes up (use array? animate going up?)
 *
 * press colour icon --> select colour
 *
 * dark mode / customise background?
 *
 * to do list on left and whiteboard on right?
 */
