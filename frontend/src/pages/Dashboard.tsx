import React, { useState, useEffect } from 'react';
import { gql } from '@apollo/client';
import { useQuery, useMutation } from '@apollo/client/react';
import { Link } from 'react-router-dom';

export const GET_ORGS = gql`
  query GetOrgs {
    allOrganizations {
      id
      name
      slug
    }
  }
`;

export const GET_PROJECTS = gql`
  query GetProjects($orgSlug: String!) {
    allProjects(organizationSlug: $orgSlug) {
      id
      name
      description
      status
      dueDate
    }
  }
`;

export const CREATE_PROJECT = gql`
  mutation CreateProject($orgSlug: String!, $name: String!, $description: String) {
    createProject(organizationSlug: $orgSlug, name: $name, description: $description) {
      project {
        id
        name
      }
    }
  }
`;

export const CREATE_ORG = gql`
  mutation CreateOrg($name: String!, $slug: String!, $email: String!) {
    createOrganization(name: $name, slug: $slug, contactEmail: $email) {
      organization {
        id
        name
        slug
      }
    }
  }
`;

export default function Dashboard() {
    const { data: orgData, loading: orgLoading, error: orgError, refetch: refetchOrgs } = useQuery(GET_ORGS);
    const [selectedOrg, setSelectedOrg] = useState<string>('');
    const [showOrgModal, setShowOrgModal] = useState(false);
    const [showProjectModal, setShowProjectModal] = useState(false);

    // Create Org State
    const [newOrgName, setNewOrgName] = useState('');
    const [newOrgSlug, setNewOrgSlug] = useState('');
    const [createOrg] = useMutation(CREATE_ORG);

    useEffect(() => {
        if (orgData?.allOrganizations?.length > 0 && !selectedOrg) {
            setSelectedOrg(orgData.allOrganizations[0].slug);
        }
    }, [orgData, selectedOrg]);

    const { data: projectData, loading: projLoading, error: projError, refetch: refetchProjects } = useQuery(GET_PROJECTS, {
        variables: { orgSlug: selectedOrg },
        skip: !selectedOrg
    });

    const [createProject] = useMutation(CREATE_PROJECT);
    const [newProjectName, setNewProjectName] = useState('');
    const [newProjectDesc, setNewProjectDesc] = useState('');

    const handleCreateProject = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newProjectName || !selectedOrg) return;
        await createProject({
            variables: {
                orgSlug: selectedOrg,
                name: newProjectName,
                description: newProjectDesc || "No description provided."
            }
        });
        setNewProjectName('');
        setNewProjectDesc('');
        setShowProjectModal(false);
        refetchProjects();
    };

    const handleCreateOrg = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newOrgName || !newOrgSlug) return;
        try {
            await createOrg({
                variables: {
                    name: newOrgName,
                    slug: newOrgSlug,
                    email: "test@example.com"
                }
            });
            setNewOrgName('');
            setNewOrgSlug('');
            setShowOrgModal(false);
            refetchOrgs();
        } catch (err) {
            console.error(err);
            alert('Error creating org');
        }
    };

    if (orgLoading) return <div className="min-h-screen flex items-center justify-center bg-gray-50 text-indigo-600 font-medium tracking-wide">Loading Workspace...</div>;
    if (orgError) return <div className="min-h-screen flex items-center justify-center bg-gray-50 text-red-600 font-medium tracking-wide">Error loading organizations: {orgError.message}</div>;

    return (
        <div className="min-h-screen bg-gray-50 text-slate-800 font-sans">
            {/* Header */}
            <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-sm">P</div>
                        <h1 className="text-xl font-bold text-gray-900 tracking-tight">ProjectOS</h1>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="relative">
                            <select
                                className="appearance-none bg-gray-100 border border-gray-200 text-gray-700 py-2 pl-4 pr-10 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all cursor-pointer hover:bg-gray-200"
                                value={selectedOrg}
                                onChange={e => setSelectedOrg(e.target.value)}
                                disabled={orgData?.allOrganizations?.length === 0}
                            >
                                {orgData?.allOrganizations?.length === 0 && <option value="">No Organizations</option>}
                                {orgData?.allOrganizations?.map((org: any) => (
                                    <option key={org.id} value={org.slug}>{org.name}</option>
                                ))}
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
                                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" /></svg>
                            </div>
                        </div>
                        <button
                            onClick={() => setShowOrgModal(true)}
                            className="text-sm font-medium text-indigo-600 hover:text-indigo-800 transition-colors"
                        >
                            + New Org
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                {/* Actions Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-10 gap-4">
                    <div>
                        <h2 className="text-3xl font-bold text-gray-900">Projects</h2>
                        <p className="text-gray-500 mt-1">Manage your team's work across different projects.</p>
                    </div>
                    {selectedOrg && (
                        <button
                            onClick={() => setShowProjectModal(true)}
                            className="inline-flex items-center justify-center px-5 py-3 border border-transparent text-base font-medium rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all transform hover:-translate-y-0.5"
                        >
                            + Create New Project
                        </button>
                    )}
                </div>

                {/* Project Grid */}
                {!selectedOrg ? (
                    <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
                        <h3 className="text-lg font-medium text-gray-900">No Organization Selected</h3>
                        <p className="text-gray-500 mt-1">Please select or create an organization to view projects.</p>
                        <button onClick={() => setShowOrgModal(true)} className="mt-4 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">Create Organization</button>
                    </div>
                ) : projLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="h-48 bg-gray-200 rounded-xl"></div>
                        ))}
                    </div>
                ) : projError ? (
                    <div className="text-center py-20 bg-red-50 rounded-2xl border border-red-200">
                        <h3 className="text-lg font-medium text-red-900">Error Loading Projects</h3>
                        <p className="text-red-500 mt-1">{projError.message}</p>
                    </div>
                ) : projectData?.allProjects?.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
                        <div className="mx-auto h-12 w-12 text-gray-400">
                            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                        </div>
                        <h3 className="mt-2 text-sm font-medium text-gray-900">No projects</h3>
                        <p className="mt-1 text-sm text-gray-500">Get started by creating a new project.</p>
                        <div className="mt-6">
                            <button
                                onClick={() => setShowProjectModal(true)}
                                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            >
                                Create Project
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {projectData.allProjects.map((proj: any) => (
                            <Link
                                key={proj.id}
                                to={`/projects/${proj.id}`}
                                className="group block bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-200"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <h5 className="text-xl font-bold text-gray-900 group-hover:text-indigo-600 transition-colors truncate pr-4">{proj.name}</h5>
                                    <span className={`px-2.5 py-0.5 text-xs font-medium rounded-full ${proj.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' :
                                        proj.status === 'COMPLETED' ? 'bg-blue-100 text-blue-800' :
                                            'bg-gray-100 text-gray-800'
                                        }`}>
                                        {proj.status}
                                    </span>
                                </div>
                                <p className="text-gray-500 text-sm mb-6 line-clamp-2 h-10">{proj.description}</p>
                                <div className="flex items-center justify-between pt-4 border-t border-gray-50">
                                    <div className="flex items-center text-xs text-gray-400 font-medium">
                                        <svg className="mr-1.5 h-4 w-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                                        {proj.dueDate || 'No Deadline'}
                                    </div>
                                    <span className="text-indigo-600 font-medium text-sm group-hover:translate-x-1 transition-transform">View &rarr;</span>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </main>

            {/* Create Project Modal */}
            {showProjectModal && (
                <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
                    <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setShowProjectModal(false)}></div>
                        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
                        <div className="inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                            <form onSubmit={handleCreateProject}>
                                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                                    <div className="sm:flex sm:items-start">
                                        <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                                            <h3 className="text-xl leading-6 font-bold text-gray-900" id="modal-title">Create New Project</h3>
                                            <div className="mt-4 space-y-4">
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700">Project Name</label>
                                                    <input
                                                        type="text"
                                                        required
                                                        className="mt-1 block w-full border border-gray-300 rounded-lg shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                                        placeholder="e.g. Website Redesign"
                                                        value={newProjectName}
                                                        onChange={e => setNewProjectName(e.target.value)}
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700">Description</label>
                                                    <textarea
                                                        rows={3}
                                                        className="mt-1 block w-full border border-gray-300 rounded-lg shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                                        placeholder="Brief details about the project..."
                                                        value={newProjectDesc}
                                                        onChange={e => setNewProjectDesc(e.target.value)}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                                    <button type="submit" className="w-full inline-flex justify-center rounded-xl border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:ml-3 sm:w-auto sm:text-sm">
                                        Create Project
                                    </button>
                                    <button type="button" onClick={() => setShowProjectModal(false)} className="mt-3 w-full inline-flex justify-center rounded-xl border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm">
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Create Org Modal */}
            {showOrgModal && (
                <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true">
                    <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setShowOrgModal(false)}></div>
                        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
                        <div className="inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                            <form onSubmit={handleCreateOrg}>
                                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                                    <h3 className="text-xl leading-6 font-bold text-gray-900 mb-4">New Organization</h3>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700">Organization Name</label>
                                            <input
                                                type="text"
                                                required
                                                className="mt-1 block w-full border border-gray-300 rounded-lg shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                                placeholder="My Company"
                                                value={newOrgName}
                                                onChange={e => { setNewOrgName(e.target.value); setNewOrgSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')); }}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700">Slug (URL Friendly)</label>
                                            <input
                                                type="text"
                                                readOnly
                                                className="mt-1 block w-full border border-gray-300 rounded-lg shadow-sm py-2 px-3 bg-gray-100 text-gray-500 sm:text-sm"
                                                value={newOrgSlug}
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                                    <button type="submit" className="w-full inline-flex justify-center rounded-xl border border-transparent shadow-sm px-4 py-2 bg-green-600 text-base font-medium text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 sm:ml-3 sm:w-auto sm:text-sm">
                                        Create Organization
                                    </button>
                                    <button type="button" onClick={() => setShowOrgModal(false)} className="mt-3 w-full inline-flex justify-center rounded-xl border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm">
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
