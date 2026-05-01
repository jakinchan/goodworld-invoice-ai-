export type EmailType =
  | "estimate_delivery"
  | "order_confirmation"
  | "invoice_delivery"
  | "payment_reminder";

export interface GenerateEmailInput {
  emailType: EmailType;
  customerName: string;
  documentNo?: string;
  amount?: number;
  dueDate?: string;
  senderName?: string;
}

export function generateJapaneseBusinessEmail(input: GenerateEmailInput) {
  const sender = input.senderName ?? "GoodWorld";

  if (input.emailType === "invoice_delivery") {
    return {
      subject: `【ご請求書送付】${input.documentNo ?? ""}`,
      body:
`${input.customerName}
ご担当者様

いつもお世話になっております。
${sender}でございます。

下記の通り、ご請求書をお送りいたします。

請求書番号：${input.documentNo ?? "未設定"}
ご請求金額：${input.amount?.toLocaleString("ja-JP") ?? "未設定"}円
お支払期限：${input.dueDate ?? "未設定"}

内容をご確認いただき、ご不明点がございましたらお知らせください。

何卒よろしくお願いいたします。

${sender}`,
      status: "draft",
    };
  }

  if (input.emailType === "payment_reminder") {
    return {
      subject: `【ご確認のお願い】お支払い期限について ${input.documentNo ?? ""}`,
      body:
`${input.customerName}
ご担当者様

いつもお世話になっております。
${sender}でございます。

下記ご請求につきまして、お支払い状況の確認をお願いしたくご連絡いたしました。

請求書番号：${input.documentNo ?? "未設定"}
ご請求金額：${input.amount?.toLocaleString("ja-JP") ?? "未設定"}円
お支払期限：${input.dueDate ?? "未設定"}

すでにお手続き済みの場合は、行き違いのご連絡となりますことをご容赦ください。

何卒よろしくお願いいたします。

${sender}`,
      status: "draft",
    };
  }

  return {
    subject: `【ご確認ください】${input.documentNo ?? ""}`,
    body: `${input.customerName}\nご担当者様\n\nいつもお世話になっております。\n${sender}でございます。\n\n内容をご確認ください。\n\n${sender}`,
    status: "draft",
  };
}
