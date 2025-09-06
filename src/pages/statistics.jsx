import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { query, collection, where, orderBy, getDocs } from "firebase/firestore";
import { format, subDays, isSameDay, set } from "date-fns";
import { db } from "../firebase/firebaseConfig";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

function Statistics() {
  const navigate = useNavigate();
  const [chartData, setChartData] = useState([]);

  const [todoCount, setTodoCount] = useState();
  const [inProgressCount, setInProgressCount] = useState();
  const [doneCount, setDoneCount] = useState();
  const [allTasks, setAllTasks] = useState(0);
  const [failedCount, setfailedCount] = useState(0);

  const handleNoteBookClick = () => {
    navigate("/notebook");
  };
  const handleDashboardClick = () => {
    navigate("/dashboard");
  };

  useEffect(() => {
    const fetchChartData = async () => {
      try {
        const today = new Date();
        const sevenDaysAgo = subDays(today, 6);

        // Create the query with proper index requirements
        const q = query(
          collection(db, "tasks"),
          where("status", "==", "Done"),
          where("completedAt", ">=", sevenDaysAgo),
          orderBy("completedAt", "asc") // explicitly specify the order
        );

        const snapshot = await getDocs(q);
        const completedTasks = snapshot.docs.map((doc) => doc.data());
        setDoneCount(completedTasks.length);

        {
          /*Number of todo tasks*/
        }
        // Create the query with proper index requirements
        const todoQuery = query(
          collection(db, "tasks"),
          where("status", "==", "To Do")
        );

        const todoSnapshot = await getDocs(todoQuery);
        const todoTasks = todoSnapshot.docs.map((doc) => doc.data());
        setTodoCount(todoTasks.length);

        {
          /*Number of todo tasks*/
        }
        // Create the query with proper index requirements
        const progressQuery = query(
          collection(db, "tasks"),
          where("status", "==", "In Progress")
        );

        const progressSnapshot = await getDocs(progressQuery);
        const progressTasks = progressSnapshot.docs.map((doc) => doc.data());
        setInProgressCount(progressTasks.length);

        //all tasks
        const allTasksArray = [
          ...completedTasks,
          ...todoTasks,
          ...progressTasks,
        ];
        setAllTasks(allTasksArray.length);

        let failed = 0;

        allTasksArray.forEach((task) => {
          // Handle Firestore Timestamp properly
          const checkdueDate = task.dueDate?.toDate ? task.dueDate.toDate() : task.dueDate;
          const today = new Date();

          if (checkdueDate && new Date(checkdueDate) < today && task.status !== "Done") {
            failed += 1;
            setfailedCount(failed);
          }

          console.log('Task due date check:', {
            taskDueDate: checkdueDate,
            isBeforeToday: checkdueDate && new Date(checkdueDate) < today,
            status: task.status,
            isFailed: checkdueDate && new Date(checkdueDate) < today && task.status !== "Done"
          });
        });

        // Initialize 7-day data
        const data = [];
        for (let i = 6; i >= 0; i--) {
          const date = subDays(today, i);
          data.push({
            date: format(date, "EEE"),
            completed: 0,
          });
        }

        // Count completed tasks per day
        completedTasks.forEach((task) => {
          const taskDate =
            task.completedAt instanceof Date
              ? task.completedAt
              : task.completedAt?.toDate?.();

          if (!taskDate) return;

          data.forEach((day, index) => {
            const currentDay = subDays(today, 6 - index);
            if (isSameDay(currentDay, taskDate)) {
              day.completed += 1;
            }
          });
        });

        setChartData(data);
      } catch (error) {
        console.error("Error fetching chart data:", error);
      }
    };

    fetchChartData();
  }, []);

  return (
    <div className="flex h-screen">
      {/* Left Sidebar */}
      <div className="navbar">
        <aside className="w-[70px] h-screen bg-[#1e272eff] text-white flex flex-col justify-between px-5 py-6 shadow-sm font-inter border-r border-gray-600 overflow-y-auto">
          {/* Logo */}
          <div>
            <nav className="space-y-1 text-sm">
              {/* Dashboard Button */}
              <div
                onClick={() => handleDashboardClick()}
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
                      d="M5 21q-.825 0-1.412-.587T3 19V5q0-.825.588-1.412T5 3h4q.825 0 1.413.588T11 5v14q0 .825-.587 1.413T9 21zm10 0q-.825 0-1.412-.587T13 19v-5q0-.825.588-1.412T15 12h4q.825 0 1.413.588T21 14v5q0 .825-.587 1.413T19 21zm0-11q-.825 0-1.412-.587T13 8V5q0-.825.588-1.412T15 3h4q.825 0 1.413.588T21 5v3q0 .825-.587 1.413T19 10z"
                    />
                  </svg>
                </span>
              </div>
              {/* Statistics Button - Active */}
              <div className="flex items-center gap-3 px-1 py-2 rounded-lg cursor-pointer transition-all duration-200 group bg-gray-800">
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
              {/*Notebook button */}
              <div 
              className="flex items-center gap-3 px-1 py-2 rounded-lg cursor-pointer transition-all duration-200 group bg-gray-800"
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

      {/* Middle Menubar */}
      <div className="w-[300px] h-screen bg-[#1e272eff] text-white px-6 py-8 ">
        <h1 className="text-2xl text-white font-bold mb-13 ml-2">FocusBoard</h1>
        <p className="text-white mb-6 ml-2 text-semibold text-lg">Stats</p>

        {/* Stats Section */}
        <div className="flex flex-col gap-10">
          <div className="space-y-4 mr-5 ">
            {/* To do task count */}
            <div className="bg-[#064740ff] border border-gray-800 p-4 rounded-xl shadow-md shadow-sm hover:shadow-xl hover:scale-[1.01] transition-all duration-200">
              <p className="text-white font-bold text-sm mb-1">To Do</p>
              <p className="text-xl text-white font-semibold">{todoCount}</p>
            </div>
            {/* in progress task count */}
            <div className="bg-[#064740ff] border border-gray-800 p-4 rounded-xl shadow-md shadow-sm hover:shadow-xl hover:scale-[1.01] transition-all duration-200">
              <p className="text-white text-sm mb-1 font-bold">
                In Progress
              </p>
              <p className="text-xl text-white font-semibold">{inProgressCount}</p>
            </div>
            {/* Done task count */}
            <div className="bg-[#064740ff] border border-gray-800 p-4 rounded-xl shadow-md shadow-sm hover:shadow-xl hover:scale-[1.01] transition-all duration-200">
              <p className="text-white text-sm mb-1 font-bold">Completed</p>
              <p className="text-xl text-white font-semibold">{doneCount}</p>
            </div>
          </div>
          <div className="space-y-4">
            <div className="bg-[#064740ff] border border-gray-800 p-4 rounded-xl shadow-md shadow-sm hover:shadow-xl hover:scale-[1.01] transition-all duration-200 ">
              <p className="text-white text-sm mb-1 font-bold">
                Number of Tasks Created
              </p>
              <p className="text-xl text-white font-semibold">{allTasks}</p>
            </div>
            <div className="bg-[#064740ff] border-gray-800 p-4 rounded-xl shadow-md shadow-sm hover:shadow-xl hover:scale-[1.01] transition-all duration-200">
              <p className="text-white text-sm mb-1 font-bold">
                Number of Tasks Overdue
              </p>
              <p className="text-xl text-white font-semibold">{failedCount}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}

      <div className="flex-1 bg-[#1e272eff] p-8 overflow-y-auto">
        <div className="space-y-2 mb-8">
          <h2 className="text-3xl font-semibold text-white">Statistics</h2>
          <div className="flex items-center gap-2">
            <p className="text-medium text-white font-semibold">
              Track your progress. Master your productivity
            </p>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
            >
              <path
                fill="white"
                d="M6 14q0 1.3.525 2.463t1.5 2.037Q8 18.375 8 18.275v-.225q0-.8.3-1.5t.875-1.275L12 12.5l2.825 2.775q.575.575.875 1.275t.3 1.5v.225q0 .1-.025.225q.975-.875 1.5-2.037T18 14q0-1.25-.462-2.363T16.2 9.65q-.5.325-1.05.488t-1.125.162q-1.55 0-2.688-1.025T10.026 6.75Q9.05 7.575 8.3 8.463t-1.263 1.8t-.774 1.862T6 14m6 1.3l-1.425 1.4q-.275.275-.425.625t-.15.725q0 .8.587 1.375T12 20t1.412-.575T14 18.05q0-.4-.15-.737t-.425-.613zM12 3v3.3q0 .85.588 1.425t1.437.575q.45 0 .838-.187t.687-.563L16 7q1.85 1.05 2.925 2.925T20 14q0 3.35-2.325 5.675T12 22t-5.675-2.325T4 14q0-3.225 2.162-6.125T12 3"
              />
            </svg>
          </div>
        </div>
        <div className="flex-1 p-8">
          {/* Chart Section */}
          <div className="border-2 border-dashed border-gray-500 bg-transparent rounded-xl p-6 rounded-xl flex-1">
            <h3 className="text-lg text-white font-semibold mb-4">
              Task Completion Trend{" "}
              <span className="text-white text-sm ml-5">
                Over the last 7 days
              </span>
            </h3>
            <div className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#888888ff" />
                  <XAxis dataKey="date" stroke="#ccccccff" fontSize={12} />
                  <YAxis stroke="#4B5563" fontSize={12} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#064740ff",
                      border: "2px solid #00490dff",
                      borderRadius: "0.5rem",
                    }}
                    labelStyle={{ color: "#ffffffff" }}
                  />
                  <Line
                    type="monotone"
                    dataKey="completed"
                    stroke="#b7b7b7ff"
                    strokeWidth={1}
                    dot={{ fill: "#d0d0d0ff", strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, fill: "#2b2b2bff" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Statistics;
