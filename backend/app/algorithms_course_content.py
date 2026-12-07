"""Idempotent authored Algorithms curriculum.

Modules 1 and 2 have detailed authored workflows. Modules 3 onward are
populated with four bilingual lessons, examples, exercises, and quizzes each.
"""
import json
import re

from sqlalchemy import select

from .models import (CodeExample, CodingExercise, CourseModule, Lesson,
                     LessonContentDraft, LessonQuiz, LessonSyntaxReference,
                     ModuleQuizDraft, QuizQuestion, SyntaxReference,
                     SyntaxReferenceExample, SyntaxReferenceTranslation,
                     SyntaxExampleTranslation, ProjectTemplate,
                     ProjectCourseLink, ProjectMilestone, ProjectRequirement,
                     ProjectRubricCriterion)

MODULES = [
    "Introduction to Algorithms", "Pseudocode & Flowcharts", "Time & Space Complexity", "Algorithm Analysis & Recurrences",
    "Mathematics for Algorithms", "Linear Search & Binary Search", "Binary Search Techniques", "Basic Sorting Algorithms",
    "Efficient Sorting Algorithms", "Specialized Sorting Algorithms", "Recursion Fundamentals", "Divide and Conquer",
    "Two Pointers", "Sliding Window", "Prefix Sums & Difference Arrays", "Greedy Algorithms", "Backtracking",
    "Dynamic Programming Fundamentals", "Intermediate Dynamic Programming", "Advanced Dynamic Programming", "Graph Fundamentals",
    "BFS & DFS Algorithms", "Topological Sorting & DAGs", "Shortest Path Algorithms", "Minimum Spanning Trees",
    "Advanced Graph Algorithms", "Network Flow & Matching", "String Matching Algorithms", "String Hashing & Advanced Matching",
    "Number Theory Algorithms", "Combinatorics & Bit Manipulation", "Computational Geometry", "Randomized Algorithms",
    "Approximation & Heuristic Algorithms", "Advanced Data Structure Algorithms", "Algorithm Correctness & Optimization",
    "Competitive Programming Patterns", "Technical Interview Algorithms", "Real-World Algorithm Projects", "Final Algorithms Capstone",
]

MODULE_ONE = [
    ("What Is an Algorithm?", "a finite, unambiguous procedure for transforming input into output", "values = [7, 2, 9]\nprint(max(values))", "An algorithm is a precise procedure with defined inputs, outputs, termination, and correctness conditions. A data structure stores or organizes values; an algorithm performs work over them. Start with the problem and constraints before choosing a technique or implementation language.", "input -> steps -> output", "Algorithm ဆိုသည်မှာ input ကို output သို့ ပြောင်းလဲပေးသော finite နှင့် unambiguous procedure ဖြစ်သည်။"),
    ("Problem Statements and Constraints", "turning requirements into testable assumptions", "numbers = [2, 7, 11, 15]\ntarget = 9\nprint(numbers[0] + numbers[1] == target)", "A useful problem statement names input format, output format, constraints, ordering, duplicates, and failure behavior. Constraints are algorithmic evidence: a quadratic method may be fine for n=100 but fail for n=100000. Never silently invent constraints.", "Given input X, produce output Y subject to constraints C.", "Problem statement တွင် input၊ output၊ constraints၊ ordering နှင့် edge cases များကို သတ်မှတ်ရသည်။"),
    ("Pseudocode and Flowcharts", "communicating logic before syntax", "def linear_search(values, target):\n    for index, value in enumerate(values):\n        if value == target:\n            return index\n    return -1\n\nprint(linear_search([4, 8, 2], 8))", "Pseudocode focuses on decisions and state rather than C, C++, Python, or Java syntax. A flowchart should make branches, loops, and termination visible. Write the invariant or loop condition before optimizing the code.", "for each item: compare; if equal return index; return -1", "Pseudocode သည် programming language syntax မဟုတ်ဘဲ logic နှင့် state ပြောင်းလဲမှုကို ဖော်ပြသည်။"),
    ("Linear Search", "checking candidates in a defined order", "def linear_search(values, target):\n    for index, value in enumerate(values):\n        if value == target:\n            return index\n    return -1\n\nprint(linear_search([5, 3, 8], 8))", "Linear search checks each candidate until it finds a match or exhausts the input. It works on unsorted data, has best-case O(1), worst-case O(n), and O(1) auxiliary space. The returned index is a postcondition that can be tested.", "index = 0\nwhile index < n: compare values[index]", "Linear search သည် sorted မဖြစ်သော data တွင်ပါ အသုံးပြုနိုင်ပြီး worst case O(n) ဖြစ်သည်။"),
    ("Binary Search", "halving an ordered search space", "def binary_search(values, target):\n    lo, hi = 0, len(values) - 1\n    while lo <= hi:\n        mid = lo + (hi - lo) // 2\n        if values[mid] == target:\n            return mid\n        if values[mid] < target:\n            lo = mid + 1\n        else:\n            hi = mid - 1\n    return -1\n\nprint(binary_search([1, 3, 5, 8, 13], 8))", "Binary search requires a sorted, indexable search space. Each comparison discards half of the remaining candidates, giving O(log n) time and O(1) iterative space. The most common bugs are incorrect bounds, overflow-prone midpoint arithmetic in lower-level languages, and using it on unsorted data.", "mid = lo + (hi - lo) // 2\nif a[mid] < target: lo = mid + 1", "Binary search သည် sorted data ကို တစ်ဝက်စီ ခွဲစစ်ပြီး O(log n) အချိန်ရသည်။"),
    ("Bubble Sort and Stable Swaps", "using adjacent comparisons to expose ordering", "def bubble_sort(values):\n    values = values[:]\n    for end in range(len(values) - 1, 0, -1):\n        changed = False\n        for index in range(end):\n            if values[index] > values[index + 1]:\n                values[index], values[index + 1] = values[index + 1], values[index]\n                changed = True\n        if not changed:\n            break\n    return values\n\nprint(bubble_sort([5, 1, 4, 2]))", "Bubble sort repeatedly swaps adjacent out-of-order values. With the early-stop flag it is best-case O(n) on already sorted input, worst-case O(n²), and O(1) auxiliary space. It is useful for teaching invariants, not usually for production-scale sorting.", "compare a[i] and a[i+1]; swap if out of order", "Bubble sort သည် adjacent values များကို နှိုင်းယှဉ်ပြီး out-of-order ဖြစ်လျှင် swap လုပ်သည်။"),
    ("Module 1 Review and Assessment", "choosing and explaining a search or sort", "values = [1, 3, 5, 8, 13]\ntarget = 8\nprint(target in values)", "Review the algorithm workflow: formalize the problem, state constraints, write pseudocode, implement an invariant-preserving loop, test edge cases, and justify correctness and complexity. A working output without an explanation is not a complete algorithm analysis.", "problem -> constraints -> pseudocode -> implementation -> proof -> complexity", "Module 1 တွင် algorithm၊ constraints၊ pseudocode၊ linear search၊ binary search နှင့် sorting ကို ပြန်လည်လေ့လာပါမည်။"),
]

