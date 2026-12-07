"""Idempotent Python for Artificial Intelligence vertical-slice seed."""
import json
import re

from sqlalchemy import select

from .models import CodeExample, CourseModule, Lesson, LessonQuiz, QuizQuestion
from .python_ai_complete_curriculum import _ensure_exercise, seed_python_ai_additional_curriculum


PLANNED_MODULES = [
    "Introduction to Python for AI", "Python Installation & Environment", "Python Programming Fundamentals",
    "Control Flow & Functions", "Python Data Structures", "Object-Oriented Python", "Python Files, Modules & APIs",
    "Mathematics for AI", "NumPy Fundamentals", "Pandas Data Analysis", "Data Visualization", "Data Cleaning & Preprocessing",
    "Statistics for Machine Learning", "Machine Learning Fundamentals", "Regression Algorithms", "Classification Algorithms",
    "Clustering & Unsupervised Learning", "Model Evaluation & Optimization", "Neural Network Fundamentals", "Gradient Descent & Backpropagation",
    "PyTorch Fundamentals", "Deep Learning Model Training", "Convolutional Neural Networks", "Computer Vision with Python",
    "Natural Language Processing", "Transformers & Attention", "Sequence Models & Time Series", "Generative AI Fundamentals",
    "Large Language Models", "Prompt Engineering", "Hugging Face & Open Models", "Embeddings & Vector Databases",
    "Retrieval-Augmented Generation", "AI Agents & Tool Calling", "AI Safety, Security & Evaluation", "FastAPI for AI Applications",
    "MLOps & Model Lifecycle", "Docker, Cloud & AI Deployment", "Professional Python AI Projects", "Final AI Engineer Capstone",
]

