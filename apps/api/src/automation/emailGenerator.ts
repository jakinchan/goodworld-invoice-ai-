export type EmailType =
  | 'estimate_delivery'
  | 'order_confirmation'
  | 'invoice_delivery'
  | 'payment_reminder';

export interface GenerateEmailInput {
  emailType: EmailType;
  customerName: string;
  documentNo?: string;
  amount?: number;
  dueDate?: string;
  senderName?: string;
}

function formatAmount(amount: number | undefined): string {
  return amount === undefined ? '未設定' : `${amount.toLocaleString('ja-JP')}円`;
}

function commonGreeting(customerName: string, sender: string): string {
  return `${customerName}
ご担当者様

いつもお世話になっております。${sender}です。`;
}

export function generateJapaneseBusinessEmail(input: GenerateEmailInput) {
  const sender = input.senderName ?? 'GoodWorld';
  const documentNo = input.documentNo ?? '未設定';
  const amount = formatAmount(input.amount);
  const dueDate = input.dueDate ?? '未設定';

  if (input.emailType === 'invoice_delivery') {
    return {
      object: 'generated_email',
      type: input.emailType,
      subject: `【ご請求書送付】${documentNo}`,
      body: `${commonGreeting(input.customerName, sender)}

下記の通り、ご請求書のプレビューを作成しました。

請求書番号: ${documentNo}
ご請求金額: ${amount}
お支払期限: ${dueDate}

内容をご確認いただき、問題がなければ承認画面から送付をご承認ください。
このメールはプレビューであり、承認前には送信されません。

${sender}`,
      status: 'draft',
      requires_approval: true,
    };
  }

  if (input.emailType === 'payment_reminder') {
    return {
      object: 'generated_email',
      type: input.emailType,
      subject: `【お支払い確認のお願い】${documentNo}`,
      body: `${commonGreeting(input.customerName, sender)}

下記ご請求について、お支払い状況の確認文面を作成しました。

請求書番号: ${documentNo}
ご請求金額: ${amount}
お支払期限: ${dueDate}

すでにお手続き済みの場合は行き違いとなりますことをご容赦ください。
このメールはプレビューであり、承認前には送信されません。

${sender}`,
      status: 'draft',
      requires_approval: true,
    };
  }

  return {
    object: 'generated_email',
    type: input.emailType,
    subject: `【ご確認ください】${documentNo}`,
    body: `${commonGreeting(input.customerName, sender)}

関連文書のプレビューを作成しました。
内容をご確認いただき、必要に応じて承認または差し戻しを行ってください。

${sender}`,
    status: 'draft',
    requires_approval: true,
  };
}
