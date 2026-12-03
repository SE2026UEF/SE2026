import type { Clan } from "@/lib/coc";

type Props = {
  clan: Clan;
};

function formatNumber(value: number) {
  return value.toLocaleString("en-US");
}

export default function ClanTopDonators({ clan }: Props) {
  const topDonators = [...clan.members]
    .sort((a, b) => b.donations - a.donations)
    .slice(0, 6);
  const maxDonation = Math.max(
    1,
    ...topDonators.flatMap((member) => [
      member.donations,
      member.donationsReceived,
    ]),
  );
  const axisMax = Math.ceil(maxDonation / 50) * 50;
  const axisTicks = [0, 1, 2, 3, 4].map((step) =>
    Math.round(((axisMax * step) / 4) / 50) * 50,
  );

  return (
    <section
      aria-labelledby="top-donators-heading"
      className="flex h-full flex-col rounded-xl border border-slate-800 bg-slate-900/80 p-4 sm:p-5"
    >
      <h2
        id="top-donators-heading"
        className="text-sm font-bold text-sky-300"
      >
        Top Donators (Given vs Received)
      </h2>
      <p className="mt-1 text-xs text-slate-400">
        The clan&apos;s 6 most active donators
      </p>
      <div className="mt-4 flex gap-4 text-xs">
        <span className="inline-flex items-center gap-1.5 text-slate-300">
          <span className="h-2.5 w-2.5 rounded-sm bg-emerald-400" />
          Given
        </span>
        <span className="inline-flex items-center gap-1.5 text-slate-300">
          <span className="h-2.5 w-2.5 bg-amber-400" />
          Received
        </span>
      </div>

      {topDonators.length > 0 ? (
        <div className="mt-4 flex flex-1 flex-col">
          <div className="grid flex-1 grid-cols-[5.5rem_minmax(0,1fr)] gap-3">
            <div className="grid grid-rows-6">
              {topDonators.map((member) => (
                <div
                  key={member.tag}
                  className="flex items-center justify-end"
                >
                  <span className="truncate text-right text-xs font-semibold text-slate-200">
                    {member.name}
                  </span>
                </div>
              ))}
            </div>

            <div className="relative grid grid-rows-6">
              <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-1/4 z-0 w-px bg-slate-600/60" />
              <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-1/2 z-0 w-px bg-slate-600/60" />
              <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-3/4 z-0 w-px bg-slate-600/60" />

              {topDonators.map((member) => (
                <div
                  key={member.tag}
                  className="flex flex-col justify-center gap-2"
                >
                  <div className="relative h-4 overflow-hidden rounded-sm">
                    <div
                      className="relative z-10 h-full rounded-r bg-emerald-400"
                      style={{
                        width: `${(member.donations / axisMax) * 100}%`,
                      }}
                      title={`${formatNumber(member.donations)} given`}
                    />
                  </div>
                  <div className="relative h-4 overflow-hidden rounded-sm">
                    <div
                      className="relative z-10 h-full rounded-r bg-amber-400"
                      style={{
                        width: `${(member.donationsReceived / axisMax) * 100}%`,
                      }}
                      title={`${formatNumber(member.donationsReceived)} received`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-2 grid grid-cols-[5.5rem_minmax(0,1fr)] gap-3">
            <span />
            <div className="flex justify-between text-[10px] text-slate-500">
              {axisTicks.map((tick, index) => (
                <span key={index}>{formatNumber(tick)}</span>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <p className="mt-5 text-sm text-slate-400">
          Donation data is unavailable.
        </p>
      )}
    </section>
  );
}
