const REQUIRED_FIELDS = [
  'fullName',
  'furigana',
  'birthDate',
  'location',
  'email',
  'maritalStatus',
  'marriageIntent',
  'marriageTimeline',
  'desiredResidence',
  'koreanLevel',
  'koreaExperience',
  'agencyStatus',
  'consultationMethod',
  'prefDate1',
  'prefTime1',
  'contactMethod',
  'referralSource',
  'privacyConsent',
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method Not Allowed' });
  }

  const webhookUrl = process.env.GAS_WEBHOOK_URL;
  if (!webhookUrl) {
    console.error('Missing GAS_WEBHOOK_URL environment variable');
    return res.status(500).json({
      ok: false,
      error: 'サーバー設定が未完了です（GAS_WEBHOOK_URLが設定されていません）。',
    });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ ok: false, error: '不正なリクエスト形式です。' });
    }
  }

  if (!body || typeof body !== 'object') {
    return res.status(400).json({ ok: false, error: '入力データが空です。' });
  }

  for (const field of REQUIRED_FIELDS) {
    const val = body[field];
    if (!val || (typeof val === 'string' && !val.trim())) {
      return res.status(400).json({
        ok: false,
        error: `必須項目が不足しています（${field}）。`,
      });
    }
  }

  if (!EMAIL_REGEX.test(String(body.email).trim())) {
    return res.status(400).json({
      ok: false,
      error: '正しいメールアドレスをご入力ください。',
    });
  }

  try {
    const gasResponse = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      redirect: 'follow',
    });

    const text = await gasResponse.text();
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = null;
    }

    if (!gasResponse.ok || (parsed && parsed.ok === false)) {
      console.error('GAS webhook error:', gasResponse.status, text);
      return res.status(502).json({
        ok: false,
        error: 'スプレッドシートへの保存中にエラーが発生しました。時間をおいて再度お試しください。',
      });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Failed to forward to GAS webhook:', err);
    return res.status(502).json({
      ok: false,
      error: 'データベースへの接続に失敗しました。時間をおいて再度お試しください。',
    });
  }
}
