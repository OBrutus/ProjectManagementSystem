import graphene
from graphene_django import DjangoObjectType
from .models import Organization, Project, Task, TaskComment

class OrganizationType(DjangoObjectType):
    class Meta:
        model = Organization
        fields = "__all__"

class ProjectType(DjangoObjectType):
    class Meta:
        model = Project
        fields = "__all__"

class TaskType(DjangoObjectType):
    class Meta:
        model = Task
        fields = "__all__"

class TaskCommentType(DjangoObjectType):
    class Meta:
        model = TaskComment
        fields = "__all__"

class Query(graphene.ObjectType):
    all_organizations = graphene.List(OrganizationType)
    organization_by_slug = graphene.Field(OrganizationType, slug=graphene.String(required=True))
    all_projects = graphene.List(ProjectType, organization_slug=graphene.String())
    project_by_id = graphene.Field(ProjectType, id=graphene.ID(required=True))
    all_tasks = graphene.List(TaskType, project_id=graphene.ID())

    def resolve_all_organizations(self, info):
        return Organization.objects.all()

    def resolve_organization_by_slug(self, info, slug):
        return Organization.objects.get(slug=slug)

    def resolve_all_projects(self, info, organization_slug=None):
        if organization_slug:
            return Project.objects.filter(organization__slug=organization_slug)
        return Project.objects.all()
    
    def resolve_project_by_id(self, info, id):
        return Project.objects.get(pk=id)

    def resolve_all_tasks(self, info, project_id=None):
        if project_id:
            return Task.objects.filter(project__id=project_id)
        return Task.objects.all()

class CreateOrganization(graphene.Mutation):
    class Arguments:
        name = graphene.String(required=True)
        slug = graphene.String(required=True)
        contact_email = graphene.String(required=True)

    organization = graphene.Field(OrganizationType)

    def mutate(self, info, name, slug, contact_email):
        organization = Organization(name=name, slug=slug, contact_email=contact_email)
        organization.save()
        return CreateOrganization(organization=organization)

class CreateProject(graphene.Mutation):
    class Arguments:
        organization_slug = graphene.String(required=True)
        name = graphene.String(required=True)
        description = graphene.String()
        status = graphene.String()
        due_date = graphene.Date()

    project = graphene.Field(ProjectType)

    def mutate(self, info, organization_slug, name, description="", status="ACTIVE", due_date=None):
        organization = Organization.objects.get(slug=organization_slug)
        project = Project(
            organization=organization,
            name=name,
            description=description,
            status=status,
            due_date=due_date
        )
        project.save()
        return CreateProject(project=project)

class CreateTask(graphene.Mutation):
    class Arguments:
        project_id = graphene.ID(required=True)
        title = graphene.String(required=True)
        description = graphene.String()
        status = graphene.String()
        assignee_email = graphene.String()
        due_date = graphene.DateTime()

    task = graphene.Field(TaskType)

    def mutate(self, info, project_id, title, description="", status="TODO", assignee_email="", due_date=None):
        project = Project.objects.get(pk=project_id)
        task = Task(
            project=project,
            title=title,
            description=description,
            status=status,
            assignee_email=assignee_email,
            due_date=due_date
        )
        task.save()
        return CreateTask(task=task)

class UpdateTask(graphene.Mutation):
    class Arguments:
        task_id = graphene.ID(required=True)
        status = graphene.String()

    task = graphene.Field(TaskType)

    def mutate(self, info, task_id, status=None):
        task = Task.objects.get(pk=task_id)
        if status:
            task.status = status
        task.save()
        return UpdateTask(task=task)

class Mutation(graphene.ObjectType):
    create_organization = CreateOrganization.Field()
    create_project = CreateProject.Field()
    create_task = CreateTask.Field()
    update_task = UpdateTask.Field()
