import icons from "./icons.json";
import catalog from "./catalog.json";
export const strategies = catalog;
export type Strategy = (typeof catalog)[number];
export type Point = [string, number];
export const repo = "https://github.com/EricOsas/edgeos";
export const portfolio =
  "https://github.com/EricOsas/Portfolio-Research/tree/66f8e570e3819b74e0666ecefa14c45a839580e7/set-files/";
export const pages = [
  "Overview",
  "Strategy Library",
  "AI Builder",
  "Research",
  "Books",
  "Accounts",
  "Prop Firms",
  "Deployments",
];
export const marks = [
  "layout-dashboard",
  "layers",
  "sparkles",
  "flask-conical",
  "book-open",
  "wallet",
  "landmark",
  "activity",
];
export const url = (page: number, id?: number) =>
  "#" +
  pages[page].toLowerCase().replace(" ", "-") +
  (id === undefined ? "" : "/" + id);
export const money = (x: number) =>
  x.toLocaleString("en-US", { style: "currency", currency: "USD" });
export const short = (x: number) => {
  const n = Math.abs(x),
    scale = n >= 1e6 ? 1e6 : n >= 1e3 ? 1e3 : 1;
  return (
    (x < 0 ? "-" : "") +
    "$" +
    Number((n / scale).toFixed(1)) +
    (scale === 1e6 ? "M" : scale === 1e3 ? "K" : "")
  );
};
export function I({ n, s = 18 }: { n: string; s?: number }) {
  return (
    <svg
      width={s}
      height={s}
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      dangerouslySetInnerHTML={{ __html: icons[n as keyof typeof icons] }}
    />
  );
}
export function Brand() {
  return (
    <a href="#home" className="brand">
      <svg width="35" height="32" viewBox="0 0 36 32" fill="currentColor">
        <path d="M9 2H36L31 10H4zM5 12H30L25 20H0zM5 22H26L21 30H0z" />
      </svg>
      EdgeOS
    </a>
  );
}
export function Selector({
  id,
  select,
  blank = false,
}: {
  id: number;
  select: (i: number) => void;
  blank?: boolean;
}) {
  return (
    <label className="picker">
      {id >= 0 && <i className="blueDot" />}
      <select
        aria-label="Strategy implementation"
        value={id}
        onChange={(e) => select(+e.target.value)}
      >
        {blank && <option value={-1}>New strategy</option>}
        {strategies.map((x) => (
          <option key={x.id} value={x.id}>
            {x.name} · {x.platform}
          </option>
        ))}
      </select>
      <I n="chevron-down" s={15} />
    </label>
  );
}
export function Source({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <a className="textlink" target="_blank" rel="noreferrer" href={href}>
      {children}
      <I s={14} n="arrow-up-right" />
    </a>
  );
}
export function saveFile(name: string, value: unknown) {
  const a = document.createElement("a");
  a.download = name + ".json";
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(value, null, 2)], { type: "application/json" }),
  );
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 500);
}
