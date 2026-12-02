import { Settings, Tags } from "lucide-react";

export function Header() {
  return (
    <header className="flex h-[65px] items-center px-6">
      <div className="flex items-center gap-2">
        <Tags className="size-7 text-[#6266d9]" aria-hidden="true" />
        <span className="text-[25px] font-bold tracking-tight">StockTag</span>
      </div>
      <div className="mx-5 h-7 w-px bg-[#e5e7ec]" />
      <span className="text-[15px] font-medium text-[#7b8092]">
        AI-powered photo keywording
      </span>
      <button className="ml-auto flex h-9 items-center gap-2 rounded-lg border border-[#dde0e7] bg-white px-3 text-sm font-semibold">
        <Settings className="size-4" />
        Settings
      </button>
    </header>
  );
}
