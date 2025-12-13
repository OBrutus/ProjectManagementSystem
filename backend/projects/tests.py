from django.test import TestCase
from graphene_django.utils.testing import GraphQLTestCase
from .models import Organization, Project, Task
import json

class OrganizationModelTest(TestCase):
    def test_create_organization(self):
        org = Organization.objects.create(
            name="Test Org",
            slug="test-org",
            contact_email="test@example.com"
        )
        self.assertEqual(str(org), "Test Org")
        self.assertEqual(Organization.objects.count(), 1)

class ProjectModelTest(TestCase):
    def setUp(self):
        self.org = Organization.objects.create(
            name="Dev Org",
            slug="dev-org",
            contact_email="dev@example.com"
        )

    def test_create_project(self):
        project = Project.objects.create(
            organization=self.org,
            name="New Website",
            description="Building a new site"
        )
        self.assertEqual(str(project), "New Website")
        self.assertEqual(project.organization, self.org)

class ProjectGraphQLTest(GraphQLTestCase):
    GRAPHQL_URL = "/graphql"

    def setUp(self):
        self.org = Organization.objects.create(
            name="Graph Org",
            slug="graph-org",
            contact_email="graph@example.com"
        )
        self.project = Project.objects.create(
            organization=self.org,
            name="Graph Project",
            status="ACTIVE"
        )

    def test_all_organizations_query(self):
        response = self.query(
            '''
            query {
                allOrganizations {
                    name
                    slug
                }
            }
            '''
        )
        content = json.loads(response.content)
        self.assertResponseNoErrors(response)
        self.assertEqual(len(content['data']['allOrganizations']), 1)
        self.assertEqual(content['data']['allOrganizations'][0]['name'], "Graph Org")

    def test_create_project_mutation(self):
        response = self.query(
            '''
            mutation {
                createProject(
                    organizationSlug: "graph-org",
                    name: "Mutation Project",
                    description: "Created via test"
                ) {
                    project {
                        name
                        description
                        organization {
                            slug
                        }
                    }
                }
            }
            '''
        )
        self.assertResponseNoErrors(response)
        content = json.loads(response.content)
        data = content['data']['createProject']['project']
        self.assertEqual(data['name'], "Mutation Project")
        self.assertEqual(data['organization']['slug'], "graph-org")
        self.assertEqual(Project.objects.count(), 2)

    def test_create_task_mutation(self):
        project_id = self.project.id
        response = self.query(
            f'''
            mutation {{
                createTask(
                    projectId: "{project_id}",
                    title: "Test Task",
                    status: "TODO"
                ) {{
                    task {{
                        title
                        status
                        project {{
                            name
                        }}
                    }}
                }}
            }}
            '''
        )
        self.assertResponseNoErrors(response)
        content = json.loads(response.content)
        data = content['data']['createTask']['task']
        self.assertEqual(data['title'], "Test Task")
        self.assertEqual(data['status'], "TODO")
        self.assertEqual(Task.objects.count(), 1)
