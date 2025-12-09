import { useState } from "react";
import { TaskForm } from "./components/TaskForm";
import { Task, CreateTaskInput } from "./types/task";
import taskService from "./services/taskService";

function App() {
  const [createdTask, setCreatedTask] = useState<Task | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (data: CreateTaskInput) => {
    setIsSubmitting(true);
    setError(null);

    try {
      const task = await taskService.createTask(data);
      setCreatedTask(task);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to create task");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Task Manager
            </h1>
            <p className="text-gray-600">Create and organize your tasks</p>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-8 mb-6">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">Create New Task</h2>
            <TaskForm onSubmit={handleSubmit} isSubmitting={isSubmitting} />
          </div>
          {createdTask && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center">
                  <svg className="h-6 w-6 text-green-600 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <h3 className="text-lg font-semibold text-green-900">
                    Task Created Successfully!
                  </h3>
                </div>
                <button onClick={() => setCreatedTask(null)} className="text-green-600 hover:text-green-800">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="bg-white rounded-md p-4 border border-green-100">
                <h4 className="text-lg font-semibold text-gray-900 mb-2">{createdTask.title}</h4>
                {createdTask.description && <p className="text-sm text-gray-600 mb-2">{createdTask.description}</p>}
                <p className="text-sm text-gray-600">Status: <span className="font-medium">{createdTask.status}</span></p>
                <p className="text-sm text-gray-600">Due: {new Date(createdTask.dueDate).toLocaleString()}</p>
                <p className="text-xs text-gray-500 mt-2">ID: {createdTask.id}</p>
              </div>
            </div>
          )}
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start">
                <svg className="h-5 w-5 text-red-400 mt-0.5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <h3 className="text-sm font-medium text-red-800">Error</h3>
                  <p className="text-sm text-red-700 mt-1">{error}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;