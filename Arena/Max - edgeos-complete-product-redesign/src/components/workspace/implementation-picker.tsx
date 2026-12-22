"use client";

import { useRouter, useSearchParams } from "next/navigation";

export function ImplementationPicker({
  options,
  selected,
  param = "impl",
}: {
  options: { key: string; label: string }[];
  selected: string;
  param?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  return (
    <select
      className="field max-w-full sm:max-w-[22rem]"
      value={selected}
      aria-label="Choose an implementation to chart"
      onChange={(e) => {
        const next = new URLSearchParams(searchParams.toString());
        next.set(param, e.target.value);
        router.push(`/workspace?${next.toString()}`);
      }}
    >
      {options.map((o) => (
        <option key={o.key} value={o.key}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
