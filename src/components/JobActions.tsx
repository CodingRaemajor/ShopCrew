import Link from "next/link";

export interface JobAction {
  id: string;
  branch: string;
  title: string;
  time: string;
  label: string;
  href: string;
}

export function JobActions({ actions }: { actions: JobAction[] }) {
  return (
    <section aria-label="Your next actions" className="rounded-2xl border border-current/20 p-5">
      <h2 className="text-lg font-bold">Your next actions</h2>
      {actions.length === 0 && <p className="mt-2 text-sm">You’re caught up.</p>}
      <ul className="divide-y divide-current/10">
        {actions.map(action => (
          <li key={action.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div><strong>{action.branch} · {action.title}</strong><p className="text-sm">{action.time}</p></div>
            <Link className="font-semibold underline underline-offset-4" href={action.href}>{action.label}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
