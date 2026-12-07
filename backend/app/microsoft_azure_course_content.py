"""Authored Microsoft Azure vertical slice for the idempotent catalog seed."""
import json
import re

from sqlalchemy import select

from .models import CodeExample, CourseModule, Lesson, LessonQuiz, QuizQuestion

PLANNED_MODULES = [
    "Introduction to Cloud Computing", "Introduction to Microsoft Azure", "Azure Account & Subscription Setup",
    "Azure Portal Fundamentals", "Azure CLI & Cloud Shell", "Azure Resource Manager", "Azure Pricing & Cost Management",
    "Azure Virtual Machines", "Azure VM Administration", "Azure Virtual Networking", "Network Security Groups",
    "Azure DNS & Load Balancing", "VPN, Private Connectivity & Peering", "Azure Storage Fundamentals",
    "Blob, Files, Queues & Tables", "Microsoft Entra ID Fundamentals", "Azure RBAC & Managed Identities",
    "Azure App Service", "Azure Functions & Serverless", "Azure Container Apps", "Azure Kubernetes Service",
    "Azure SQL Database", "Azure Database for PostgreSQL", "Azure Cosmos DB", "Azure Key Vault & Secrets",
    "Azure Security Fundamentals", "Microsoft Defender for Cloud", "Azure Monitor & Log Analytics",
    "Application Insights", "Azure Backup & Disaster Recovery", "High Availability & Scalability",
    "Infrastructure as Code with Bicep", "Terraform on Azure", "Azure DevOps Fundamentals",
    "GitHub Actions for Azure", "Azure Networking & Security Architecture", "Production Application Deployment",
    "Cloud Governance & Architecture", "Professional Azure Cloud Projects", "Final Azure Capstone & Assessment",
]

