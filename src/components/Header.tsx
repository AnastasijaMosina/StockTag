import { Tags } from "lucide-react";

import { Badge } from "@/components/ui/badge";

export function Header() {
  return (
    <header className="flex items-center gap-3">
      <Tags className="size-7" aria-hidden="true" />
      <span className="text-xl font-semibold tracking-tight">StockTag</span>
      <Badge variant="secondary">Project starter</Badge>
    </header>
  );
}
