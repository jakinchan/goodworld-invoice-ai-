import Link from 'next/link';
import type { ReactNode } from 'react';
import {
  Bot,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  CircleDollarSign,
  ClipboardList,
  Clock3,
  FileText,
  Filter,
  KeyRound,
  LayoutDashboard,
  MailCheck,
  PlayCircle,
  Plus,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Upload,
  Webhook,
  XCircle,
} from 'lucide-react';
import { approvalQueue, formatJPY, invoices, statusTone } from './data';

interface AppShellProps {
  active: string;
  children: ReactNode;
  assistant?: boolean;
}

const navItems = [
  { href: '/dashboard', label: 'Dashboard', id: 'dashboard', icon: LayoutDashboard },
  { href: '/invoices', label: '請求書', id: 'invoices', icon: FileText },
  { href: '/orders', label: '注文書', id: 'orders', icon: ClipboardList },
  { href: '/attendance', label: '出勤情報', id: 'attendance', icon: Clock3 },
  { href: '/approvals', label: 'Approval Queue', id: 'approval_queue', icon: CheckCircle2 },
  { href: '/dashboard?assistant=open', label: 'AI Assistant', id: 'assistant', icon: Bot },
  { href: '/api-keys', label: 'API Keys', id: 'api_keys', icon: KeyRound },
  { href: '/webhooks', label: 'Webhooks', id: 'webhooks', icon: Webhook },
  { href: '/audit-logs', label: 'Audit Logs', id: 'audit', icon: ShieldCheck },
  { href: '/automation', label: 'Automation', id: 'automation', icon: PlayCircle },
  { href: '/recurring', label: 'Recurring', id: 'recurring', icon: CalendarDays },
  { href: '/accounting/yayoi', label: 'Yayoi CSV', id: 'accounting', icon: CircleDollarSign },
  { href: '/goals', label: 'Goal Progress', id: 'goals', icon: ClipboardList },
  { href: '/dashboard#settings', label: 'Settings', id: 'settings', icon: Settings },
];

export function AppShell({ active, children, assistant = true }: AppShellProps) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">GW</div>
          <div>
            <strong>GoodWorld</strong>
            <span>Invoice AI</span>
          </div>
        </div>
        <nav className="nav-list" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.id}
                className={`nav-item ${active === item.id ? 'active' : ''}`}
                href={item.href}
              >
                <Icon size={18} aria-hidden="true" />
                <span>{item.label}</span>
                {item.id === 'orders' || item.id === 'attendance' ? <em>New</em> : null}
              </Link>
            );
          })}
        </nav>
      </aside>
      <main className={`workspace ${assistant ? 'with-assistant' : ''}`}>
        <div className="content">{children}</div>
        {assistant ? <AssistantPanel /> : null}
      </main>
    </div>
  );
}

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <header className="page-header">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action ? <div className="page-actions">{action}</div> : null}
    </header>
  );
}

export function PrimaryButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link className="button primary" href={href}>
      {children}
    </Link>
  );
}

export function SecondaryButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link className="button secondary" href={href}>
      {children}
    </Link>
  );
}

export function IconLabel({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <span className="icon-label">
      {icon}
      {children}
    </span>
  );
}

