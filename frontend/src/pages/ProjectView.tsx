import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, gql } from '@apollo/client';

const GET_PROJECT = gql`
  query GetProject($id: ID!) {
    projectById(id: $id) {
      id
      name
      description
      status
    }
    allTasks(projectId: $id) {
      id
      title
      description
      status
      assigneeEmail
    }
  }
`;

const CREATE_TASK = gql`
  mutation CreateTask($projectId: ID!, $title: String!, $status: String!) {
    createTask(projectId: $projectId, title: $title, status: $status) {
      task {
        id
        title
        status
      }
    }
  }
`;

const UPDATE_TASK = gql`
  mutation UpdateTask($taskId: ID!, $status: String!) {
    updateTask(taskId: $taskId, status: $status) {
      task {
        id
        status
      }
    }
  }
`;

export default function ProjectView() {
    const { slug } = useParams<{ slug: string }>(); // slug is actually ID in routing
    const { data, loading, error, refetch } = useQuery(GET_PROJECT, {
        variables: { id: slug }
    });

    const [createTask] = useMutation(CREATE_TASK);
    const [updateTask] = useMutation(UPDATE_TASK);
    const [newTaskTitle, setNewTaskTitle] = useState('');
    const [addingToStatus, setAddingToStatus] = useState<string | null>(null);

    const handleCreateTask = async (e: React.FormEvent, status: string) => {
        e.preventDefault();
        if (!newTaskTitle) return;
        await createTask({
            variables: {
                projectId: slug,
                title: newTaskTitle,
                status: status
            }
        });
        setNewTaskTitle('');
        setAddingToStatus(null);
        refetch();
    };

    const handleStatusChange = async (taskId: string, newStatus: string) => {
        await updateTask({
            variables: { taskId, status: newStatus }
        });
        refetch(); // or update cache
    };

    if (loading) return <div className="p-10 text-center">Loading Project...</div>;
    if (error) return <div className="p-10 text-red-600">Error loading project</div>;

    const project = data?.projectById;
    const tasks = data?.allTasks || [];

    const columns = ['TODO', 'IN_PROGRESS', 'DONE'];

    return (
        <div className="container mx-auto p-6 max-w-6xl h-screen flex flex-col">
            <div className="mb-6">
                <Link to="/" className="text-indigo-600 hover:text-indigo-800 mb-2 inline-block font-medium">← Back to Dashboard</Link>
                <h1 className="text-3xl font-bold text-gray-900">{project.name}</h1>
                <p className="text-gray-600 mt-1">{project.description}</p>
            </div>

            <div className="flex-1 overflow-x-auto">
                <div className="flex gap-6 h-full min-w-max pb-4">
                    {columns.map(status => (
                        <div key={status} className="w-80 bg-gray-50 rounded-xl border border-gray-200 flex flex-col max-h-full shadow-sm">
                            <div className="p-4 font-bold text-gray-700 border-b border-gray-200 flex justify-between items-center bg-gray-100 rounded-t-xl">
                                <span>{status.replace('_', ' ')}</span>
                                <span className="bg-white border px-2 py-0.5 rounded-full text-xs text-gray-600 shadow-sm">
                                    {tasks.filter((t: any) => t.status === status).length}
                                </span>
                            </div>

                            <div className="p-4 flex-1 overflow-y-auto space-y-3">
                                {tasks.filter((t: any) => t.status === status).map((task: any) => (
                                    <div key={task.id} className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 hover:shadow-md transition-shadow group">
                                        <h4 className="font-semibold text-gray-800 mb-2">{task.title}</h4>
                                        <p className="text-sm text-gray-600 truncate mb-3">{task.description}</p>
                                        <div className="mt-2 flex justify-between items-center text-xs">
                                            <span className="text-gray-400 italic">{task.assigneeEmail || 'Unassigned'}</span>
                                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                {status === 'IN_PROGRESS' && <button onClick={() => handleStatusChange(task.id, 'TODO')} className="px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded text-gray-600">Todo</button>}
                                                {status === 'TODO' && <button onClick={() => handleStatusChange(task.id, 'IN_PROGRESS')} className="px-2 py-1 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded">Start</button>}
                                                {status === 'IN_PROGRESS' && <button onClick={() => handleStatusChange(task.id, 'DONE')} className="px-2 py-1 bg-green-50 hover:bg-green-100 text-green-600 rounded">Done</button>}
                                                {status === 'DONE' && <button onClick={() => handleStatusChange(task.id, 'IN_PROGRESS')} className="px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded text-gray-600">Reopen</button>}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="p-3 border-t border-gray-200 bg-gray-50 rounded-b-xl">
                                {addingToStatus === status ? (
                                    <form onSubmit={(e) => handleCreateTask(e, status)} className="mt-1">
                                        <input
                                            autoFocus
                                            className="w-full px-3 py-2 border border-indigo-200 rounded mb-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                                            placeholder="Task title..."
                                            value={newTaskTitle}
                                            onChange={e => setNewTaskTitle(e.target.value)}
                                            onBlur={() => !newTaskTitle && setAddingToStatus(null)}
                                        />
                                        <div className="flex justify-end gap-2">
                                            <button type="button" onClick={() => setAddingToStatus(null)} className="text-xs text-gray-500 hover:text-gray-700">Cancel</button>
                                            <button type="submit" className="text-xs bg-indigo-600 text-white px-3 py-1 rounded hover:bg-indigo-700">Add</button>
                                        </div>
                                    </form>
                                ) : (
                                    <button
                                        onClick={() => { setAddingToStatus(status); setNewTaskTitle(''); }}
                                        className="w-full py-2 flex items-center justify-center text-gray-500 hover:text-indigo-600 hover:bg-white border border-transparent hover:border-indigo-100 rounded transition-all"
                                    >
                                        + Add Task
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
