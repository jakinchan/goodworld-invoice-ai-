import { KeyRound, Plus, ShieldAlert } from 'lucide-react';
import { AppShell, PageHeader, StatusChip } from '../components';
import { apiKeys } from '../data';

export default function ApiKeysPage() {
  return (
    <AppShell active="api_keys">
      <PageHeader
        title="API Key Management"
        description="Create restricted keys, display prefixes only, and require confirmation before revocation."
      />

      <div className="management-layout">
        <section className="table-panel">
          <div className="section-heading">
            <KeyRound size={18} aria-hidden="true" />
            <h2>Keys</h2>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Prefix</th>
                <th>Scopes</th>
                <th>Status</th>
                <th>Last used</th>
                <th>Revoke</th>
              </tr>
            </thead>
            <tbody>
              {apiKeys.map((key) => (
                <tr key={key.id}>
                  <td>
                    <strong>{key.name}</strong>
                    <br />
                    <span>{key.createdAt}</span>
                  </td>
                  <td>
                    <code>{key.keyPrefix}...</code>
                  </td>
                  <td>{key.scopes.join(', ')}</td>
                  <td>
                    <StatusChip status={key.status} />
                  </td>
                  <td>{key.lastUsedAt ?? 'Never'}</td>
                  <td>
                    <form className="approval-action-form compact">
                      <label className="confirm-check">
                        <input name="confirm" required type="checkbox" value="true" />
                        <span>confirm: revoke key</span>
                      </label>
                      <button className="button danger compact" type="submit">
                        Revoke
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <aside className="panel">
          <div className="section-heading">
            <Plus size={18} aria-hidden="true" />
            <h2>Create restricted key</h2>
          </div>
          <form className="form-grid single">
            <label className="form-field">
              Name
              <input placeholder="Billing integration" />
            </label>
            <label className="form-field">
              Scopes
              <select defaultValue="read_write">
                <option value="read_only">Read only</option>
                <option value="read_write">Invoices read/write</option>
                <option value="audit">Audit log read</option>
              </select>
            </label>
            <button className="button primary" type="submit">
              Create key preview
            </button>
          </form>
          <div className="approval-risk">
            <ShieldAlert size={16} aria-hidden="true" />
            <span>Secrets are hashed server-side. After creation, the UI keeps only the key prefix.</span>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
