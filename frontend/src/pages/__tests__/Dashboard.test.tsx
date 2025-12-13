import { render, screen, waitFor } from '@testing-library/react';
import { MockedProvider } from '@apollo/client/testing/react';
import { BrowserRouter } from 'react-router-dom';
import Dashboard, { GET_ORGS, GET_PROJECTS } from '../../pages/Dashboard';
import { describe, it, expect } from 'vitest';

const mocks = [
    {
        request: {
            query: GET_ORGS,
        },
        result: {
            data: {
                allOrganizations: [
                    { id: '1', name: 'Test Org', slug: 'test-org', __typename: 'OrganizationType' },
                ],
            },
        },
    },
    {
        request: {
            query: GET_PROJECTS,
            variables: { orgSlug: 'test-org' },
        },
        result: {
            data: {
                allProjects: [
                    {
                        id: '101',
                        name: 'Project Alpha',
                        description: 'A test project',
                        status: 'ACTIVE',
                        dueDate: '2025-01-01',
                        __typename: 'ProjectType'
                    },
                ],
            },
        },
    },
];

describe('Dashboard Component', () => {
    it('renders loading state initially', () => {
        render(
            <MockedProvider mocks={mocks}>
                <BrowserRouter>
                    <Dashboard />
                </BrowserRouter>
            </MockedProvider>
        );
        expect(screen.getByText(/Loading Workspace/i)).toBeInTheDocument();
    });

    it('renders organizations and projects after loading', async () => {
        render(
            <MockedProvider mocks={mocks}>
                <BrowserRouter>
                    <Dashboard />
                </BrowserRouter>
            </MockedProvider>
        );

        // Wait for orgs to load
        await waitFor(() => {
            expect(screen.getByText('Test Org')).toBeInTheDocument();
        });

        // Wait for projects to load (triggered by selecting org automatically)
        await waitFor(() => {
            expect(screen.getByText('Project Alpha')).toBeInTheDocument();
            expect(screen.getByText('A test project')).toBeInTheDocument();
        });
    });
});
