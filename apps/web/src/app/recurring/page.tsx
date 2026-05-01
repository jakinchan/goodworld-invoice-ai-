import { CalendarDays } from 'lucide-react';
import { AppShell, PageHeader, StatusChip } from '../components';
import { recurringRules } from '../data';

export default function RecurringPage() {
  return (
    <AppShell active="recurring">
      <PageHeader
        title="Recurring Creation"
        description="Schedulers create preview automation jobs. They do not finalize invoices, emails, or exports."
      />

      <section className="table-panel">
        <div className="section-heading">
          <CalendarDays size={18} aria-hidden="true" />
          <h2>Rules</h2>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Resource</th>
              <th>Frequency</th>
              <th>Next run</th>
              <th>Scheduler action</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {recurringRules.map((rule) => (
              <tr key={rule.id}>
                <td>{rule.name}</td>
                <td>{rule.resourceType}</td>
                <td>{rule.frequency} on day {rule.dayOfMonth}</td>
                <td>{rule.nextRunAt}</td>
                <td>{rule.schedulerAction}</td>
                <td>
                  <StatusChip status={rule.active ? 'active' : 'disabled'} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </AppShell>
  );
}
