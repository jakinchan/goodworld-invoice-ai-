import { Activity, Plus, ShieldCheck, Webhook } from 'lucide-react';
import { AppShell, PageHeader, StatusChip } from '../components';
import { webhookEndpoints } from '../data';

export default function WebhooksPage() {
  return (
    <AppShell active="webhooks">
      <PageHeader
        title="Webhook Endpoints"
        description="Register endpoints, choose event types, and test signed delivery payloads."
      />

      <div className="management-layout">
        <section className="table-panel">
          <div className="section-heading">
            <Webhook size={18} aria-hidden="true" />
            <h2>Endpoints</h2>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>URL</th>
                <th>Events</th>
                <th>Status</th>
                <th>Last delivery</th>
                <th>Test</th>
              </tr>
            </thead>
            <tbody>
              {webhookEndpoints.map((endpoint) => (
                <tr key={endpoint.id}>
                  <td>
                    <strong>{endpoint.url}</strong>
                    <br />
                    <span>{endpoint.createdAt}</span>
                  </td>
                  <td>{endpoint.enabledEvents.join(', ')}</td>
                  <td>
                    <StatusChip status={endpoint.status} />
                  </td>
                  <td>{endpoint.lastDeliveryStatus}</td>
                  <td>
                    <button className="button secondary compact" type="button">
                      <Activity size={15} aria-hidden="true" />
                      Send test
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <aside className="stack">
          <section className="panel">
            <div className="section-heading">
              <Plus size={18} aria-hidden="true" />
              <h2>Add endpoint</h2>
            </div>
            <form className="form-grid single">
              <label className="form-field">
                Endpoint URL
                <input placeholder="https://example.com/webhooks/goodworld" />
              </label>
              <label className="form-field">
                Events
                <select defaultValue="invoice.created">
                  <option value="invoice.created">invoice.created</option>
                  <option value="approval.approved">approval.approved</option>
                  <option value="accounting_export.approved">accounting_export.approved</option>
                </select>
              </label>
              <button className="button primary" type="submit">
                Register endpoint
              </button>
            </form>
          </section>

          <section className="panel">
            <div className="section-heading">
              <ShieldCheck size={18} aria-hidden="true" />
              <h2>Signing contract</h2>
            </div>
            <p className="muted-copy">
              Test deliveries include a timestamped HMAC signature header. Verification assumes the receiver checks the
              timestamp tolerance and signed payload before processing.
            </p>
          </section>
        </aside>
      </div>
    </AppShell>
  );
}
