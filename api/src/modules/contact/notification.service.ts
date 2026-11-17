import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport, Transporter } from 'nodemailer';

export interface InquiryNotice {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  company?: string | null;
  service?: string | null;
  budget?: string | null;
  message: string;
  locale: string;
  createdAt: Date;
}

const escapeHtml = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ]!,
  );

/**
 * Sends new-inquiry alerts by e-mail (SMTP) and Telegram. Each channel is optional and
 * only active when configured; failures are logged and never affect the visitor.
 */
@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);
  private readonly mailer?: Transporter;
  private readonly mailFrom?: string;
  private readonly mailTo?: string;
  private readonly telegramToken?: string;
  private readonly telegramChat?: string;

  constructor(config: ConfigService) {
    const host = config.get<string>('SMTP_HOST');
    this.mailTo = config.get<string>('MAIL_TO') || undefined;
    this.mailFrom = config.get<string>('MAIL_FROM') || undefined;
    if (host && this.mailTo) {
      this.mailer = createTransport({
        host,
        port: config.get<number>('SMTP_PORT') ?? 587,
        secure: config.get<boolean>('SMTP_SECURE') ?? false,
        auth: config.get<string>('SMTP_USER')
          ? {
              user: config.get<string>('SMTP_USER'),
              pass: config.get<string>('SMTP_PASS'),
            }
          : undefined,
      });
    }
    this.telegramToken = config.get<string>('TELEGRAM_BOT_TOKEN') || undefined;
    this.telegramChat = config.get<string>('TELEGRAM_CHAT_ID') || undefined;
  }

  notify(inquiry: InquiryNotice) {
    void this.email(inquiry);
    void this.telegram(inquiry);
  }

  private rows(i: InquiryNotice): [string, string][] {
    return (
      [
        ['Name', i.name],
        ['E-mail', i.email],
        ['Phone', i.phone],
        ['Company', i.company],
        ['Service', i.service],
        ['Budget', i.budget],
        ['Language', i.locale === 'my' ? 'Myanmar' : 'English'],
      ] as [string, string | null | undefined][]
    ).filter((r): r is [string, string] => !!r[1]);
  }

  private async email(i: InquiryNotice) {
    if (!this.mailer || !this.mailTo) return;
    const table = this.rows(i)
      .map(
        ([k, v]) =>
          `<tr><td style="padding:4px 12px 4px 0;color:#475569">${k}</td><td>${escapeHtml(v)}</td></tr>`,
      )
      .join('');
    try {
      await this.mailer.sendMail({
        from: this.mailFrom,
        to: this.mailTo,
        replyTo: { name: i.name, address: i.email },
        subject: `New project inquiry from ${i.name.slice(0, 80)}`,
        text: `${this.rows(i)
          .map(([k, v]) => `${k}: ${v}`)
          .join('\n')}\n\n${i.message}`,
        html: `<div style="font-family:Manrope,Arial,sans-serif;color:#0F172A">
          <h2 style="color:#0066CC;margin:0 0 12px">New project inquiry #${i.id}</h2>
          <table>${table}</table>
          <p style="white-space:pre-wrap;border-left:3px solid #0066CC;padding-left:12px">${escapeHtml(i.message)}</p>
        </div>`,
      });
    } catch (err) {
      this.logger.error(`Inquiry e-mail failed: ${(err as Error).message}`);
    }
  }

  private async telegram(i: InquiryNotice) {
    if (!this.telegramToken || !this.telegramChat) return;
    const lines = this.rows(i).map(([k, v]) => `<b>${k}:</b> ${escapeHtml(v)}`);
    const text = `📩 <b>New project inquiry #${i.id}</b>\n${lines.join('\n')}\n\n${escapeHtml(i.message.slice(0, 3000))}`;
    try {
      const res = await fetch(
        `https://api.telegram.org/bot${this.telegramToken}/sendMessage`,
        {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            chat_id: this.telegramChat,
            text,
            parse_mode: 'HTML',
            disable_web_page_preview: true,
          }),
          signal: AbortSignal.timeout(8000),
        },
      );
      if (!res.ok)
        this.logger.error(`Telegram notification returned ${res.status}`);
    } catch (err) {
      this.logger.error(
        `Telegram notification failed: ${(err as Error).message}`,
      );
    }
  }
}
