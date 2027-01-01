export default function DashboardSkeleton() {
  /** Decorative bar. Width/height are Tailwind size classes (no inline styles). */
  const bar = (w: string, h: string) => (
    <div className={`animate-pulse rounded-md bg-surface-hover ${w} ${h}`} />
  );

  return (
    <section aria-label="خانه" aria-busy="true" className="w-full">
      <h2 className="mb-5 text-xl font-semibold text-text-primary">خانه</h2>

      {/* Top indicators grid: row 1 Rec(1)|Pay(1)|Cash(2); row 2 Tasks(2)|NetInc(2) */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Row 1: Receivables(1) */}
        <div className="xl:col-span-1 flex h-full flex-col gap-2 rounded-lg bg-surface-alt p-4">
          {bar('w-1/3', 'h-4')}
          {bar('w-2/3', 'h-10')}
          <div className="mt-auto flex items-end justify-between gap-2">
            {bar('w-1/3', 'h-3')}
            {bar('w-1/2', 'h-6')}
          </div>
        </div>

        {/* Row 1: Payables(1) */}
        <div className="xl:col-span-1 flex h-full flex-col gap-2 rounded-lg bg-surface-alt p-4">
          {bar('w-1/3', 'h-4')}
          {bar('w-2/3', 'h-9')}
          <div className="mt-auto flex items-end justify-between gap-2">
            {bar('w-1/3', 'h-3')}
            {bar('w-1/2', 'h-6')}
          </div>
        </div>

        {/* Row 1: Cash & Bank(2) */}
        <div className="xl:col-span-2 flex h-full flex-col gap-2 rounded-lg bg-surface-alt p-4">
          {bar('w-1/3', 'h-4')}
          {bar('w-2/3', 'h-11')}
          <div className="mt-auto flex items-end justify-between gap-2">
            {bar('w-1/3', 'h-3')}
            {bar('w-full', 'h-8')}
          </div>
        </div>

        {/* Row 2: TasksStrip(2) */}
        <div className="xl:col-span-2 rounded-lg p-4 bg-surface-alt border-l-4 border-warning-500">
          {bar('w-28', 'h-4')}
          {bar('w-24', 'h-4')}
          {bar('w-32', 'h-4')}
        </div>

        {/* Row 2: Net Income(2) */}
        <div className="xl:col-span-2 flex h-full flex-col gap-2 rounded-lg bg-surface-alt p-4">
          {bar('w-1/3', 'h-4')}
          {bar('w-2/3', 'h-10')}
          <div className="mt-auto flex items-end justify-between gap-2">
            {bar('w-1/3', 'h-3')}
            {bar('w-full', 'h-8')}
          </div>
        </div>
      </div>

      {/* Main content grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left column: Cash Flow Chart + Recent Activity (lg:col-span-8) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Chart skeleton (h-64 matches CashFlowChart container) */}
          <section className="rounded-lg p-4 bg-surface-alt animate-pulse" aria-hidden="true">
            <div className="mb-3 flex items-center justify-between gap-2">
              {bar('w-1/3', 'h-4')}
              {bar('w-20', 'h-4')}
            </div>
            <div className="h-64 w-full rounded-lg bg-surface-hover" />
          </section>

          {/* Recent panels skeleton */}
          <div className="rounded-lg p-4 bg-surface-alt">
            <div className="mb-3 flex items-center justify-between gap-2">
              {bar('w-32', 'h-4')}
              {bar('w-20', 'h-4')}
            </div>
            <ul className="flex flex-col gap-3">
              {[0, 1, 2, 3, 4].map(i => (
                <li key={i} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    {bar('w-2/3', 'h-3')}
                    {bar('w-1/2', 'h-3')}
                  </div>
                  {bar('w-16', 'h-5')}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right column: Expenses by Category + Cash Accounts (lg:col-span-4) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Expenses skeleton */}
          <div className="rounded-lg p-4 bg-surface-alt">
            <div className="mb-3 flex items-center justify-between gap-2">
              {bar('w-32', 'h-4')}
              {bar('w-20', 'h-4')}
            </div>
            <ul className="flex flex-col gap-3">
              {[0, 1, 2].map(i => (
                <li key={i} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    {bar('w-24', 'h-3')}
                    {bar('w-16', 'h-3')}
                  </div>
                  <div className="h-2 w-full rounded-full bg-surface-hover">
                    {bar('w-1/2', 'h-2')}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Cash accounts mini-list skeleton */}
          <section className="rounded-lg p-4 bg-surface-alt" aria-hidden="true">
            <div className="flex items-center justify-between mb-3 gap-2">
              {bar('w-32', 'h-4')}
              {bar('w-20', 'h-4')}
            </div>
            <ul className="flex flex-col gap-3 divide-y divide-border">
              {[0, 1, 2].map(i => (
                <li key={i} className="flex items-center justify-between gap-3 py-2">
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    {bar('w-2/3', 'h-4')}
                    {bar('w-1/3', 'h-3')}
                  </div>
                  {bar('w-1/3', 'h-5')}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </section>
  );
}
