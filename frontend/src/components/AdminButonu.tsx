import Link from "next/link";

export default function AdminButonu() {
  return (
    <Link
      href="/admin"
      className="whitespace-nowrap rounded-lg border border-blue-700 px-3 py-1.5 text-sm font-medium text-blue-800 transition-colors hover:bg-blue-700 hover:text-white"
    >
      Admin girişi
    </Link>
  );
}