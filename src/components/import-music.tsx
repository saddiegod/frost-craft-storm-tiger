import { useRef, type ChangeEvent } from "react";
import { Plus } from "lucide-react";
import { useLibraryStore } from "@/lib/store/library-store";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
  label?: string;
  variant?: "primary" | "subtle" | "ghost";
  className?: string;
};

export function ImportMusic({ label = "Añadir música", variant = "primary", className }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const importFiles = useLibraryStore((s) => s.importFiles);
  const importing = useLibraryStore((s) => s.importing);

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) void importFiles(Array.from(files));
    event.target.value = "";
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="audio/*,.mp3,.m4a,.aac,.flac,.wav,.ogg,.opus,.aiff,.aif"
        multiple
        className="hidden"
        onChange={onChange}
      />
      <Button
        variant={variant}
        className={cn(className)}
        disabled={importing}
        onClick={() => inputRef.current?.click()}
      >
        <Plus className="size-4" strokeWidth={2} />
        {importing ? "Importando…" : label}
      </Button>
    </>
  );
}
