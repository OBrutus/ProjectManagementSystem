import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, gql } from '@apollo/client';
import { Link } from 'react-router-dom';

const GET_ORGS = gql`
  query GetOrgs {
    allOrganizations {
      id
      name
      slug
    }
  }
`;

const GET_PROJECTS = gql`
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

const CREATE_PROJECT = gql`
  mutation CreateProject($orgSlug: String!, $name: String!, $description: String) {
    createProject(organizationSlug: $orgSlug, name: $name, description: $description) {
      project {
        id
        name
      }
    }
  }
`;

const CREATE_ORG = gql`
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
    const { data: orgData, loading: orgLoading, refetch: refetchOrgs } = useQuery(GET_ORGS);
    const [selectedOrg, setSelectedOrg] = useState<string>('');

    // Create Org State
    const [newOrgName, setNewOrgName] = useState('');
    const [newOrgSlug, setNewOrgSlug] = useState('');
    const [createOrg] = useMutation(CREATE_ORG);

    useEffect(() => {
        if (orgData?.allOrganizations?.length > 0 && !selectedOrg) {
            setSelectedOrg(orgData.allOrganizations[0].slug);
        }
    }, [orgData, selectedOrg]);

    const { data: projectData, loading: projLoading, refetch: refetchProjects } = useQuery(GET_PROJECTS, {
        variables: { orgSlug: selectedOrg },
        skip: !selectedOrg
    });

    const [createProject] = useMutation(CREATE_PROJECT);
    const [newProjectName, setNewProjectName] = useState('');

    const handleCreateProject = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newProjectName || !selectedOrg) return;
        await createProject({
            variables: {
                orgSlug: selectedOrg,
                name: newProjectName,
                description: "Created via Dashboard"
            }
        });
        setNewProjectName('');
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
            refetchOrgs();
        } catch (err) {
            console.error(err);
            alert('Error creating org');
        }
    };

    if (orgLoading) return <div className="p-10 text-center">Loading Organizations...</div>;

    return (
        <div className="container mx-auto p-6 max-w-6xl">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-gray-800">Project Dashboard</h1>
                {orgData?.allOrganizations?.length === 0 && (
                    <span className="text-sm text-yellow-600 bg-yellow-100 px-3 py-1 rounded-full">No Organizations Found</span>
                )}
            </div>

            {/* Org Selection or Creation */}
            <div className="mb-8 p-4 bg-white rounded-lg shadow-sm border border-gray-200">
                <div className="flex flex-col md:flex-row gap-4 items-end">
                    <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Select Organization</label>
                        <select
                            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            value={selectedOrg}
                            onChange={e => setSelectedOrg(e.target.value)}
                            disabled={orgData?.allOrganizations?.length === 0}
                        >
                            {orgData?.allOrganizations?.length === 0 && <option value="">No Organizations</option>}
                            {orgData?.allOrganizations.map((org: any) => (
                                <option key={org.id} value={org.slug}>{org.name}</option>
                            ))}
                        </select>
                    </div>

                    {/* Simple Org Create Form inline */}
                    <form onSubmit={handleCreateOrg} className="flex gap-2 items-end flex-1 border-l pl-4 border-gray-100">
                        <div className="flex-1">
                            <label className="block text-xs font-medium text-gray-500 mb-1">New Org Name</label>
                            <input
                                type="text"
                                placeholder="Company Inc."
                                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                                value={newOrgName}
                                onChange={e => { setNewOrgName(e.target.value); setNewOrgSlug(e.target.value.toLowerCase().replace(/\s+/g, '-')); }}
                            />
                        </div>
                        <div className="flex-1">
                            <label className="block text-xs font-medium text-gray-500 mb-1">Slug</label>
                            <input
                                type="text"
                                placeholder="company-inc"
                                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-gray-50"
                                value={newOrgSlug}
                                readOnly
                            />
                        </div>
                        <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 text-sm whitespace-nowrap">
                            Create Org
                        </button>
                    </form>
                </div>
            </div>

            {selectedOrg && (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {/* Create Project Card */}
                        <div className="p-6 bg-indigo-50 rounded-xl border-2 border-indigo-100 border-dashed flex flex-col justify-center items-center hover:bg-indigo-100 transition-colors">
                            <h3 className="text-lg font-medium text-indigo-900 mb-4">Create New Project</h3>
                            <form onSubmit={handleCreateProject} className="w-full">
                                <input
                                    type="text"
                                    placeholder="Project Name"
                                    className="w-full mb-3 px-3 py-2 border border-indigo-200 rounded-md focus:ring-2 focus:ring-indigo-500 outline-none"
                                    value={newProjectName}
                                    onChange={e => setNewProjectName(e.target.value)}
                                />
                                <button type="submit" className="w-full bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 font-medium">
                                    Create Project
                                </button>
                            </form>
                        </div>

                        {projLoading ? (
                            <div className="col-span-2 flex items-center justify-center p-10 text-gray-500">Loading Projects...</div>
                        ) : (
                            projectData?.allProjects.map((proj: any) => (
                                <Link key={proj.id} to={`/projects/${proj.id}`} className="group block p-6 bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all hover:border-indigo-200">
                                    <div className="flex justify-between items-start mb-4">
                                        <h5 className="text-xl font-bold tracking-tight text-gray-900 group-hover:text-indigo-600 transition-colors">{proj.name}</h5>
                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${proj.status === 'ACTIVE' ? 'bg-green-100 text-green-800' :
                                                proj.status === 'COMPLETED' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
                                            }`}>
                                            {proj.status}
                                        </span>
                                    </div>
                                    <p className="font-normal text-gray-600 mb-4 line-clamp-2">{proj.description}</p>
                                    <div className="text-sm text-gray-400 flex items-center">
                                        <span className="mr-2">Due:</span>
                                        <span>{proj.dueDate || 'No due date'}</span>
                                    </div>
                                </Link>
                            ))
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
