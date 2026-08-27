# Curriculum

The complete roadmap of the AI Agents Engineering University: **11 cumulative stages** plus a dedicated
**mathematics track** — **67 lessons** in total, every one fully authored (✓). Each stage (except the
framework and research stages) culminates in a **guided build project** (🛠), and the program ends with a
capstone.

This document is generated from the structured curriculum data in `content/` (`stages.ts`,
`math-track.ts`, `projects.ts`), so it stays in sync with what the app actually renders.

## How to read this

- **Stages are cumulative** — each builds on the previous. Stage 3 (Agent Fundamentals) is the pivot
  where the deep-learning and LLM groundwork turns into agents.
- **The mathematics track runs in parallel** — pull in a math lesson whenever a stage leans on it (the
  lessons cross-link to it).
- **Projects are specs, not solutions** — problem statement, deliverables, and incremental milestones.
  You build them locally.
- **Every lesson** has: intuitive explanation · technical deep dive · mathematical foundations (KaTeX) ·
  hands-on code tutorial (local, no paid API) · real-world applications · verified external resources ·
  tiered exercises · a knowledge-check quiz.

Legend: ✓ authored · 🛠 project

---

## Stages

### Stage 1 — AI, ML & Deep Learning Foundations
*From perceptrons to transformers*

The deep-learning substrate modern LLMs stand on: optimization, backprop, sequence models, attention, and the transformer — built from first principles.

- **Paradigms & Learning Theory** — What learning means, and the families of methods that do it.
  - ✓ AI Paradigms: Symbolic vs. Statistical
  - ✓ Supervised, Unsupervised & Reinforcement Learning
  - ✓ Representation Learning & Embeddings
- **Neural Networks & Optimization** — The mechanics of training: forward pass, loss, backprop, gradient descent.
  - ✓ Neurons, Layers & Forward Propagation
  - ✓ Loss Functions & Cross-Entropy
  - ✓ Backpropagation from Scratch
  - ✓ Gradient Descent, Optimizers & Regularization
- **Sequences, Attention & Transformers** — From RNN limitations to self-attention and the full transformer block.
  - ✓ Sequence Modeling & the Limits of RNNs
  - ✓ Self-Attention & Multi-Head Attention
  - ✓ Positional Encoding & the Transformer Block
  - ✓ Tokenization, Pretraining & Inference
  - 🛠 **Project:** Transformer Attention from Scratch

### Stage 2 — LLM Engineering
*Building reliable applications on top of models*

Treat the LLM as a programmable component: prompting, structured output, tool calling, context engineering, evaluation, and cost/latency control.

- **Models, APIs & Inference** — The runtime surface: APIs, open vs closed weights, sampling, selection.
  - ✓ LLM APIs, Inference & Model Selection
  - ✓ Sampling, Temperature & Determinism
- **Prompting, Structure & Tools** — Prompt engineering, structured outputs, function/tool calling, streaming.
  - ✓ Prompt Engineering & Instruction Hierarchy
  - ✓ Structured Outputs & JSON Schemas
  - ✓ Function & Tool Calling
  - ✓ Streaming & Conversation Management
- **Context, Cost & Adaptation** — Context engineering, token/cost optimization, fine-tuning, quantization, routing.
  - ✓ Context Engineering & Window Management
  - ✓ Fine-Tuning, LoRA, QLoRA & Quantization
  - ✓ Cost, Latency, Routing & Evaluation
  - 🛠 **Project:** LLM App with Structured Output & Tools

### Stage 3 — AI Agent Fundamentals
*The central foundation — agents from first principles*

What an agent actually is: loops, state, actions/observations, reasoning, reflection, and the canonical architectures (ReAct, Plan-and-Execute, Reflection, hierarchical).

- **What Is an Agent?** — Definitions, the agent loop, autonomy, and state.
  - ✓ Agent vs. Chatbot vs. Workflow
  - ✓ The Agent Loop: Actions, Observations, State
