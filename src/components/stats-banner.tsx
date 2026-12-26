export function StatsBanner({ total }: { total: number }) {
  return (
    <p className="mt-10 text-center text-muted-foreground">
      <strong className="text-foreground">{total.toLocaleString()}</strong> letterheads made so far.
    </p>
  )
}
