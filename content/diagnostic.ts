import type { DiagnosticQuestion } from "./types";

// Short placement diagnostic. Each question probes readiness for a stage; the
// results map (via lib/placement.ts) to a recommended curriculum entry point so
// the learner can skip what they already know rather than being forced through it.

export const diagnostic: DiagnosticQuestion[] = [
  {
    id: "d1",
    probesStageId: "s1",
    concept: "Gradient descent",
    prompt: "In gradient descent, parameters are updated in which direction relative to the gradient of the loss?",
    options: [
      "In the same direction as the gradient",
      "In the direction opposite the gradient",
      "Orthogonal to the gradient",
      "Randomly, scaled by the loss",
    ],
    answer: 1,
  },
  {
    id: "d2",
    probesStageId: "s1",
    concept: "Self-attention",
    prompt: "In scaled dot-product attention, the softmax is applied to which quantity?",
    options: [
      "The value vectors directly",
      "The query vectors directly",
      "The scaled query–key dot products",
      "The output after multiplying by V",
    ],
    answer: 2,
  },
  {
    id: "d3",
    probesStageId: "s2",
    concept: "Tool calling",
    prompt: "What does an LLM 'tool call' actually produce?",
    options: [
      "It directly executes code on the server",
      "A structured request naming a tool and arguments, which your code then runs",
      "A fine-tuned model checkpoint",
      "A vector embedding of the prompt",
    ],
    answer: 1,
  },
  {
    id: "d4",
    probesStageId: "s3",
    concept: "ReAct",
    prompt: "The ReAct pattern is best described as:",
    options: [
      "Training a model with reinforcement learning",
      "Interleaving reasoning traces with tool actions and observations",
      "A front-end framework for agents",
      "A method for quantizing model weights",
    ],
    answer: 1,
  },
  {
    id: "d5",
    probesStageId: "s4",
    concept: "MDP",
    prompt: "In a Markov Decision Process, the Markov property means:",
    options: [
      "Rewards are always deterministic",
      "The next state depends only on the current state and action, not the full history",
      "The policy must be deterministic",
      "There is no discount factor",
    ],
    answer: 1,
  },
  {
    id: "d6",
    probesStageId: "s5",
    concept: "RAG",
    prompt: "Retrieval-Augmented Generation primarily aims to:",
    options: [
      "Reduce model parameter count",
      "Ground generation in retrieved, relevant external context",
      "Replace the need for tokenization",
      "Train the model online during inference",
    ],
    answer: 1,
  },
  {
    id: "d7",
    probesStageId: "s7",
    concept: "Multi-agent supervisor",
    prompt: "A 'supervisor' architecture in multi-agent systems typically:",
    options: [
      "Runs all agents in a single prompt with no coordination",
      "Routes work to specialized worker agents and aggregates results",
      "Is only used for training, not inference",
      "Eliminates the need for any individual agent",
    ],
    answer: 1,
  },
  {
    id: "d8",
    probesStageId: "s9",
    concept: "Prompt injection",
    prompt: "Indirect prompt injection refers to:",
    options: [
      "The user typing a malicious instruction directly",
      "Malicious instructions hidden in external content the agent later reads",
      "A bug in the model's tokenizer",
      "Setting temperature too high",
    ],
    answer: 1,
  },
];
