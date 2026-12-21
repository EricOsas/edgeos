import localFont from "next/font/local";
import Atlas from "./Atlas";
import "./atlas.css";
const inter = localFont({ src: "./inter.woff2", weight: "100 900" });
export const metadata = {
  title: "EdgeOS — Trading workspace",
  description:
    "Explore systematic strategies, research portfolio books and compare prop account simulations across MT5 and NinjaTrader 8.",
};
export const dynamic = "force-dynamic";
export default function Page() {
  return (
    <div className={inter.className}>
      <Atlas ai={Boolean(process.env.OPENAI_API_KEY)} />
    </div>
  );
}
