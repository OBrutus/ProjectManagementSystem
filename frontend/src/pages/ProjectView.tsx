import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { gql } from '@apollo/client';
import { useQuery, useMutation } from '@apollo/client/react';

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

const STATUS_LABELS: Record<string, string> = {
    'TODO': 'To Do',
    'IN_PROGRESS': 'In Progress',
    'DONE': 'Done'
};

const STATUS_COLORS: Record<string, string> = {
    'TODO': 'bg-gray-100 border-gray-200 text-gray-700',
    'IN_PROGRESS': 'bg-blue-50 border-blue-100 text-blue-700',
    'DONE': 'bg-emerald-50 border-emerald-100 text-emerald-700'
};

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
        refetch();
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center bg-gray-50 text-indigo-600 font-medium tracking-wide">Loading Project...</div>;
    if (error) return <div className="min-h-screen flex items-center justify-center bg-gray-50 text-red-600 font-medium tracking-wide">Error loading project</div>;

    const project = data?.projectById;
    const tasks = data?.allTasks || [];

    const columns = ['TODO', 'IN_PROGRESS', 'DONE'];

    return (
        <div className="min-h-screen bg-gray-50 text-slate-800 font-sans flex flex-col">
            {/* Header */}
            <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link to="/" className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 transition-colors">
                            <span className="sr-only">Back</span>
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                        </Link>
                        <h1 className="text-xl font-bold text-gray-900 tracking-tight">{project.name}</h1>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                            {project.status}
                        </span>
                    </div>
                </div>
            </header>

            <main className="flex-1 overflow-x-auto p-6">
                <div className="max-w-7xl mx-auto h-full">
                    <p className="text-gray-500 mb-8 max-w-3xl">{project.description}</p>

                    <div className="flex flex-col md:flex-row gap-6 h-full items-start">
                        {columns.map(status => (
                            <div key={status} className="w-full md:w-80 flex-shrink-0 flex flex-col max-h-[calc(100vh-12rem)] bg-gray-100 rounded-xl border border-gray-200/60 shadow-inner">
                                {/* Column Header */}
                                <div className="p-4 flex items-center justify-between">
                                    <h3 className={`font-semibold text-sm ${STATUS_COLORS[status] ? STATUS_COLORS[status].split(' ')[2] : 'text-gray-700'}`}>
                                        {STATUS_LABELS[status]}
                                    </h3>
                                    <span className="bg-white/50 px-2 py-0.5 rounded-md text-xs font-medium text-gray-500 shadow-sm border border-black/5">
                                        {tasks.filter((t: any) => t.status === status).length}
                                    </span>
                                </div>

                                {/* Task List */}
                                <div className="p-3 flex-1 overflow-y-auto space-y-3 min-h-[100px]">
                                    {tasks.filter((t: any) => t.status === status).map((task: any) => (
                                        <div key={task.id} className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 hover:shadow-md hover:border-indigo-200 transition-all group">
                                            <h4 className="font-medium text-gray-900 mb-1 leading-snug">{task.title}</h4>
                                            {task.description && (
                                                <p className="text-sm text-gray-500 mb-3 line-clamp-2">{task.description}</p>
                                            )}

                                            <div className="flex justify-between items-center pt-2 mt-2 border-t border-gray-50">
                                                <div className="flex items-center">
                                                    <div className="w-5 h-5 rounded-full bg-gradient-to-br from-indigo-400 to-purple-400 flex items-center justify-center text-[8px] text-white font-bold">
                                                        {task.assigneeEmail ? task.assigneeEmail[0].toUpperCase() : '?'}
                                                    </div>
                                                </div>

                                                {/* Task Actions */}
                                                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    {status !== 'TODO' && (
                                                        <button
                                                            onClick={() => handleStatusChange(task.id, status === 'DONE' ? 'IN_PROGRESS' : 'TODO')}
                                                            className="p-1 hover:bg-gray-100 rounded text-gray-400 hover:text-gray-600"
                                                            title="Move Backward"
                                                        >
                                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                                                        </button>
                                                    )}
                                                    {status !== 'DONE' && (
                                                        <button
                                                            onClick={() => handleStatusChange(task.id, status === 'TODO' ? 'IN_PROGRESS' : 'DONE')}
                                                            className="p-1 hover:bg-indigo-50 rounded text-indigo-400 hover:text-indigo-600"
                                                            title="Move Forward"
                                                        >
                                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Add Task Input */}
                                <div className="p-3">
                                    {addingToStatus === status ? (
                                        <form onSubmit={(e) => handleCreateTask(e, status)} className="bg-white p-3 rounded-lg shadow-lg border border-indigo-100 ring-2 ring-indigo-500 ring-opacity-20 animate-in fade-in zoom-in duration-200">
                                            <textarea
                                                autoFocus
                                                rows={2}
                                                className="w-full text-sm border-0 focus:ring-0 p-0 resize-none placeholder-gray-400"
                                                placeholder="What needs to be done?"
                                                value={newTaskTitle}
                                                onChange={e => setNewTaskTitle(e.target.value)}
                                                onKeyDown={e => {
                                                    if (e.key === 'Enter' && !e.shiftKey) {
                                                        e.preventDefault();
                                                        handleCreateTask(e, status);
                                                    }
                                                }}
                                            />
                                            <div className="flex justify-end gap-2 mt-2 pt-2 border-t border-gray-100">
                                                <button type="button" onClick={() => setAddingToStatus(null)} className="text-xs text-gray-500 hover:text-gray-700 px-2 py-1">Cancel</button>
                                                <button type="submit" className="text-xs bg-indigo-600 text-white px-3 py-1 rounded-md hover:bg-indigo-700 font-medium">Add</button>
                                            </div>
                                        </form>
                                    ) : (
                                        <button
                                            onClick={() => { setAddingToStatus(status); setNewTaskTitle(''); }}
                                            className="w-full py-2 flex items-center justify-center gap-2 text-gray-500 hover:text-gray-700 hover:bg-gray-200/50 rounded-lg transition-all text-sm font-medium"
                                        >
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                                            Add Task
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </main>
        </div>
    );
}