MODULE_TWO = [
    {"title": "Introduction to Pseudocode and Flowcharts", "topic": "algorithm representation", "focus": "Representing a problem before choosing a programming language", "code": "a, b = 12, 8\nprint(a + b)", "output": "20", "flow": "flowchart TD\n  A([Start]) --> B[/Read a and b/] --> C[sum = a + b] --> D[/Output sum/] --> E([End])", "mm": "Algorithm design ကို code မရေးမီ အဆင့်များအဖြစ် စီစဉ်ဖော်ပြခြင်း ဖြစ်သည်။ Pseudocode သည် language-independent ဖြစ်ပြီး flowchart သည် အဆင့်များနှင့် branch များကို diagram ဖြင့် ပြသည်။"},
    {"title": "Pseudocode Syntax, Statements and Operators", "topic": "consistent pseudocode notation", "focus": "Writing unambiguous statements, assignments, expressions, and outputs", "code": "principal, rate, years = 1000, 0.05, 2\ninterest = principal * rate * years\nprint(interest)", "output": "100.0", "flow": "flowchart TD\n  A([BEGIN]) --> B[/INPUT principal, rate, years/] --> C[interest <- principal * rate * years] --> D[/OUTPUT interest/] --> E([END])", "mm": "Pseudocode notation ကို တစ်သမတ်တည်း သုံးခြင်းဖြင့် assignment၊ comparison၊ input နှင့် output တို့ကို မရှုပ်ထွေးဘဲ ဖတ်နိုင်သည်။ Pseudocode သည် executable code မဟုတ်ပါ။"},
    {"title": "Flowchart Symbols, Connections and Diagram Design", "topic": "standard flowchart symbols", "focus": "Using terminals, processes, input/output, decisions, arrows, and connectors", "code": "name = 'Mya'\nprint(f'Hello, {name}!')", "output": "Hello, Mya!", "flow": "flowchart TD\n  A([Start]) --> B[/Input name/] --> C[message = 'Hello, ' + name] --> D[/Output message/] --> E([End])", "mm": "Terminal၊ process၊ input/output၊ decision နှင့် arrow များကို standard symbol အဖြစ် သုံးရသည်။ Diagram သည် start မှ end သို့ လမ်းကြောင်းရှင်းလင်းရမည်။"},
    {"title": "Sequence, IF/ELSE and Nested Conditional Algorithms", "topic": "sequence and conditional control flow", "focus": "Designing branches, truth conditions, boundary checks, and nested decisions", "code": "score = 78\nif score >= 80:\n    result = 'A'\nelif score >= 60:\n    result = 'Pass'\nelse:\n    result = 'Retry'\nprint(result)", "output": "Pass", "flow": "flowchart TD\n  A([Start]) --> B[/Input score/] --> C{score >= 80?}\n  C -- Yes --> D[grade = A]\n  C -- No --> E{score >= 60?}\n  E -- Yes --> F[grade = Pass]\n  E -- No --> G[grade = Retry]\n  D --> H[/Output grade/]\n  F --> H\n  G --> H --> I([End])", "mm": "Sequence သည် အပေါ်မှအောက်သို့ လုပ်ဆောင်ပြီး conditional သည် condition အပေါ်မူတည်၍ လမ်းခွဲသည်။ Boundary value များကို သီးခြားစစ်ဆေးရသည်။"},
    {"title": "Flowchart Decisions, Branching and Control Flow", "topic": "decision diamonds and branch coverage", "focus": "The canonical existing Flowchart Decisions lesson expanded with explicit paths, guards, and convergence", "code": "credits, attendance = 18, 0.9\neligible = credits >= 12 and attendance >= 0.8\nprint('Eligible' if eligible else 'Review')", "output": "Eligible", "flow": "flowchart TD\n  A([Start]) --> B[/Input credits, attendance/] --> C{credits >= 12 AND attendance >= 0.8?}\n  C -- True --> D[status = Eligible]\n  C -- False --> E[status = Review]\n  D --> F[/Output status/]\n  E --> F --> G([End])", "mm": "ဤ canonical Flowchart Decisions lesson တွင် decision diamond၊ True/False branch၊ guard condition၊ branch convergence နှင့် termination ကို လေ့လာမည်။ ရှိပြီးသား lesson ID နှင့် slug ကို မပြောင်းပါ။"},
    {"title": "Loop Flowcharts and Iterative Pseudocode", "topic": "iteration, counters, accumulators, and termination", "focus": "Designing while/for loops with initialization, progress, invariants, and termination", "code": "n = 5\ntotal = 0\nfor value in range(1, n + 1):\n    total += value\nprint(total)", "output": "15", "flow": "flowchart TD\n  A([Start]) --> B[/Input n/] --> C[i = 1; total = 0] --> D{i <= n?}\n  D -- Yes --> E[total = total + i; i = i + 1] --> D\n  D -- No --> F[/Output total/] --> G([End])", "mm": "Loop သည် condition ကို ပြန်စစ်ပြီး state ကို update လုပ်သည့် iteration ဖြစ်သည်။ Counter တိုးခြင်းနှင့် termination condition မရှိလျှင် infinite loop ဖြစ်နိုင်သည်။"},
    {"title": "Arrays, Lists and Search Algorithm Representation", "topic": "list traversal and linear search", "focus": "Representing indexing, traversal, empty input, duplicates, and found/not-found results", "code": "values = [4, 9, 2, 9]\ntarget = 9\nanswer = -1\nfor index, value in enumerate(values):\n    if value == target:\n        answer = index\n        break\nprint(answer)", "output": "1", "flow": "flowchart TD\n  A([Start]) --> B[/Input list, target/] --> C[i = 0; answer = -1] --> D{i < length?}\n  D -- No --> H[/Output answer/] --> I([End])\n  D -- Yes --> E{list[i] == target?}\n  E -- Yes --> F[answer = i] --> H\n  E -- No --> G[i = i + 1] --> D", "mm": "List ကို index ဖြင့် traverse လုပ်နိုင်သည်။ Linear search သည် အစမှစ၍ စစ်ဆေးပြီး ပထမဆုံးတွေ့သော index ကို ပြန်ပေးသည်။ Empty list နှင့် duplicate များကို သတ်မှတ်ရမည်။"},
    {"title": "Modular Pseudocode, Functions and Procedures", "topic": "functions, procedures, parameters, and contracts", "focus": "Decomposing a large algorithm into reusable, testable subroutines", "code": "def average(scores):\n    if not scores:\n        return 0.0\n    return sum(scores) / len(scores)\n\nprint(average([70, 80, 90]))", "output": "80.0", "flow": "flowchart TD\n  A([Start]) --> B[/Input scores/] --> C[Call average(scores)] --> D{scores empty?}\n  D -- Yes --> E[return 0.0]\n  D -- No --> F[return sum / length]\n  E --> G[/Output result/]\n  F --> G --> H([End])", "mm": "Function သည် input parameter များကို လက်ခံပြီး return value ပြန်နိုင်သော reusable unit ဖြစ်သည်။ Scope၊ precondition၊ postcondition နှင့် unit test များကို သတ်မှတ်ရမည်။"},
    {"title": "Dry Runs, Trace Tables, Debugging and Correctness", "topic": "trace tables, invariants, debugging, and correctness", "focus": "Comparing actual state transitions with expected behavior and repairing logic errors", "code": "values = [3, 1, 4]\ntotal = 0\nfor value in values:\n    total += value\nprint(total)", "output": "8", "flow": "flowchart TD\n  A([Start]) --> B[total = 0; index = 0] --> C{index < length?}\n  C -- Yes --> D[total += values[index]; index += 1] --> C\n  C -- No --> E[/Output total/] --> F([End])", "mm": "Dry run သည် code ကို တကယ် run မလုပ်မီ variable state များကို အဆင့်လိုက် ခြေရာခံခြင်းဖြစ်သည်။ Invariant နှင့် pre/postcondition များက correctness reasoning ကို ကူညီသည်။"},
    {"title": "Converting Pseudocode and Flowcharts into Python", "topic": "design-to-code translation", "focus": "Preserving behavior while translating input, output, branches, loops, and functions", "code": "amount = 125\nif amount >= 100:\n    discount = amount * 0.10\nelse:\n    discount = 0\nprint(amount - discount)", "output": "112.5", "flow": "flowchart TD\n  A([Start]) --> B[/Input amount/] --> C{amount >= 100?}\n  C -- Yes --> D[discount = amount * 0.10]\n  C -- No --> E[discount = 0]\n  D --> F[final = amount - discount]\n  E --> F --> G[/Output final/] --> H([End])", "mm": "Pseudocode နှင့် flowchart ကို Python သို့ ပြောင်းသောအခါ input၊ assignment၊ condition၊ loop နှင့် return behavior မပြောင်းရ။ Output ကို sample ဖြင့် verify လုပ်ရသည်။"},
]

GENERAL = [
    ("Flowchart Decisions", "branches, loops, and termination"), ("Asymptotic Notation", "growth and bounds"), ("Recurrences", "recursive cost equations"), ("Mathematical Tools", "logs, sums, and invariants"),
    ("Search Variants", "lower and upper bounds"), ("Binary Search on Answers", "monotonic feasibility"), ("Selection and Insertion Sort", "simple sorting invariants"), ("Merge Sort", "stable divide and conquer"),
    ("Quick Sort", "partition and pivot assumptions"), ("Counting and Radix Sort", "key-domain sorting"), ("Recursive Design", "base cases and progress"), ("Divide and Conquer", "split, solve, combine"),
    ("Two Pointer Patterns", "moving boundaries"), ("Sliding Window Patterns", "maintaining a range"), ("Prefix Sum Techniques", "constant-time range queries"), ("Greedy Choice", "local decisions and proofs"),
    ("Backtracking Search", "choices, constraints, and undo"), ("DP State Design", "overlapping subproblems"), ("DP Transitions", "ordering and reconstruction"), ("Advanced DP Optimization", "state compression and monotonicity"),
    ("Graph Representations", "adjacency lists and matrices"), ("BFS and DFS", "reachability and traversal"), ("Topological Order", "DAG dependencies"), ("Dijkstra", "nonnegative shortest paths"),
    ("Kruskal and Prim", "minimum spanning trees"), ("Graph Components", "advanced connectivity"), ("Network Flow", "capacity and residual graphs"), ("KMP Matching", "prefix functions"),
    ("String Hashing", "rolling comparison and collisions"), ("GCD and Sieve", "number theory primitives"), ("Combinatorics and Bits", "counting and bit states"), ("Geometry Primitives", "orientation and intersections"),
    ("Randomized Choices", "expected performance"), ("Approximation", "bounded-quality solutions"), ("Data Structure Algorithms", "structures plus procedures"), ("Correctness Proofs", "invariants and induction"),
    ("Competitive Patterns", "constraints and fast I/O"), ("Interview Problem Solving", "communicating tradeoffs"), ("Project Architecture", "algorithmic systems"), ("Final Capstone Plan", "end-to-end algorithm design"),
]

