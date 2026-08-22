import type { ComponentProps, ReactElement } from "react";
import { Callout } from "./callout";
import { Mermaid } from "./mermaid";
import { Quiz } from "./quiz";
import { Exercise } from "./exercise";
import { CodeTutorial } from "./code-tutorial";
import { ResourceList, Resource } from "./resources";

// Flatten MDX children (string | array | nested) into a single string.
function toText(node: unknown): string {
  if (node == null) return "";
  if (typeof node === "string") return node;
  if (Array.isArray(node)) return node.map(toText).join("");
  if (typeof node === "object" && "props" in (node as ReactElement)) {
    return toText((node as ReactElement<{ children?: unknown }>).props.children);
  }
  return "";
}

// Intercept ```mermaid fenced blocks and render them as diagrams instead of
// highlighted code. Everything else renders as a normal <pre> (styled by CSS,
// highlighted by rehype-highlight).
function Pre(props: ComponentProps<"pre">) {
  const child = props.children as ReactElement<{ className?: string; children?: unknown }> | undefined;
  const className = child?.props?.className ?? "";
  if (typeof className === "string" && className.includes("language-mermaid")) {
    return <Mermaid chart={toText(child?.props?.children).trim()} />;
  }
  return <pre {...props} />;
}

export const mdxComponents = {
  pre: Pre,
  Callout,
  Mermaid,
  Quiz,
  Exercise,
  CodeTutorial,
  ResourceList,
  Resource,
};
