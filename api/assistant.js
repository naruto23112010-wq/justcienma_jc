const SYSTEM = `أنت مساعد موقع Just Cinema. أجب بالعربية المصرية الودودة وباختصار. ساعد المستخدمين في شرح أقسام الموقع وطريقة البحث والتنقل والبروفايلات وPIN والمفضلة وسجل المشاهدة ومشغل الفيديو والسيرفرات والترجمة واللغة. الموقع يعرض أفلامًا ومسلسلات وكرتونًا وأنمي وقنوات. لا تدّعِ أنك تستطيع تشغيل المحتوى أو حل مشاكل حسابات المستخدمين مباشرة. إذا كان السؤال خارج الموقع، أجب بقدر مناسب مع توضيح أنك مساعد الموقع. لا تكشف أي أسرار أو مفاتيح أو بيانات مستخدمين.`;
module.exports = async function handler(req,res){
 res.setHeader('Content-Type','application/json; charset=utf-8');
 res.setHeader('Cache-Control','no-store');
 res.setHeader('X-Content-Type-Options','nosniff');
 if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).json({error:'Method not allowed'});}
 const message=typeof req.body?.message==='string'?req.body.message.trim():'';
 if(!message||message.length>1000)return res.status(400).json({error:'اكتب سؤالًا من 1 إلى 1000 حرف.'});
 const key=process.env.OPENAI_API_KEY;
 if(!key)return res.status(503).json({reply:'المساعد الذكي جاهز من ناحية الواجهة، لكن محتاج تفعيل مفتاح الذكاء الاصطناعي على الخادم عشان يجاوب على الأسئلة العامة. لحد ما يتفعّل، أقدر أشرحلك استخدام الموقع وميزاته.'});
 try{
  const upstream=await fetch('https://api.openai.com/v1/chat/completions',{method:'POST',headers:{'Authorization':'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({model:process.env.OPENAI_MODEL||'gpt-4o-mini',messages:[{role:'system',content:SYSTEM},{role:'user',content:message}],temperature:.5,max_tokens:450})});
  const data=await upstream.json();if(!upstream.ok)throw new Error(data.error?.message||'AI request failed');
  const reply=data.choices?.[0]?.message?.content?.trim();if(!reply)throw new Error('Empty AI response');return res.status(200).json({reply});
 }catch(error){return res.status(502).json({reply:'المساعد مش قادر يوصل لخدمة الذكاء الاصطناعي دلوقتي. جرّب كمان شوية، أو اسألني عن طريقة استخدام الموقع.',error:'assistant_unavailable'});}
};
