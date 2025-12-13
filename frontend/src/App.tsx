import React from 'react';
import { ApolloClient, InMemoryCache, ApolloProvider } from '@apollo/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import ProjectView from './pages/ProjectView';

const client = new ApolloClient({
  uri: 'http://localhost:8000/graphql',
  cache: new InMemoryCache({
    typePolicies: {
      Query: {
        fields: {
          allProjects: {
            merge(existing, incoming) {
              return incoming;
            },
          },
          allTasks: {
            merge(existing, incoming) {
              return incoming;
            }
          }
        }
      }
    }
  }),
});

function App() {
  return (
    <ApolloProvider client={client}>
      <BrowserRouter>
        <div className="min-h-screen bg-gray-100 text-gray-900 font-sans">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/projects/:slug" element={<ProjectView />} />
          </Routes>
        </div>
      </BrowserRouter>
    </ApolloProvider>
  );
}

export default App;
