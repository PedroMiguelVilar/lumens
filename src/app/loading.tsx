export default function GlobalLoading() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#070b0a] text-[#e9f2e9]">
      <div className="flex flex-col items-center gap-3">
        <div className="h-12 w-12 animate-spin rounded-full border-2 border-[#14ff63]/35 border-t-[#14ff63]" />
        <p className="text-sm tracking-[0.14em] text-[#89a28e]">Loading</p>
      </div>
    </main>
  );
}