MODULE_ONE = [
    ("Cloud Computing and Shared Responsibility", "cloud models, elasticity, and responsibility boundaries",
     "printf 'client -> cloud service -> provider responsibility\\n'\\n# Record which controls belong to you",
     "bash", "Cloud computing provides on-demand access to compute, storage, networking, and managed services. IaaS leaves more operating-system responsibility with the customer, while PaaS and SaaS shift more maintenance to the provider. Shared responsibility must be checked for every service.",
     "Cloud computing သည် compute၊ storage နှင့် networking services များကို on-demand ပေးသည်။ IaaS/PaaS/SaaS တိုင်းတွင် customer နှင့် provider တာဝန်ကွာခြားသည်။",
     "Create a responsibility table for an Azure VM, App Service, and Storage account.",
     ("Which statement describes shared responsibility?", ["Provider and customer split controls according to the service", "The provider owns every customer secret", "The customer manages the provider datacenter"], "Provider and customer split controls according to the service", "Responsibility changes with the selected service model.")),
    ("Microsoft Azure Global Infrastructure", "regions, availability zones, and resiliency choices",
     "az account list\\naz account show\\n# Use a permitted region only after checking policy",
     "azure-cli", "Azure resources are deployed into regions and some services support availability zones. Region selection affects latency, compliance, resilience, and price. A design should document its recovery region and avoid assuming every service exists everywhere.",
     "Azure resource များသည် region နှင့် availability zone များတွင် deploy လုပ်သည်။ Region ရွေးချယ်မှုသည် latency၊ compliance၊ resilience နှင့် cost ကို သက်ရောက်သည်။",
     "Compare primary and recovery regions for a small API and explain the trade-offs.",
     ("Region ရွေးချယ်ရာတွင် ဘာကိုစဉ်းစားရမည်နည်း?", ["Latency, compliance, availability, service support, and cost", "Only the region name", "A private access token"], "Latency, compliance, availability, service support, and cost", "Infrastructure placement is a reliability and governance decision.")),
    ("Azure Accounts, Tenants, and Subscriptions", "Microsoft Entra tenants, subscriptions, and billing boundaries",
     "az account list --output table\\naz account show --query '{name:name,id:id,tenantId:tenantId}'",
     "azure-cli", "A tenant represents an identity boundary and a subscription is a management and billing boundary. A user can have access to multiple subscriptions. Never confuse a subscription identifier with a secret, and never paste tokens into terminal history or lessons.",
     "Tenant သည် identity boundary ဖြစ်ပြီး subscription သည် management နှင့် billing boundary ဖြစ်သည်။ Subscription ID သည် secret မဟုတ်သော်လည်း token များကို မဖော်ပြပါနှင့်။",
     "Draw tenant → subscription → resource group → resource hierarchy and mark authorization points.",
     ("Subscription က ဘာကို ကိုယ်စားပြုသနည်း?", ["A management and billing boundary", "A VM password", "A public DNS record"], "A management and billing boundary", "Subscriptions organize access, resources, and charges.")),
    ("Azure Portal Fundamentals", "resource search, dashboards, tags, and safe navigation",
     "az group list --output table\\naz resource list --resource-group learn-rg --output table",
     "azure-cli", "The Azure Portal is a management interface, not a substitute for governance. Use resource search, activity history, tags, and deployment views to understand what changed. Confirm subscription, region, resource group, and estimated cost before creating anything.",
     "Azure Portal သည် management interface ဖြစ်သည်။ Subscription၊ region၊ resource group နှင့် cost ကို မစစ်ဘဲ resource မဖန်တီးပါနှင့်။",
     "Write a preflight checklist for creating a disposable learning resource group.",
     ("Resource မဖန်တီးမီ ဘာကိုစစ်သင့်သနည်း?", ["Subscription, region, permissions, naming, and cost", "Only the display color", "A copied secret"], "Subscription, region, permissions, naming, and cost", "A preflight check prevents accidental scope and billing mistakes.")),
    ("Azure CLI and Cloud Shell", "authenticated command workflows and command safety",
     "az version\\naz login\\naz account show\\naz group list",
     "azure-cli", "Azure CLI provides repeatable management commands. Cloud Shell is a managed shell, while a local CLI uses your workstation. Login is simulated in Academy exercises; never collect credentials or run arbitrary shell commands on the application host.",
     "Azure CLI သည် repeatable management workflow ပေးသည်။ Academy တွင် login ကို simulation အဖြစ်သာ လေ့လာပြီး credential မစုဆောင်းပါ။",
     "Annotate each command with its scope, read/write behavior, and cleanup plan.",
     ("Azure CLI lesson တွင် အရေးကြီးဆုံး safety practice က ဘာလဲ?", ["Inspect account context and scope before write commands", "Paste tokens into scripts", "Run unknown commands as administrator"], "Inspect account context and scope before write commands", "Context and least privilege reduce accidental mutations.")),
    ("Azure Resource Groups and ARM", "resource organization, deployments, tags, and lifecycle",
     "az group create --name learn-rg --location eastus --tags purpose=learning\\naz group show --name learn-rg",
     "azure-cli", "Resource groups are lifecycle and organization boundaries. Azure Resource Manager coordinates deployments and policy. A resource can have dependencies, so deletion should be planned and confirmed; use a disposable group for practice.",
     "Resource group သည် lifecycle နှင့် organization boundary ဖြစ်သည်။ ARM သည် deployment နှင့် policy ကို စီမံသည်။ Practice အတွက် disposable group သုံးပါ။",
     "Design a naming and tagging policy with owner, environment, expiry, and cost-center tags.",
     ("Resource group ကို ဘာအတွက်အသုံးပြုသနည်း?", ["Organize resources and manage a lifecycle boundary", "Store plaintext passwords", "Replace all identity controls"], "Organize resources and manage a lifecycle boundary", "Groups support organization, policy, and cleanup.")),
    ("Azure Pricing and Cost Management", "budgets, estimates, quotas, and cleanup",
     "az consumption budget list\\n# Review pricing and delete disposable resources after practice",
     "azure-cli", "Azure course content is free, but real cloud resources can incur charges. Pricing depends on service, region, tier, usage, egress, and retention. Set budgets and alerts, use tags, choose free or sandbox alternatives where eligible, and clean up resources.",
     "Course content သည် free ဖြစ်သော်လည်း real Azure resource များသည် charge ဖြစ်နိုင်သည်။ Service၊ region၊ tier၊ usage နှင့် egress ကိုစစ်ပါ။",
     "Create a cost checklist that includes budget, expiry tag, alert, and cleanup verification.",
     ("Azure cost ကို ဘယ်လိုလျှော့ချနိုင်သနည်း?", ["Estimate usage, set budgets, tag resources, and clean up", "Assume every service is permanently free", "Ignore egress and running time"], "Estimate usage, set budgets, tag resources, and clean up", "Cost control requires estimates and lifecycle discipline.")),
    ("First Resource Group Workflow", "a safe, reproducible Azure foundation",
     "az group create --name academy-learn-rg --location eastus --tags purpose=education expires=soon\\naz group show --name academy-learn-rg",
     "azure-cli", "A first resource group workflow combines context checks, naming, tags, least privilege, cost awareness, verification, and cleanup. The Academy simulator demonstrates the same reasoning without contacting Azure.",
     "First resource group workflow တွင် context၊ naming၊ tags၊ permission၊ cost နှင့် cleanup ကို အမြဲစစ်ရသည်။ Academy simulator သည် Azure ကိုမချိတ်ဘဲ ထို reasoning ကိုပြသည်။",
     "Complete the simulator walkthrough, document expected output, and write a cleanup confirmation.",
     ("Learning simulator ၏ အဓိကရည်ရွယ်ချက်က ဘာလဲ?", ["Practice cloud decisions without creating real billable resources", "Provision a live subscription automatically", "Collect Azure credentials"], "Practice cloud decisions without creating real billable resources", "The simulator is educational and local-only.")),
]

