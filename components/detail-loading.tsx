export function DetailLoading() {
  return <main aria-busy="true" aria-label="Loading title details">
    <div className="h-[360px] animate-pulse bg-[#17191f] sm:h-[570px]"/>
    <div className="wrap py-8">
      <div className="mb-5 h-6 w-32 animate-pulse rounded bg-panel"/>
      <div className="flex gap-3 overflow-hidden">
        {[0,1,2,3].map(n=><div key={n} className="aspect-[2/3] w-[28vw] max-w-[170px] shrink-0 animate-pulse rounded bg-panel"/>)}
      </div>
    </div>
  </main>;
}
