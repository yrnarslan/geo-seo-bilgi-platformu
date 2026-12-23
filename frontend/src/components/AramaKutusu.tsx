export default function AramaKutusu({
  id = "arama",
  className = "",
  varsayilan = "",
}: {
  id?: string;
  className?: string;
  varsayilan?: string;
}) {
  return (
    <form action="/ara" method="get" role="search" className={className}>
      <label htmlFor={id} className="sr-only">
        Sitede ara
      </label>
      <input
        id={id}
        type="search"
        name="q"
        defaultValue={varsayilan}
        placeholder="Konu, makale veya terim ara..."
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-500 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-200"
      />
    </form>
  );
}