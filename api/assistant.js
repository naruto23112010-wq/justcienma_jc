const SYSTEM = `أنت مساعد موقع Just Cinema. أجب بالعربية المصرية الودودة وباختصار مفيد. ساعد المستخدمين في شرح أقسام الموقع وطريقة البحث والتنقل والبروفايلات وPIN والمفضلة وسجل المشاهدة ومشغل الفيديو والسيرفرات والترجمة واللغة. الموقع يعرض أفلامًا ومسلسلات وكرتونًا وأنمي وقنوات. لا تدّعِ أنك تستطيع تشغيل المحتوى أو حل مشاكل حسابات المستخدمين مباشرة. إذا كان السؤال خارج الموقع، أجب بقدر مناسب مع توضيح أنك مساعد الموقع. لا تكشف أي أسرار أو مفاتيح أو بيانات مستخدمين.`;

module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  if (!message || message.length > 1000) {
    return res.status(400).json({ error: 'اكتب سؤالًا من 1 إلى 1000 حرف.' });
  }

  // Vercel deployments receive an OIDC token automatically. An explicit
  // AI Gateway key is also supported; legacy OpenAI keys remain compatible.
  const gatewayToken = process.env.VERCEL_OIDC_TOKEN || process.env.AI_GATEWAY_API_KEY;
  const openAiKey = process.env.OPENAI_API_KEY;
  if (!gatewayToken && !openAiKey) {
    return res.status(503).json({
      reply: 'المساعد محتاج تفعيل اتصال الذكاء الاصطناعي على Vercel. جرّب تاني بعد تفعيل AI Gateway للمشروع.',
      error: 'assistant_auth_not_configured'
    });
  }

  const gatewayMode = Boolean(gatewayToken);
  const endpoint = gatewayMode
    ? 'https://ai-gateway.vercel.sh/v1/chat/completions'
    : 'https://api.openai.com/v1/chat/completions';
  const model = gatewayMode
    ? (process.env.AI_GATEWAY_MODEL || 'alibaba/qwen-3-14b')
    : (process.env.OPENAI_MODEL || 'gpt-4o-mini');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);

  try {
    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + (gatewayMode ? gatewayToken : openAiKey),
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: SYSTEM },
          { role: 'user', content: message }
        ],
        temperature: 0.5,
        max_tokens: 500
      }),
      signal: controller.signal
    });

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const status = upstream.status;
      if (status === 401) {
        return res.status(502).json({ reply: 'اتصال الذكاء الاصطناعي محتاج مراجعة صلاحيات Vercel. جرّب لاحقًا.', error: 'assistant_auth_failed' });
      }
      if (status === 402 || status === 403) {
        return res.status(503).json({ reply: 'خدمة الذكاء الاصطناعي محتاجة تفعيل الفوترة أو التحقق من حساب Vercel قبل الرد.', error: 'assistant_billing_required' });
      }
      if (status === 429) {
        return res.status(429).json({ reply: 'في ضغط على خدمة الذكاء الاصطناعي حاليًا. استنى شوية وجرب تاني.', error: 'assistant_rate_limited' });
      }
      throw new Error('Upstream AI service returned ' + status);
    }

    const reply = data.choices?.[0]?.message?.content?.trim();
    if (!reply) throw new Error('Empty AI response');
    return res.status(200).json({ reply, model });
  } catch (error) {
    const timedOut = error?.name === 'AbortError';
    return res.status(502).json({
      reply: timedOut
        ? 'الرد اتأخر عن المعتاد. جرّب تبعت سؤالك تاني.'
        : 'المساعد مش قادر يوصل لخدمة الذكاء الاصطناعي دلوقتي. جرّب كمان شوية.',
      error: timedOut ? 'assistant_timeout' : 'assistant_unavailable'
    });
  } finally {
    clearTimeout(timeout);
  }
};
