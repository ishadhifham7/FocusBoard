import React, {
  useEffect,
  useState,
  forwardRef,
  useImperativeHandle,
} from "react";
import { collection, getDocs, addDoc } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";

const Sidebar = forwardRef(
  (
    { onProjectSelect, activeProjectId, onProjectsLoad, projectCollectionPath },
    ref
  ) => {
    const [projects, setProjects] = useState([]);

    const projectsRef = collection(db, ...projectCollectionPath.split("/"));

    const [creating, setCreating] = useState(false);
    const [newProjectName, setNewProjectName] = useState("");

    const handleCreateProject = async () => {
      if (!newProjectName.trim()) return;

      try {
        // Use the same path as projectsRef for consistency
        await addDoc(projectsRef, {
          name: newProjectName.trim(),
          createdAt: new Date(),
        });

        setNewProjectName("");
        setCreating(false);
        loadProjects(); // Refresh project list after creation
      } catch (error) {
        console.error("Error adding project:", error);
      }
    };

    // Function to load projects from Firestore once
    const loadProjects = async () => {
      try {
        const snapshot = await getDocs(projectsRef);
        const projList = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        if (onProjectsLoad) {
          onProjectsLoad(projList); // update Dashboard’s project state
        }
        setProjects(projList);
      } catch (error) {
        console.error("Error loading projects:", error);
      }
    };

    useEffect(() => {
      loadProjects(); // fetch once on mount
    }, []);

    // Expose loadProjects method to parent
    useImperativeHandle(ref, () => ({
      loadProjects,
    }));

    return (
      <div className="w-64 bg-[1e272eff] text-white border-r border-gray-600 h-screen p-4 flex flex-col justify-between">
        {/* Top Section */}
        <div>
          <h1 className="text-2xl font-bold  mt-5">FocusBoard</h1>

          <div className="mt-9 flex justify-between">
            <div
              className={`mb-4 ml-2 rounded hover:text-gray-300 cursor-pointer font-semibold hover:font-bold ${
                activeProjectId === "all" ? "bg-[1e272e]" : ""
              }`}
              onClick={() => onProjectSelect("all")}
            >
              Dashboard
            </div>
            {!creating ? (
              <div
                className="flex items-center gap-2 text-green-400 hover:fill-green-900 cursor-pointer mb-4"
                onClick={() => setCreating(true)}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width={22}
                  height={22}
                  viewBox="0 0 24 24"
                >
                  <path
                    fill="green"
                    d="M11 11V7h2v4h4v2h-4v4h-2v-4H7v-2zm1 11C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10s-4.477 10-10 10m0-2a8 8 0 1 0 0-16a8 8 0 0 0 0 16"
                  ></path>
                </svg>
              </div>
            ) : (
              <div className="mb-1">
                <input
                  type="text"
                  placeholder="Project name"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  className="w-full block px-1 ml-3 rounded border border-black focus:outline-none"
                />
                <div className="flex justify-end mt-1 gap-3">
                  <button
                    onClick={handleCreateProject}
                    className="text-green-400 text-sm font-bold  hover:text-green-700 cursor-pointer"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="28"
                      height="28"
                      viewBox="0 0 24 24"
                    >
                      <path
                        fill="currentColor"
                        d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10s10-4.5 10-10S17.5 2 12 2m0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8s8 3.59 8 8s-3.59 8-8 8m4.59-12.42L10 14.17l-2.59-2.58L6 13l4 4l8-8z"
                      />
                    </svg>
                  </button>
                  <button
                    onClick={() => {
                      setCreating(false);
                      setNewProjectName("");
                    }}
                    className="text-red-400 text-sm font-bold  hover:text-red-700 cursor-pointer"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="28"
                      height="28"
                      viewBox="0 0 24 24"
                    >
                      <path
                        fill="currentColor"
                        d="M12 20c-4.41 0-8-3.59-8-8s3.59-8 8-8s8 3.59 8 8s-3.59 8-8 8m0-18C6.47 2 2 6.47 2 12s4.47 10 10 10s10-4.47 10-10S17.53 2 12 2m2.59 6L12 10.59L9.41 8L8 9.41L10.59 12L8 14.59L9.41 16L12 13.41L14.59 16L16 14.59L13.41 12L16 9.41z"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            )}
          </div>

          <hr className="border-gray-500 my-2" />

          <div className="space-y-2">
            {projects.map((project) => (
              <div
                key={project.id}
                className={`px-3 py-2 hover:text-gray-300 hover:font-semibold cursor-pointer ${
                  activeProjectId === project.id ? "font-semibold" : ""
                }`}
                onClick={() => onProjectSelect(project.id, project.name)}
              >
                {project.name}
              </div>
            ))}
          </div>
        </div>

        <div className="text-sm text-gray-400 mt-6">© 2025 FocusBoard</div>
      </div>
    );
  }
);

export default Sidebar;
