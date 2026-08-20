import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { compileMDX } from "next-mdx-remote/rsc";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeHighlight from "rehype-highlight";
import rehypeSlug from "rehype-slug";
import { mdxComponents } from "@/components/mdx";
import { Quiz } from "@/components/mdx/quiz";
import { Exercise } from "@/components/mdx/exercise";
import { CodeTutorial } from "@/components/mdx/code-tutorial";

const LESSONS_DIR = path.join(process.cwd(), "content", "lessons");

export async function lessonMdxExists(id: string): Promise<boolean> {
  try {
    await fs.access(path.join(LESSONS_DIR, `${id}.mdx`));
    return true;
  } catch {
    return false;
  }
}

// Bind the current lessonId into interactive components so lesson authors don't
// have to repeat it on every <Quiz>/<Exercise>/<CodeTutorial>.
function buildComponents(lessonId: string) {
  return {
    ...mdxComponents,
    Quiz: (props: Omit<ComponentProps<typeof Quiz>, "lessonId"> & { lessonId?: string }) => (
      <Quiz lessonId={lessonId} {...props} />
    ),
    Exercise: (props: Omit<ComponentProps<typeof Exercise>, "lessonId"> & { lessonId?: string }) => (
      <Exercise lessonId={lessonId} {...props} />
    ),
    CodeTutorial: (
      props: Omit<ComponentProps<typeof CodeTutorial>, "lessonId"> & { lessonId?: string },
    ) => <CodeTutorial lessonId={lessonId} {...props} />,
  };
}

type ComponentProps<T> = T extends (props: infer P) => unknown ? P : never;

export async function renderLessonMdx(id: string) {
  const source = await fs.readFile(path.join(LESSONS_DIR, `${id}.mdx`), "utf8");
  const { content } = await compileMDX({
    source,
    components: buildComponents(id),
    options: {
      parseFrontmatter: false,
      // Lesson MDX is author-trusted (shipped in-repo, not user-supplied), so we
      // allow JS expressions — required for data-carrying props like
      // <Quiz questions={[...]} /> and template-literal code props. next-mdx-remote
      // strips these by default (blockJS).
      blockJS: false,
      blockDangerousJS: false,
      mdxOptions: {
        remarkPlugins: [remarkMath],
        rehypePlugins: [
          rehypeSlug,
          [rehypeHighlight, { ignoreMissing: true }],
          rehypeKatex,
        ],
      },
    },
  });
  return content;
}
