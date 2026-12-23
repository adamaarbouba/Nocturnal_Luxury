export default function Table({ headers = [], children }) {
  return (
    <div className="glass hairline overflow-hidden rounded-2xl animate-fade-up">
      <div className="scroll-x">
        <table className="w-full min-w-[34rem]">
          <thead className="bg-[#1A1515]/40 border-b border-[#EAD3CD]/10">
            <tr>
              {headers.map((header, i) => (
                <th key={i} className="px-6 py-4 text-left text-[11px] font-semibold uppercase text-[#b58290] whitespace-nowrap" style={{ letterSpacing: '0.18em' }}>
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAD3CD]/8 [&_td]:text-[#CFCBCA] [&_tr]:transition-colors [&_tr:hover]:bg-[#A0717F]/8">{children}</tbody>
        </table>
      </div>
    </div>
  )
}

export function TableRow({ className = '', children, ...props }) {
  return (
    <tr className={`hover:bg-[#A0717F]/10 transition-colors ${className}`} {...props}>
      <td className="px-6 py-4 text-sm text-[#CFCBCA]">{children}</td>
    </tr>
  )
}
