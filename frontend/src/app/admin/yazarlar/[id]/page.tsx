"use client";

import { useParams } from "next/navigation";
import YazarFormu from "@/components/admin/YazarFormu";

export default function YazarDuzenlemeSayfasi() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  return <YazarFormu key={id} id={id} />;
}