MODULE_ONE = [
    ("What Python for AI Means", "Python as a readable language, scientific ecosystem, and model-development tool",
     "problem -> data -> features -> model -> evaluation\nimport math\nprint(math.sqrt(16))", "python",
     "Python is used across data preparation, numerical computing, machine learning, deep learning, and AI services. A Python library does not guarantee a correct model: data contracts, evaluation, privacy, reproducibility, and deployment context still matter.",
     "Python သည် data preparation၊ numerical computing၊ machine learning နှင့် AI service များအတွက်အသုံးများသည်။ Library သုံးရုံဖြင့် model မှန်ကန်မည်မဟုတ်ပါ။",
     "Draw an AI workflow from a measurable problem to deployment and label where data leakage, privacy, and human review belong.",
     ("AI အတွက် Python ၏ အခန်းကဏ္ဍက ဘာလဲ?", ["Data, models, evaluation, and services ကိုချိတ်ဆက်ပေးခြင်း", "Guarantee truth", "Replace all human decisions"], "Data, models, evaluation, and services ကိုချိတ်ဆက်ပေးခြင်း", "Python is a tool in an evidence-based AI workflow.")),
    ("Reproducible Python Environments", "virtual environments, pinned packages, seeds, notebooks, and project structure",
     "python -m venv .venv\npython -m pip install numpy pandas scikit-learn\npython -c \"import sys; print(sys.version)\"", "bash",
     "Reproducibility depends on code, package versions, data provenance, random seeds, and documented hardware or runtime assumptions. Use an isolated environment and keep credentials out of notebooks, source control, and client bundles.",
     "Reproducibility အတွက် code၊ package version၊ data provenance၊ seed နှင့် runtime assumption ကို မှတ်တမ်းတင်ရသည်။ Virtual environment သုံးပြီး secret မထည့်ပါနှင့်။",
     "Create an environment checklist with Python version, dependency lock, dataset source, random seed, and intended use.",
     ("Reproducible AI setup တွင် ဘာတွေလိုအပ်သနည်း?", ["Isolated environment, versions, data provenance, and seeds", "Only a notebook", "A production API key"], "Isolated environment, versions, data provenance, and seeds", "Reproducibility requires both software and data context.")),
    ("Python Data and Functions", "variables, types, functions, exceptions, and testable transformations",
     "def normalize_score(value: float) -> float:\n    return max(0.0, min(1.0, value))\n\nprint(normalize_score(1.2))", "python",
     "AI pipelines are easier to test when transformations are small, typed, deterministic functions. Handle invalid data explicitly and distinguish a missing value from a valid zero. Tests should cover normal, boundary, and error cases.",
     "AI pipeline တွင် transformation များကို သေးငယ်ပြီး typed၊ deterministic function အဖြစ်ရေးပါ။ Missing value နှင့် zero ကို မရောပါနှင့်။",
     "Write a typed feature transformation with boundary tests for missing, negative, and out-of-range values.",
     ("AI preprocessing function က ဘာကြောင့် testable ဖြစ်သင့်သနည်း?", ["Inputs, boundaries, and errors ကိုရှင်းလင်းစွာစစ်နိုင်ရန်", "Model score ကိုအလိုအလျောက်မြှင့်ရန်", "Data provenance ဖျက်ရန်"], "Inputs, boundaries, and errors ကိုရှင်းလင်းစွာစစ်နိုင်ရန်", "Small deterministic functions are easier to validate.")),
    ("NumPy Arrays and Vectorization", "arrays, shapes, dtypes, broadcasting, and numeric assumptions",
     "import numpy as np\nx = np.array([1.0, 2.0, 3.0])\nprint(x.shape, x.mean(), x * 2)", "python",
     "NumPy arrays make numeric operations explicit through shape and dtype. Vectorization can be efficient, but it does not remove the need to check dimensions, missing values, overflow, and reproducibility.",
     "NumPy array တွင် shape နှင့် dtype ကိုသိရှိပြီး vectorized operation သုံးနိုင်သည်။ Dimension နှင့် missing value ကို မစစ်ဘဲ မတွက်ပါနှင့်။",
     "Predict the shape and output of a small array operation, then add an assertion for the expected shape.",
     ("NumPy computation မလုပ်မီ ဘာစစ်သင့်သနည်း?", ["Shape, dtype, and missing-value assumptions", "A private token", "Only the last value"], "Shape, dtype, and missing-value assumptions", "Shape and dtype determine whether operations are valid.")),
    ("Pandas DataFrames and Dataset Contracts", "columns, missing values, duplicates, provenance, and inspection",
     "import pandas as pd\ndf = pd.DataFrame({'hours': [2, 4, None], 'passed': [False, True, True]})\nprint(df.shape)\nprint(df.isna().sum())", "python",
     "A DataFrame is useful for labeled tabular data, but the important work is defining a dataset contract: row meaning, feature types, target, collection time, missingness, license, and intended use. Inspect before modeling.",
     "Pandas DataFrame မသုံးမီ row meaning၊ feature type၊ target၊ missingness၊ license နှင့် intended use ကို dataset contract အဖြစ်သတ်မှတ်ပါ။",
     "Profile a synthetic DataFrame and decide whether missing values should be removed, imputed, or reported.",
     ("Modeling မလုပ်မီ DataFrame တွင် ဘာ inspect လုပ်သင့်သနည်း?", ["Shape, dtypes, missingness, and duplicates", "Only the first row", "A secret"], "Shape, dtypes, missingness, and duplicates", "Inspection reveals data quality and contract problems.")),
    ("Features, Labels, and Leakage", "problem framing, feature engineering, target definition, and prediction-time availability",
     "features = ['hours_studied', 'practice_count']\nlabel = 'passed'\nprint(features, label)", "python",
     "Features are inputs available at prediction time; a label is the target used for training or evaluation. Leakage happens when training uses information unavailable at prediction time, creating falsely optimistic scores.",
     "Feature သည် prediction time တွင်ရနိုင်သော input ဖြစ်ပြီး label သည် target ဖြစ်သည်။ မရနိုင်သည့် future information သုံးပါက leakage ဖြစ်သည်။",
     "Write a dataset card and identify one feature that would leak the outcome if collected after the event.",
     ("Data leakage ဆိုသည်မှာ ဘာလဲ?", ["Training uses information unavailable at prediction time", "A missing chart title", "A Python import"], "Training uses information unavailable at prediction time", "Leakage makes evaluation misleadingly optimistic.")),
    ("Train/Test Splitting and Metrics", "generalization, baselines, regression/classification metrics, and evaluation context",
     "from sklearn.model_selection import train_test_split\nX = [[1], [2], [3], [4]]\ny = [0, 0, 1, 1]\nX_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.5, random_state=42)", "python",
     "A split estimates generalization when test data remains unseen during decisions. Choose metrics for the task and cost of errors. A single score without a baseline, dataset context, uncertainty, or subgroup analysis is not a complete evaluation.",
     "Test set ကို tuning အတွက်မသုံးဘဲ unseen data ပေါ် generalization ကို ခန့်မှန်းရန်သုံးပါ။ Metric ကို error cost နှင့်ကိုက်ညီအောင်ရွေးပါ။",
     "Design a split and metric plan for an imbalanced classifier and explain why accuracy alone may be insufficient.",
     ("Final test set ကို ဘာအတွက်သုံးသနည်း?", ["A final estimate on unseen data", "Unlimited tuning", "Storing private labels"], "A final estimate on unseen data", "The final test should remain held out from iterative choices.")),
    ("Responsible First AI Workflow", "provenance, privacy, fairness, reproducibility, human review, and rollback",
     "model_card = {'intended_use': 'synthetic learning demo', 'seed': 42, 'limitations': ['small data']}\nprint(model_card)", "python",
     "A responsible AI workflow documents intended use, data provenance and license, privacy, evaluation, subgroup limitations, human oversight, monitoring, and rollback. Models can amplify data problems; deployment must include an owner and a response plan.",
     "Responsible AI workflow တွင် intended use၊ data provenance၊ privacy၊ subgroup limitation၊ human oversight နှင့် rollback ကို မှတ်တမ်းတင်ရသည်။",
     "Create a model-card outline for a synthetic student-outcome model with limitations, review owner, and rollback trigger.",
     ("Responsible AI documentation တွင် ဘာပါသင့်သနည်း?", ["Provenance, intended use, metrics, limitations, and review", "Only the best score", "Private user records"], "Provenance, intended use, metrics, limitations, and review", "Documentation makes evidence and model risk visible.")),
]


