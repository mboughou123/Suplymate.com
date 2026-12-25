import { Link } from "@/i18n/navigation";

type Props = {
  title: string;
  description?: string;
  action?: { label: string; href: string };
  children: React.ReactNode;
  className?: string;
};

/** Soft blue panel holding white tiles; used by every dashboard section. */
export default function DashboardCard({ title, description, action, children, className = "" }: Props) {
  return (
    <section className={`flex min-w-0 flex-col rounded-3xl bg-[#EEF5FC] p-2 shadow-[0_1px_2px_rgba(11,46,79,0.05)] ${className}`}>
      <div className="flex items-start justify-between gap-4 px-3 pb-3 pt-2.5">
        <div className="min-w-0">
          <h2 className="text-[15px] font-semibold text-ink-muted">{title}</h2>
          {description && <p className="mt-0.5 text-xs text-ink-muted">{description}</p>}
        </div>
        {action && (
          <Link href={action.href} className="shrink-0 pt-0.5 text-xs font-medium text-ink-muted transition hover:text-cyan">
            {action.label}
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
