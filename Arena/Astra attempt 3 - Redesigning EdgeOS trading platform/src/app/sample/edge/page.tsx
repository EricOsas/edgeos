import localFont from "next/font/local";
import curves from "./curves.json";
import Edge from "./Edge";
import "./edge.css";
const geist = localFont({
  src: "./geist.woff2",
  weight: "100 900",
  display: "swap",
});
export const metadata = {
  title: "EdgeOS · Trading research workspace",
  description:
    "Study MT5 and NinjaTrader strategies, inspect historical results and plan your trading books.",
};
export default function Page() {
  return (
    <div className={geist.className}>
      <Edge initial={curves[6] as [string, number][]} />
    </div>
  );
}
