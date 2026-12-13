import type { ReactNode } from "react";
import { EmptyState } from "@/components/shared/StateViews";
import { cn } from "@/utils/cn";

export interface DataColumn<T> {
  key: string;
  header: string;
  className?: string;
  render: (row: T) => ReactNode;
}

interface DataTableProps<T> {
  data: T[];
  columns: DataColumn<T>[];
  keyExtractor: (row: T) => string;
  mobileCardRender: (row: T) => ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function DataTable<T>({
  data,
  columns,
  keyExtractor,
  mobileCardRender,
  emptyTitle = "No records found",
  emptyDescription = "Try adjusting your search or filter criteria.",
}: DataTableProps<T>) {
  if (data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div>
      {/* Desktop Table */}
      <div className="hidden overflow-x-auto rounded-md border border-[#292929] bg-[#181818] md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#292929] bg-[#111111]">
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={cn(
                    "px-4 py-3.5 font-heading text-xs font-bold uppercase tracking-[0.08em] text-[#A1A1AA]",
                    col.className,
                  )}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#292929]">
            {data.map((row) => (
              <tr
                key={keyExtractor(row)}
                className="transition-colors hover:bg-[#222222]/60"
              >
                {columns.map((col) => (
                  <td key={col.key} className={cn("px-4 py-3.5 align-middle", col.className)}>
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 md:hidden">
        {data.map((row) => (
          <div
            key={keyExtractor(row)}
            className="rounded-md border border-[#292929] bg-[#181818] p-4"
          >
            {mobileCardRender(row)}
          </div>
        ))}
      </div>
    </div>
  );
}
