import type { Module } from "./types";

// A dedicated mathematics track: only the math that AI/LLM/agent engineering
// actually uses, each topic tied back to where it shows up in agent systems.
// Rendered as its own track in the UI alongside the 11 stages.

export const mathTrack: Module[] = [
  {
    id: "math-m1",
    title: "Linear Algebra & Matrix Calculus",
    summary: "The algebra of representations and gradients.",
    lessons: [
      {
        id: "math-l1",
        title: "Vectors, Matrices & the Operations Behind Attention",
        summary: "Dot products, matmuls, and norms — the ops inside every transformer layer.",
        objectives: [
          "Fluently compute matrix operations",
          "Interpret dot products as similarity",
          "Connect ops to attention and embeddings",
        ],
        prerequisites: [],
        difficulty: "core",
        estMinutes: 45,
        status: "skeleton",
        tags: ["math", "linear-algebra"],
      },
      {
        id: "math-l2",
        title: "Matrix Calculus & the Softmax Jacobian",
        summary: "Differentiating vector/matrix functions — the math backprop automates.",
        objectives: [
          "Compute gradients of vector functions",
          "Derive the softmax Jacobian",
          "Tie to backpropagation",
        ],
        prerequisites: ["math-l1"],
        difficulty: "advanced",
        estMinutes: 55,
        status: "skeleton",
        tags: ["math", "calculus"],
      },
    ],
  },
  {
    id: "math-m2",
    title: "Probability & Information Theory",
    summary: "Distributions, Bayes, entropy, and the divergences used to train and align models.",
    lessons: [
      {
        id: "math-l3",
        title: "Distributions, Conditional Probability & Bayes",
        summary: "The probabilistic view of prediction and belief updating.",
        objectives: [
          "Work with common distributions",
          "Apply Bayes' theorem",
          "Interpret model outputs as distributions",
        ],
        prerequisites: [],
        difficulty: "core",
        estMinutes: 50,
        status: "skeleton",
        tags: ["math", "probability"],
      },
      {
        id: "math-l4",
        title: "Entropy, Cross-Entropy & KL Divergence",
        summary: "Information-theoretic quantities behind loss functions and preference optimization.",
        objectives: [
          "Define entropy and cross-entropy",
          "Derive KL divergence and its asymmetry",
          "Connect to training and alignment objectives",
        ],
        prerequisites: ["math-l3"],
        difficulty: "advanced",
        estMinutes: 55,
        status: "skeleton",
        tags: ["math", "information-theory"],
      },
    ],
  },
  {
    id: "math-m3",
    title: "Optimization & Decision Math",
    summary: "Gradient descent, convexity, graphs/search, and MDP/RL mathematics.",
    lessons: [
      {
        id: "math-l5",
        title: "Gradient Descent & Convex Optimization Basics",
        summary: "How parameters are learned, and when optimization is easy.",
        objectives: [
          "Analyze gradient descent dynamics",
          "Recognize convex vs non-convex landscapes",
          "Reason about learning-rate effects",
        ],
        prerequisites: ["math-l2"],
        difficulty: "advanced",
        estMinutes: 55,
        status: "skeleton",
        tags: ["math", "optimization"],
      },
      {
        id: "math-l6",
        title: "Graph Theory, Search & MDP Mathematics",
        summary: "The math of planning: graphs, search complexity, Bellman equations.",
        objectives: [
          "Analyze search over graphs",
          "Derive the Bellman equations",
          "Connect to agent planning",
        ],
        prerequisites: ["math-l3"],
        difficulty: "research",
        estMinutes: 60,
        status: "skeleton",
        tags: ["math", "rl"],
      },
    ],
  },
];