- **Reasoning, Tools & Reflection** — How agents reason, choose tools, process observations, and self-correct.
  - ✓ ReAct: Reasoning + Acting
  - ✓ Reflection & Self-Correction
  - ✓ Tool Selection & Observation Processing
- **Agent Architectures Compared** — Plan-and-Execute, hierarchical, goal-oriented, and autonomous agents.
  - ✓ Plan-and-Execute & Hierarchical Agents
  - ✓ Agent Reliability & Termination
  - 🛠 **Project:** Reasoning Agent from Scratch (no framework)

### Stage 4 — Planning, Reasoning & Decision Making
*Search, MDPs, and LLM-based planning*

The decision-theoretic core: state-space and heuristic search, MCTS, MDPs/POMDPs, RL foundations, and how LLMs plan over long horizons.

- **Search & Classical Planning** — State-space search, heuristics, A*, tree search, MCTS.
  - ✓ State-Space & Heuristic Search (incl. A*)
  - ✓ Monte Carlo Tree Search
- **Decision Making Under Uncertainty** — Decision theory, MDPs, POMDPs, and RL foundations.
  - ✓ Markov Decision Processes
  - ✓ POMDPs & Reinforcement Learning Foundations
- **LLM-Based Planning** — Task decomposition, hierarchical planning, long-horizon execution.
  - ✓ Task Decomposition & Hierarchical Planning
  - ✓ Long-Horizon Execution & Failure Recovery
  - 🛠 **Project:** Planning & Execution Agent

### Stage 5 — Memory & Knowledge Systems
*Giving agents a past and a knowledge base*

Working/episodic/semantic/procedural memory, embeddings and vector search, RAG and its advanced/agentic/graph variants, and retrieval evaluation.

- **Memory Architectures** — Types of memory and how they are stored, retrieved, and consolidated.
  - ✓ Working, Episodic, Semantic & Procedural Memory
  - ✓ Consolidation, Summarization & Decay
- **Vectors, Retrieval & Search** — Embeddings, ANN search, vector DBs, hybrid search, reranking.
  - ✓ Embeddings, Similarity & ANN Search
  - ✓ Hybrid Search & Reranking
- **RAG & Knowledge Graphs** — RAG, advanced/agentic RAG, GraphRAG, and retrieval evaluation.
  - ✓ Retrieval-Augmented Generation
  - ✓ Agentic RAG & GraphRAG
  - 🛠 **Project:** Persistent-Memory Agent

### Stage 6 — Tools & External Systems
*How agents act on the world safely*

Tool schemas and selection, API/browser/DB/file/code tools, auth and permissions, error handling and sandboxing, and the Model Context Protocol (MCP).

- **Tools & Integrations** — Designing tools and integrating external systems.
  - ✓ Tool Schemas, Selection & Integrations
  - ✓ Errors, Retries, Timeouts & Sandboxing
- **Model Context Protocol (MCP)** — Standardizing tool discovery and interoperability.
  - ✓ MCP: Clients, Servers & Tool Discovery
  - 🛠 **Project:** Multi-Tool Research Agent (Agentic RAG)

### Stage 7 — Multi-Agent Systems
*Coordination, collaboration, and orchestration*

Communication and coordination, supervisor/hierarchical topologies, shared memory, debate and negotiation, dynamic orchestration, and multi-agent evaluation.

- **Coordination & Topologies** — How multiple agents communicate, divide work, and are supervised.
  - ✓ Communication, Coordination & Task Allocation
  - ✓ Supervisor & Hierarchical Architectures
- **Collaboration & Evaluation** — Debate, negotiation, conflict resolution, dynamic orchestration, evaluation.
  - ✓ Debate, Negotiation & Dynamic Orchestration
  - ✓ Multi-Agent Evaluation & Failure Handling
  - 🛠 **Project:** Multi-Agent Research Platform

### Stage 8 — Agent Frameworks & Ecosystem
*Frameworks — after you can build without them*

