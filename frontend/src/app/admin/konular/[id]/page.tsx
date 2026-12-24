"use client";

import { useParams } from "next/navigation";
import KonuFormu from "@/components/admin/KonuFormu";

export default function KonuDuzenlemeSayfasi() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  return <KonuFormu key={id} id={id} />;
}