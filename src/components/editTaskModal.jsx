import React, { useState } from "react";
import { db } from "../firebase/firebaseConfig";
import { doc, updateDoc, serverTimestamp } from "firebase/firestore";

function EditTaskModal({ task, onClose, onUpdate }) {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const [status, setStatus] = useState(task.status);
  const [priority, setPriority] = useState(task.priority);
  const [dueDate, setDueDate] = useState(task.dueDate);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const taskRef = doc(db, "tasks", task.id);

      // Prepare update object
      const updateData = {
        title,
        description,
        status,
        priority,
        dueDate,
        updatedAt: serverTimestamp(),
      };

      // Add completedAt if status is Done
      if (status === "Done") {
        updateData.completedAt = serverTimestamp();
      }

      await updateDoc(taskRef, updateData);

      if (onUpdate) {
        onUpdate(); // This will trigger fetchTasks() and close both modals
      }
    } catch (err) {
      console.error("Error updating task:", err);
      alert("Failed to update task.");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-[#064740ff] rounded-xl p-6 w-full max-w-md shadow-lg">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-semibold text-white">Edit Task</h2>
          <button
            onClick={onClose}
            className="text-red-300 text-xl cursor-pointer hover:font-bold hover:text-red-900"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Title"
            className="w-full border p-2 rounded text-white"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <textarea
            placeholder="Description"
            className="w-full border p-2 rounded text-white"
            rows="3"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />

          <div className="flex gap-2">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-1/2 border p-2 rounded bg-[#064740ff] text-white"
            >
              <option>To Do</option>
              <option>In Progress</option>
              <option>Done</option>
            </select>

            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-1/2 border p-2 rounded bg-[#064740ff] text-white"
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
          </div>

          <input
            type="date"
            className="w-full border p-2 rounded text-white"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            required
          />

          <div className="flex justify-end gap-2 mt-6">
            <div></div>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-gray-800 text-white rounded hover:bg-gray-900"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditTaskModal;
