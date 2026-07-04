function BarChart({ data, height = 200, color = "#329dff" }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return <div className="w-full" style={{ height }}>
      <div className="flex items-end justify-between h-full gap-2">
        {data.map((d, i) => <div key={i} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
            <div className="relative w-full flex justify-center" style={{ height: `${d.value / max * (height - 30)}px` }}>
              <div
    className="w-full max-w-[40px] rounded-t-lg transition-all duration-500 group-hover:opacity-80"
    style={{ height: "100%", background: `linear-gradient(180deg, ${color}, ${color}80)` }}
  >
                <div className="opacity-0 group-hover:opacity-100 transition absolute -top-7 left-1/2 -translate-x-1/2 text-xs font-semibold text-gray-700 dark:text-gray-200 whitespace-nowrap bg-white dark:bg-white/10 px-2 py-1 rounded-md shadow-soft">
                  {d.value}
                </div>
              </div>
            </div>
            <span className="text-[10px] text-gray-500 dark:text-gray-500 truncate w-full text-center">{d.label}</span>
          </div>)}
      </div>
    </div>;
}
function DonutChart({ data, size = 160 }) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const radius = size / 2 - 16;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  return <div className="flex items-center gap-6">
      <svg width={size} height={size} className="shrink-0 -rotate-90">
        {data.map((d, i) => {
    const fraction = d.value / total;
    const dash = fraction * circumference;
    const el = <circle
      key={i}
      cx={size / 2}
      cy={size / 2}
      r={radius}
      fill="none"
      stroke={d.color}
      strokeWidth={20}
      strokeDasharray={`${dash} ${circumference - dash}`}
      strokeDashoffset={-offset}
      strokeLinecap="round"
      className="transition-all duration-500"
    />;
    offset += dash;
    return el;
  })}
        <circle cx={size / 2} cy={size / 2} r={radius - 14} fill="var(--donut-center, transparent)" />
      </svg>
      <div className="space-y-2">
        {data.map((d, i) => <div key={i} className="flex items-center gap-2 text-sm">
            <span className="w-3 h-3 rounded-full" style={{ background: d.color }} />
            <span className="text-gray-600 dark:text-gray-400">{d.label}</span>
            <span className="font-semibold text-gray-900 dark:text-white ml-auto">{d.value}</span>
          </div>)}
      </div>
    </div>;
}
export {
  BarChart,
  DonutChart
};
