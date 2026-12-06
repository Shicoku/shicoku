import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';

export const prerender = false;

const json = (body: Record<string, string>, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });

export const POST: APIRoute = async ({ request }) => {
  let body: { name?: unknown; email?: unknown; message?: unknown };

  try {
    body = await request.json();
  } catch {
    return json({ error: '不正なリクエストです。' }, 400);
  }

  const name = typeof body.name === 'string' ? body.name.trim().slice(0, 100) : '';
  const email = typeof body.email === 'string' ? body.email.trim().slice(0, 254) : '';
  const message = typeof body.message === 'string' ? body.message.trim().slice(0, 10000) : '';

  if (!message) return json({ error: 'お問い合わせ内容を入力してください。' }, 400);

  const { RESEND_API_KEY, RECEIVER_EMAIL, SENDER_EMAIL } = env as {
    RESEND_API_KEY?: string;
    RECEIVER_EMAIL?: string;
    SENDER_EMAIL?: string;
  };
  if (!RESEND_API_KEY || !RECEIVER_EMAIL || !SENDER_EMAIL) {
    console.error('問い合わせメールの環境変数が設定されていません。');
    return json({ error: '送信設定が完了していません。' }, 500);
  }

  const mail = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: SENDER_EMAIL,
      to: [RECEIVER_EMAIL],
      subject: 'お問い合わせ: Shicoku / 詩哭',
      text: `お名前: ${name || '未入力'}\n返信先: ${email || '未入力'}\n\n${message}`,
      ...(email ? { reply_to: email } : {}),
    }),
  });

  if (!mail.ok) {
    console.error('Resend API error:', mail.status, await mail.text());
    return json({ error: '送信に失敗しました。' }, 502);
  }

  return json({ message: '送信完了' });
};
