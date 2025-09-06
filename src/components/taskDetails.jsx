import React, { useState } from "react";
import { format } from "date-fns";
import { doc, deleteDoc } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import EditTaskModal from "./editTaskModal";

function TaskDetails({ task, onClose, refreshTasks }) {
  if (!task) return null;

  // State for edit mode
  const [isEditing, setIsEditing] = useState(false);

  // Handle task deletion
  const handleDeleteTask = async () => {
    if (window.confirm("Are you sure you want to delete this task?")) {
      try {
        const taskRef = doc(db, "tasks", task.id);
        await deleteDoc(taskRef);
        refreshTasks(); // Refresh the task list
        onClose(); // Close the modal
      } catch (err) {
        console.error("Error deleting task:", err);
        alert("Failed to delete task.");
      }
    }
  };

  // Format the due date
  const formattedDate = task.dueDate
    ? format(new Date(task.dueDate), "MMMM d, yyyy")
    : "No due date";

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 ">
      <div className="bg-[#064740ff] rounded-xl p-6 w-full max-w-md shadow-lg">
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-3xl text-white font-semibold">{task.title}</h2>
          <button
            onClick={onClose}
            className="text-red-200 text-xl cursor-pointer hover:font-bold  hover:text-red-200"
          >
            ✕
          </button>
        </div>

        {/* Description */}
        <div className="mb-10 ">
          <p className="text-gray-500 text-white font-regular whitespace-pre-wrap">
            {task.description}
          </p>
        </div>

        <div className="space-y-4 text-sm text-white">
          {/* Status */}
          <div className="mb-4 flex justify-between items-start w-[250px]">
            <div className=" mb-2 text-sm font-semibold text-white">
              Status
            </div>
            <div
              className={`px-2 py-1 rounded-xl text-sm ${
                task.status === "To Do"
                  ? "bg-blue-100 text-blue-800"
                  : task.status === "In Progress"
                  ? "bg-yellow-100 text-yellow-800"
                  : "bg-green-100 text-green-800"
              }`}
            >
              {task.status}
            </div>
          </div>
          {/* Priority */}
          <div className="mb-4 flex justify-between items-start w-[250px]">
            <div className="mb-2 text-sm font-semibold text-white">
              Priority
            </div>
            <div
              className={`px-2 py-1 rounded-xl text-sm ${
                task.priority === "High"
                  ? "bg-red-100 text-red-800"
                  : task.priority === "Medium"
                  ? "bg-yellow-100 text-yellow-800"
                  : "bg-green-100 text-green-800"
              }`}
            >
              {task.priority}
            </div>
          </div>
          {/* Due Date */}
          <div className="mb-4 flex justify-between items-start w-[250px] text-sm mb-15">
            <h3 className="text-sm font-semibold text-white ">Due Date</h3>
            <p className="text-white">
              {/*{new Date(task.dueDate).toLocaleDateString()}*/}
              {formattedDate}
            </p>
          </div>
        </div>

        {/* Created & Updated */}
        <div className="flex justify-between">
          <div>
            <div className="text-xs text-white space-y-1">
              <p>
                Created:{" "}
                {task.createdAt
                  ? format(task.createdAt.toDate(), "PPpp")
                  : "Not available"}
              </p>
              <p>
                Last Updated:{" "}
                {task.updatedAt
                  ? format(task.updatedAt.toDate(), "PPpp")
                  : "Not available"}
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <div>
              <p
                className="border-2 border-gray-500 px-2 py-1 rounded-lg text-sm text-gray-300 font-semibold cursor-pointer hover:bg-gray-800 hover:text-white transition-all duration-500"
                onClick={() => setIsEditing(true)}
              >
                Edit Task
              </p>
            </div>
            <div>
              {/* Delete task button */}
              <p
                className="text-red-500 mt-1 hover:text-red-900 cursor-pointer"
                onClick={handleDeleteTask}
                title="Delete Task"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                >
                  <path
                    fill="currentColor"
                    d="M7 21q-.825 0-1.412-.587T5 19V6q-.425 0-.712-.288T4 5t.288-.712T5 4h4q0-.425.288-.712T10 3h4q.425 0 .713.288T15 4h4q.425 0 .713.288T20 5t-.288.713T19 6v13q0 .825-.587 1.413T17 21zM17 6H7v13h10zm-7 11q.425 0 .713-.288T11 16V9q0-.425-.288-.712T10 8t-.712.288T9 9v7q0 .425.288.713T10 17m4 0q.425 0 .713-.288T15 16V9q0-.425-.288-.712T14 8t-.712.288T13 9v7q0 .425.288.713T14 17M7 6v13z"
                  />
                </svg>
              </p>
            </div>
          </div>
        </div>

        {/* Edit Task Modal */}
        {isEditing && (
          <EditTaskModal
            task={task}
            onClose={() => setIsEditing(false)}
            onUpdate={() => {
              refreshTasks(); // Refresh tasks after update
              onClose(); // Close both modals
            }}
          />
        )}
      </div>
    </div>
  );
}

export default TaskDetails;