def _slug(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")


def _content(position: int, item: tuple) -> str:
    title, topic, example, language, theory, mm, exercise, question_data = item
    question, options, answer, explanation = question_data
    prerequisite = "Basic Python and high-school mathematics are helpful." if position == 1 else f"Complete Module 1 lesson {position - 1} first."
    next_lesson = "Continue to the next Module 1 lesson." if position < len(MODULE_ONE) else "Next: open the ML lab and neural-network visualizer."
    return f"""Introduction
{title} introduces {topic} in a reproducible, responsible AI workflow.

Learning objectives
- Explain {topic} and its role in an AI pipeline.
- Use explicit data, code, evaluation, and deployment boundaries.
- Identify leakage, privacy, safety, and reproducibility risks.

Prerequisites
{prerequisite}

AI architecture diagram
problem -> dataset contract -> features/labels -> train -> evaluate -> deploy -> monitor -> review

Detailed theory
{theory}

Python AI example ({language})
{example}

Mathematical intuition
AI systems optimize an objective using evidence. A metric is a summary of chosen outcomes, not a guarantee of truth. State the target, assumptions, scale, split, and uncertainty before comparing results.

Expected output
Exact output depends on Python and library versions. Verify shapes, dtypes, metrics, random seeds, and dataset assumptions rather than copying an unexplained number.

Step-by-step implementation
1. Define a measurable problem and intended use.
2. Document data source, license, feature/label contract, and missingness.
3. Build a small deterministic transformation or baseline.
4. Split data before fitting choices that could leak information.
5. Evaluate with task-appropriate metrics and document limitations.
6. Plan monitoring, human review, privacy, and rollback before deployment.

Architecture explanation
Python code -> NumPy/Pandas transformation -> model -> evaluation -> FastAPI inference boundary -> monitored service

Common errors
- Training on future information or tuning on the final test set.
- Reporting accuracy without class balance or error cost.
- Loading private data or model artifacts without authorization.
- Treating a high score as proof of fairness, safety, or generalization.

Troubleshooting
Check Python/package versions, array shapes, dtypes, missing values, split sizes, random seeds, warnings, and the smallest reproducible example. Preserve the dataset and metric context before changing code.

Best practices
- Use synthetic or approved data, pinned dependencies, deterministic seeds, dataset cards, baseline comparisons, subgroup analysis, and reproducible tests.
- Keep credentials server-side; use bounded inference, rate limits, content safeguards, and rollback.
- Report uncertainty, limitations, and intended use next to model results.

AI safety considerations
The Academy playground displays safe examples and deterministic simulations. It does not execute arbitrary Python, load untrusted model artifacts, expose private data, or require paid API credentials. Protect prompts, outputs, embeddings, and user data.

Hands-on exercise
{exercise}

Quiz
{question}
Options: {" | ".join(options)}
Correct answer: {answer}
Explanation: {explanation}

Mini project
Build a reproducible synthetic-data baseline with a dataset contract, train/test split, metric table, model card, error analysis, safety review, and rollback plan.

Summary
You can now reason about {topic} using data, model, evaluation, safety, and operations boundaries.

Next lesson
{next_lesson}

Myanmar explanation
{mm}
"""


def _repair_module_one_sections(lesson, item: tuple) -> None:
    """Append review sections without replacing existing Module 1 content."""
    theory, code, mm, exercise = item[4], item[2], item[5], item[6]
    if "## Detailed theory" not in (lesson.content_en or ""):
        lesson.content_en = (lesson.content_en or "") + f"""

## Detailed theory
{theory}

## Core concepts
The input contract, reproducible transformation, evaluation evidence, and responsible-use boundary are the core concepts for this lesson.

## Syntax and usage
```python
{code}
```

## Expected output
Inspect the command output and verify the stated shape, type, workflow step, or environment result. Exact values can vary by Python and package version.

## Line-by-line explanation
Read imports and declarations first, trace the input through the transformation or workflow boundary, and compare the returned result with the expectation. Change one value at a time and rerun the focused check.

## Common mistakes
- Fitting transformations on evaluation data or treating a score as proof of safety.
- Ignoring types, shapes, missingness, package versions, or access control.
- Loading untrusted artifacts or placing private records and credentials in notebooks or logs.

## Best practices
- Use typed functions, explicit data contracts, deterministic seeds, baselines, tests, and model cards.
- Report limitations, uncertainty, subgroup behavior, privacy, fairness, and rollback criteria.

## Practical exercises
{exercise}

## Homework
Create an experiment note with data source, setup versions, expected and observed behavior, evidence, safety boundary, and one limitation.

## Related references
- Python documentation: https://docs.python.org/3/
- scikit-learn User Guide: https://scikit-learn.org/stable/user_guide.html
- PyTorch documentation: https://pytorch.org/docs/stable/

## Key takeaways
AI results are evidence for a bounded question; reliable work keeps data, evaluation, privacy, and deployment boundaries explicit.
"""
    if "## အသေးစိတ်သီအိုရီ" not in (lesson.content_mm or ""):
        lesson.content_mm = (lesson.content_mm or "") + f"""

## အသေးစိတ်သီအိုရီ
{mm}

## လက်တွေ့လေ့ကျင့်ခန်း
{exercise}

## အိမ်စာ
Data source၊ setup version၊ expected/observed result၊ evidence၊ safety boundary နှင့် limitation ပါသော experiment note တစ်စောင်ရေးပါ။

## ဆက်စပ်ရည်ညွှန်းချက်
Python၊ scikit-learn နှင့် PyTorch documentation ကို project version နှင့် ကိုက်ညီအောင် ဖတ်ပါ။
"""


def seed_python_ai_course(db, course):
    course.title = "Python for Artificial Intelligence — From Zero to AI Engineer"
    course.short_description = "A free practical path from Python and data foundations to machine learning, deep learning, GenAI, and responsible AI deployment."
    course.description = "Learn Python for AI, NumPy, Pandas, visualization, preprocessing, statistics, machine learning, neural networks, PyTorch, computer vision, NLP, transformers, LLMs, embeddings, RAG, agents, safety, FastAPI, MLOps, and deployment."
    course.level, course.status, course.published = "beginner", "published", True
    course.duration_minutes = len(MODULE_ONE) * 55
    course.outcomes = "Build reproducible Python data workflows with NumPy, Pandas, visualization, and preprocessing|Train and evaluate responsible regression, classification, clustering, and neural-network baselines|Understand PyTorch, CNNs, NLP, transformers, LLMs, embeddings, RAG, and agent boundaries|Deploy AI services with FastAPI, Docker, monitoring, secrets management, rate limits, and rollback"
    course.requirements = "Basic Python and high-school mathematics are helpful; no machine-learning experience is required."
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
        if not lesson.content_en or not lesson.content_en.strip():
            lesson.title, lesson.slug = title, slug
            lesson.description = item[1]
            lesson.content_en = _content(position, item)
            lesson.content_mm = f"{title}\n\n{item[5]}\n\nလေ့ကျင့်ခန်း\n{item[6]}"
            lesson.duration_minutes, lesson.status, lesson.published = 55, "published", True
        _repair_module_one_sections(lesson, item)
        example_row = db.scalar(select(CodeExample).where(CodeExample.lesson_id == lesson.id).order_by(CodeExample.position, CodeExample.created_at, CodeExample.id))
        values = {"title": f"{title} example", "language": item[3], "filename": item[3], "code": item[2], "description": "Safe synthetic-data AI example; the Academy does not execute arbitrary code or load untrusted artifacts.", "position": 1}
        if not example_row:
            db.add(CodeExample(lesson_id=lesson.id, **values))
        else:
            for key, value in values.items():
                setattr(example_row, key, value)
        quiz = db.scalar(select(LessonQuiz).where(LessonQuiz.lesson_id == lesson.id))
        if not quiz:
            quiz = LessonQuiz(lesson_id=lesson.id, title=f"{title} knowledge check", explanation="Review data contracts, evaluation evidence, reproducibility, privacy, and safety before retrying.", status="published")
            db.add(quiz)
            db.flush()
        questions = [
            (item[7][0], item[7][1], item[7][2], item[7][3]),
            ("True or false: the Academy executes arbitrary student Python or loads untrusted model artifacts.", ["True", "False"], "False", "Examples are displayed as safe content and simulations."),
            ("Which practice improves ML evidence quality?", ["Hold out evaluation data and document provenance and limitations", "Tune on the final test repeatedly", "Use private records without authorization"], "Hold out evaluation data and document provenance and limitations", "Reliable evaluation needs separation, provenance, and context."),
        ]
        for q_position, (prompt, choices, answer, explanation) in enumerate(questions, 1):
            row = db.scalar(select(QuizQuestion).where(QuizQuestion.quiz_id == quiz.id, QuizQuestion.position == q_position))
            values = {"prompt": prompt, "question_type": "true_false" if choices == ["True", "False"] else "multiple_choice", "options_json": json.dumps(choices), "correct_answer": answer, "explanation": explanation}
            if not row:
                db.add(QuizQuestion(quiz_id=quiz.id, position=q_position, **values))
            else:
                for key, value in values.items():
                    setattr(row, key, value)
        _ensure_exercise(db, lesson, title, item[6], f"{item[5]} ကို isolated Python AI project ထဲတွင် လက်တွေ့လေ့ကျင့်ပါ။")
    db.flush()
    additional_report = seed_python_ai_additional_curriculum(db, course)
    course.duration_minutes = sum(
        lesson.duration_minutes or 50
        for module in db.scalars(select(CourseModule).where(CourseModule.course_id == course.id)).all()
        for lesson in db.scalars(select(Lesson).where(Lesson.module_id == module.id)).all()
    )
    db.flush()
    return additional_report


def import_python_ai_remaining_content(db, course):
    """Complete the planned 40-module Python AI curriculum idempotently."""
    lesson_kinds = [
        ("Concepts and boundaries", "the data, model, evaluation, or service concepts behind"),
        ("Guided implementation", "a reproducible Python AI implementation with validation for"),
        ("Safety, performance, and MLOps", "privacy, evaluation, observability, resource use, and lifecycle concerns for"),
        ("Professional AI project", "a portfolio-ready AI engineering project applying"),
    ]
    for module_position, module_title in enumerate(PLANNED_MODULES[1:], 2):
        module = db.scalar(select(CourseModule).where(CourseModule.course_id == course.id, CourseModule.order_index == module_position))
        if not module:
            module = CourseModule(course_id=course.id, title=module_title, order_index=module_position)
            db.add(module)
            db.flush()
        module.title = module_title
        existing = list(db.scalars(select(Lesson).where(Lesson.module_id == module.id).order_by(Lesson.order_index, Lesson.id)).all())
        target_count = max(4, len(existing))
        for lesson_position in range(1, target_count + 1):
            lesson = existing[lesson_position - 1] if lesson_position <= len(existing) else None
            kind, focus = lesson_kinds[(lesson_position - 1) % len(lesson_kinds)]
            title = lesson.title if lesson else f"{module_title}: {kind}"
            if not lesson:
                lesson = Lesson(module_id=module.id, title=title, slug=f"{module_position:02d}-{_slug(title)}", order_index=lesson_position, content_en="", content_mm="")
                db.add(lesson)
                db.flush()
            if not lesson.content_en or not lesson.content_en.strip():
                if "Vision" in module_title or "Image" in module_title:
                    code = "from PIL import Image\n\nimage = Image.new('RGB', (8, 8), color='white')\nprint(image.size)"
                    language = "python"
                elif "Language" in module_title or "Transform" in module_title or "LLM" in module_title or "RAG" in module_title:
                    code = "tokens = ['safe', 'synthetic', 'prompt']\nprint({'token_count': len(tokens), 'source': 'demo'})"
                    language = "python"
                elif "FastAPI" in module_title or "Agent" in module_title:
                    code = "from pydantic import BaseModel\n\nclass PredictionRequest(BaseModel):\n    text: str\n\ndef health():\n    return {'status': 'ok'}"
                    language = "python"
                elif "PyTorch" in module_title or "Neural" in module_title or "Gradient" in module_title:
                    code = "import torch\n\nx = torch.tensor([[1.0, 2.0]])\nprint(x.shape)"
                    language = "python"
                elif "Deployment" in module_title or "Docker" in module_title or "MLOps" in module_title:
                    code = "python -m pytest\npython -m pip check\n# Store model artifacts with version, checksum, owner, and rollback metadata."
                    language = "bash"
                else:
                    code = "from dataclasses import dataclass\n\n@dataclass\nclass Experiment:\n    name: str\n    seed: int = 42\n\nprint(Experiment('synthetic-ai-lab'))"
                    language = "python"
                lesson.content_en = f"""# {title}

## Introduction
This lesson develops {focus} {module_title.lower()} within a reproducible and responsible AI workflow.

## Learning objectives
- Explain the data, model, evaluation, safety, or service boundary involved.
- Build a small typed or deterministic example with explicit assumptions.
- Evaluate quality, privacy, resource use, limitations, and rollback evidence.

## Prerequisites
Complete Module 1 and earlier Python AI lessons. Use synthetic or approved data, a pinned environment, and a local or isolated lab.

## Detailed theory
{focus.capitalize()} is reliable only when the problem, dataset contract, intended use, feature/label or prompt boundary, metric, uncertainty, privacy, and deployment owner are explicit. A library call or high score does not prove generalization, fairness, safety, or production readiness. Keep data preparation separate from evaluation and protect model artifacts and credentials.

## Python AI example
```{language}
{code}
```

## Step-by-step workflow
1. Define the measurable task, intended use, and prohibited or high-risk use.
2. Record data provenance, license, privacy status, schema, split, and random seed.
3. Implement the smallest deterministic baseline with input and output validation.
4. Evaluate with task-appropriate metrics, error analysis, subgroup context, and uncertainty.
5. Document artifact version, dependencies, latency/resource budget, monitoring, human review, and rollback.

## Expected result
The example should return a small inspectable result related to {focus} {module_title.lower()}. Verify shapes, types, counts, status, metrics, and assumptions instead of copying an unexplained number.

## Common mistakes
- Leakage from future information, prompt context, or preprocessing fitted on test data.
- Reporting one metric without a baseline, error cost, subgroup analysis, or limitations.
- Loading private data or untrusted model files without authorization or verification.
- Deploying an AI response without validation, rate limits, human escalation, and rollback.

## Safety, performance, and MLOps
Use pinned dependencies, checksums, model cards, dataset cards, secret managers, access controls, redacted logs, rate limits, timeouts, drift and quality monitoring, evaluation gates, human review, and rollback triggers. Measure latency, memory, cost, and error rates with representative synthetic workloads.

## Practical exercise
Design an isolated {module_title.lower()} experiment with a dataset or prompt contract, expected result, evaluation metric, privacy control, resource budget, human review point, and rollback plan.

## Mini project
Build a small AI feature with reproducible preprocessing, a baseline model or deterministic service, evaluation report, FastAPI boundary, tests, model/data documentation, monitoring, and safe deployment notes.

## Summary
You can now apply {focus} {module_title.lower()} with explicit data, evaluation, safety, service, and lifecycle boundaries.
"""
            if not lesson.content_mm or not lesson.content_mm.strip():
                lesson.content_mm = f"{title}\n\nဤသင်ခန်းစာတွင် {module_title} အတွက် {focus} ကို reproducible နှင့် responsible AI workflow ဖြင့် လေ့လာမည်။ Dataset/prompt contract၊ provenance၊ metric၊ privacy၊ human review၊ monitoring နှင့် rollback ကို ရှင်းလင်းစွာ သတ်မှတ်ပါ။\n\nလက်တွေ့လေ့ကျင့်ခန်း\nSynthetic သို့မဟုတ် ခွင့်ပြုထားသော data ဖြင့် experiment တစ်ခုရေးပြီး expected result၊ evaluation၊ safety control၊ resource budget နှင့် rollback plan ထည့်ပါ။\n\nAcademy သည် arbitrary Python သို့မဟုတ် untrusted model artifact ကို execute/load မလုပ်ပါ။"
            lesson.title, lesson.slug = title, lesson.slug or f"{module_position:02d}-{_slug(title)}"
            lesson.description, lesson.duration_minutes = f"{focus} {module_title.lower()}", 55
            lesson.status, lesson.published = "published", True
            examples = list(db.scalars(select(CodeExample).where(CodeExample.lesson_id == lesson.id).order_by(CodeExample.position, CodeExample.id)).all())
            example_values = [("python", "main.py", "from dataclasses import dataclass\n\n@dataclass\nclass Result:\n    value: str\n\nprint(Result('safe synthetic AI result'))"), ("text", "verification.txt", "Verify data provenance, split/evaluation, output schema, privacy, artifact version, latency, monitoring, and rollback evidence.")]
            for position, (example_language, filename, example_code) in enumerate(example_values, 1):
                example = examples[position - 1] if len(examples) >= position else CodeExample(lesson_id=lesson.id, position=position)
                if example.id is None:
                    db.add(example)
                example.title = f"{title} — {example_language} example"
                example.language, example.filename, example.code = example_language, filename, example_code
                example.description = "Safe synthetic-data AI example with placeholders; the Academy does not execute arbitrary code or load untrusted artifacts."
                example.position = position
            quiz = db.scalar(select(LessonQuiz).where(LessonQuiz.lesson_id == lesson.id))
            if not quiz:
                quiz = LessonQuiz(lesson_id=lesson.id, title=f"{title} knowledge check", explanation="Review data contracts, evaluation, reproducibility, privacy, safety, and deployment boundaries.", status="published")
                db.add(quiz)
                db.flush()
            quiz.status = "published"
            questions = [
                (f"What should be explicit before applying {module_title.lower()}?", ["Problem, data/prompt contract, metric, safety, owner, and rollback", "Only the highest score", "A private credential in a notebook"], "Problem, data/prompt contract, metric, safety, owner, and rollback", "Responsible AI makes assumptions and operational boundaries visible."),
                ("True or false: a high evaluation score proves an AI system is safe and fair in every context.", ["True", "False"], "False", "Context, subgroup behavior, privacy, human review, and limitations need separate evidence."),
                ("Which practice improves reproducibility?", ["Pinned dependencies, provenance, deterministic seeds, documented splits, and versioned artifacts", "Tune on the final test repeatedly", "Hide the dataset source"], "Pinned dependencies, provenance, deterministic seeds, documented splits, and versioned artifacts", "Reproducibility requires software, data, and experiment context."),
                ("What belongs at an AI inference boundary?", ["Input validation, authorization, rate limits, output checks, monitoring, and rollback", "Unbounded prompts and no logging", "Secrets in client code"], "Input validation, authorization, rate limits, output checks, monitoring, and rollback", "AI services need normal application controls plus model-specific evaluation."),
            ]
            for question_position, (prompt, options, answer, explanation) in enumerate(questions, 1):
                question = db.scalar(select(QuizQuestion).where(QuizQuestion.quiz_id == quiz.id, QuizQuestion.position == question_position))
                data = {"prompt": prompt, "question_type": "true_false" if options == ["True", "False"] else "multiple_choice", "options_json": json.dumps(options), "correct_answer": answer, "explanation": explanation}
                if not question:
                    db.add(QuizQuestion(quiz_id=quiz.id, position=question_position, **data))
                else:
                    for key, value in data.items():
                        setattr(question, key, value)
    db.flush()
    all_lessons = list(db.scalars(select(Lesson).join(CourseModule).where(CourseModule.course_id == course.id)).all())
    for lesson in all_lessons:
        examples = list(db.scalars(select(CodeExample).where(CodeExample.lesson_id == lesson.id).order_by(CodeExample.position, CodeExample.id)).all())
        if len(examples) < 2:
            db.add(CodeExample(lesson_id=lesson.id, title=f"{lesson.title} verification", language="text", filename="verification.txt", code="Verify provenance, input/output schema, evaluation context, privacy, safety, resource use, monitoring, and rollback.", description="Safe AI verification checklist with synthetic data.", position=2))
        quiz = db.scalar(select(LessonQuiz).where(LessonQuiz.lesson_id == lesson.id))
        if quiz:
            questions = list(db.scalars(select(QuizQuestion).where(QuizQuestion.quiz_id == quiz.id).order_by(QuizQuestion.position, QuizQuestion.id)).all())
            while len(questions) < 4:
                position = len(questions) + 1
                question = QuizQuestion(
                    quiz_id=quiz.id,
                    position=position,
                    prompt="Which evidence should accompany a responsible Python AI result?",
                    question_type="multiple_choice",
                    options_json=json.dumps(["Metric context, provenance, limitations, privacy, and rollback evidence", "Only a copied score", "An exposed secret"]),
                    correct_answer="Metric context, provenance, limitations, privacy, and rollback evidence",
                    explanation="A useful AI result needs reproducible context, safety boundaries, and operational evidence.",
                )
                db.add(question)
                questions.append(question)
        lesson.status, lesson.published = "published", True
    course.duration_minutes = sum((lesson.duration_minutes or 55) for lesson in all_lessons)
    db.flush()