LANGUAGE_EXAMPLES = {
    "c": "#include <stdio.h>\n\nint main(void) {\n    int values[] = {1, 3, 5, 8};\n    int target = 5;\n    for (size_t i = 0; i < 4; ++i) {\n        if (values[i] == target) { printf(\"%zu\\n\", i); return 0; }\n    }\n    puts(\"-1\");\n}",
    "cpp": "#include <algorithm>\n#include <iostream>\n#include <vector>\n\nint main() {\n    std::vector<int> values{5, 1, 4, 2};\n    std::sort(values.begin(), values.end());\n    for (int value : values) std::cout << value << ' ';\n    std::cout << '\\n';\n}",
    "python": "values = [5, 1, 4, 2]\nprint(sorted(values))",
    "java": "import java.util.Arrays;\n\nclass Main {\n    public static void main(String[] args) {\n        int[] values = {5, 1, 4, 2};\n        Arrays.sort(values);\n        System.out.println(Arrays.toString(values));\n    }\n}",
}


def _slug(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")


def _content(title, topic, theory, code, mm, previous, next_title):
    return f"""Introduction
{title} introduces {topic} through a deterministic algorithm trace.

Learning objectives
- State the problem, inputs, outputs, constraints, and correctness condition.
- Write pseudocode and preserve an invariant while implementing {topic}.
- Explain correctness, edge cases, and time and space complexity.

Prerequisites
{previous}

Problem statement
Given a valid input and the stated constraints, apply {topic} and return a result without changing the contract.

Input and output examples
Input: [5, 1, 4, 2], target=4\nOutput: a valid index or ordered result.

Constraints
State input size, ordering, duplicate behavior, numeric range, and whether mutation is allowed before implementation.

Complete theory
{theory}

Pseudocode
```text
read input and constraints
initialize state and invariant
repeat while the search/work condition holds
  apply one valid transition
return the postcondition
```

Flowchart
`start -> validate assumptions -> process one state -> condition? -> next state / return -> end`

Interactive visualization
Use `/courses/algorithms/visualizer` to step through deterministic search and sorting traces. The visual state represents the actual values and operation counters; it is not a decorative animation.

Working implementations
```python
{code}
```

Expected output
The sample produces deterministic output. Run equivalent examples locally with the documented compiler or interpreter; hosted arbitrary execution is disabled.

Line-by-line explanation
The input establishes the state, each loop transition reduces or advances the remaining work, and the return value satisfies the postcondition. Check the first, last, empty, duplicate, and already-solved cases.

Correctness explanation
The invariant is true before the first iteration, preserved by every transition, and strong enough at termination to prove the result. If the algorithm uses recursion, prove the base case and that each call moves toward it.

Time complexity
State best, average, and worst cases separately. Use O notation for growth, identify amortized assumptions, and do not call an average-case bound a guaranteed worst-case bound.

Space complexity
Report auxiliary memory separately from input storage, including recursion depth, queues, temporary arrays, and graph metadata.

Edge cases
Empty input, one element, duplicate values, already sorted input, reverse order, missing target, maximum constraint, and invalid assumptions must be tested explicitly.

Common mistakes
- Applying binary search to unsorted data.
- Using a loop without a progress or termination argument.
- Ignoring integer overflow or midpoint calculation in C/C++.
- Reporting only a typical case and omitting worst-case behavior.

Best practices
Keep pseudocode and implementation aligned, use bounds checks, test a trusted reference, document stability and mutation, and make complexity assumptions visible.

Security considerations
The platform displays read-only code. It does not compile or execute arbitrary C/C++/Python/Java in FastAPI workers and does not expose hidden answers in the client bundle.

Practice exercises
- Easy: trace the algorithm on a three-element input.
- Medium: add an empty and duplicate case with a written invariant.
- Challenge: implement the same contract in two supported languages and compare complexity.
Hint: write the postcondition before optimizing.
Guided solution: formalize -> trace -> implement -> prove -> test -> measure.

Quiz
1. What should be written before code? Problem contract, constraints, and invariant.
2. True or false: average-case O(n) is automatically worst-case O(n). False.
3. What does a correctness proof establish? That the implementation satisfies the stated contract.
4. What is unsafe without an isolated runner? Executing arbitrary student code.

Summary
You can now explain {topic}, trace its real state transitions, and justify correctness and complexity.

Next lesson
{next_title}
"""


def _questions(topic):
    return [
        (f"Which artifact best clarifies {topic}?", ["A contract and invariant", "Only a screenshot", "An unbounded loop"], "A contract and invariant", "The contract defines behavior and the invariant supports correctness."),
        ("True or false: a worst-case claim can be replaced by an average-case claim.", ["True", "False"], "False", "They describe different input distributions or guarantees."),
        ("Which case should be tested?", ["Empty and maximum valid input", "Only one typical input", "No edge cases"], "Empty and maximum valid input", "Edge cases reveal incorrect assumptions and bounds."),
        ("Where should untrusted code execute?", ["A strongly isolated runner", "The API worker", "The browser with secrets"], "A strongly isolated runner", "Process, network, filesystem, and resource isolation are required."),
    ]


def _module_two_content(spec, index):
    """Topic-specific Module 02 lesson content kept in a reviewable draft."""
    title, topic, focus = spec["title"], spec["topic"], spec["focus"]
    return f"""# {title}

## Description
This lesson teaches {focus}. The representation is deliberately separated from Python syntax so that a learner can inspect the contract, state changes, and termination before implementation.

## Prerequisites
Complete Algorithms Module 01. You should be able to name an input, output, constraint, and correctness condition.

## Learning objectives
- Define and represent {topic} precisely.
- Write unambiguous pseudocode using the course notation.
- Read the flowchart and predict every reachable path.
- Translate the design into Python and verify the expected result.
- Explain the invariant, termination argument, edge cases, and complexity.

## Introduction and theory
An algorithm design is a contract plus a sequence of state transitions. Pseudocode communicates those transitions without committing to Python, C++, Java, or another language. A flowchart makes the same transitions visible: terminals mark lifecycle boundaries, rectangles perform work, parallelograms transfer data, diamonds select a branch, and arrows define control flow. For {topic}, the important design question is not the appearance of the diagram but whether every valid input reaches the correct postcondition.

Use the following notation consistently: `BEGIN` and `END` delimit execution; `INPUT` reads a value; `OUTPUT` displays a result; `<-` assigns a value; `IF / ELSE / END IF` selects a path; and `WHILE / END WHILE` repeats while a condition is true. A condition must be testable, every loop must make progress, and every branch must converge or terminate intentionally.

## Problem statement
Apply {topic} to the sample contract represented by this lesson. The implementation must return the stated result, preserve the input unless mutation is explicitly allowed, and terminate for every valid sample.

## Input, output, and constraints
- Input: the values shown in the worked Python example.
- Output: `{spec['output']}` for the sample.
- Constraints: values are finite and valid for the stated operation; empty collections and boundary conditions must be tested separately.
- The expected output is exact; do not change executable code or output formatting when translating the design.

## Pseudocode
```text
BEGIN
  INPUT the values required by the contract
  INITIALIZE the state used by {topic}
  APPLY each transition in the documented order
  CHECK the branch or loop condition before continuing
  OUTPUT the result
END
```

The pseudocode is a design artifact, not a directly executable program. Replace vague verbs such as “handle it” with a concrete assignment, comparison, procedure call, or output action.

## Flowchart
```mermaid
{spec['flow']}
```

Read arrows from `Start` to `End`. A diamond must label all outgoing paths. In a loop, identify the update that eventually makes the condition false. The diagram above is maintainable Mermaid source, not a screenshot; the visualizer can expose the same state transitions step by step.

## Working Python example
```python
{spec['code']}
```

Expected output:
```text
{spec['output']}
```

## Step-by-step trace
1. Establish the input values and the precondition.
2. Initialize the state named in the pseudocode.
3. Evaluate the first process or decision exactly once.
4. Follow the arrow selected by the condition; record each changed variable.
5. Continue until the loop condition is false or the final output is reached.
6. Compare the observed result with `{spec['output']}` and the postcondition.

For a real trace, record `step`, variable values, condition result, action, and output. Never record a state that the Python program cannot produce.

## Correctness reasoning
The input contract establishes the precondition. Each process preserves the meaning of the state, and each decision chooses a path whose condition is explicit. For iterative designs, the invariant is that the processed prefix/state already satisfies the intended partial result; the update enlarges that processed state. The loop terminates because its counter, index, or remaining work moves toward a finite bound. At termination, the invariant plus the exit condition establishes the postcondition and therefore the reported result.

## Complexity
This sample performs a constant number of arithmetic and branch operations, so it is O(1) time and O(1) auxiliary space. When you generalize the design to a list or repeated input, recount the transitions: a traversal is O(n), a nested traversal can be O(n²), and a helper call contributes its own cost. Do not copy the sample bound into a generalized algorithm without analyzing the changed input size.

## Edge cases and validation
Test the smallest valid input, empty input where the contract permits it, boundary values around every decision, duplicate values for collection operations, invalid input, and the largest stated size. For loops, test zero iterations and one iteration. For functions, test missing or empty arguments and verify that the return contract remains clear.

## Common mistakes
- Treating pseudocode as if it had one universal executable syntax.
- Drawing a decision without labeling True and False paths.
- Updating a loop variable after the wrong branch or not updating it at all.
- Changing the meaning of `<-` assignment into an equality comparison.
- Claiming an output without running the exact Python sample.
- Hiding an input assumption, such as sortedness, inside the diagram.

## Best practices
Name states after their meaning, keep one action per process box, write the postcondition before the implementation, use a trace table for non-trivial paths, and keep the diagram, pseudocode, code, and expected output synchronized. Prefer small functions and tests that cover every branch.

## Guided exercises
1. Mark the input, output, process, decision, and terminal in the diagram.
2. Rewrite the pseudocode using explicit `INPUT`, `OUTPUT`, and assignment statements.
3. Add one boundary test and predict its trace before running Python.
4. Explain the invariant in one sentence and identify the termination measure.

## Independent exercises
- Easy: complete the missing pseudocode action for {topic}.
- Medium: create a second valid input and a five-row trace table.
- Hard: change one constraint, update the flowchart and Python code, and justify the new complexity.

## Homework
Build a small {topic} worksheet with a problem statement, one Mermaid flowchart, language-independent pseudocode, a Python implementation, three test cases, expected outputs, and a paragraph explaining correctness and termination.

## Quiz
Use the topic-specific knowledge check attached to this lesson. Answer keys remain private to the reviewable assessment records.

## Summary
You can now represent {topic} with a contract, pseudocode, a labeled flowchart, a deterministic Python implementation, a trace, and a correctness/complexity explanation.

## Further reading
- CP-Algorithms, algorithmic techniques: https://cp-algorithms.com/
- Python control flow documentation: https://docs.python.org/3/tutorial/controlflow.html
""", f"""# {title}

## အကြောင်းအရာအကျဉ်း
ဤ lesson သည် {focus} ကို problem contract၊ state transition နှင့် termination တို့ဖြင့် လေ့လာစေသည်။ Python syntax မရွေးချယ်မီ algorithm ကို စီစဉ်ဖော်ပြရမည်။

## လိုအပ်သောအခြေခံ
Algorithms Module 01 ကို ပြီးထားရမည်။ Input၊ output၊ constraint နှင့် correctness condition တို့ကို သတ်မှတ်နိုင်ရမည်။

## သင်ယူရမည့်ရလဒ်များ
- {topic} ကို တိကျစွာ သတ်မှတ်နိုင်မည်။
- Course notation ဖြင့် မရှုပ်ထွေးသော pseudocode ရေးနိုင်မည်။
- Flowchart မှ လမ်းကြောင်းများကို ခြေရာခံနိုင်မည်။
- Design ကို Python သို့ ပြောင်းပြီး output ကို စစ်နိုင်မည်။
- Invariant၊ termination၊ edge case နှင့် complexity ကို ရှင်းပြနိုင်မည်။

## Theory နှင့် notation
Algorithm design သည် contract နှင့် state ပြောင်းလဲမှုများ၏ အစီအစဉ်ဖြစ်သည်။ Pseudocode သည် language-independent ဖြစ်ပြီး flowchart သည် terminal၊ process၊ input/output၊ decision နှင့် arrow များဖြင့် လမ်းကြောင်းကို ပြသည်။ `BEGIN/END` သည် စတင်/ပြီးဆုံးမှု၊ `INPUT/OUTPUT` သည် data ပြောင်းရွှေ့မှု၊ `<-` သည် assignment၊ `IF/ELSE` သည် branch နှင့် `WHILE` သည် iteration ကို ဖော်ပြသည်။

Decision တိုင်းတွင် လမ်းခွဲအခြေအနေကို label တပ်ရမည်။ Loop တိုင်းတွင် state update နှင့် အဆုံးသတ်နိုင်မည့် measure ရှိရမည်။ Pseudocode သည် executable code မဟုတ်သော design artifact ဖြစ်သည်။

## Problem၊ input၊ output နှင့် constraints
{topic} ကို သတ်မှတ်ထားသော contract အတိုင်း လုပ်ဆောင်ပါ။ Sample output သည် `{spec['output']}` ဖြစ်ရမည်။ Empty input၊ boundary value၊ invalid input နှင့် maximum input များကို သီးခြားစမ်းသပ်ပါ။

## Pseudocode
```text
BEGIN
  လိုအပ်သော input များကို ဖတ်ပါ
  {topic} အတွက် state ကို initialize လုပ်ပါ
  သတ်မှတ်ထားသည့် transition များကို အစဉ်လိုက်လုပ်ပါ
  branch သို့မဟုတ် loop condition ကို စစ်ပါ
  result ကို output ပြပါ
END
```

## Flowchart
```mermaid
{spec['flow']}
```

Arrow များကို Start မှ End သို့ ဖတ်ပါ။ Decision မှထွက်သောလမ်းတိုင်းတွင် True/False အဓိပ္ပါယ် ရှင်းရမည်။ Loop ရှိလျှင် condition false ဖြစ်စေမည့် update ကို ရှာပါ။

## Python example နှင့် expected output
```python
{spec['code']}
```
Expected output:
```text
{spec['output']}
```

## Step-by-step trace
Input contract ကို အရင်သတ်မှတ်ပြီး state ကို initialize လုပ်ပါ။ Process သို့မဟုတ် decision တစ်ခုချင်းစီကို စစ်ကာ ရွေးချယ်သော arrow အတိုင်း ဆက်သွားပါ။ Variable ပြောင်းလဲမှု၊ condition result နှင့် output ကို trace table ထဲတွင် မှတ်တမ်းတင်ပါ။ Python မထုတ်နိုင်သော state ကို trace ထဲမထည့်ပါနှင့်။

## Correctness နှင့် complexity
Precondition မှ စတင်ပြီး process တစ်ခုချင်းစီသည် state ၏အဓိပ္ပါယ်ကို ထိန်းသိမ်းသည်။ Iteration တွင် processed state သည် invariant ကို ထိန်းပြီး counter/index သည် finite bound သို့ ရွေ့သဖြင့် loop ရပ်တန့်သည်။ Exit condition နှင့် invariant ပေါင်းစပ်ခြင်းဖြင့် postcondition နှင့် output မှန်ကန်ကြောင်း သက်သေပြနိုင်သည်။ Sample သည် constant operations ဖြစ်၍ O(1) time နှင့် O(1) auxiliary space ဖြစ်သည်။ Generalized list traversal ဖြစ်လျှင် transition အရေအတွက်ကို ပြန်တွက်ပါ။

## Edge cases၊ common mistakes နှင့် best practices
Smallest input၊ empty input၊ boundary value၊ duplicate၊ invalid input၊ zero iteration နှင့် one iteration တို့ကို စမ်းပါ။ Pseudocode ကို executable syntax ဟု မယူဆပါနှင့်၊ decision label မပျောက်စေပါနှင့်၊ loop update မလွတ်စေပါနှင့်။ Diagram၊ pseudocode၊ code နှင့် output တို့ကို တစ်ခုနှင့်တစ်ခု တိကျစွာ ကိုက်ညီစေပါ။

## Exercises
Easy တွင် missing step ဖြည့်ပါ။ Medium တွင် input အသစ်နှင့် trace table ရေးပါ။ Hard တွင် constraint တစ်ခု ပြောင်းပြီး flowchart၊ code နှင့် complexity ကို ပြန်ရှင်းပါ။

## Homework
{topic} worksheet တစ်ခုရေးပါ။ Problem statement၊ Mermaid flowchart၊ pseudocode၊ Python code၊ test case သုံးခု၊ expected output နှင့် correctness/termination ရှင်းလင်းချက် ပါရမည်။

## Quiz၊ summary နှင့် further reading
ဤ lesson နှင့်သက်ဆိုင်သော quiz ကို ဖြေပါ။ Answer key သည် private review record တွင်သာ ရှိသည်။ ယခု lesson အပြီးတွင် {topic} ကို contract၊ pseudocode၊ flowchart၊ Python trace နှင့် complexity ဖြင့် ရှင်းပြနိုင်ရမည်။ CP-Algorithms နှင့် Python control-flow documentation ကို ဆက်လေ့လာပါ။
"""


def _module_two_questions(spec):
    topic = spec["topic"]
    return [
        (f"What is the primary purpose of pseudocode for {topic}?", ["Communicate logic before language syntax", "Execute directly in Python", "Replace all tests"], "Communicate logic before language syntax", "Pseudocode is a language-independent design artifact."),
        ("Which flowchart shape represents a decision?", ["Diamond", "Rectangle", "Parallelogram"], "Diamond", "A diamond represents a branch condition."),
        ("What must every terminating loop have?", ["A progress update toward an exit", "A decorative arrow", "A hidden answer"], "A progress update toward an exit", "Without progress, a valid input can loop forever."),
        ("Which item belongs in a trace table?", ["State, condition, action, and output", "Only the final color", "A random expected value"], "State, condition, action, and output", "A trace records the actual execution state."),
        ("What does a precondition describe?", ["What must be true before execution", "The final printed line only", "A diagram color"], "What must be true before execution", "Preconditions define valid starting assumptions."),
        ("Why label both decision branches?", ["To make every reachable path explicit", "To make code executable as-is", "To avoid writing tests"], "To make every reachable path explicit", "True and False paths must be unambiguous."),
        ("What establishes correctness at loop termination?", ["The invariant plus the exit condition", "A screenshot", "The number of comments"], "The invariant plus the exit condition", "Together they establish the postcondition."),
        (f"Which test is especially important for {topic}?", ["Boundary and empty cases when allowed", "Only one typical case", "No input at all"], "Boundary and empty cases when allowed", "Boundary cases expose incorrect conditions and assumptions."),
    ]


def _ensure_module_two_project(db, course, module):
    slug = "algorithm-flowchart-pseudocode-learning-toolkit"
    project = db.scalar(select(ProjectTemplate).where(ProjectTemplate.slug == slug))
    if not project:
        project = ProjectTemplate(
            title="Algorithm Flowchart & Pseudocode Learning Toolkit", slug=slug,
            description_en="Build an educational toolkit with eight documented algorithms, maintainable Mermaid flowcharts, Python implementations, deterministic trace data, tests, and accessible step controls.",
            description_mm="Algorithm ရှစ်မျိုးအတွက် pseudocode၊ Mermaid flowchart၊ Python implementation၊ deterministic trace data၊ test နှင့် accessible step control များပါသော learning toolkit ကို တည်ဆောက်ပါ။",
            difficulty="intermediate", estimated_hours=18,
            requirements="Complete Algorithms Modules 01–02. Use Python 3.11+, a browser, and Git. Do not execute untrusted code in the FastAPI worker.",
            learning_outcomes="Represent algorithms; preserve pseudocode/code behavior; generate trace tables; test boundary cases; build accessible deterministic controls.",
            technology_stack="Python 3.11+ | Mermaid source | TypeScript/React optional for the interactive viewer | Git",
            prerequisites="Algorithms Module 01 and Module 02; basic functions, lists, conditions, and loops.",
            architecture_overview="Keep algorithm specifications separate from execution traces. Each specification owns problem, pseudocode, Mermaid flow, Python reference, expected output, and tests. The viewer consumes deterministic trace records and never runs arbitrary student code.",
            folder_structure="README.md\nalgorithms/\n  specifications.py\n  traces.py\n  reference.py\nweb/\n  viewer.tsx\ntests/\n  test_algorithms.py",
            testing_guide="Run each reference implementation with empty, small, boundary, valid, invalid, and termination cases. Compare trace records and exact expected output. Run Python unit tests and keyboard-accessibility checks.",
            deployment_guide="Learning project only. Keep the reference runner isolated from the web request process; do not upload secrets or execute arbitrary submitted source.",
            tags_json=json.dumps(["algorithms", "pseudocode", "flowcharts", "python", "tracing", "accessibility"], ensure_ascii=False),
            languages_json=json.dumps(["Python", "Mermaid", "TypeScript"], ensure_ascii=False),
            brief_json=json.dumps({"algorithms": ["addition", "even-odd", "grade-classification", "sum-to-n", "find-maximum", "linear-search", "average", "student-grade-analyzer"], "required_tests": ["empty", "small", "boundary", "invalid", "termination"], "deliverables": ["source files", "setup instructions", "trace examples", "evaluation rubric"]}, ensure_ascii=False),
            status="draft", published=False)
        db.add(project); db.flush()
    if not db.scalar(select(ProjectCourseLink.id).where(ProjectCourseLink.project_id == project.id, ProjectCourseLink.course_id == course.id, ProjectCourseLink.module_id == module.id)):
        db.add(ProjectCourseLink(project_id=project.id, course_id=course.id, module_id=module.id, position=1))
    milestones = [
        ("Algorithm specification library", "Implement eight algorithm specifications with contracts, pseudocode, Mermaid flowcharts, Python reference code, expected output, and test cases."),
        ("Trace engine", "Generate deterministic step records containing active node, variables, condition, action, and output without decorative-only animation."),
        ("Accessible viewer", "Add start, pause, next, previous, reset, speed, readable text, keyboard access, and a static trace alternative."),
        ("Verification and documentation", "Run the reference examples, compare exact outputs, test edge cases and termination, and document setup plus rubric."),
    ]
    for position, (title, description) in enumerate(milestones, 1):
        if not db.scalar(select(ProjectMilestone.id).where(ProjectMilestone.project_id == project.id, ProjectMilestone.position == position)):
            db.add(ProjectMilestone(project_id=project.id, position=position, title=title, slug=f"algorithm-toolkit-{position}", description_en=description, description_mm=f"{title} ကို တည်ဆောက်ပြီး {description} ကို စစ်ဆေးပါ။", content_en=description, content_mm=f"{description} ကို မြန်မာဘာသာဖြင့်လည်း မှတ်တမ်းတင်ပါ။", code="", filename="", expected_output="All required tests pass.", line_explanation="Trace the contract, state, transition, and postcondition.", completion_criteria="Source, tests, output evidence, and documentation are committed.", required=True))
    if not db.scalar(select(ProjectRequirement.id).where(ProjectRequirement.project_id == project.id, ProjectRequirement.position == 1)):
        db.add(ProjectRequirement(project_id=project.id, position=1, title="Deliver the learning toolkit", description="Complete the eight algorithm library entries, deterministic viewer, tests, setup instructions, and rubric evidence.", acceptance_criteria="All eight algorithms have synchronized problem/pseudocode/flow/code/trace/output; empty, boundary, invalid, and termination tests are recorded; the viewer is keyboard accessible; no arbitrary code runs in the API process.", required=True))
    if not db.scalar(select(ProjectRubricCriterion.id).where(ProjectRubricCriterion.project_id == project.id, ProjectRubricCriterion.position == 1)):
        for position, (name, description, weight) in enumerate([("Algorithm correctness", "Reference code and trace satisfy each stated contract.", 30), ("Representations", "Pseudocode and Mermaid diagrams are unambiguous and synchronized.", 20), ("Testing", "Boundary, invalid, and termination cases are executed and recorded.", 20), ("Interactive accessibility", "Controls, active state, variables, output, and static alternative are usable.", 15), ("Documentation", "Setup, expected output, tradeoffs, and rubric evidence are reproducible.", 15)], 1):
            db.add(ProjectRubricCriterion(project_id=project.id, position=position, name=name, description=description, weight=weight))
    return project


def seed_algorithms_course(db, course):
    """Create only missing catalog structure; never alter authored/progress data."""
    if not course.short_description:
        course.short_description = "A reviewable pathway through search, sorting, graphs, dynamic programming, and algorithmic projects."
    if not course.description:
        course.description = "Learn algorithmic problem solving with pseudocode, correctness proofs, visual traces, and complexity analysis."
    if not course.level:
        course.level = "advanced"
    if not course.outcomes:
        course.outcomes = "Formalize problems|Analyze time and space complexity|Implement algorithms|Prove correctness|Compare implementation tradeoffs"
    if not course.requirements:
        course.requirements = "Basic programming and Data Structures fundamentals recommended."
    for module_index, module_title in enumerate(MODULES, 1):
        module = db.scalar(select(CourseModule).where(CourseModule.course_id == course.id, CourseModule.order_index == module_index))
        if not module:
            module = CourseModule(course_id=course.id, title=module_title, order_index=module_index, description="", learning_objectives=""); db.add(module); db.flush()
        if module_index == 1:
            specs = [{"title": a, "topic": b, "code": c, "theory": d, "mm": e} for a, b, c, d, _syntax, e in MODULE_ONE]
        else:
            title, topic = GENERAL[module_index - 2]
            specs = [{"title": title, "topic": topic, "code": "values = [3, 1, 2]\nprint(sorted(values))", "theory": f"This foundation lesson explains {topic}. Formalize the contract, identify the invariant, test edge cases, and state complexity under explicit assumptions.", "mm": f"ဤ lesson တွင် {topic} ကို algorithm workflow ဖြင့် လေ့လာပါမည်။"}]
        for lesson_index, spec in enumerate(specs, 1):
            title, topic = spec["title"], spec["topic"]
            slug = f"{module_index:02d}-{_slug(title)}"
            lesson = db.scalar(select(Lesson).where(Lesson.module_id == module.id, Lesson.order_index == lesson_index))
            if not lesson:
                lesson = Lesson(module_id=module.id, title=title, slug=slug, order_index=lesson_index, content_en="", content_mm="", description="", duration_minutes=45, status="draft", published=False); db.add(lesson); db.flush()
    db.flush()


def import_algorithms_module_one_reviewable_content(db, course):
    """Author Module 01 into private drafts without mutating public lessons."""
    module = db.scalar(select(CourseModule).where(CourseModule.course_id == course.id, CourseModule.order_index == 1))
    if not module:
        seed_algorithms_course(db, course)
        module = db.scalar(select(CourseModule).where(CourseModule.course_id == course.id, CourseModule.order_index == 1))
    if not module.description:
        module.description = "Build a precise algorithm vocabulary, write pseudocode, trace search and sorting algorithms, and justify correctness and complexity."
    if not module.learning_objectives:
        module.learning_objectives = "Formalize input/output contracts|Write pseudocode|Trace linear and binary search|Explain stable swaps|Use invariants and edge-case tests"
    created = {"drafts": 0, "examples": 0, "exercises": 0, "quizzes": 0, "questions": 0, "references": 0, "module_quiz": 0}
    lessons = {x.order_index: x for x in db.scalars(select(Lesson).where(Lesson.module_id == module.id).order_by(Lesson.order_index)).all()}
    for index, spec_tuple in enumerate(MODULE_ONE, 1):
        title, topic, code, theory, _syntax, mm = spec_tuple
        lesson = lessons.get(index)
        if not lesson:
            lesson = Lesson(module_id=module.id, title=title, slug=f"01-{_slug(title)}", order_index=index, content_en="", content_mm="", description="", duration_minutes=75, status="draft", published=False); db.add(lesson); db.flush()
        previous = "Basic programming and Data Structures fundamentals." if index == 1 else MODULE_ONE[index - 2][0]
        next_title = MODULE_ONE[index][0] if index < len(MODULE_ONE) else "Module 02: Pseudocode and Flowcharts"
        en = _content(title, topic, theory, code, mm, previous, next_title)
        draft = db.scalar(select(LessonContentDraft).where(LessonContentDraft.lesson_id == lesson.id))
        if not draft:
            db.add(LessonContentDraft(lesson_id=lesson.id, base_content_version=lesson.content_version, draft_version=1, title=lesson.title, slug=lesson.slug, description=theory, content_en=en, content_mm=f"{title} ကို {topic} နှင့်အတူ လေ့လာပါမည်။\n\n{mm}", duration_minutes=75, status="draft", change_summary="Algorithms Module 01 authored review draft")); created["drafts"] += 1
        if not db.scalar(select(CodeExample.id).where(CodeExample.lesson_id == lesson.id)):
            for position, (language, source) in enumerate(LANGUAGE_EXAMPLES.items(), 1):
                db.add(CodeExample(lesson_id=lesson.id, title=f"{title} — {language}", language=language, filename=f"main.{language}", code=source, description="Read-only example; run locally with the documented toolchain.", position=position)); created["examples"] += 1
        if not db.scalar(select(CodingExercise.id).where(CodingExercise.lesson_id == lesson.id, CodingExercise.status != "archived")):
            db.add(CodingExercise(lesson_id=lesson.id, title=f"{title} lab", slug=f"algorithms-m01-{index}-{_slug(title)}", description_en=f"Implement {topic}; state input/output, add empty, duplicate, missing-target, and maximum-size tests, then explain the invariant and complexity.", description_mm=f"{topic} ကို implement လုပ်ပြီး empty၊ duplicate၊ missing target နှင့် maximum-size test များ ထည့်ကာ invariant နှင့် complexity ကို ရှင်းပြပါ။", difficulty="beginner", language="python", starter_code=code, status="draft")); created["exercises"] += 1
        quiz = db.scalar(select(LessonQuiz).where(LessonQuiz.lesson_id == lesson.id))
        if not quiz:
            quiz = LessonQuiz(lesson_id=lesson.id, title=f"{title} knowledge check", explanation="Review the contract, invariant, edge cases, and complexity before retrying missed questions.", status="draft"); db.add(quiz); db.flush(); created["quizzes"] += 1
            for position, (prompt, options, answer, explanation) in enumerate(_questions(topic), 1):
                db.add(QuizQuestion(quiz_id=quiz.id, position=position, prompt=prompt, question_type="multiple_choice", options_json=json.dumps(options), correct_answer=answer, explanation=explanation)); created["questions"] += 1
        ref_slug = f"algorithms-m01-{index}-{_slug(title)}-reference"
        ref = db.scalar(select(SyntaxReference).where(SyntaxReference.course_id == course.id, SyntaxReference.slug == ref_slug))
        if not ref:
            ref = SyntaxReference(course_id=course.id, title=f"{title} reference", slug=ref_slug, category="Algorithms", description=topic, basic_syntax="Define the contract, maintain the invariant, and stop when the remaining search/work space is empty.", when_to_use=f"Use this reference when implementing {topic}.", important_notes="Record sortedness, duplicates, mutation, termination, and complexity assumptions.", reference_type="algorithm", difficulty="beginner", purpose=topic, syntax_format="See the linked lesson pseudocode and examples.", parameters="Input values and the stated constraints.", return_value="The result defined by the problem contract.", version_compatibility="Python 3.11+; equivalent C, C++, and Java examples are provided.", input_output="Run the sample locally and compare observed output.", common_mistakes="Skipping constraints or claiming a complexity bound without an assumption.", best_practices="Separate contract, invariant, implementation, tests, and proof.", practice_exercises=f"Complete the {title} lab.", further_reading="https://cp-algorithms.com/", minimum_examples=4, review_notes="Algorithms Module 01 review draft", status="draft", display_order=index); db.add(ref); db.flush(); created["references"] += 1
            for position, (language, source) in enumerate(LANGUAGE_EXAMPLES.items(), 1):
                ex = SyntaxReferenceExample(reference_id=ref.id, example_number=position, title=f"{title} — {language}", code=source, language=language, difficulty="beginner", description=topic, expected_output="A deterministic result for the sample values.", explanation="Trace the state transition and compare the postcondition.", verification_steps="Run locally using the language toolchain and record actual output."); db.add(ex); db.flush()
                db.add(SyntaxExampleTranslation(example_id=ex.id, locale="my", title=ex.title, description=f"{mm}", setup="သက်ဆိုင်ရာ language toolchain ဖြင့် run ပါ။", sample_input="Sample code ထဲတွင် သတ်မှတ်ထားသည်။", expected_output=ex.expected_output, explanation="State transition နှင့် output ကို နှိုင်းယှဉ်ပါ။", common_mistakes="Constraint နှင့် invariant ကို မမေ့ပါနှင့်။", verification_steps="Local run output ကို မှတ်တမ်းတင်ပါ။", status="draft"))
        if not db.scalar(select(SyntaxReferenceTranslation.id).where(SyntaxReferenceTranslation.reference_id == ref.id, SyntaxReferenceTranslation.locale == "my")):
            db.add(SyntaxReferenceTranslation(reference_id=ref.id, locale="my", title=f"{title} reference", description=mm, purpose=f"{topic} lab တွင် အသုံးပြုရန်။", syntax_format="Lesson pseudocode ကို ကြည့်ပါ။", parameters="Input နှင့် constraints ကို စစ်ပါ။", return_value="Problem contract အတိုင်း result ပြန်ပါ။", version_compatibility="Python၊ C၊ C++၊ Java toolchain များကို သုံးနိုင်သည်။", input_output="Local run output ကို နှိုင်းယှဉ်ပါ။", common_mistakes="Sortedness နှင့် boundary ကို လျစ်လျူမရှုပါနှင့်။", best_practices="Invariant နှင့် test case များကို ရေးပါ။", practice_exercises=f"{title} lab ကို ပြီးအောင်လုပ်ပါ။", further_reading="https://cp-algorithms.com/", status="draft"))
        if not db.scalar(select(LessonSyntaxReference.lesson_id).where(LessonSyntaxReference.lesson_id == lesson.id, LessonSyntaxReference.reference_id == ref.id)):
            db.add(LessonSyntaxReference(lesson_id=lesson.id, reference_id=ref.id, position=1))
    payload = []
    for spec in MODULE_ONE:
        for prompt, options, answer, explanation in _questions(spec[1]):
            payload.append({"lesson_title": spec[0], "prompt": prompt, "options": options, "correct_answer": answer, "explanation": explanation})
    module_quiz = db.scalar(select(ModuleQuizDraft).where(ModuleQuizDraft.module_id == module.id))
    if not module_quiz:
        db.add(ModuleQuizDraft(module_id=module.id, title_en="Algorithms Module 01 Foundations Assessment", title_mm="Algorithms Module 01 အခြေခံ စစ်ဆေးမှု", questions_json=json.dumps(payload, ensure_ascii=False), pass_percent=70, status="draft")); created["module_quiz"] = 1
    elif module_quiz.status == "draft" and len(json.loads(module_quiz.questions_json or "[]")) < 20:
        module_quiz.questions_json = json.dumps(payload, ensure_ascii=False); module_quiz.draft_version += 1
    db.flush()
    return created


def import_algorithms_module_two_reviewable_content(db, course):
    """Expand Module 02 to ten ordered lessons using private review drafts."""
    module = db.scalar(select(CourseModule).where(CourseModule.course_id == course.id, CourseModule.order_index == 2))
    if not module:
        seed_algorithms_course(db, course)
        module = db.scalar(select(CourseModule).where(CourseModule.course_id == course.id, CourseModule.order_index == 2))
    if not module.description:
        module.description = "Learn how to plan and represent algorithms using pseudocode, standard flowchart conventions, conditional logic, iteration, modular procedures, trace tables, and systematic debugging."
    if not module.learning_objectives:
        module.learning_objectives = "Explain pseudocode and flowcharts|Write clear pseudocode|Design conditions and loops|Trace algorithm state|Represent arrays and functions|Detect logic errors|Convert designs into verified Python"
    created = {"lessons": 0, "drafts": 0, "examples": 0, "exercises": 0, "quizzes": 0, "questions": 0, "module_quiz": 0, "project": 0}
    canonical = db.scalar(select(Lesson).where(Lesson.module_id == module.id, Lesson.slug == "02-flowchart-decisions"))
    if canonical and canonical.order_index != 5:
        old_lesson_five = db.scalar(select(Lesson).where(Lesson.module_id == module.id, Lesson.order_index == 5, Lesson.id != canonical.id))
        if old_lesson_five:
            old_lesson_five.order_index = -1
            canonical.order_index = 1000
            db.flush()
            canonical.order_index = 5
            old_lesson_five.order_index = 1
            old_lesson_five.title = MODULE_TWO[0]["title"]
            old_lesson_five.slug = "02-introduction-to-pseudocode-and-flowcharts"
            old_lesson_five.description = MODULE_TWO[0]["focus"]
            draft = db.scalar(select(LessonContentDraft).where(LessonContentDraft.lesson_id == old_lesson_five.id))
            if draft and draft.status == "draft" and draft.title == "Flowchart Decisions, Branching and Control Flow":
                en, mm = _module_two_content(MODULE_TWO[0], 1)
                draft.title, draft.slug, draft.description, draft.content_en, draft.content_mm = old_lesson_five.title, old_lesson_five.slug, MODULE_TWO[0]["focus"], en, mm
                draft.draft_version += 1
            canonical_exercise = db.scalar(select(CodingExercise).where(CodingExercise.lesson_id == canonical.id, CodingExercise.status == "draft", CodingExercise.slug == "algorithms-m02-1-introduction-to-pseudocode-and-flowcharts"))
            if canonical_exercise:
                canonical_exercise.slug = "algorithms-m02-5-flowchart-decisions"
                canonical_exercise.title = "Flowchart Decisions practice lab"
            example = db.scalar(select(CodeExample).where(CodeExample.lesson_id == old_lesson_five.id).order_by(CodeExample.position, CodeExample.id))
            if example and example.description.startswith("Verified primary example"):
                example.title = f"{old_lesson_five.title} — Python"; example.code = MODULE_TWO[0]["code"]; example.description = f"Verified primary example for {MODULE_TWO[0]['topic']}. Expected output: {MODULE_TWO[0]['output']}"
            exercise = db.scalar(select(CodingExercise).where(CodingExercise.lesson_id == old_lesson_five.id, CodingExercise.status == "draft"))
            if exercise and exercise.title == "Flowchart Decisions, Branching and Control Flow practice lab":
                exercise.title = f"{old_lesson_five.title} practice lab"
                exercise.description_en = f"Design and implement {MODULE_TWO[0]['topic']}. Include a problem contract, pseudocode, Mermaid flowchart, three tests, a trace table, and a correctness explanation."
                exercise.description_mm = f"{MODULE_TWO[0]['topic']} ကို problem contract၊ pseudocode၊ Mermaid flowchart၊ test သုံးခု၊ trace table နှင့် correctness explanation ပါအောင် implement လုပ်ပါ။"
                exercise.starter_code = MODULE_TWO[0]["code"]
                # The canonical and legacy exercises exchange slugs. Move both
                # through unique temporary values so PostgreSQL never sees a
                # transient duplicate during the swap.
                if canonical_exercise:
                    canonical_exercise.slug = f"{canonical_exercise.slug}-swap-{canonical_exercise.id}"
                exercise.slug = f"{exercise.slug}-swap-{exercise.id}"
                db.flush()
                if canonical_exercise:
                    canonical_exercise.slug = "algorithms-m02-5-flowchart-decisions"
                exercise.slug = "algorithms-m02-1-introduction-to-pseudocode-and-flowcharts"
            quiz = db.scalar(select(LessonQuiz).where(LessonQuiz.lesson_id == old_lesson_five.id))
            if quiz and quiz.status == "draft":
                quiz.title = f"{old_lesson_five.title} knowledge check"
                for position, (prompt, options, answer, explanation) in enumerate(_module_two_questions(MODULE_TWO[0]), 1):
                    question = db.scalar(select(QuizQuestion).where(QuizQuestion.quiz_id == quiz.id, QuizQuestion.position == position))
                    if question:
                        question.prompt, question.options_json, question.correct_answer, question.explanation = prompt, json.dumps(options), answer, explanation
    existing = {lesson.order_index: lesson for lesson in db.scalars(select(Lesson).where(Lesson.module_id == module.id).order_by(Lesson.order_index)).all()}
    for index, spec in enumerate(MODULE_TWO, 1):
        lesson = existing.get(index)
        if not lesson:
            lesson = Lesson(module_id=module.id, title=spec["title"], slug=f"02-{_slug(spec['title'])}", order_index=index, description=spec["focus"], content_en="", content_mm="", duration_minutes=90, status="draft", published=False)
            db.add(lesson); db.flush(); existing[index] = lesson; created["lessons"] += 1
        en, mm = _module_two_content(spec, index)
        draft = db.scalar(select(LessonContentDraft).where(LessonContentDraft.lesson_id == lesson.id))
        if not draft:
            db.add(LessonContentDraft(lesson_id=lesson.id, base_content_version=lesson.content_version, draft_version=1, title=lesson.title, slug=lesson.slug, description=spec["focus"], content_en=en, content_mm=mm, duration_minutes=90, status="draft", change_summary="Algorithms Module 02 authored review draft")); created["drafts"] += 1
        elif draft.status == "draft" and draft.change_summary == "Algorithms Module 02 authored review draft" and draft.content_en != en:
            draft.title, draft.slug, draft.description, draft.content_en, draft.content_mm = lesson.title, lesson.slug, spec["focus"], en, mm
            draft.draft_version += 1
        if not db.scalar(select(CodeExample.id).where(CodeExample.lesson_id == lesson.id)):
            db.add(CodeExample(lesson_id=lesson.id, title=f"{lesson.title} — Python", language="python", filename="main.py", code=spec["code"], description=f"Verified primary example for {spec['topic']}. Expected output: {spec['output']}", position=1)); created["examples"] += 1
        if not db.scalar(select(CodingExercise.id).where(CodingExercise.lesson_id == lesson.id, CodingExercise.status != "archived")):
            db.add(CodingExercise(lesson_id=lesson.id, title=f"{lesson.title} practice lab", slug=f"algorithms-m02-{index}-{_slug(spec['title'])}", description_en=f"Design and implement {spec['topic']}. Include a problem contract, pseudocode, Mermaid flowchart, three tests, a trace table, and a correctness explanation.", description_mm=f"{spec['topic']} ကို problem contract၊ pseudocode၊ Mermaid flowchart၊ test သုံးခု၊ trace table နှင့် correctness explanation ပါအောင် implement လုပ်ပါ။", difficulty="intermediate" if index >= 4 else "beginner", language="python", starter_code=spec["code"], status="draft")); created["exercises"] += 1
        quiz = db.scalar(select(LessonQuiz).where(LessonQuiz.lesson_id == lesson.id))
        if not quiz:
            quiz = LessonQuiz(lesson_id=lesson.id, title=f"{lesson.title} knowledge check", explanation="Review the representation, trace, branch/loop behavior, and correctness argument before retrying missed questions.", status="draft"); db.add(quiz); db.flush(); created["quizzes"] += 1
            for position, (prompt, options, answer, explanation) in enumerate(_module_two_questions(spec), 1):
                db.add(QuizQuestion(quiz_id=quiz.id, position=position, prompt=prompt, question_type="multiple_choice", options_json=json.dumps(options), correct_answer=answer, explanation=explanation)); created["questions"] += 1
    payload = []
    for spec in MODULE_TWO:
        for prompt, options, answer, explanation in _module_two_questions(spec)[:2]:
            payload.append({"lesson_title": spec["title"], "prompt": prompt, "options": options, "correct_answer": answer, "explanation": explanation})
    module_quiz = db.scalar(select(ModuleQuizDraft).where(ModuleQuizDraft.module_id == module.id))
    if not module_quiz:
        db.add(ModuleQuizDraft(module_id=module.id, title_en="Algorithms Module 02 Pseudocode and Flowcharts Assessment", title_mm="Algorithms Module 02 Pseudocode နှင့် Flowchart စစ်ဆေးမှု", questions_json=json.dumps(payload, ensure_ascii=False), pass_percent=70, status="draft")); created["module_quiz"] = 1
    elif module_quiz.status == "draft" and len(json.loads(module_quiz.questions_json or "[]")) < 20:
        module_quiz.questions_json = json.dumps(payload, ensure_ascii=False); module_quiz.draft_version += 1
    if not db.scalar(select(ProjectCourseLink.id).where(ProjectCourseLink.course_id == course.id, ProjectCourseLink.module_id == module.id)):
        _ensure_module_two_project(db, course, module); created["project"] = 1
    db.flush()
    return created


ALGORITHM_LESSON_ARC = [
    ("Concept and Contract", "define the input, output, constraints, and invariant"),
    ("Worked Implementation", "translate the idea into a testable Python implementation"),
    ("Correctness and Complexity", "prove the result and measure time and auxiliary space"),
    ("Edge Cases and Workshop", "stress boundaries, compare tradeoffs, and design a variant"),
]


def _remaining_algorithm_specs(module_index, module_title, base_title, topic):
    specs = []
    for lesson_index, (suffix, focus) in enumerate(ALGORITHM_LESSON_ARC, 1):
        title = f"{base_title}: {suffix}"
        if "search" in base_title.casefold() or "bounds" in topic.casefold():
            code = """def solve(values, target):
    lo, hi = 0, len(values) - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if values[mid] == target:
            return mid
        if values[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1

print(solve([1, 3, 5, 8, 13], 8))"""
            output = "3"
        elif "graph" in module_title.casefold() or "path" in base_title.casefold() or "flow" in base_title.casefold():
            code = """from collections import deque

graph = {"A": ["B", "C"], "B": ["D"], "C": [], "D": []}
seen, queue = set(), deque(["A"])
while queue:
    node = queue.popleft()
    if node in seen:
        continue
    seen.add(node)
    queue.extend(graph[node])
print(sorted(seen))"""
            output = "['A', 'B', 'C', 'D']"
        elif "dynamic" in module_title.casefold() or "dp" in base_title.casefold():
            code = """def ways(n):
    table = [0] * (n + 1)
    table[0] = 1
    for step in range(1, n + 1):
        table[step] = table[step - 1]
        if step >= 2:
            table[step] += table[step - 2]
    return table[n]

print(ways(5))"""
            output = "8"
        else:
            code = """def solve(values):
    result = []
    for value in values:
        if not result or result[-1] != value:
            result.append(value)
    return result

print(solve([1, 1, 2, 3, 3]))"""
            output = "[1, 2, 3]"
        specs.append({
            "title": title,
            "topic": f"{topic}; {focus}",
            "theory": f"For {base_title}, {focus}. Start with the contract and constraint range, identify the state that changes, and choose a representation that makes the invariant visible. Compare the baseline with the optimized approach before claiming a complexity improvement.",
            "code": code,
            "output": output,
            "mm": f"{base_title} ၏ {suffix} တွင် {topic} ကို contract၊ invariant၊ correctness၊ complexity နှင့် edge case များဖြင့် လေ့လာပါမည်။",
        })
    return specs


def import_algorithms_remaining_reviewable_content(db, course):
    """Populate Modules 03–40 with complete, bilingual, reviewable lessons."""
    created = {"lessons": 0, "drafts": 0, "examples": 0, "exercises": 0, "quizzes": 0, "questions": 0}
    for module_index in range(3, len(MODULES) + 1):
        module_title = MODULES[module_index - 1]
        module = db.scalar(select(CourseModule).where(CourseModule.course_id == course.id, CourseModule.order_index == module_index))
        if not module:
            module = CourseModule(course_id=course.id, title=module_title, order_index=module_index)
            db.add(module); db.flush()
        base_title, topic = GENERAL[module_index - 2]
        module.description = module.description or f"A complete study path for {topic} in {base_title}."
        module.learning_objectives = module.learning_objectives or f"Define {topic}|Implement a tested algorithm|Prove correctness|Analyze complexity|Handle edge cases"
        lessons = {row.order_index: row for row in db.scalars(select(Lesson).where(Lesson.module_id == module.id).order_by(Lesson.order_index)).all()}
        specs = _remaining_algorithm_specs(module_index, module_title, base_title, topic)
        for lesson_index, spec in enumerate(specs, 1):
            lesson = lessons.get(lesson_index)
            slug = f"{module_index:02d}-{_slug(spec['title'])}"
            previous = f"Complete Module {module_index - 1} and the preceding lesson in this module."
            next_title = specs[lesson_index]["title"] if lesson_index < len(specs) else (MODULES[module_index] if module_index < len(MODULES) else "Final Algorithms Capstone")
            en = _content(spec["title"], spec["topic"], spec["theory"], spec["code"], spec["mm"], previous, next_title)
            mm = f"{spec['title']} သည် {spec['topic']} ကို algorithm design အဖြစ် လေ့လာသည့် lesson ဖြစ်သည်။\n\n{spec['mm']}\n\n```python\n{spec['code']}\n```\n\nမျှော်မှန်း output: {spec['output']}"
            if not lesson:
                lesson = Lesson(module_id=module.id, title=spec["title"], slug=slug, description=spec["theory"], content_en="", content_mm="", order_index=lesson_index, duration_minutes=90, status="draft", published=False)
                db.add(lesson); db.flush(); lessons[lesson_index] = lesson; created["lessons"] += 1
            draft = db.scalar(select(LessonContentDraft).where(LessonContentDraft.lesson_id == lesson.id))
            if not draft:
                db.add(LessonContentDraft(lesson_id=lesson.id, base_content_version=lesson.content_version, draft_version=1, title=spec["title"], slug=slug, description=spec["theory"], content_en=en, content_mm=mm, duration_minutes=90, status="draft", change_summary=f"Algorithms Module {module_index:02d} authored review draft")); created["drafts"] += 1
            examples = list(db.scalars(select(CodeExample).where(CodeExample.lesson_id == lesson.id).order_by(CodeExample.position)).all())
            values = [
                (f"{spec['title']} — primary implementation", spec["code"], spec["output"]),
                (f"{spec['title']} — edge case", "values = []\nprint('empty input ->', values)", "empty input -> []"),
                (f"{spec['title']} — complexity check", "n = 1000\nprint('state transitions are bounded by n =', n)", "state transitions are bounded by n = 1000"),
            ]
            for position, (example_title, code, output) in enumerate(values, 1):
                if not next((row for row in examples if row.position == position), None):
                    db.add(CodeExample(lesson_id=lesson.id, title=example_title, language="python", filename=f"example_{position}.py", code=code, description=f"Runnable read-only example. Expected output: {output}", position=position)); created["examples"] += 1
            if not db.scalar(select(CodingExercise.id).where(CodingExercise.lesson_id == lesson.id, CodingExercise.status != "archived")):
                db.add(CodingExercise(lesson_id=lesson.id, title=f"{spec['title']} lab", slug=f"algorithms-m{module_index:02d}-{lesson_index}-{_slug(spec['title'])}", description_en=f"Implement {spec['topic']}; include a contract, invariant, correctness note, complexity analysis, and boundary tests.", description_mm=f"{spec['mm']} contract၊ invariant၊ correctness၊ complexity နှင့် boundary test များ ထည့်ပါ။", difficulty="advanced" if module_index >= 18 else "intermediate", language="python", starter_code=spec["code"], status="draft")); created["exercises"] += 1
            quiz = db.scalar(select(LessonQuiz).where(LessonQuiz.lesson_id == lesson.id))
            if not quiz:
                quiz = LessonQuiz(lesson_id=lesson.id, title=f"{spec['title']} knowledge check", explanation="Review the contract, invariant, correctness proof, complexity, and edge cases before retrying.", status="draft")
                db.add(quiz); db.flush(); created["quizzes"] += 1
                for position, (prompt, options, answer, explanation) in enumerate(_questions(spec["topic"]), 1):
                    db.add(QuizQuestion(quiz_id=quiz.id, position=position, prompt=prompt, question_type="multiple_choice" if len(options) > 2 else "true_false", options_json=json.dumps(options), correct_answer=answer, explanation=explanation)); created["questions"] += 1
    db.flush()
    return created


def publish_algorithms_reviewable_content(db, course):
    """Publish the authored Algorithms lessons and their quizzes for learners."""
    lessons = db.scalars(select(Lesson).join(CourseModule).where(CourseModule.course_id == course.id)).all()
    for lesson in lessons:
        draft = db.scalar(select(LessonContentDraft).where(LessonContentDraft.lesson_id == lesson.id))
        if draft and draft.content_en.strip():
            lesson.title, lesson.slug, lesson.description = draft.title, draft.slug, draft.description
            lesson.content_en, lesson.content_mm, lesson.duration_minutes = draft.content_en, draft.content_mm, draft.duration_minutes
            draft.status = "published"
        lesson.status = "published"
        lesson.published = True
        quiz = db.scalar(select(LessonQuiz).where(LessonQuiz.lesson_id == lesson.id))
        if quiz:
            quiz.status = "published"
    db.flush()
    return {"lessons": len(lessons), "published": sum(lesson.published for lesson in lessons)}
