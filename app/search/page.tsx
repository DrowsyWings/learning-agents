import { SearchClient } from "@/components/search-client";
import { SectionHeading } from "@/components/ui";

export default function SearchPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <SectionHeading
        eyebrow="Find"
        title="Search the curriculum"
        description="Jump to any lesson by title, concept, or tag across all eleven stages and the mathematics track."
      />
      <SearchClient />
    </div>
  );
}