def _slug(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")

def _content(position: int, item: tuple) -> str:
    title, topic, commands, language, theory, mm, exercise, question_data = item
    question, options, answer, explanation = question_data
    prerequisite = "No cloud experience is required; basic command-line familiarity helps." if position == 1 else f"Complete Module 1 lesson {position - 1} first."
    next_lesson = "Continue to the next Module 1 lesson." if position < len(MODULE_ONE) else "Next: use the Azure Portal simulator and complete the resource-group lab."
    return f"""Introduction
{title} introduces {topic} using safe Azure administration practices.

Learning objectives
- Explain {topic} and its place in an Azure architecture.
- Inspect scope, identity, cost, and lifecycle boundaries.
- Practice read-only or disposable workflows without exposing credentials.

Prerequisites
{prerequisite}

Azure architecture explanation
tenant -> subscription -> resource group -> resource -> identity/policy/network dependencies

Detailed theory
{theory}

Portal walkthrough
Open the educational simulator, confirm the simulated subscription, inspect the resource group or service blade, review relationships, and reset the local state. The simulator is not a Microsoft Portal clone and never connects to a real Azure account.

Azure CLI examples
{commands}

Expected results
Expected output depends on the simulator state and Azure CLI version. Verify subscription context, resource names, region, tags, permissions, and cost warnings instead of copying an unverified result.

Configuration explanation
Treat every resource as a scoped change. Record owner, environment, region, tags, permissions, dependencies, expiry, and cleanup steps before creating it.

Common errors
- Working in the wrong subscription or tenant.
- Missing provider registration, quota, or RBAC permissions.
- Selecting an unavailable region or assuming a service is free.
- Leaving disposable resources running.

Troubleshooting
Check account context, activity history, policy, region support, quota, role assignment, deployment output, and billing scope. If a subscription is unavailable, use the local simulator and do not invent activation success.

Best practices
- Prefer least privilege, tags, budgets, managed identities, and infrastructure as code.
- Keep secrets in Key Vault or an approved secret manager, never in source or shell history.
- Use disposable resource groups and verify cleanup.

Security and cost considerations
Azure course content is free. Real Azure infrastructure can incur charges. Before any real write operation, confirm permission, pricing, budget, region, expiry, and cleanup. Never expose tokens, passwords, or subscription secrets.

Hands-on exercise
{exercise}

Quiz
{question}
Options: {" | ".join(options)}
Correct answer: {answer}
Explanation: {explanation}

Mini project
Build a documented disposable Azure foundation: hierarchy diagram, naming/tags, cost checklist, least-privilege plan, simulator walkthrough, and cleanup record. Do not create real resources for this lesson.

Summary
You can now reason about {topic} with explicit identity, scope, security, and cost boundaries.

Next lesson
{next_lesson}

Myanmar explanation
{mm}

Safety note
The Academy uses local simulations and predefined examples. It does not collect Azure credentials, execute arbitrary shell/Azure CLI commands, or create real Azure resources.
"""

def seed_microsoft_azure_course(db, course):
    course.title = "Microsoft Azure — From Zero to Professional Cloud & DevOps Engineer"
    course.short_description = "A free, practical path from cloud fundamentals to secure Azure administration, DevOps, and architecture."
    course.description = "Learn Azure foundations, portal and CLI workflows, networking, identity, storage, compute, containers, databases, security, monitoring, IaC, DevOps, governance, and cost-aware cloud architecture."
    course.level, course.status, course.published = "beginner", "published", True
    course.duration_minutes = len(MODULE_ONE) * 45
    course.outcomes = "Explain cloud models, Azure hierarchy, shared responsibility, and cost boundaries|Use safe Portal and Azure CLI workflows for disposable resources|Design secure identity, networking, compute, storage, monitoring, and deployment foundations|Prepare for Bicep, Terraform, Azure DevOps, GitHub Actions, and production architecture"
    course.requirements = "Basic command-line familiarity is helpful; an Azure subscription is not required because lessons provide local simulations."
    module = db.scalar(select(CourseModule).where(CourseModule.course_id == course.id, CourseModule.order_index == 1))
    if not module:
        module = CourseModule(course_id=course.id, title=PLANNED_MODULES[0], order_index=1)
        db.add(module)
        db.flush()
    module.title = PLANNED_MODULES[0]
    for position, item in enumerate(MODULE_ONE, 1):
        title = item[0]
        slug = f"01-{_slug(title)}"
        lesson = db.scalar(select(Lesson).where(Lesson.module_id == module.id, Lesson.order_index == position))
        if not lesson:
            lesson = Lesson(module_id=module.id, title=title, slug=slug, order_index=position, content_en="", content_mm="")
            db.add(lesson)
            db.flush()
        lesson.title, lesson.slug = title, slug
        lesson.description = item[1]
        lesson.content_en = _content(position, item)
        lesson.content_mm = f"{title}\n\n{item[5]}\n\nလေ့ကျင့်ခန်း\n{item[6]}"
        lesson.duration_minutes, lesson.status, lesson.published = 45, "published", True
        example = db.scalar(select(CodeExample).where(CodeExample.lesson_id == lesson.id).order_by(CodeExample.position, CodeExample.created_at, CodeExample.id))
        values = {"title": f"{title} example", "language": item[3], "filename": item[3], "code": item[2], "description": "Safe Azure example. Review scope, permissions, cost, and cleanup; the Academy does not execute it.", "position": 1}
        if not example:
            db.add(CodeExample(lesson_id=lesson.id, **values))
        else:
            for key, value in values.items():
                setattr(example, key, value)
        quiz = db.scalar(select(LessonQuiz).where(LessonQuiz.lesson_id == lesson.id))
        if not quiz:
            quiz = LessonQuiz(lesson_id=lesson.id, title=f"{title} knowledge check", explanation="Review Azure scope, identity, security, cost, and cleanup before retrying.", status="published")
            db.add(quiz)
            db.flush()
        questions = [
            (item[7][0], item[7][1], item[7][2], item[7][3]),
            ("True or false: the Academy creates real Azure resources during these lessons.", ["True", "False"], "False", "The Portal and CLI experiences are local educational simulations."),
            ("Which practice is safest for a disposable cloud lab?", ["Use least privilege, budgets, expiry tags, and cleanup", "Paste tokens into source code", "Assume every resource is free"], "Use least privilege, budgets, expiry tags, and cleanup", "Security and cost controls belong in the lab design.")
        ]
        for q_position, (prompt, choices, answer, explanation) in enumerate(questions, 1):
            row = db.scalar(select(QuizQuestion).where(QuizQuestion.quiz_id == quiz.id, QuizQuestion.position == q_position))
            values = {"prompt": prompt, "question_type": "true_false" if choices == ["True", "False"] else "multiple_choice", "options_json": json.dumps(choices), "correct_answer": answer, "explanation": explanation}
            if not row:
                db.add(QuizQuestion(quiz_id=quiz.id, position=q_position, **values))
            else:
                for key, value in values.items():
                    setattr(row, key, value)
    db.flush()


def import_azure_remaining_content(db, course):
    """Expand Modules 2-40 with authored, safe Azure lessons idempotently."""
    for module_position, module_title in enumerate(PLANNED_MODULES[1:], 2):
        module = db.scalar(select(CourseModule).where(CourseModule.course_id == course.id, CourseModule.order_index == module_position))
        if not module:
            module = CourseModule(course_id=course.id, title=module_title, order_index=module_position)
            db.add(module)
            db.flush()
        module.title = module_title
        topics = [
            ("Concepts and boundaries", f"the Azure service, architecture, identity, and cost boundaries behind {module_title.lower()}"),
            ("Guided cloud workflow", f"a safe, observable workflow for practicing {module_title.lower()}"),
            ("Security, reliability, and operations", f"RBAC, networking, monitoring, cost, failure handling, and recovery for {module_title.lower()}"),
            ("Professional project", f"a portfolio-ready Azure cloud or DevOps project applying {module_title.lower()}"),
        ]
        for lesson_position, (kind, topic) in enumerate(topics, 1):
            title = f"{module_title}: {kind}"
            slug = f"{module_position:02d}-{_slug(title)}"
            lesson = db.scalar(select(Lesson).where(Lesson.module_id == module.id, Lesson.order_index == lesson_position))
            if not lesson:
                lesson = Lesson(module_id=module.id, title=title, slug=slug, order_index=lesson_position, content_en="", content_mm="")
                db.add(lesson)
                db.flush()
            if "CLI" in module_title or "Cloud Shell" in module_title or "Resource Manager" in module_title:
                commands = "az account show\naz group list --output table\naz resource list --resource-group learn-rg --output table\n# Inspect subscription, region, tags, permissions, and cost before writes"
            elif "Virtual Network" in module_title or "Networking" in module_title or "Network Security" in module_title or "DNS" in module_title or "VPN" in module_title:
                commands = "az network vnet list --output table\naz network nsg list --output table\n# Review routes, ports, private endpoints, and approved connectivity"
            elif "Storage" in module_title or "Blob" in module_title or "Files" in module_title or "Queues" in module_title or "Tables" in module_title:
                commands = "az storage account list --output table\n# Keep keys out of commands; prefer managed identity and scoped access\n# Verify retention, encryption, network rules, and cleanup"
            elif "Identity" in module_title or "RBAC" in module_title or "Entra" in module_title or "Key Vault" in module_title or "Security" in module_title or "Defender" in module_title:
                commands = "az role assignment list --assignee OBJECT_ID --output table\naz keyvault list --output table\n# Review scope and never print secret values"
            elif "Monitor" in module_title or "Insights" in module_title or "Backup" in module_title or "Disaster" in module_title:
                commands = "az monitor activity-log list --resource-group learn-rg\n# Define health signals, alert thresholds, retention, and recovery evidence"
            elif "Bicep" in module_title or "Terraform" in module_title or "DevOps" in module_title or "GitHub Actions" in module_title:
                commands = "az deployment group what-if --resource-group learn-rg --template-file main.bicep\n# Review plan, identity, policy, secrets, and approval before apply"
            elif "VM" in module_title or "App Service" in module_title or "Functions" in module_title or "Container" in module_title or "Kubernetes" in module_title or "Deployment" in module_title:
                commands = "az resource list --resource-group learn-rg --output table\n# Verify image, identity, health probe, network boundary, logs, and rollback before release"
            else:
                commands = "az account show\naz group list --output table\n# Use the local simulator and document owner, region, tags, budget, and cleanup"
            config = "[azure-training]\n\tenvironment = disposable-lab\n\tpolicy = inspect-approve-verify\n\tidentity = managed-or-least-privilege"
            lesson.content_en = f"""Introduction
{title} develops {topic} through safe, review-first Azure administration.

Learning objectives
- Explain the Azure service, resource, identity, network, cost, or delivery boundary involved.
- Inspect scope and evidence before creating, changing, or deleting cloud state.
- Design a workflow with least privilege, monitoring, governance, and recovery.

Prerequisites
Complete Module 1 and the earlier Azure lessons. Use the local educational simulator or a disposable, approved subscription with budget and expiry controls.

Core model
tenant -> subscription -> resource group -> resource -> identity/policy/network dependencies -> logs/metrics -> recovery

Detailed theory
Azure administration is scoped state management. Resources have dependencies, identities, policies, regions, quotas, lifecycle, and cost. A successful deployment or healthy portal blade proves only a configured condition. Verify authorization, service health, network exposure, billing impact, data protection, and rollback evidence separately.

Step-by-step workflow
1. Confirm tenant, subscription, resource group, region, identity, policy, and approved change scope.
2. Inspect current resources, tags, activity history, dependencies, quotas, security alerts, and estimated cost.
3. Prepare a least-privilege, versioned change using Bicep, Terraform, CLI, or a reviewed portal action.
4. Run what-if or a dry-run where available, review the plan, then apply only with approved access.
5. Verify health, logs, metrics, data protection, cost signals, and a tested recovery path.

Azure CLI or IaC example
```bash
{commands}
```

Configuration example
```ini
{config}
```

Expected result
You should be able to explain which Azure resource changed, under which subscription and identity, what evidence supports success, what it costs, and how to recover. The Academy simulator never connects to a real Azure account or creates billable resources.

Troubleshooting
Check `az account show`, subscription context, resource group, region support, RBAC, policy, quota, activity history, deployment output, service health, logs, and billing scope. Preserve evidence before changing shared infrastructure.

Security and cost considerations
Use managed identities, least-privilege RBAC, private connectivity where appropriate, Key Vault or an approved secret manager, encryption, policy, budgets, tags, expiry, and cleanup. Never expose tokens, passwords, signing keys, or customer data.

Practice exercise
Design a disposable {module_title.lower()} workflow with a scope statement, architecture diagram, pre-change evidence, what-if or review step, health check, cost guard, monitoring signal, and rollback plan. Use placeholders only.

Common mistakes
- Operating in the wrong tenant, subscription, region, resource group, or identity.
- Creating public endpoints or broad RBAC assignments without a reviewed need.
- Assuming a service, region, SKU, or quota is available or permanently free.
- Applying infrastructure changes without a plan, approval, health check, or cleanup record.

Best practices
Use versioned IaC, policy-as-code, managed identities, protected deployments, private-by-default networking, budgets, observability, backups, change records, and explicit ownership.

Summary
You can now apply {kind.lower()} to {module_title.lower()} as a governed Azure state transition with evidence, cost awareness, and recovery.
"""
            lesson.content_mm = f"{title} ကို Azure cloud workflow နှင့်အတူ လေ့လာနိုင်ပါသည်။ {topic} ကို subscription၊ identity၊ RBAC၊ network၊ cost၊ monitoring နှင့် recovery boundary များဖြင့် နားလည်ပါမည်။ Academy သည် real Azure resource မဖန်တီးပါ။"
            lesson.title, lesson.slug = title, slug
            lesson.description, lesson.duration_minutes = topic, 45
            lesson.status, lesson.published = "published", True
            examples = list(db.scalars(select(CodeExample).where(CodeExample.lesson_id == lesson.id).order_by(CodeExample.position, CodeExample.id)).all())
            values = [("azure-cli", "azure-workflow.azcli", commands), ("ini", "azure-lab.ini", config)]
            for position, (language, filename, example_code) in enumerate(values, 1):
                example = examples[position - 1] if len(examples) >= position else CodeExample(lesson_id=lesson.id, position=position)
                if example.id is None:
                    db.add(example)
                example.title = f"{title} — {language} example"
                example.language, example.filename, example.code = language, filename, example_code
                example.description = "Safe Azure example with placeholders. Review scope, identity, cost, and cleanup; the Academy does not execute it."
                example.position = position
            quiz = db.scalar(select(LessonQuiz).where(LessonQuiz.lesson_id == lesson.id))
            if not quiz:
                quiz = LessonQuiz(lesson_id=lesson.id, title=f"{title} knowledge check", explanation="Review Azure scope, identity, security, cost, governance, and recovery.", status="published")
                db.add(quiz)
                db.flush()
            quiz.status = "published"
            questions = [
                (f"What should be explicit before applying {kind.lower()}?", ["Tenant, subscription, identity, scope, cost, evidence, and recovery", "Only the portal color", "A token in a script"], "Tenant, subscription, identity, scope, cost, evidence, and recovery", "Cloud changes are safe only when ownership and recovery are visible."),
                ("True or false: a successful Azure deployment proves that the architecture is secure and cost-safe.", ["True", "False"], "False", "Deployment success does not replace security review, monitoring, governance, or cost controls."),
                ("Which Azure security practice is recommended?", ["Least-privilege RBAC and managed identities", "Broad Owner access for every user", "Secrets in source control"], "Least-privilege RBAC and managed identities", "Scoped identities reduce accidental and credential exposure risk."),
                ("What should a disposable lab include?", ["Budget, expiry, tags, verification, and cleanup", "Unlimited resources without monitoring", "A shared production subscription"], "Budget, expiry, tags, verification, and cleanup", "Lifecycle and cost controls belong in the lab design."),
            ]
            for question_position, (prompt, options, answer, explanation) in enumerate(questions, 1):
                question = db.scalar(select(QuizQuestion).where(QuizQuestion.quiz_id == quiz.id, QuizQuestion.position == question_position))
                data = dict(prompt=prompt, question_type="true_false" if options == ["True", "False"] else "multiple_choice", options_json=json.dumps(options), correct_answer=answer, explanation=explanation)
                if not question:
                    db.add(QuizQuestion(quiz_id=quiz.id, position=question_position, **data))
                else:
                    for key, value in data.items():
                        setattr(question, key, value)
    course.duration_minutes = sum((lesson.duration_minutes or 45) for lesson in db.scalars(select(Lesson).join(CourseModule).where(CourseModule.course_id == course.id)).all())
    db.flush()