export function KpiCard({
  label,
  value,
  note,
  tone,
}: {
  label: string;
  value: string;
  note: string;
  tone: 'blue' | 'green' | 'orange' | 'red' | 'purple';
}) {
  return (
    <section className={`kpi-card ${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{note}</small>
    </section>
  );
}

export function StatusChip({ status }: { status: string }) {
  return <span className={`status-chip ${statusTone(status)}`}>{status.replaceAll('_', ' ')}</span>;
}

export function Toolbar({ children }: { children: ReactNode }) {
  return <div className="toolbar">{children}</div>;
}

export function SearchBox({ placeholder }: { placeholder: string }) {
  return (
    <label className="search-box">
      <Search size={16} aria-hidden="true" />
      <input placeholder={placeholder} />
    </label>
  );
}

export function FilterButton() {
  return (
    <button className="button secondary" type="button">
      <Filter size={16} aria-hidden="true" />
      絞り込み
    </button>
  );
}

export function ApprovalActions() {
  return <ConfirmedApprovalActions compact confirmationLabel="confirm: reviewed" />;

  return (
    <div className="inline-actions">
      <button className="button primary compact" type="button">
        <CheckCircle2 size={15} aria-hidden="true" />
        承認
      </button>
      <button className="button danger compact" type="button">
        差戻し
      </button>
    </div>
  );
}

export function ConfirmedApprovalActions({
  confirmationLabel = 'confirm: preview and audit trail were reviewed',
  compact = false,
}: {
  confirmationLabel?: string;
  compact?: boolean;
}) {
  return (
    <form className={`approval-action-form ${compact ? 'compact' : ''}`}>
      <label className="confirm-check">
        <input name="confirm" required type="checkbox" value="true" />
        <span>{confirmationLabel}</span>
      </label>
      <div className="inline-actions">
        <button className="button primary compact" type="submit">
          <CheckCircle2 size={15} aria-hidden="true" />
          Approve
        </button>
        <button className="button danger compact" type="submit">
          <XCircle size={15} aria-hidden="true" />
          Reject
        </button>
      </div>
    </form>
  );
}

function EnhancedAssistantPanel() {
  const unpaidInvoices = invoices.filter((invoice) => invoice.paymentStatus === 'unpaid');
  const overdueInvoices = invoices.filter((invoice) => invoice.status === 'overdue');
  const pendingApprovals = approvalQueue.filter((approval) => approval.status === 'pending');
  const unpaidTotal = unpaidInvoices.reduce((sum, invoice) => sum + invoice.amount, 0);

  return (
    <aside className="assistant-panel" aria-label="AI Assistant">
      <div className="assistant-header">
        <div>
          <strong>AI Assistant</strong>
          <span>search / draft / preview only</span>
        </div>
        <Bot size={20} aria-hidden="true" />
      </div>

      <div className="message-list">
        <article className="message assistant">
          <p>
            I found {unpaidInvoices.length} unpaid invoices totaling {formatJPY(unpaidTotal)}, {overdueInvoices.length}{' '}
            overdue invoice, and {pendingApprovals.length} pending approvals.
          </p>
        </article>

        <article className="message user">
          <p>Show unpaid invoices and approval-pending work.</p>
        </article>

        <article className="ai-action-card">
          <strong>Search results</strong>
          <span>Unpaid: {unpaidInvoices.map((invoice) => invoice.number).join(', ')}</span>
          <span>Overdue: {overdueInvoices.map((invoice) => invoice.number).join(', ')}</span>
          <span>Pending: {pendingApprovals.slice(0, 3).map((approval) => approval.title).join(' / ')}</span>
          <div className="inline-actions">
            <Link className="button primary compact" href="/invoices/new">
              <FileText size={15} aria-hidden="true" />
              Create draft
            </Link>
            <Link className="button secondary compact" href="/approvals">
              <CheckCircle2 size={15} aria-hidden="true" />
              Review queue
            </Link>
          </div>
        </article>

        <article className="ai-action-card">
          <strong>Safety guardrails</strong>
          <span>Email send, approval, deletion, CSV finalization, and RPA final submit are blocked here.</span>
          <div className="guardrail-grid">
            <span>Preview allowed</span>
            <span>Draft allowed</span>
            <span>Human approval required</span>
          </div>
        </article>
      </div>

      <div className="suggestion-row">
        <button type="button">Unpaid invoices</button>
        <button type="button">Overdue work</button>
        <button type="button">Pending approvals</button>
        <button type="button">Create preview</button>
      </div>
      <label className="assistant-input">
        <input placeholder="Ask for search, draft, or preview help..." />
        <button type="button" aria-label="Send">
          <Send size={17} />
        </button>
      </label>
    </aside>
  );
}

export function AssistantPanel() {
  return <EnhancedAssistantPanel />;

  return (
    <aside className="assistant-panel" aria-label="AI Assistant">
      <div className="assistant-header">
        <div>
          <strong>AI Assistant</strong>
          <span>preview / approval only</span>
        </div>
        <Bot size={20} aria-hidden="true" />
      </div>
      <div className="message-list">
        <article className="message assistant">
          <p>未入金は3件、期限超過は1件です。督促メールは送信せず、まずプレビューを作成できます。</p>
        </article>
        <article className="message user">
          <p>出勤情報から請求書を作って</p>
        </article>
        <article className="ai-action-card">
          <strong>生成候補</strong>
          <span>佐藤 花子 / GoodWorld保守 / 8.1h</span>
          <div className="inline-actions">
            <button className="button primary compact" type="button">
              <FileText size={15} aria-hidden="true" />
              Preview
            </button>
            <button className="button secondary compact" type="button">
              <PlayCircle size={15} aria-hidden="true" />
              Dry-run
            </button>
          </div>
        </article>
      </div>
      <div className="suggestion-row">
        <button type="button">請求書作成</button>
        <button type="button">未入金確認</button>
        <button type="button">出勤集計</button>
      </div>
      <label className="assistant-input">
        <input placeholder="AIに相談..." />
        <button type="button" aria-label="Send">
          <Send size={17} />
        </button>
      </label>
    </aside>
  );
}

export function QuickActions() {
  const actions = [
    { href: '/invoices/new', label: '請求書作成', icon: <Plus size={18} /> },
    { href: '/invoices/new?type=estimate', label: '見積書作成', icon: <FileText size={18} /> },
    { href: '/orders', label: '注文書作成', icon: <ClipboardList size={18} /> },
    { href: '/attendance', label: '出勤打刻', icon: <Clock3 size={18} /> },
    { href: '/attendance/import', label: 'ファイル読込', icon: <Upload size={18} /> },
  ];

  return (
    <section className="quick-actions">
      {actions.map((action) => (
        <Link key={action.label} href={action.href}>
          {action.icon}
          <span>{action.label}</span>
          <ChevronRight size={16} aria-hidden="true" />
        </Link>
      ))}
    </section>
  );
}

export function MoneyCell({ amount }: { amount: number }) {
  return <strong className="money">{formatJPY(amount)}</strong>;
}

export function EmptyPreview({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="preview-panel">
      <div className="preview-icon">
        <MailCheck size={22} aria-hidden="true" />
      </div>
      <h2>{title}</h2>
      <p>{children}</p>
    </section>
  );
}

export function CalendarStrip() {
  const days = ['4/27', '4/28', '4/29', '4/30', '5/1', '5/2', '5/3'];
  return (
    <section className="calendar-strip" aria-label="Attendance calendar">
      <div className="section-heading">
        <CalendarDays size={18} aria-hidden="true" />
        <h2>出勤カレンダー</h2>
      </div>
      <div className="calendar-grid">
        {days.map((day, index) => (
          <div key={day} className="calendar-day">
            <span>{day}</span>
            <i className={index === 4 ? 'dot orange' : index === 2 ? 'dot gray' : 'dot green'} />
          </div>
        ))}
      </div>
    </section>
  );
}

export function DashboardChart() {
  const bars = [
    { month: 'Jan', invoice: 62, paid: 54 },
    { month: 'Feb', invoice: 78, paid: 58 },
    { month: 'Mar', invoice: 68, paid: 60 },
    { month: 'Apr', invoice: 86, paid: 64 },
    { month: 'May', invoice: 72, paid: 44 },
  ];

  return (
    <section className="chart-panel">
      <div className="section-heading">
        <CircleDollarSign size={18} aria-hidden="true" />
        <h2>請求額推移</h2>
      </div>
      <div className="bar-chart" aria-label="Monthly invoice and payment comparison">
        {bars.map((bar) => (
          <div key={bar.month} className="bar-group">
            <div className="bars">
              <span className="bar invoice" style={{ height: `${bar.invoice}%` }} />
              <span className="bar paid" style={{ height: `${bar.paid}%` }} />
            </div>
            <small>{bar.month}</small>
          </div>
        ))}
      </div>
    </section>
  );
}
