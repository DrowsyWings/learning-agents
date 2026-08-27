import { ButtonLink } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <div className="text-5xl font-semibold text-primary">404</div>
      <h1 className="mt-3 text-xl font-semibold">Lesson not found</h1>
      <p className="mt-2 text-muted">
        That lesson id doesn&apos;t exist in the curriculum. Head back to the roadmap to find your
        place.
      </p>
      <div className="mt-6 flex gap-3">
        <ButtonLink href="/">Dashboard</ButtonLink>
        <ButtonLink href="/curriculum" variant="outline">
          Curriculum
        </ButtonLink>
      </div>
    </div>
  );
}
