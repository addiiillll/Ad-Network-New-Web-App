import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";

export default async function AdminSettingsPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/auth/signin");
  }

  const account = [
    { label: "Name", value: session.user.name || "Not set" },
    { label: "Email", value: session.user.email || "Not set" },
    { label: "Role", value: "Administrator" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-primary-text md:text-4xl">Settings</h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-6 text-secondary-text">
          The account you are signed in with.
        </p>
      </div>

      <section className="max-w-2xl rounded-2xl border border-border bg-surface">
        <header className="border-b border-border px-6 py-5">
          <h2 className="font-display text-base font-semibold text-primary-text">Your account</h2>
        </header>
        <dl className="divide-y divide-border">
          {account.map((row) => (
            <div key={row.label} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-6 py-4 text-sm">
              <dt className="text-secondary-text">{row.label}</dt>
              <dd className="min-w-0 break-words font-medium text-primary-text">{row.value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
