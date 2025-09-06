import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  collection,
  query,
  where,
  getDocs,
  orderBy,
  doc,
  deleteDoc,
  writeBatch,
} from "firebase/firestore";
import { db } from "../firebase/firebaseConfig"; // adjust path if needed
import Card from "../components/card";
import Sidebar from "../components/sidebar";
import TaskModal from "../components/taskModal";
import TaskDetails from "../components/taskDetails";

function Dashboard() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [showAddTaskModal, setShowAddTaskModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showTaskDetails, setShowTaskDetails] = useState(false);
  const sidebarRef = React.useRef();

  const handleStatisticsClick = () => {
    navigate("/statistics");
  };

  const handleNoteBookClick = () => {
    navigate("/notebook");
  };
  
  const [projects, setProjects] = useState([]);

  const [activeProjectId, setActiveProjectId] = useState("all");
  const [activeProjectName, setActiveProjectName] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);

  const handleProjectSelect = (projectId) => {
    if (projectId === "create") {
      setShowCreateModal(true);
    } else {
      setActiveProjectId(projectId);

      // Find the selected project's name
      const selectedProject = projects.find((p) => p.id === projectId);
      setActiveProjectName(selectedProject ? selectedProject.name : "");
    }
  };

  // Function to delete project and its tasks
  const handleDeleteProject = async () => {
    // Don't allow deleting when "all" is selected
    if (activeProjectId === "all") {
      alert("Please select a project to delete.");
      return;
    }

    // Confirm before deletion
    if (
      !window.confirm(
        `Are you sure you want to delete "${activeProjectName}" and all its tasks? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      const batch = writeBatch(db);
      const uid = "demoUser123"; // Replace with actual user ID when auth is implemented

      // Delete all tasks in the project
      const tasksSnapshot = await getDocs(
        query(
          collection(db, "tasks"),
          where("projectId", "==", activeProjectId)
        )
      );

      tasksSnapshot.docs.forEach((doc) => {
        batch.delete(doc.ref);
      });

      // Delete the project
      const projectRef = doc(db, "users", uid, "projects", activeProjectId);
      batch.delete(projectRef);

      // Commit the batch
      await batch.commit();

      // Reset UI state and fetch updated data
      setActiveProjectId("all");
      setActiveProjectName("");

      // Refresh tasks (which will show all tasks since activeProjectId is "all")
      fetchTasks();

      // Refresh the sidebar projects list
      if (sidebarRef.current) {
        sidebarRef.current.loadProjects();
      }
    } catch (err) {
      console.error("Error deleting project:", err);
      alert("Failed to delete project. Please try again.");
    }
  };

  // Fetch tasks whenever activeProjectId changes
  useEffect(() => {
    fetchTasks();
  }, [activeProjectId]);

  const fetchTasks = async () => {
    try {
      let q;

      if (activeProjectId === "all") {
        // Fetch all tasks
        q = query(collection(db, "tasks"), orderBy("dueDate")); // You can order by anything you want
      } else {
        // Fetch tasks for a specific project
        q = query(
          collection(db, "tasks"),
          where("projectId", "==", activeProjectId),
          orderBy("dueDate")
        );
      }

      const snapshot = await getDocs(q);
      const taskList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setTasks(taskList);
    } catch (err) {
      console.error("Failed to fetch tasks:", err);
    }
  };

  return (
    <div className="flex h-screen bg-[#1e272eff] text-gray-900">
      <div className="navbar">
        {/* Sidebar */}
        <aside className="w-[70px] h-screen bg-[#1e272eff] text-gray-900 flex flex-col justify-between px-5 py-6 shadow-sm font-inter">
          {/* Logo */}
          <div>
            {/* Nav */}
            <nav className="space-y-1 text-sm">
              <div className="flex items-center gap-3 px-1 py-2 rounded-lg cursor-pointer transition-all duration-200 group  hover:bg-gray-800 ">
                <span className="text-base group-hover:scale-110 transition-transform">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                  >
                    <path
                      fill="white"
                      d="M5 21q-.825 0-1.412-.587T3 19V5q0-.825.588-1.412T5 3h4q.825 0 1.413.588T11 5v14q0 .825-.587 1.413T9 21zm10 0q-.825 0-1.412-.587T13 19v-5q0-.825.588-1.412T15 12h4q.825 0 1.413.588T21 14v5q0 .825-.587 1.413T19 21zm0-11q-.825 0-1.412-.587T13 8V5q0-.825.588-1.412T15 3h4q.825 0 1.413.588T21 5v3q0 .825-.587 1.413T19 10z"
                    />
                  </svg>
                </span>
              </div>
              {/*Button for Statistics*/}
              <div
                onClick={handleStatisticsClick}
                className="flex items-center gap-3 px-1 py-2 rounded-lg cursor-pointer transition-all duration-200 group hover:bg-gray-800 "
              >
                <span className="text-base group-hover:scale-110 transition-transform">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                  >
                    <path
                      fill="white"
                      d="M3 21q-.425 0-.712-.288T2 20t.288-.712T3 19h18q.425 0 .713.288T22 20t-.288.713T21 21zm1.5-3q-.625 0-1.062-.437T3 16.5v-4q0-.625.438-1.062T4.5 11t1.063.438T6 12.5v4q0 .625-.437 1.063T4.5 18m5 0q-.625 0-1.062-.437T8 16.5v-9q0-.625.438-1.062T9.5 6t1.063.438T11 7.5v9q0 .625-.437 1.063T9.5 18m5 0q-.625 0-1.062-.437T13 16.5v-6q0-.625.438-1.062T14.5 9t1.063.438T16 10.5v6q0 .625-.437 1.063T14.5 18m5 0q-.625 0-1.062-.437T18 16.5v-12q0-.625.438-1.062T19.5 3t1.063.438T21 4.5v12q0 .625-.437 1.063T19.5 18"
                    />
                  </svg>
                </span>
              </div>
              <div 
              className="flex items-center gap-3 px-1 py-2 rounded-lg hover:bg-gray-800 cursor-pointer transition-all duration-200 group"
              onClick={handleNoteBookClick}>
                <span className="text-base group-hover:scale-110 transition-transform">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="white" d="M5 21q-.825 0-1.412-.587T3 19V5q0-.825.588-1.412T5 3h14q.825 0 1.413.588T21 5v10.175q0 .4-.15.763t-.425.637l-3.85 3.85q-.275.275-.638.425t-.762.15zm10-2v-2q0-.825.588-1.412T17 15h2V5H5v14zm-4-9v5q0 .425.288.713T12 16t.713-.288T13 15v-5h2q.425 0 .713-.288T16 9t-.288-.712T15 8H9q-.425 0-.712.288T8 9t.288.713T9 10zm-6 9V5z"/></svg>
                </span>
              </div>
            </nav>
          </div>

          {/* Bottom Section */}
          <div className="space-y-1 text-sm">
          </div>
        </aside>
      </div>

      <div className="menubar"></div>

      {/* New Middle Menubar (Category Sidebar) */}
      <div className="flex">
        <Sidebar
          ref={sidebarRef}
          onProjectSelect={handleProjectSelect}
          activeProjectId={activeProjectId}
          onProjectsLoad={setProjects}
          projectCollectionPath={`users/demoUser123/projects`}
        />
      </div>

      {/* Main Section */}
      <main className="flex-1 p-8 overflow-y-auto">
        {/* Top Bar */}
        <div className="block justify-between items-center mb-8">
          <h1 className="text-3xl text-white font-bold">Welcome back, Ishadh </h1>
        </div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl text-white font-semibold">
            {activeProjectId === "all"
              ? "All Tasks"
              : `Project: ${activeProjectName || "Loading..."}`}
          </h2>
          <div className="flex items-center gap-4">
            <p
              className="bg-[#075E54] text-white px-2 py-1 rounded-full  text-base cursor-pointer"
              onClick={() => setShowAddTaskModal(true)}
            >
              + Add Task
            </p>
            {/*Delete project button*/}
            {activeProjectId !== "all" && (
              <p
                className="border-2 border-red-500 font-semibold text-red-500 px-2 py-1 rounded-xl text-base cursor-pointer hover:bg-red-700 hover:text-white transition-all duration-300"
                onClick={handleDeleteProject}
              >
                Delete Project
              </p>
            )}
          </div>

          {/* You will later fetch tasks based on activeProjectId */}
          {/* Display task columns and logic here */}
        </div>

        {/* Task Columns */}
        <div className="grid grid-cols-3 gap-3 items-start ">
          {["To Do", "In Progress", "Done"].map((status) => (
            <div
              className="border-2 border-dashed border-gray-600 bg-transparent rounded-xl p-5 "
              key={status}
            >
              <div className="flex justify-between items-center mb-4 ">
                <h2 className="text-base font-semibold text-gray-500 ">
                  {status}
                </h2>
              </div>

              {/* Filter and map tasks by status */}
              {tasks
                .filter(
                  (task) =>
                    task.status === status &&
                    (activeProjectId === "all" ||
                      task.projectId === activeProjectId)
                )
                .map((task, taskId) => (
                  <div
                    key={taskId}
                    onClick={() => {
                      setSelectedTask(task);
                      setShowTaskDetails(true);
                    }}
                  >
                    <Card
                      title={task.title}
                      description={task.description}
                      dueDate={task.dueDate}
                      priority={task.priority}
                    />
                  </div>
                ))}
            </div>
          ))}
        </div>

        {showAddTaskModal && (
          <TaskModal
            onClose={() => setShowAddTaskModal(false)}
            currentProjectId={activeProjectId}
            refreshTasks={fetchTasks} // your manual reload function
          />
        )}

        {/* Task Details Modal */}
        {showTaskDetails && (
          <TaskDetails
            task={selectedTask}
            refreshTasks={fetchTasks}
            onClose={() => {
              setShowTaskDetails(false);
              setSelectedTask(null);
            }}
          />
        )}
      </main>
    </div>
  );
}

export default Dashboard;
