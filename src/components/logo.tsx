export function Logo() {
  return (
    <span className="flex items-center gap-2">
      <img src="/logo.svg" alt="" width={40} height={40} />
      <span className="font-headline leading-none text-foreground">
        <span className="block text-xl font-bold tracking-tight">Texodus</span>
        <span className="block text-xs text-muted-foreground">Letterhead Generator</span>
      </span>
    </span>
  );
}
