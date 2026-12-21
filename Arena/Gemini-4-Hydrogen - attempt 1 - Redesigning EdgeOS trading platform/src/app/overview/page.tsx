import { OverviewWorkspace } from "@/components/OverviewWorkspace";
import { researchBooks } from "@/lib/edgeos-data";
import { computeJointBookSeries } from "@/lib/server-data";

export const dynamic = "force-dynamic";

export default function OverviewPage() {
  const defaultBook = researchBooks[0];
  const computed = computeJointBookSeries(defaultBook.sleeveIds, "ALL");

  return (
    <OverviewWorkspace
      initialCurve={computed.points}
      initialCurveMeta={{
        id: defaultBook.id,
        label: `${defaultBook.name} (${defaultBook.platform})`,
        subtitle: defaultBook.note,
        totalPnl: computed.totalPnl,
        maxDrawdown: computed.maxDrawdown,
        dailyPf: computed.dailyPf,
        dailySharpe: computed.dailySharpe,
      }}
    />
  );
}
