import { useState, useEffect } from "react";

export default function NoteModal({
  isOpen,
  onClose,
  onSave,
  initialNote = null,
}) {
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");

  useEffect(() => {
    if (initialNote) {
      setNoteTitle(initialNote.title || "");
      setNoteContent(initialNote.content || "");
    } else {
      setNoteTitle("");
      setNoteContent("");
    }
  }, [initialNote, isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    if (!noteTitle.trim()) {
      alert("Please enter a note title");
      return;
    }

    onSave({
      title: noteTitle.trim(),
      content: noteContent.trim(),
    });

    setNoteTitle("");
    setNoteContent("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/50" onClick={onClose}></div>

      {/* Modal Content */}
      <div className="relative bg-[#064740ff] rounded-lg p-6 w-full max-w-md shadow-xl">
        <h2 className="text-xl text-white font-bold mb-4">Add New Note</h2>

        <input
          type="text"
          placeholder="Note Title"
          value={noteTitle}
          onChange={(e) => setNoteTitle(e.target.value)}
          className="w-full text-white p-2 mb-4 border rounded-lg focus:outline-none"
        />

        <textarea
          placeholder="Note Content"
          value={noteContent}
          onChange={(e) => setNoteContent(e.target.value)}
          className="w-full text-white p-2 mb-4 border rounded-lg h-32 resize-none"
        />

        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-3 py-1 text-red-500 border-2 border-red-500 rounded-2xl hover:text-red-700 hover:border-red-700 font-medium cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-3 py-1 bg-gray-800 text-white rounded-2xl hover:bg-gray-900 cursor-pointer font-medium"
          >
            Save Note
          </button>
        </div>
      </div>
    </div>
  );
}
