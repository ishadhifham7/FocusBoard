import React from "react";
import { doc, deleteDoc } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";

export default function NoteDetails({ note, onClose }) {
  if (!note) return null;

  const handleDeleteNote = async () => {
    if (window.confirm("Are you sure you want to delete this note?")) {
      try {
        const noteRef = doc(db, "notes", note.id);
        await deleteDoc(noteRef);
        onClose();
      } catch (err) {
        console.error("Error deleting note:", err);
        alert("Failed to delete note.");
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Overlay */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      ></div>

      {/* Content */}
      <div className="relative bg-[#064740ff] w-full max-w-2xl h-[80vh] rounded-lg shadow-xl flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-500">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl text-white font-bold">{note.title}</h2>
            <div className="flex items-center gap-2">
              <button
                onClick={handleDeleteNote}
                className="p-2 text-red-600 hover:bg-red-50 rounded-full"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24">
                  <path fill="currentColor" d="M7 21q-.825 0-1.412-.587T5 19V6H4V4h5V3h6v1h5v2h-1v13q0 .825-.587 1.413T17 21H7ZM17 6H7v13h10V6ZM9 17h2V8H9v9Zm4 0h2V8h-2v9ZM7 6v13V6Z"/>
                </svg>
              </button>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-full"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24">
                  <path fill="currentColor" d="M6.4 19L5 17.6l5.6-5.6L5 6.4L6.4 5l5.6 5.6L17.6 5L19 6.4L13.4 12l5.6 5.6l-1.4 1.4l-5.6-5.6L6.4 19Z"/>
                </svg>
              </button>
            </div>
          </div>
          <div className="text-sm text-white mt-1">
            {note.createdAt?.seconds ? new Date(note.createdAt.seconds * 1000).toLocaleString() : ''}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 p-6 overflow-y-auto">
          <p className="text-white whitespace-pre-wrap">{note.content}</p>
        </div>

      </div>
    </div>
  );
}