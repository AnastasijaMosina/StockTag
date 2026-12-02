import { FileImage, ScanText, Tags } from "lucide-react";

import { Header } from "@/components/Header";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const workflow = [
  {
    icon: FileImage,
    title: "Choose your photos",
    description:
      "Access original files and read existing photo metadata.",
  },
  {
    icon: ScanText,
    title: "Generate metadata",
    description:
      "Create titles, descriptions, and keywords from resized image previews.",
  },
  {
    icon: Tags,
    title: "Review and export",
    description:
      "Review suggestions before writing IPTC/XMP metadata to your photos.",
  },
];

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-12 px-6 py-12 sm:py-20">
      <Header />

      <section className="max-w-2xl space-y-5">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">
          Your photos. Ready for stock.
        </h1>
        <p className="text-lg leading-8 text-muted-foreground">
          A foundation for AI-assisted photo tagging, with titles, descriptions,
          and keywords in one workflow.
        </p>
      </section>

      <section aria-labelledby="workflow-heading" className="space-y-5">
        <h2 id="workflow-heading" className="text-lg font-medium">
          Planned workflow
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {workflow.map(({ icon: Icon, title, description }) => (
            <Card key={title}>
              <CardHeader className="gap-3">
                <Icon className="size-6" aria-hidden="true" />
                <CardTitle>{title}</CardTitle>
                <CardDescription className="leading-6">
                  {description}
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      <footer className="border-t pt-6 text-sm leading-6 text-muted-foreground">
        Project setup is ready. Photo selection, AI generation, and metadata
        export are not implemented yet.
      </footer>
    </main>
  );
}
