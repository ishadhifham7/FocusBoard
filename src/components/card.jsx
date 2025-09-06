import React from 'react';

export default function Card({ title, description, dueDate, priority }) {
  return (
    <div className="bg-[#064740ff] border border-gray-600 rounded-lg p-3 mb-2 text-sm shadow-sm hover:shadow-xl hover:scale-[1.01] transition-all duration-200 hover:cursor-pointer">
      <h3 className="font-semibold text-xl text-gray-200 mt-1 ml-1 mb-1">{title}</h3>
      <p className="text-sm text-gray-200 mt-4 ml-1 mb-1">{description}</p>
      <div className="flex justify-between items-center text-[13px] text-gray-500 mt-3 mb-1 ml-1">
        <span
          className={` text-[13px] text-black font-medium mr-1 rounded-full px-2 ${
            priority === 'High'
              ? 'text-red-500' && 'bg-[#ff0000ff]'
              : priority === 'Medium'
              ? 'text-yellow-500' && 'bg-[#b9bc00ff]'
              : 'text-green-500' && 'bg-[#0c8e00ff]'
          }`}
          >
            {dueDate}
        </span>
        <span
          className={` text-[13px] font-medium mr-1 ${
            priority === 'High'
              ? 'text-[#ff4d00ff]'
              : priority === 'Medium'
              ? 'text-[#b9bc00ff]'
              : 'text-[#15ff00ff]'
          }`}
        >
          {priority}
        </span>
      </div>
    </div>
  );
}