LangChain/LangGraph, CrewAI, AutoGen, OpenAI Agents SDK, Pydantic AI, LlamaIndex: their abstractions, execution models, trade-offs, and when NOT to use them.

- **Graph & Orchestration Frameworks** — LangChain/LangGraph and workflow-style orchestration.
  - ✓ LangChain & LangGraph
- **Role, SDK & Data Frameworks** — CrewAI, AutoGen, OpenAI Agents SDK, Pydantic AI, LlamaIndex.
  - ✓ CrewAI, AutoGen & Role-Based Multi-Agent
  - ✓ OpenAI Agents SDK, Pydantic AI & LlamaIndex

### Stage 9 — Evaluation, Reliability & Security
*Making agents trustworthy*

Benchmarks and metrics, LLM-as-judge vs human vs deterministic eval, tracing/observability, and the agent security surface: prompt injection, permissions, guardrails.

- **Evaluation & Observability** — Metrics, judging, testing, tracing, debugging.
  - ✓ Benchmarks, Metrics & LLM-as-a-Judge
  - ✓ Tracing, Logging & Debugging Agents
- **Agent Security** — Prompt injection, data leakage, permissions, guardrails, human approval.
  - ✓ Prompt Injection & the Agent Threat Model
  - ✓ Guardrails, Sandboxing & Human Approval
  - 🛠 **Project:** Agent Evaluation Framework

### Stage 10 — Production Agent Engineering
*Deploying and operating real agent systems*

Backend architecture (FastAPI), persistent state and checkpointing, job queues and event-driven execution, Docker, scaling, fault tolerance, monitoring, and cost/latency ops.

- **Backend & State** — Agent backends, persistent state, checkpointing, background execution.
  - ✓ Agent Backends, Persistent State & Checkpointing
  - ✓ Background Execution, Queues & Event-Driven Agents
- **Deploy, Scale & Operate** — Docker, scaling, fault tolerance, monitoring, cost/latency, human-in-the-loop.
  - ✓ Docker, Scaling & Fault Tolerance
  - ✓ Monitoring, Cost/Latency & Versioning
  - 🛠 **Project:** Production-Ready Agent Service

### Stage 11 — Advanced Agent Research
*Beyond framework-based development*

Frontier directions: agentic RL, world models and model-based planning, self-improving agents, computer/browser/coding/science agents, and reading the literature critically.

- **Learning & World Models** — Agentic RL, RL for LLM agents, world models, self-improvement.
  - ✓ Agentic RL & RL for LLM Agents
  - ✓ World Models, Long-Horizon & Self-Improving Agents
- **Applied Frontier Agents & Reading Research** — Computer/browser/coding/science agents and how to read papers.
  - ✓ Computer-Use, Browser & Coding Agents
  - ✓ Reading & Reproducing Agent Research

---

## Mathematics Track

Math that AI/agent engineering actually uses, each tied to where it appears.

- **Linear Algebra & Matrix Calculus** — The algebra of representations and gradients.
  - ✓ Vectors, Matrices & the Operations Behind Attention
  - ✓ Matrix Calculus & the Softmax Jacobian
- **Probability & Information Theory** — Distributions, Bayes, entropy, and the divergences used to train and align models.
  - ✓ Distributions, Conditional Probability & Bayes
  - ✓ Entropy, Cross-Entropy & KL Divergence
- **Optimization & Decision Math** — Gradient descent, convexity, graphs/search, and MDP/RL mathematics.
  - ✓ Gradient Descent & Convex Optimization Basics
  - ✓ Graph Theory, Search & MDP Mathematics

---

## Capstone

🛠 **Complete Agentic System** — Design and implement a full agentic system end to end: complex task
understanding, planning, decomposition, multiple tools, memory, retrieval, DB integration, multi-agent
orchestration, state, human-in-the-loop, security, evaluation, testing, observability, deployment, and
docs.
