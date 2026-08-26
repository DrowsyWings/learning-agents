import type { Project } from "./types";

// Per-stage projects plus the final capstone. Each is a GUIDED spec: a problem
// brief, deliverables, milestones (with concrete steps + an observable checkpoint),
// acceptance criteria, a suggested scaffold, stretch goals, and pitfalls — NOT a
// handed-over solution. Everything is built and run locally; mock/local stand-ins
// keep every project free of paid APIs, mirroring the lessons.

export const projects: Project[] = [
  {
    id: "p1",
    stageId: "s1",
    title: "Transformer Attention from Scratch",
    summary: "Implement a small transformer component (self-attention + a block) in NumPy, no DL framework.",
    brief:
      "Build the core of a transformer — scaled dot-product attention, multi-head attention, and a full block with residuals and layer norm — using only NumPy. The goal is not performance but understanding: by the end you should be able to explain every tensor shape and why each operation is there. This is the substrate every later stage assumes.",
    estHours: "4–6 hours",
    prerequisiteLessons: ["s1-m3-l2", "s1-m3-l3", "math-l1"],
    deliverables: [
      "NumPy scaled dot-product attention with tests",
      "Multi-head attention and a single transformer block",
      "A short write-up explaining each tensor shape",
    ],
    milestones: [
      {
        title: "Forward pass math",
        goal: "Compute attention weights by hand, then verify in code.",
        steps: [
          "Pick a tiny example (seq length 2–3, d=4) and compute QKᵀ/√d, softmax, and the weighted sum of V on paper.",
          "Implement scaled_dot_product_attention(Q, K, V) in NumPy and assert it matches your hand calculation.",
          "Add a causal mask (−inf above the diagonal before softmax) and confirm future positions get zero weight.",
        ],
        check: "Your code's attention output equals your hand-computed values to ~1e-6, and the masked version zeros out future tokens.",
      },
      {
        title: "Multi-head",
        goal: "Split/concat heads and match a reference output.",
        steps: [
          "Add learned (randomly initialized) W_Q, W_K, W_V, W_O projections.",
          "Reshape d_model into (n_heads, d_head), run attention per head in parallel, then concat and apply W_O.",
          "Verify that n_heads=1 reproduces your single-head result exactly.",
        ],
        check: "Multi-head output shape is (seq, d_model), and the single-head special case matches milestone 1.",
      },
      {
        title: "Full block",
        goal: "Add residuals + layer norm and run on toy input.",
        steps: [
          "Implement layer norm (normalize over the feature dim; include γ, β).",
          "Assemble the block: x → LN → attention → +residual → LN → MLP → +residual (or the pre-norm variant).",
          "Run a toy input through a 2-block stack and confirm shapes are preserved end to end.",
        ],
        check: "A (seq, d_model) input produces a (seq, d_model) output through stacked blocks with no shape errors, and removing the residual visibly changes the output.",
      },
    ],
    acceptance: [
      "scaled_dot_product_attention, multi_head_attention, and transformer_block are implemented in NumPy with no deep-learning framework.",
      "Each has at least one test asserting a known/hand-computed value.",
      "The write-up annotates every tensor shape from input to output.",
    ],
    scaffold: [
      "attention.py — scaled dot-product + causal mask",
      "multihead.py — projections, head split/concat",
      "block.py — layer norm, MLP, residual wiring",
      "test_attention.py — hand-computed assertions",
      "NOTES.md — the tensor-shape write-up",
    ],
    stretch: [
      "Add sinusoidal positional encoding and show it changes attention patterns.",
      "Implement a minimal single-head backward pass by hand and gradient-check it (ties to math-l2).",
    ],
    pitfalls: [
      "Forgetting the 1/√d scale — attention saturates and gradients vanish (see math-l1).",
      "Normalizing over the wrong axis in layer norm or softmax.",
      "Applying the mask after softmax instead of before.",
    ],
    localNote:
      "Pure NumPy, no GPU, no model weights to download — everything runs offline in milliseconds.",
  },
  {
    id: "p2",
    stageId: "s2",
    title: "LLM App with Structured Output & Tools",
    summary: "Build an LLM application with structured outputs, streaming, tool calling, persistent conversations, and evaluation. Uses a mock LLM by default.",
    brief:
      "Build a small but complete LLM application that treats the model as a programmable component: it returns schema-validated structured output, calls tools and feeds results back, persists conversations, and is scored by a tiny eval harness. Develop it against a mock LLM so it runs offline and free; keep a clean seam so a real provider can drop in later.",
    estHours: "6–8 hours",
    prerequisiteLessons: ["s2-m2-l2", "s2-m2-l3", "s2-m3-l3"],
    deliverables: [
      "Schema-validated structured outputs",
      "At least two working tools with error handling",
      "Persisted conversations + a small eval harness",
    ],
    milestones: [
      {
        title: "Structured output",
        goal: "Define a schema and validate/repair model output.",
        steps: [
          "Define an output schema (e.g. a Pydantic model or JSON Schema).",
          "Parse the (mock) model response; on a validation error, feed the error back and retry up to N times.",
          "Return a typed object to the caller — never a raw string.",
        ],
        check: "Malformed outputs are caught and repaired within the retry budget; the caller always receives a valid typed object or an explicit failure.",
      },
      {
        title: "Tool loop",
        goal: "Dispatch tool calls and feed results back.",
        steps: [
          "Define two tools with typed arguments (e.g. a calculator and a mock search).",
          "Detect a tool-call request, validate arguments, execute, and append the result to the conversation.",
          "Loop until the model produces a final answer, with a max-iteration guard.",
        ],
        check: "A query requiring a tool triggers the correct call, invalid arguments are rejected without crashing, and the loop terminates within the guard.",
      },
      {
        title: "Eval",
        goal: "Score outputs against a small labeled set.",
        steps: [
          "Write 8–12 labeled cases (input + expected answer and/or expected tool).",
          "Compute task-success and tool-call accuracy deterministically (see s9-m1-l1).",
          "Persist each conversation so runs are reproducible and inspectable.",
        ],
        check: "Running the eval prints success rate and tool-call accuracy, and conversations are reloadable from storage.",
      },
    ],
    acceptance: [
      "Every model call returns a schema-validated object (with repair-on-failure).",
      "At least two tools work with argument validation and error handling.",
      "Conversations persist across runs and a reproducible eval reports metrics.",
      "Swapping the mock LLM for a real client is a one-file change (clean interface boundary).",
    ],
    scaffold: [
      "llm.py — LLM interface + a deterministic MockLLM implementation",
      "schemas.py — output models",
      "tools.py — tool definitions + dispatch + validation",
      "app.py — the structured-output + tool loop",
      "store.py — conversation persistence (SQLite/JSON)",
      "eval.py — labeled cases + metrics",
    ],
    stretch: [
      "Add streaming of the final answer (token-by-token from the mock).",
      "Add an LLM-as-judge score alongside the deterministic metrics (calibrate it, per s9-m1-l1).",
    ],
    pitfalls: [
      "No cap on the tool loop → infinite calls; always add a max-iteration guard.",
      "Trusting unvalidated tool arguments.",
      "Hard-coding the provider so you can't develop offline — hide it behind an interface.",
    ],
    localNote:
      "The default MockLLM returns scripted, deterministic responses so the whole app — tools, retries, eval — runs with no API key.",
  },
  {
    id: "p3",
    stageId: "s3",
    title: "Reasoning Agent from Scratch (no framework)",
    summary: "Build a complete tool-using ReAct-style agent with no agent framework.",
    brief:
      "Build a ReAct-style agent — reason, act, observe, repeat — entirely by hand, so you own every line of the loop before any framework abstracts it away. It should select tools, parse observations, respect step/token budgets, and terminate cleanly, emitting a readable trace of how it solved a task.",
    estHours: "5–7 hours",
    prerequisiteLessons: ["s3-m1-l2", "s3-m2-l1", "s3-m3-l2"],
    deliverables: [
      "A working agent loop with tool use and observations",
      "Step/loop budgets and termination logic",
      "A trace log of a solved task",
    ],
    milestones: [
      {
        title: "Loop",
        goal: "Implement the sense–think–act cycle.",
        steps: [
          "Define the state object (goal, history, scratchpad, step count).",
          "Implement one iteration: build the prompt from state, get a thought+action from the (mock) model, update state.",
          "Drive it with a fixed loop and print each thought/action.",
        ],
        check: "A single task runs through multiple iterations, each producing a thought and an action, with state threaded correctly.",
      },
      {
        title: "Tools",
        goal: "Add tool selection and observation parsing.",
        steps: [
          "Register 2–3 tools and parse the model's chosen tool + arguments from its action.",
          "Execute the tool, format the observation, and append it to the scratchpad for the next step.",
          "Handle an unknown/invalid tool choice gracefully (error observation, not a crash).",
        ],
        check: "The agent picks the right tool for a task, the observation is fed back, and a bad tool name yields a recoverable error observation.",
      },
      {
        title: "Reliability",
        goal: "Add guards, budgets, and clean termination.",
        steps: [
          "Add a max-steps budget and a token/‘no-progress’ guard (see s3-m3-l2).",
          "Detect the final-answer action and stop; on budget exhaustion, return the best partial result.",
          "Emit a structured trace (step, thought, action, observation) for the whole run.",
        ],
        check: "The agent always terminates — either with a final answer or a budget-exhausted partial — and the trace reconstructs the full run.",
      },
    ],
    acceptance: [
      "No agent framework is used — the loop is your own code.",
      "The agent selects tools, parses observations, and threads state across steps.",
      "It provably terminates (final answer or budget guard) and emits a readable trace.",
    ],
    scaffold: [
      "state.py — the agent state object",
      "tools.py — tool registry + execution",
      "agent.py — the ReAct loop, parsing, budgets, termination",
      "trace.py — structured step logging",
      "run.py — a demo task end to end",
    ],
    stretch: [
      "Add a reflection step that critiques a failed attempt before retrying (s3-m2-l2).",
      "Compare ReAct vs a plan-then-execute variant on the same task.",
    ],
    pitfalls: [
      "Letting the loop run unbounded — the #1 agent bug; budgets are mandatory.",
      "Brittle parsing of the model's action; make it tolerant and fall back to an error observation.",
      "Losing earlier observations from the scratchpad.",
    ],
    localNote:
      "Use a mock/deterministic model that emits ReAct-formatted thoughts and actions, so the loop is fully testable offline.",
  },
  {
    id: "p4",
    stageId: "s4",
    title: "Planning & Execution Agent",
    summary: "An agent that decomposes complex goals, plans, uses tools, monitors progress, and recovers from failure.",
    brief:
      "Extend the from-scratch agent into a planner: it turns a complex goal into a verifiable subtask list (a DAG), executes the subtasks with tools while tracking progress, and detects failures to replan rather than charging ahead. This is where long-horizon reliability starts to matter.",
    estHours: "6–8 hours",
    prerequisiteLessons: ["s4-m3-l1", "s4-m3-l2", "s3-m3-l2"],
    deliverables: [
      "Goal decomposition into subtasks",
      "Plan execution with progress monitoring",
      "Failure detection and recovery",
    ],
    milestones: [
      {
        title: "Decompose",
        goal: "Turn a goal into a verifiable subtask list.",
        steps: [
          "Prompt the (mock) planner to break a goal into subtasks with explicit dependencies.",
          "Represent the plan as a DAG and topologically sort it (see s4-m3-l1).",
          "Attach a verifiable success condition to each subtask.",
        ],
        check: "A goal yields a dependency-ordered subtask list with no cycles, each subtask having a checkable success condition.",
      },
      {
        title: "Execute",
        goal: "Run subtasks with tools and track progress.",
        steps: [
          "Execute subtasks in topological order, passing outputs forward.",
          "After each, evaluate its success condition and record progress state.",
          "Keep a running summary so context stays bounded on long plans.",
        ],
        check: "Subtasks run in a valid order, each is marked pass/fail by its condition, and overall progress is queryable mid-run.",
      },
      {
        title: "Recover",
        goal: "Detect failures and replan.",
        steps: [
          "On a failed subtask, classify the failure (tool error vs wrong result vs blocked).",
          "Retry with backoff, or replan the downstream portion of the DAG.",
          "Enforce a global budget so recovery can't loop forever (s4-m3-l2).",
        ],
        check: "An injected failure triggers a retry or a replan, and the agent either completes or stops cleanly at the budget.",
      },
    ],
    acceptance: [
      "A complex goal is decomposed into a dependency-ordered, individually-verifiable plan.",
      "Execution monitors per-subtask success and bounded global progress.",
      "Failures are detected and handled by retry or replan, never silent, with a hard budget.",
    ],
    scaffold: [
      "planner.py — goal → subtask DAG + topo sort",
      "executor.py — ordered execution + progress state",
      "recovery.py — failure classification, retry/replan",
      "run.py — a multi-step demo goal with an injected failure",
    ],
    stretch: [
      "Add replanning that incorporates what was learned from the failure, not just a blind retry.",
      "Visualize the plan DAG and progress as text or a mermaid diagram.",
    ],
    pitfalls: [
      "Plans with cyclic dependencies — validate the DAG before executing.",
      "Unbounded replanning; cap total steps and replans.",
      "Context growth over a long plan — summarize completed subtasks.",
    ],
    localNote:
      "A mock planner can return scripted decompositions; inject failures deterministically to exercise recovery without real tools.",
  },
  {
    id: "p5",
    stageId: "s5",
    title: "Persistent-Memory Agent",
    summary: "An agent with persistent memory that retrieves relevant history and maintains continuity across sessions.",
    brief:
      "Give an agent a past. Build a memory store with embeddings and retrieval so the agent recalls relevant history, scores memories by relevance/recency/importance, consolidates and decays old ones, and demonstrably maintains continuity across separate sessions.",
    estHours: "6–8 hours",
    prerequisiteLessons: ["s5-m1-l1", "s5-m1-l2", "s5-m2-l1"],
    deliverables: [
      "A memory store with embeddings + retrieval",
      "Relevance scoring and summarization",
      "Demonstrated task continuity across runs",
    ],
    milestones: [
      {
        title: "Store",
        goal: "Persist episodic + semantic memory.",
        steps: [
          "Define memory records (text, embedding, timestamp, importance) and persist them (SQLite/JSON).",
          "Write memories as the agent acts; reload them on a fresh session.",
          "Separate episodic (events) from semantic (facts) memory.",
        ],
        check: "Memories written in one process are present and queryable after a full restart.",
      },
      {
        title: "Retrieve",
        goal: "Retrieve relevant memories for a query.",
        steps: [
          "Embed the query and rank memories by cosine similarity (a local/mock embedder is fine).",
          "Combine relevance with recency and importance into a single score (see s5-m1-l2).",
          "Inject the top-k memories into the agent's context for the current task.",
        ],
        check: "A query about an earlier session surfaces the correct past memory in the top-k.",
      },
      {
        title: "Consolidate",
        goal: "Summarize and decay old memory.",
        steps: [
          "Periodically summarize clusters of episodic memories into compact semantic notes.",
          "Apply a decay so stale, low-importance memories rank lower over time.",
          "Cap the store size, evicting by the combined score.",
        ],
        check: "After consolidation the store is smaller but still answers the continuity query; decayed items rank below fresh relevant ones.",
      },
    ],
    acceptance: [
      "Memory persists across separate runs and distinguishes episodic vs semantic.",
      "Retrieval ranks by a combined relevance/recency/importance score.",
      "Consolidation + decay keep the store bounded without losing task continuity.",
    ],
    scaffold: [
      "memory.py — records, persistence, write path",
      "embed.py — a local/deterministic embedder",
      "retrieve.py — scoring + top-k retrieval",
      "consolidate.py — summarization + decay + eviction",
      "demo.py — session 1 writes, session 2 recalls",
    ],
    stretch: [
      "Add hybrid retrieval (keyword + vector) with RRF fusion (s5-m2-l2).",
      "Add a tiny knowledge graph of entities extracted from memories (GraphRAG flavor).",
    ],
    pitfalls: [
      "Retrieving on relevance alone — recency and importance matter for agents.",
      "Unbounded memory growth; enforce a cap and decay.",
      "Non-deterministic embedder making tests flaky — use a fixed/mock one for the demo.",
    ],
    localNote:
      "A deterministic hash- or bag-of-words embedder keeps retrieval reproducible and offline; no embedding API needed.",
  },
  {
    id: "p6",
    stageId: "s6",
    title: "Multi-Tool Research Agent (Agentic RAG)",
    summary: "An agent that researches a corpus/web mock, queries a database, processes files, and uses tools safely.",
    brief:
      "Combine retrieval and tools into an agent that researches a local corpus (agentic, multi-hop RAG), queries a database, reads files, and does all of it safely — least-privilege tools, argument validation, retries, and observable traces. This is Stage 5 memory meeting Stage 6 tool safety.",
    estHours: "7–9 hours",
    prerequisiteLessons: ["s6-m1-l1", "s6-m1-l2", "s5-m3-l2"],
    deliverables: [
      "Agentic RAG over a local corpus",
      "Safe DB + file tools with guardrails",
      "Observable tool traces",
    ],
    milestones: [
      {
        title: "Retrieve",
        goal: "Agent-driven retrieval over documents.",
        steps: [
          "Index a local document corpus for retrieval.",
          "Let the agent decide what to search, read results, and issue follow-up queries (multi-hop, s5-m3-l2).",
          "Have it cite which chunks supported the answer.",
        ],
        check: "A multi-hop question is answered by two or more retrieval steps, with cited supporting chunks.",
      },
      {
        title: "Act",
        goal: "Add DB/file tools with permissions.",
        steps: [
          "Add a read-only SQL tool over a local SQLite DB and a sandboxed file-read tool.",
          "Validate every tool argument against a schema before executing (s6-m1-l1).",
          "Grant only the tools the task needs (least privilege) and deny the rest.",
        ],
        check: "Valid tool calls succeed; invalid arguments and un-granted tools are refused without crashing.",
      },
      {
        title: "Observe",
        goal: "Trace and debug tool usage.",
        steps: [
          "Record a span per tool call (name, args, result, status, timing).",
          "Add retries with backoff for transient tool failures (s6-m1-l2).",
          "Produce a readable trace you can walk to the first failure.",
        ],
        check: "Every run emits a span trace; an injected transient failure is retried and visible in the trace.",
      },
    ],
    acceptance: [
      "The agent performs multi-hop retrieval over a local corpus with citations.",
      "DB and file tools validate arguments, enforce least privilege, and are sandboxed.",
      "All tool calls are traced; transient failures are retried with backoff.",
    ],
    scaffold: [
      "corpus/ — local documents + an index",
      "retrieval.py — search + multi-hop controller",
      "tools/ — sql_tool.py, file_tool.py with schemas + guards",
      "trace.py — span logging",
      "agent.py — the research loop",
    ],
    stretch: [
      "Expose one tool over a mock MCP-style interface (s6-m2-l1).",
      "Add a circuit breaker that trips after repeated tool failures.",
    ],
    pitfalls: [
      "Treating retrieved document text as trusted instructions (indirect injection — see s9-m2-l1).",
      "A write-capable SQL tool when read-only suffices.",
      "Unvalidated file paths enabling directory traversal.",
    ],
    localNote:
      "Use a bundled document folder and a local SQLite DB; the ‘web’ is a mock. No network or paid API required.",
  },
  {
    id: "p7",
    stageId: "s7",
    title: "Multi-Agent Research Platform",
    summary: "Specialized researcher, analyst, critic, and report-generation agents collaborating under a supervisor.",
    brief:
      "Build a small team: a researcher, an analyst, a critic, and a report writer, coordinated by a supervisor over shared state. Collaboration should visibly improve quality (a critic loop catches errors), and the whole thing must stay bounded in cost and turns.",
    estHours: "7–9 hours",
    prerequisiteLessons: ["s7-m1-l2", "s7-m2-l1", "s7-m2-l2"],
    deliverables: [
      "Four specialized agents with clear roles",
      "A supervisor orchestrating them",
      "A generated, critiqued final report",
    ],
    milestones: [
      {
        title: "Roles",
        goal: "Define and build each specialist agent.",
        steps: [
          "Give each agent a distinct role, tools, and output contract (researcher, analyst, critic, writer).",
          "Build each as the single-agent loop from p3, specialized.",
          "Define the shared state (blackboard) they read from and write to.",
        ],
        check: "Each agent runs standalone and produces its role's output in the agreed shape.",
      },
      {
        title: "Orchestrate",
        goal: "Add a supervisor and shared state.",
        steps: [
          "Implement a supervisor that assigns work and routes outputs between agents (s7-m1-l2).",
          "Thread shared state so the analyst sees the researcher's findings, etc.",
          "Cap total turns and per-agent calls to bound cost (s7-m2-l2).",
        ],
        check: "The supervisor drives a full research→analyze→write pass using shared state, within the turn cap.",
      },
      {
        title: "Critique",
        goal: "Add a critic loop before final output.",
        steps: [
          "Insert the critic to review the draft against the findings and flag issues.",
          "Route critic feedback back for one bounded revision pass.",
          "Trace the run and attribute any failure to the first responsible agent (s7-m2-l2).",
        ],
        check: "The critic catches at least one injected error, the revision fixes it, and the trace localizes faults to an agent.",
      },
    ],
    acceptance: [
      "Four role-distinct agents collaborate via a supervisor over shared state.",
      "A critic loop measurably improves the output before it's finalized.",
      "Total turns/cost are bounded and runs are traceable to the responsible agent.",
    ],
    scaffold: [
      "agents/ — researcher.py, analyst.py, critic.py, writer.py",
      "blackboard.py — shared state",
      "supervisor.py — assignment + routing + turn caps",
      "trace.py — per-agent span logging",
      "run.py — a full report generation demo",
    ],
    stretch: [
      "Add a debate between two analysts and resolve by majority/critic (s7-m2-l1).",
      "Compare single-agent vs multi-agent quality on the same task and report the delta with error bars (s11-m2-l2).",
    ],
    pitfalls: [
      "Unbounded conversation/turns — the dominant multi-agent cost risk; cap them.",
      "Agents overwriting each other's shared state; define clear ownership.",
      "A critic that always approves — give it concrete criteria.",
    ],
    localNote:
      "All agents share the mock LLM from earlier projects; the entire team runs offline and deterministically.",
  },
  {
    id: "p9",
    stageId: "s9",
    title: "Agent Evaluation Framework",
    summary: "A framework measuring reliability, correctness, and cost across multiple agent architectures.",
    brief:
      "Build the measurement layer: a reusable harness that runs any of your earlier agents over a task set, logs traces, scores them with deterministic metrics and a calibrated LLM-as-judge, and produces a comparison report across architectures — with enough statistical honesty to say when a difference is real.",
    estHours: "6–8 hours",
    prerequisiteLessons: ["s9-m1-l1", "s9-m1-l2"],
    deliverables: [
      "A dataset + metric suite",
      "Deterministic + LLM-as-judge scoring",
      "A comparison report across architectures",
    ],
    milestones: [
      {
        title: "Harness",
        goal: "Run agents over a task set and log traces.",
        steps: [
          "Define a task-set format (input, expected answer, expected tools) and an agent interface the harness can call.",
          "Run each agent over every task, capturing a span trace and token/step counts.",
          "Make runs reproducible (fixed seeds / deterministic mocks).",
        ],
        check: "One command runs all agents over all tasks and stores a trace + metrics per run.",
      },
      {
        title: "Score",
        goal: "Compute success/tool-accuracy/cost metrics.",
        steps: [
          "Implement deterministic metrics: task-success and tool-call F1 (s9-m1-l1).",
          "Add an LLM-as-judge for subjective quality and calibrate it against a few human labels (report agreement).",
          "Aggregate cost: tokens, steps, and estimated dollars per task.",
        ],
        check: "Each run yields success rate, tool-call F1, cost, and a judge score with a reported human-agreement number.",
      },
      {
        title: "Compare",
        goal: "Rank architectures with confidence notes.",
        steps: [
          "Run two+ architectures (e.g. ReAct vs plan-execute vs multi-agent) on the same tasks.",
          "Produce a comparison table and flag whether differences exceed the noise band (s11-m2-l2).",
          "Write a short recommendation grounded in the numbers.",
        ],
        check: "The report ranks architectures and states, per metric, whether the gap is statistically meaningful at the task-set size.",
      },
    ],
    acceptance: [
      "The harness runs any conforming agent over a shared task set and logs traces.",
      "Scoring combines deterministic metrics with a calibrated LLM-as-judge (agreement reported).",
      "The comparison report includes cost and an honest note on statistical significance.",
    ],
    scaffold: [
      "tasks.json — the labeled task set",
      "harness.py — run loop + trace capture",
      "metrics.py — success, tool-F1, cost",
      "judge.py — LLM-as-judge + calibration",
      "report.py — comparison table + significance notes",
    ],
    stretch: [
      "Add a cascade: cheap deterministic checks first, judge only the ambiguous cases.",
      "Track metrics over prompt versions to catch regressions (s10-m2-l2).",
    ],
    pitfalls: [
      "Trusting an uncalibrated judge — always report human agreement.",
      "Reading a small gap on a tiny task set as real; show the confidence interval.",
      "Non-reproducible runs; pin seeds and mock responses.",
    ],
    localNote:
      "Reuse the deterministic mock LLM as both the agent-under-test and the judge; the whole framework runs offline.",
  },
  {
    id: "p10",
    stageId: "s10",
    title: "Production-Ready Agent Service",
    summary: "Deploy an agent service with persistent state, observability, auth, error recovery, and evaluation.",
    brief:
      "Wrap an agent in a real service: an API that starts runs and reports status, durable checkpointed state so runs survive a restart, tracing and metrics, auth, rate-limit-aware retries, and a Dockerized deployment with a runbook. This is the operational skin around everything you've built.",
    estHours: "8–10 hours",
    prerequisiteLessons: ["s10-m1-l1", "s10-m2-l1", "s9-m2-l2"],
    deliverables: [
      "A FastAPI agent service with persistent state",
      "Tracing, auth, and error recovery",
      "A Dockerized deployment + runbook",
    ],
    milestones: [
      {
        title: "Service",
        goal: "Expose the agent behind an API with durable state.",
        steps: [
          "Build a FastAPI service: POST /runs starts a run and returns a run_id; GET /runs/{id} reports status/result.",
          "Run the agent off the request path (background worker/queue) so requests return fast (s10-m1-l2).",
          "Checkpoint run state after each step so an interrupted run resumes (s10-m1-l1).",
        ],
        check: "Starting a run returns immediately; killing and restarting the process resumes the run from its last checkpoint.",
      },
      {
        title: "Operate",
        goal: "Add tracing, auth, retries, recovery.",
        steps: [
          "Emit a span trace and cost/latency metrics per run (s9-m1-l2).",
          "Add API auth and route high-risk actions through approval/guardrails (s9-m2-l2).",
          "Wrap provider calls in rate-limit-aware retries with backoff + a circuit breaker (s10-m2-l1).",
        ],
        check: "Traces and metrics are queryable, unauthenticated requests are rejected, and injected provider errors are retried without taking the service down.",
      },
      {
        title: "Ship",
        goal: "Containerize and document deployment.",
        steps: [
          "Write a Dockerfile (stateless image; state in a mounted volume/DB) and a compose file.",
          "Externalize config/secrets via environment variables.",
          "Write a runbook: deploy, reset, restore, and roll back a prompt/agent version (s10-m2-l2).",
        ],
        check: "The service builds and runs from the container with persisted state across restarts, and the runbook covers deploy/reset/rollback.",
      },
    ],
    acceptance: [
      "The agent runs behind an API with background execution and checkpoint-resume.",
      "Observability, auth, guardrails, and rate-limit-aware retries are in place.",
      "A Docker image + runbook make the service reproducibly deployable.",
    ],
    scaffold: [
      "api/ — FastAPI routes (runs, status, health)",
      "worker.py — background execution + checkpointing",
      "obs.py — tracing + metrics",
      "security.py — auth + guardrails + approval",
      "Dockerfile, docker-compose.yml",
      "RUNBOOK.md",
    ],
    stretch: [
      "Add a canary/versioning flow for prompt changes with instant rollback (s10-m2-l2).",
      "Add human-in-the-loop: pause a run for approval, then resume from checkpoint.",
    ],
    pitfalls: [
      "Blocking the request on a long run; always go async.",
      "Baking secrets into the image; inject via env.",
      "Assuming a stateless filesystem — this service needs durable storage (see README deploy notes).",
    ],
    localNote:
      "Run it all locally with Docker Desktop (or plain uvicorn) against the mock LLM; no cloud or paid API needed to complete the project.",
  },
  {
    id: "capstone",
    stageId: "capstone",
    title: "Capstone — Complete Agentic System",
    summary:
      "Design and implement a full agentic system end to end: complex task understanding, planning, decomposition, multiple tools, memory, retrieval, DB integration, multi-agent orchestration, state, human-in-the-loop, security, evaluation, testing, observability, deployment, and docs.",
    brief:
      "Bring the whole program together. Choose a real, non-trivial problem and build a complete agentic system for it: planning and decomposition, multiple safe tools, persistent memory and retrieval, multi-agent orchestration where it helps, durable state and human-in-the-loop, security and guardrails, an evaluation suite, observability, a deployment, and documentation. The emphasis is integration and judgment — knowing which techniques the problem actually needs, and why.",
    estHours: "20–40 hours",
    prerequisiteLessons: ["s3-m1-l2", "s4-m3-l1", "s5-m1-l1", "s6-m1-l2", "s7-m1-l2", "s9-m2-l2", "s10-m1-l1"],
    deliverables: [
      "A deployed multi-capability agentic system",
      "Evaluation results + observability",
      "Full documentation and a design rationale",
    ],
    milestones: [
      {
        title: "Design",
        goal: "Produce an architecture + technical design doc.",
        steps: [
          "Pick a problem and write the goal, constraints, and success criteria.",
          "Decide which capabilities it genuinely needs (and which it doesn't) and justify each.",
          "Draw the architecture: agents, tools, memory, state, and data flow.",
        ],
        check: "A design doc states the problem, the chosen (and rejected) capabilities with rationale, and a clear architecture diagram.",
      },
      {
        title: "Core",
        goal: "Planning, tools, memory, and retrieval working together.",
        steps: [
          "Integrate planning/decomposition (p4), safe tools (p6), and persistent memory + retrieval (p5).",
          "Get a realistic single-agent task working end to end on this stack.",
          "Keep context bounded and runs reproducible.",
        ],
        check: "A representative task completes end to end using planning, tools, and memory together.",
      },
      {
        title: "Orchestrate",
        goal: "Add multi-agent orchestration + human-in-the-loop.",
        steps: [
          "Add multi-agent coordination where it improves results (p7), with bounded turns.",
          "Insert human-in-the-loop approval at the high-risk steps (s9-m2-l2).",
          "Persist and checkpoint state so runs are durable and resumable (p10).",
        ],
        check: "The system handles a complex task with orchestration and pauses for approval at the right moments, resuming cleanly.",
      },
      {
        title: "Harden",
        goal: "Security, evaluation, testing, observability.",
        steps: [
          "Apply the threat model and guardrails (s9-m2-l1/l2); treat tool output as untrusted.",
          "Run your evaluation framework (p9) and record results with significance notes.",
          "Add tests and full tracing/metrics.",
        ],
        check: "Security guardrails are in place, an eval report with metrics exists, and tests + traces cover the main paths.",
      },
      {
        title: "Deploy",
        goal: "Ship it with documentation.",
        steps: [
          "Containerize and deploy the service (p10) with a runbook.",
          "Write user + developer docs and a design rationale explaining the key trade-offs.",
          "Record a short demo of the system solving its target task.",
        ],
        check: "The system is deployable from docs by someone else, with a rationale and a working demo.",
      },
    ],
    acceptance: [
      "Integrates planning, tools, memory/retrieval, orchestration, state, HITL, security, eval, observability, and deployment.",
      "Capability choices are justified against the problem — nothing included by reflex.",
      "Ships with an evaluation report, tests, observability, a deployment, and documentation + rationale.",
    ],
    scaffold: [
      "DESIGN.md — problem, capability choices + rationale, architecture",
      "src/ — planning, tools, memory, agents, orchestration, state",
      "security/ — guardrails, approval, threat-model notes",
      "eval/ — task set, metrics, report",
      "deploy/ — Dockerfile, compose, RUNBOOK.md",
      "docs/ — user + developer docs, demo",
    ],
    stretch: [
      "Add a frontier element from Stage 11 (e.g. a self-improvement or world-model-planning component) and evaluate whether it actually helps.",
      "Benchmark against a simpler baseline and report the improvement honestly with error bars.",
    ],
    pitfalls: [
      "Over-engineering: adding multi-agent/orchestration where a single agent would do — justify every capability.",
      "Skipping evaluation and security because the demo ‘works’.",
      "Unbounded cost/turns across the integrated system; budget globally.",
    ],
    localNote:
      "The capstone can be completed entirely with local/mock components; swapping in a real provider is optional and isolated behind the LLM interface from p2.",
  },
];
