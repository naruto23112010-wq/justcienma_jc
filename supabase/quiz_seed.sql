begin;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2026-12-30', 'still', 'اللقطة دي من أنهي فيلم؟', '/suaEOtk1N1sgg2MTM7oZd2cfVp3.jpg', '["أفاتار", "جوجوتسو كايسن : ذا موفي", "خيال رخيص", "فضائيون"]'::jsonb, 2, 680, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2026-12-31', 'overview', 'من القصة دي، العمل اسمه إيه؟

في أقصى أطراف الأرض، وسط صحراء قاحلة وعالم ممزق، يقاتل الجميع بجنون من أجل البقاء. في قلب الفوضى، يهرب متمردان... وقد يكون بيدهما أمل استعادة النظام.', null, '["جاري توتورو", "ماكس المجنون طريق الغضب", "نادني باسمك", "الأزمنة الحديثة"]'::jsonb, 1, 76341, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-01', 'still', 'اللقطة دي من أنهي فيلم؟', '/kXfqcdQKsToO0OUXHcrrNCHDBzO.jpg', '["برتقالة آلية", "الخلاص من شاوشانك", "وول·ي", "ديدبول وولفرين"]'::jsonb, 1, 278, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-02', 'year', '«الرجل الفيل» نزل سنة كام؟', null, '["1984", "1980", "1983", "1981"]'::jsonb, 1, 1955, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-03', 'still', 'اللقطة دي من أنهي فيلم؟', '/538U9snNc2fpnOmYXAPUh3zn31H.jpg', '["المنتقمون: الحرب الأبدية", "الأَبَدِيُّون", "كلاوس", "المهمة المستحيلة - الحساب النهائي"]'::jsonb, 3, 575265, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-04', 'overview', 'من القصة دي، العمل اسمه إيه؟

يبدأ المحقق جيمي ماكنولتي وفريق من رجال شرطة بالتيمور تحقيقًا معقدًا في واحدة من أخطر شبكات تجارة المخدرات في المدينة، بقيادة أفون باركسديل وشريكه سترينغر بيل. يعتمد الفريق على التنصت ومراقبة الاتصالات لكشف طريقة عمل المنظمة وتتبع أفرادها،…', null, '["السلك", "حرب النجوم: حروب المستنسخين", "لوسيفر", "أبناء الفوضى"]'::jsonb, 0, 1438, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-05', 'still', 'اللقطة دي من أنهي فيلم؟', '/rvtdN5XkWAfGX6xDuPL6yYS2seK.jpg', '["كثيب: القسم الثاني", "ذا باتمان", "الرجل العنكبوت", "قراصنة الكاريبي - لعنة اللؤلؤة السوداء"]'::jsonb, 1, 414906, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-06', 'year', '«المنتقمون» نزل سنة كام؟', null, '["2013", "2007", "2000", "2012"]'::jsonb, 3, 24428, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-07', 'still', 'اللقطة دي من أنهي فيلم؟', '/zMwhWailP1WY7sb6AoE6b8ugoy.jpg', '["أحدهم طار فوق عش الوقواق", "الحياة جميلة", "حكاية لعبة ٥", "في كل جسد حكاية"]'::jsonb, 3, 1007757, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-08', 'overview', 'من القصة دي، العمل اسمه إيه؟

في ذروة حرب فيتنام ، أُرسل الكابتن بنيامين ويلارد في مهمة خطيرة "غير موجودة ولن تكون موجودة على الإطلاق" رسميًا. هدفه هو تحديد مكان - والقضاء على - كولونيل غامض للقبعة الخضراء يُدعى والتر كورتز ، والذي كان يقود جيشه الشخصي في مهام حرب…', null, '["أحدهم طار فوق عش الوقواق", "سجلات نارنيا: الأسد، الساحرة وخزانة الملابس", "القيامة الآن", "شركة المرعبين المحدودة"]'::jsonb, 2, 28, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-09', 'still', 'اللقطة دي من أنهي فيلم؟', '/oLma4sWjqlXVr0E3jpaXQCytuG9.jpg', '["جومانجي: المستوى التالي", "الدراما", "المغادرون", "صاحب القلب الشجاع سيحوز على العروسة"]'::jsonb, 0, 512200, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-10', 'year', '«الموتى السائرون» أول ما اتعرض كان سنة كام؟', null, '["2012", "2010", "2009", "2008"]'::jsonb, 1, 1402, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-11', 'still', 'اللقطة دي من أنهي فيلم؟', '/7i0L2ee4Iy0aXV6vR5u1ZmblOrx.jpg', '["الميل الأخضر", "دكتور سترينجلوف أو: كيف توقفت عن القلق وأحببت القنبلة", "ليون: المحترف", "المنتقمون"]'::jsonb, 1, 935, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-12', 'overview', 'من القصة دي، العمل اسمه إيه؟

بقيادة "وودي"، تعيش ألعاب "آندي" بسعادة في غرفته، إلى أن يجلب عيد ميلاد "آندي" "باز لايتيير" إلى المشهد. خوفًا من أن يفقد مكانته في قلب "آندي"، يخطط "وودي" ضد "باز". لكن عندما تتسبب الظروف في إبعاد "باز" و"وودي" عن صاحبهما، يتعلم الثنائي…', null, '["حكاية لعبة", "قاتل الشياطين: قطار اللانهاية", "كابتن أمريكا: عالم جديد شجاع", "ذات مرةٍ في أمريكا"]'::jsonb, 0, 862, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-13', 'still', 'اللقطة دي من أنهي فيلم؟', '/jtOvTVlkF8TlaOq94oNXRc9u2yp.jpg', '["القطار القطبي السريع", "قاتل الشياطين: قلعة اللانهاية – الفصل الأول: عودة أكازا", "قلباً وقالباً", "المنتقمون: الحرب الأبدية"]'::jsonb, 0, 5255, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-14', 'year', '«وقح» أول ما اتعرض كان سنة كام؟', null, '["2002", "1999", "2011", "2007"]'::jsonb, 2, 34307, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-15', 'still', 'اللقطة دي من أنهي فيلم؟', '/fIwiFha3WPu5nHkBeMQ4GzEk0Hv.jpg', '["كل شيء في كل مكان في وقت واحد", "الرجل العنكبوت: العودة للوطن", "ذا باتمان", "القطار القطبي السريع"]'::jsonb, 0, 545611, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-16', 'overview', 'من القصة دي، العمل اسمه إيه؟

يروي المسلسل بشكل مفصل على مدار عشر حلقات مآثر السرية خلال الحرب. بدءاً من تدريب القفز في معسكر توغوا في ولاية جورجيا، وعمليات الإنزال الجوي الأمريكي في نورماندي، وحصار الباستون، وعملية حديقة السوق، وإلى نهاية الحرب. متضمناً إستيلاء…', null, '["هامشية", "كاوبوي بيباب", "العفريت", "رِباط الأخوة"]'::jsonb, 3, 4613, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-17', 'still', 'اللقطة دي من أنهي فيلم؟', '/rUITLSnNLW0JAIkZ99bS8wyCfVb.jpg', '["بداية باتمان", "جوكر", "روكي", "إنها حياة رائعة"]'::jsonb, 3, 1585, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-18', 'year', '«ربات بيوت يائسات» أول ما اتعرض كان سنة كام؟', null, '["2002", "2010", "2004", "2008"]'::jsonb, 2, 693, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-19', 'still', 'اللقطة دي من أنهي فيلم؟', '/hs6OPto38fF589ScpGhl7uSU4MI.jpg', '["بليد رانر ٢٠٤٩", "من أجل بضعة دولارات إضافية", "الرجل العنكبوت 3", "الهوبيت : رحلة غير متوقعة"]'::jsonb, 1, 938, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-20', 'overview', 'من القصة دي، العمل اسمه إيه؟

يصل جاك ريتشر، الضابط السابق في الشرطة العسكرية، إلى بلدة مارغريف الصغيرة، لكنه يجد نفسه متورطًا في قضية قتل غامضة بعد وقت قصير من وصوله. يكتشف ريتشر أن الجريمة ليست حادثًا عابرًا، بل جزء من مؤامرة كبيرة تضم رجال أعمال ومسؤولين وشخصيات…', null, '["رجل المنشار", "باتمان", "دراغون بول زد", "ريتشر"]'::jsonb, 3, 108978, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-21', 'still', 'اللقطة دي من أنهي مسلسل؟', '/vcFW09U4834DyFOeRZpsx9x1D3S.jpg', '["خارق للطبيعة", "دكتور هو", "لوكي", "سولو ليفلينغ"]'::jsonb, 1, 57243, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-22', 'year', '«الشيء» نزل سنة كام؟', null, '["1988", "1982", "1984", "1970"]'::jsonb, 1, 1091, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-23', 'still', 'اللقطة دي من أنهي فيلم؟', '/qskzmLTbarKnXDbo2HRj4NJ3vcW.jpg', '["فوق", "كفرناحوم", "اكس-مِن: أيام المستقبل الماضي", "العودة إلى المستقبل"]'::jsonb, 3, 105, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-24', 'overview', 'من القصة دي، العمل اسمه إيه؟

قبل سنوات من تحوله إلى رئيس مستبد في بانيم، تدور الأحداث حول كوريولانوس سنو في سن الثامنة عشر، حيث يبحث عن المجد بعد اختياره ليكون مرشدًا لدورة ألعاب الجوع العاشرة.', null, '["فورست غامب", "حكاية اﻷميرة كاجويا", "المنتقمون: الحرب الأبدية", "ألعاب الجوع: أنشودة الطيور المغردة والثعابين"]'::jsonb, 3, 695721, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-25', 'still', 'اللقطة دي من أنهي مسلسل؟', '/5cvnxEHT3e39DvT6ARw4GNCFrB0.jpg', '["آركين", "مغامرات جوجو العجيبة", "تشريح غراي", "السهم"]'::jsonb, 0, 94605, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-26', 'year', '«سجلات نارنيا: الأسد، الساحرة وخزانة الملابس» نزل سنة كام؟', null, '["2004", "2005", "2013", "1993"]'::jsonb, 1, 411, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-27', 'still', 'اللقطة دي من أنهي مسلسل؟', '/f3cin9kOz4nOrlYEMxGFQhv4bdN.jpg', '["هاي سكول دي اكس دي", "شيكاغو بي.دي.", "الطبيب الطيّب", "الذئب المراهق"]'::jsonb, 2, 71712, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-28', 'overview', 'من القصة دي، العمل اسمه إيه؟

طفلة تنتقل إلى منزل جديد، تعاني فيه من انشغال والديها بالعمل على تأليف بعض الكتب، تحصل على دمية كهدية من طفل الجيران، ثم تتمكن من الانتقال لعالم موازي من العرائس يحققون ويلبون كل طلباتها، فقط مقابل أن تبقى معهم عليها أن تتخلى عن عينيها…', null, '["فيلم سوبر ماريو جالاكسي", "كثيب", "الماتريكس", "كورالين"]'::jsonb, 3, 14836, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-29', 'still', 'اللقطة دي من أنهي فيلم؟', '/uyUdNIzl3FWBRxqeVK4ZQKdGGUS.jpg', '["الكتاب الأخضر", "حياة الأخرين", "دكتور سترينجلوف أو: كيف توقفت عن القلق وأحببت القنبلة", "المدمر 2 يوم القيامة"]'::jsonb, 1, 582, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-30', 'year', '«لعبة التزييف» نزل سنة كام؟', null, '["2022", "2013", "2014", "2010"]'::jsonb, 2, 205596, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-31', 'still', 'اللقطة دي من أنهي مسلسل؟', '/5DUMPBSnHOZsbBv81GFXZXvDpo6.jpg', '["صراع العروش", "رجل المنشار", "لوسيفر", "الماندالوري"]'::jsonb, 1, 114410, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-01', 'overview', 'من القصة دي، العمل اسمه إيه؟

جويل باريش ، حزين القلب لأن صديقته خضعت لإجراء لمحوه من ذاكرتها ، يقرر أن يفعل الشيء نفسه. ومع ذلك ، وبينما كان يشاهد ذكرياتها تتلاشى ، يدرك أنه لا يزال يحبها ، وربما يكون قد فات الأوان لتصحيح خطأه.', null, '["هاري بوتر ومقدسات الموت الجزء الثاني", "الشيطان يرتدي برادا", "إشراقة أبدية لعقل نظيف", "صاحب القلب الشجاع سيحوز على العروسة"]'::jsonb, 2, 38, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-02', 'still', 'اللقطة دي من أنهي مسلسل؟', '/r0Q6eeN9L1ORL9QsV0Sg8ZV3vnv.jpg', '["هاوس", "رجلان ونصف", "يوميات مصاص الدماء", "من"]'::jsonb, 0, 1408, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-03', 'year', '«يوميات مصاص الدماء» أول ما اتعرض كان سنة كام؟', null, '["2009", "2011", "2017", "2012"]'::jsonb, 0, 18165, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-04', 'still', 'اللقطة دي من أنهي فيلم؟', '/24Ov8wnusgnzXwjV1eDm0Lzo5da.jpg', '["كثيب: القسم الثاني", "حرب النجوم", "باربي", "إنها حياة رائعة"]'::jsonb, 0, 693134, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-05', 'overview', 'من القصة دي، العمل اسمه إيه؟

يحقق المحققان ويليام سومرست وديفيد ميلز في سلسلة جرائم قتل مروعة يرتكبها قاتل متسلسل يختار ضحاياه وفق الخطايا السبع المميتة، ويترك خلف كل جريمة أدلة ورموزًا تكشف عن أفكاره الملتوية. ومع استمرار التحقيق، يجد المحققان نفسيهما أمام قاتل شديد…', null, '["كثيب: القسم الثاني", "كفرناحوم", "سبعة", "غود ويل هانتينغ"]'::jsonb, 2, 807, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-06', 'still', 'اللقطة دي من أنهي فيلم؟', '/iWak7wT0j6ycCc8lKr4NBz9c7n5.jpg', '["الحزن الصامت", "آيرون مان 3", "الفتاة المفقودة", "الرجل الفيل"]'::jsonb, 2, 210577, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-07', 'year', '«شانغ تشي وأسطورة الحلقات العشر» نزل سنة كام؟', null, '["2029", "2021", "2025", "2017"]'::jsonb, 1, 566525, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-08', 'still', 'اللقطة دي من أنهي فيلم؟', '/nYs4ZwnJBK4AgljhvzwNz7fpr3E.jpg', '["على بعد خمسة أقدام", "هاكسو ريدج", "١٢ رجلاً غاضباً", "وول·ي"]'::jsonb, 3, 10681, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-09', 'overview', 'من القصة دي، العمل اسمه إيه؟

يتتبع هذا العمل الحائز على جائزة الإيمي، حياة "جاي بريتشيت" وأسرته الانتقائية في تعاملهم مع تحديات الحياة المعاصرة في لوس أنجلوس.', null, '["أرض الوطن", "شوغُن", "المكتب", "عائلة عصرية"]'::jsonb, 3, 1421, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-10', 'still', 'اللقطة دي من أنهي فيلم؟', '/er1S5nJyDSkmy7i2KkPMBjbwK8x.jpg', '["أفنجرز: ظهور دكتور دووم", "كان ياما كان في... هوليوود", "عطلة عيد الميلاد من ناشيونال لامبون", "صاحب القلب الشجاع سيحوز على العروسة"]'::jsonb, 1, 466272, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-11', 'year', '«ثور: الحب والرعد» نزل سنة كام؟', null, '["2028", "2022", "2026", "2017"]'::jsonb, 1, 616037, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-12', 'still', 'اللقطة دي من أنهي مسلسل؟', '/lNpkvX2s8LGB0mjGODMT4o6Up7j.jpg', '["آل سوبرانو", "معركة راغناروك", "كاوبوي بيباب", "هاوس"]'::jsonb, 0, 1398, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-13', 'overview', 'من القصة دي، العمل اسمه إيه؟

قبل إبادة أبناء الجنس البشري من العالم، تمنحهم الآلهة فرصة أخيرة لإثبات أنّهم جديرون بالبقاء... فلتبدأ معارك "راغناروك"!', null, '["لوكي", "ريفرديل", "السهم", "معركة راغناروك"]'::jsonb, 3, 114868, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-14', 'still', 'اللقطة دي من أنهي فيلم؟', '/u8DU5fkLoM5tTRukzPC31oGPxaQ.jpg', '["جوكر", "زوتروبوليس", "أفاتار: النار و الرماد", "دكتور سترينج في جنون الأكوان المتعددة"]'::jsonb, 2, 83533, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-15', 'year', '«العرض العاديّ» أول ما اتعرض كان سنة كام؟', null, '["2001", "2018", "2011", "2010"]'::jsonb, 3, 31132, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-16', 'still', 'اللقطة دي من أنهي مسلسل؟', '/70YdbMELM4b8x8VXjlubymb2bQ0.jpg', '["ريتشر", "آن", "سولو ليفلينغ", "ون بيس"]'::jsonb, 1, 70785, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-17', 'overview', 'من القصة دي، العمل اسمه إيه؟

القصة تدور حول شاب اسمة "ايسي" هو فتي غبي ومنحرف في سنة الثانية في الثانوية. عندما خرج بموعد مع أول صديقة "اسانو يوما" يقتل علي يدها. ويتم بعثه كشيطان، ومنذ ذلك اليوم، اصبح بمثابة تابعاً ل "رياس غريموري"، وهي وريثة عشيرة غريموري واميرة…', null, '["سمولفيل", "مناورة الملكة", "هاي سكول دي اكس دي", "لوست"]'::jsonb, 2, 45950, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-18', 'still', 'اللقطة دي من أنهي فيلم؟', '/6WRrGYalXXveItfpnipYdayFkQB.jpg', '["معجزة في الزنزانة ٧", "الختم السابع", "المغادرون", "بداية باتمان"]'::jsonb, 2, 1422, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-19', 'year', '«المريخي» نزل سنة كام؟', null, '["2008", "2019", "2015", "2017"]'::jsonb, 2, 286217, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-20', 'still', 'اللقطة دي من أنهي مسلسل؟', '/8rvLEmdI4gLrMO1rLqbNdnNcPFE.jpg', '["ريفرديل", "الموروثات", "حبيبي في فرانكس", "شرلوك"]'::jsonb, 3, 19885, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-21', 'overview', 'من القصة دي، العمل اسمه إيه؟

يدخل مايكل سكوفيلد السجن عمدًا بعد أن يُحكم على شقيقه لينكولن بوروز بالإعدام بتهمة قتل لم يرتكبها، بعدما يقتنع مايكل بأن شقيقه وقع ضحية مؤامرة مدبرة. وبفضل ذكائه الهندسي وتخطيطه الدقيق، يضع مايكل خطة معقدة للهروب من سجن فوكس ريفر، ويستعين…', null, '["هاوس", "الهروب من السجن", "ناروتو", "باتمان"]'::jsonb, 1, 2288, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-22', 'still', 'اللقطة دي من أنهي مسلسل؟', '/bq28ajZaoMyzEIm6REelqyqtEDZ.jpg', '["عقول إجرامية", "الرفاق", "لعبة الحبّار", "سوتس"]'::jsonb, 1, 76479, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-23', 'year', '«القط ذو الحذاء: الأمنية الأخيرة» نزل سنة كام؟', null, '["2020", "2024", "2010", "2022"]'::jsonb, 3, 315162, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-24', 'still', 'اللقطة دي من أنهي فيلم؟', '/mufF1aYvwdpKerhq5R1YrVcbJLY.jpg', '["مُختل", "جانغو الحر", "الرجل الفيل", "حكاية لعبة ٣"]'::jsonb, 0, 539, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-25', 'overview', 'من القصة دي، العمل اسمه إيه؟

ترومان بوربانك هو نجم برنامج ترومان شو ، وهو برنامج تلفزيوني واقعي مدته 24 ساعة في اليوم يبث كل جانب من جوانب حياته دون علمه. كانت حياته بأكملها عبارة عن مسلسل تلفزيوني لا ينتهي للاستهلاك من قبل بقية العالم. وكل شخص يعرفه ، بما في ذلك…', null, '["سيد الخواتم: عودة الملك", "عرض ترومان", "كثيب: القسم الثاني", "المجالد"]'::jsonb, 1, 37165, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-26', 'still', 'اللقطة دي من أنهي مسلسل؟', '/hozufHEzqIRpqJrlyGDqnsyFrAQ.jpg', '["إن سي آي أس", "سمولفيل", "خلف حائط الحديقة", "سوتس"]'::jsonb, 2, 61617, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-27', 'year', '«غران تورينو» نزل سنة كام؟', null, '["2007", "2010", "2001", "2008"]'::jsonb, 3, 13223, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-28', 'still', 'اللقطة دي من أنهي فيلم؟', '/uI22JkEMediWyiRqhllNqeeGtW0.jpg', '["عرض ترومان", "ثور: الحب والرعد", "حرارة", "مطارد"]'::jsonb, 2, 949, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-01', 'overview', 'من القصة دي، العمل اسمه إيه؟

فريق نخبة من محللي السلوك في مكتب التحقيقات الفيدرالي يحلل أكثر العقول الإجرامية التواءً في البلاد، ويستبق خطوات المجرمين قبل أن يضربوا من جديد.', null, '["الهروب من السجن", "باتمان", "عقول إجرامية", "أصدقاء"]'::jsonb, 2, 4057, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-02', 'still', 'اللقطة دي من أنهي مسلسل؟', '/aSye04zKzWtUP3U6Cl4bOXc5Ih9.jpg', '["يلوستون", "عظام", "رجل المنشار", "تشريح غراي"]'::jsonb, 1, 1911, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-03', 'year', '«حكاية لعبة ٥» نزل سنة كام؟', null, '["2026", "2019", "2032", "2021"]'::jsonb, 0, 1084244, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-04', 'still', 'اللقطة دي من أنهي فيلم؟', '/vMylmakO2K9cZexNUze8wa9muJp.jpg', '["حدث ذات مرة في الغرب", "أحدهم طار فوق عش الوقواق", "كيف الغرينش سرق عيد الميلاد", "ريزدنت إيفل"]'::jsonb, 1, 510, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-05', 'overview', 'من القصة دي، العمل اسمه إيه؟

الفيلم يتحدث عن ذكريات العجوز كارل فريدريكسون (كرم فَريد زين في النسخة العربية) البالغ 87 عاماً الذي حلم طيلة حياته هو وزوجته أن يزورا حدائق وغابات أمريكا الجنوبية، إلا أنها توفيت قبل أن يحقق لها ما تريد، فيقرر الذهاب إلى هناك مباشرة.…', null, '["خلطبيطة بالصلصة", "أريد أن آكل بنكرياسك", "ثور: راغناروك", "فوق"]'::jsonb, 3, 14160, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-06', 'still', 'اللقطة دي من أنهي فيلم؟', '/aHaqZpOL7UyVu0nKqp3SMz0o2E1.jpg', '["تعال وانظر", "الحقير أنا", "قبر اليراعات", "الرجل النملة"]'::jsonb, 2, 12477, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-07', 'year', '«أرض الوطن» أول ما اتعرض كان سنة كام؟', null, '["2010", "2014", "2011", "2004"]'::jsonb, 2, 1407, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-08', 'still', 'اللقطة دي من أنهي مسلسل؟', '/8HHJUncPJ30rmYAuSRYjHpz2B3R.jpg', '["القانون والنظام: وحدة الضحايا الخاصة", "آفاتار: مسخر الهواء الأخير", "آل سيمبسون", "كاوبوي بيباب"]'::jsonb, 2, 456, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-09', 'overview', 'من القصة دي، العمل اسمه إيه؟

يواجه كيلر دوفر أسوأ كابوس لأحد الوالدين عندما تختفي ابنته آنا البالغة من العمر 6 سنوات وصديقتها. الرصاص الوحيد هو منزل متنقل قديم كان متوقفا في شارعهم. رئيس التحقيق ، المحقق لوكي ، يعتقل السائق ، لكن نقص الأدلة يجبر لوكي على إطلاق سراح…', null, '["السجناء", "صاحب القلب الشجاع سيحوز على العروسة", "الأرملة السوداء", "قلوب أرجوانية جريحة"]'::jsonb, 0, 146233, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-10', 'still', 'اللقطة دي من أنهي مسلسل؟', '/kU98MbVVgi72wzceyrEbClZmMFe.jpg', '["كاوبوي بيباب", "يوميات مصاص الدماء", "شيكاغو فاير", "آفاتار: مسخر الهواء الأخير"]'::jsonb, 3, 246, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-11', 'year', '«جانغو الحر» نزل سنة كام؟', null, '["2018", "2011", "2005", "2012"]'::jsonb, 3, 68718, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-12', 'still', 'اللقطة دي من أنهي فيلم؟', '/fn4n6uOYcB6Uh89nbNPoU2w80RV.jpg', '["القيامة الآن", "الرجل العنكبوت: العودة للوطن", "سائق التاكسي", "ثور: الحب والرعد"]'::jsonb, 1, 315635, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-13', 'overview', 'من القصة دي، العمل اسمه إيه؟

صبي يبلغ من العمر 12 عامًا وصديقه المقرب ، كلب حكيم يبلغ من العمر 28 عامًا يتمتع بقوى سحرية ، يخوضان سلسلة من المغامرات في مستقبل بعيد.', null, '["وقت المغامرة", "النسخ الأصلية", "قصة رعب امريكية", "ما تبقى منا"]'::jsonb, 0, 15260, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-14', 'still', 'اللقطة دي من أنهي مسلسل؟', '/mcgZDwhMlrFsfpbvCeg5RY5mhiu.jpg', '["المكتب", "أبناء الفوضى", "لوكي", "مناورة الملكة"]'::jsonb, 1, 1409, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-15', 'year', '«العرّاب: الجزء الثاني» نزل سنة كام؟', null, '["1974", "1971", "1969", "1977"]'::jsonb, 0, 240, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-16', 'still', 'اللقطة دي من أنهي فيلم؟', '/e9XpCB9XoTSvek6O7PNvJMhSlIK.jpg', '["يوجيمبو", "الهوبيت : رحلة غير متوقعة", "فرقة البوب الكورية: صائدات الشياطين", "ماكس المجنون طريق الغضب"]'::jsonb, 1, 49051, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-17', 'year', '«سينما باراديزو الجديدة» نزل سنة كام؟', null, '["1976", "1988", "1990", "1991"]'::jsonb, 1, 11216, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-18', 'still', 'اللقطة دي من أنهي فيلم؟', '/8sNiAPPYU14PUepFNeSNGUTiHW.jpg', '["جزيرة شاتر", "دكتور سترينج", "بين النجوم", "أوغاد مجهولون"]'::jsonb, 2, 157336, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-19', 'year', '«ثور: راغناروك» نزل سنة كام؟', null, '["2017", "2014", "2008", "2005"]'::jsonb, 0, 284053, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-20', 'still', 'اللقطة دي من أنهي فيلم؟', '/qO55CD8tgVL1T4WKn6zYFFiD6lL.jpg', '["المجالد", "السلاح الأمثل: مافريك", "ذا بانشر: مهمة واحدة أخيرة", "كايوتي ضد أكمي"]'::jsonb, 2, 1439930, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-21', 'overview', 'من القصة دي، العمل اسمه إيه؟

يختفي "أوليفر كوين"، الملياردير الشاب المستهتر، ويُعتقد أنه لقي حتفه بعد غرق يخته في البحر. لكن بعد خمس سنوات يعود رجلًا مختلفًا تمامًا، عازمًا على تطهير مدينته من الفساد والجريمة، متخذًا هوية مقاتل مقنّع يحمل قوسًا ويعمل خارج إطار القانون.', null, '["السهم", "الهروب من السجن", "لوكي", "الوسيط الروحي"]'::jsonb, 0, 1412, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-22', 'still', 'اللقطة دي من أنهي فيلم؟', '/cYdHaKx6Ihj1BIvbxpCxIGXfZ02.jpg', '["على بعد خمسة أقدام", "سبعة", "كوكو", "ذا بانشر: مهمة واحدة أخيرة"]'::jsonb, 0, 527641, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-23', 'year', '«عائلة × جاسوس» أول ما اتعرض كان سنة كام؟', null, '["2010", "2015", "2025", "2022"]'::jsonb, 3, 120089, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-24', 'still', 'اللقطة دي من أنهي مسلسل؟', '/2UG177tWHy7xRmMKWJHB7nAUmKd.jpg', '["جرافيتي فولز", "أرض الوطن", "قصة رعب امريكية", "الخيميائي الفولاذي : الأخوَّة"]'::jsonb, 3, 31911, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-25', 'overview', 'من القصة دي، العمل اسمه إيه؟

تعيش عائلة (دوتون) كأكبر عائلة في الولايات المتحدة تدير أراضي زراعية، ولكنهم دائمًا يتعرضون لمضايقات من تجار الأراضي، حيث يتعين على العائلة التصدي لتعدي جديد على أرضهم.', null, '["دكستر", "آل التنين", "يلوستون", "القانون والنظام: وحدة الضحايا الخاصة"]'::jsonb, 2, 73586, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-26', 'still', 'اللقطة دي من أنهي مسلسل؟', '/577eXC8wFQT0eUrJcgznSiFPRmk.jpg', '["كاسل", "الطبيب الطيّب", "آل التنين", "ميراكيولوس: الدعسوقة و القط الأسود"]'::jsonb, 2, 94997, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-27', 'year', '«ديدبول وولفرين» نزل سنة كام؟', null, '["2027", "2024", "2022", "2012"]'::jsonb, 1, 533535, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-28', 'still', 'اللقطة دي من أنهي فيلم؟', '/cYQvXNPZLow73lhspVQ7CYlT3Mi.jpg', '["النافذة الخلفية", "الخادمة", "المغادرون", "كلاوس"]'::jsonb, 3, 508965, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-29', 'overview', 'من القصة دي، العمل اسمه إيه؟

لايت ياغامي هو طالب في المرحلة الثانوية عثر على مذكرة تحمل اسم "مذكرة الموت" بعدما قام الشينيغامي (حاصد الأرواح) المعروف باسم "ريوك" بإسقاطها علي كوكب الأرض. تمنح لمن يستخدمها القدرة على قتل أي شخص سبق وأن رآه عن طريق كتابة اسمه في…', null, '["قصة رعب امريكية", "مذكرة الموت", "عالم غامبول المدهش", "شرلوك"]'::jsonb, 1, 13916, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-30', 'still', 'اللقطة دي من أنهي فيلم؟', '/gNdLJU9TxrpGx4dkZidjys3fyy0.jpg', '["فضائيون", "أوغاد مجهولون", "حكاية لعبة ٥", "بليد رانر ٢٠٤٩"]'::jsonb, 3, 335984, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-31', 'year', '«هاري بوتر ومقدسات الموت الجزء الأول» نزل سنة كام؟', null, '["2012", "2013", "2010", "2007"]'::jsonb, 2, 12444, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-01', 'still', 'اللقطة دي من أنهي فيلم؟', '/oHsiqHajO9v8YTuonvcMCkxtpSq.jpg', '["ثور: الحب والرعد", "كازبلانكا", "أوغاد مجهولون", "وحيد في المنزل 3"]'::jsonb, 3, 9714, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-02', 'overview', 'من القصة دي، العمل اسمه إيه؟

القرية المخفيّة في الورق هي موطن لأكثر النينجا خفّة وسريّة. لكن قبل اثنتي عشرة سنة، ظهر الثعلب الشيطان ذو التسعة ذيول وبعث الرعب في ساكنيها قبل أن يتمّ كبته وختم روحه في داخل جسد طفلٍ رضيع.', null, '["من", "ريتشر", "ناروتو", "رِباط الأخوة"]'::jsonb, 2, 46260, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-03', 'still', 'اللقطة دي من أنهي مسلسل؟', '/bGqKaVROpz7pWUNuBxgU8hbcXYn.jpg', '["القناص", "المبتدئ", "هجوم العمالقة", "منزل البوم"]'::jsonb, 3, 92685, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-04', 'year', '«شيلدون الصغير» أول ما اتعرض كان سنة كام؟', null, '["2018", "2017", "2016", "2023"]'::jsonb, 1, 71728, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-05', 'still', 'اللقطة دي من أنهي فيلم؟', '/hy0Hx9fMPk2fmw26Li60z1S2giU.jpg', '["المشتبه بهم المعتادون", "حكاية لعبة ٥", "الدراما", "متسابق المتاهة"]'::jsonb, 0, 629, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-06', 'overview', 'من القصة دي، العمل اسمه إيه؟

مدفوعًا بالمأساة ، كرّس الملياردير بروس واين حياته لكشف ودحر الفساد الذي ابتلي بمنزله ، مدينة جوثام. غير قادر على العمل داخل النظام ، بدلاً من ذلك ، أنشأ هوية جديدة ، رمزًا للخوف على عالم الجريمة الإجرامي - باتمان.', null, '["بداية باتمان", "المريخي", "الكتاب الأخضر", "تِذكار"]'::jsonb, 0, 272, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-07', 'still', 'اللقطة دي من أنهي فيلم؟', '/g7CHF8gTLGooTbP4GznIGwaqAGL.jpg', '["كوكو", "ديدبول", "الأميرة مونونوكي", "سيد الخواتم: البرجان"]'::jsonb, 0, 354912, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-08', 'year', '«دكتور سترينج في جنون الأكوان المتعددة» نزل سنة كام؟', null, '["2022", "2025", "2017", "2021"]'::jsonb, 0, 453395, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-09', 'still', 'اللقطة دي من أنهي مسلسل؟', '/2rmK7mnchw9Xr3XdiTFSxTTLXqv.jpg', '["ما تبقى منا", "إن سي آي أس", "دكتور هو", "ون بيس"]'::jsonb, 3, 37854, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-10', 'overview', 'من القصة دي، العمل اسمه إيه؟

تدور القصة حول حياة إيرين ييغر، وأخته المتبناة ميكاسا أكّرمان، وصديقهما أرمين أرليرت، الذين يعيشون في عالم حيث يسكن بقية الجنس البشري داخل مدن محاطة بأسوار ضخمة بسبب الظهور المفاجئ للعمالقة، مخلوقات ضخمة تقوم بالتهام البشر بلا سبب على ما…', null, '["هجوم العمالقة", "آن", "ليونيس", "لوكي"]'::jsonb, 0, 1429, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-11', 'still', 'اللقطة دي من أنهي فيلم؟', '/kSlO1pHpwQfPQdgVPr7dJiJNtJ8.jpg', '["آيرون مان 3", "الأزمنة الحديثة", "حياة الأخرين", "الطيب والشرير والقبيح"]'::jsonb, 1, 3082, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-12', 'year', '«كازبلانكا» نزل سنة كام؟', null, '["1943", "1938", "1944", "1942"]'::jsonb, 0, 289, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-13', 'still', 'اللقطة دي من أنهي فيلم؟', '/fRGxZuo7jJUWQsVg9PREb98Aclp.jpg', '["ويبلاش", "زوتروبوليس", "صمت الحملان", "جانغو الحر"]'::jsonb, 0, 244786, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-14', 'year', '«الموروثات» أول ما اتعرض كان سنة كام؟', null, '["2018", "2014", "2019", "2017"]'::jsonb, 0, 79460, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-15', 'still', 'اللقطة دي من أنهي مسلسل؟', '/2meX1nMdScFOoV4370rqHWKmXhY.jpg', '["ريك ومورتي", "لعبة الحبّار", "ساوث بارك", "إن سي آي أس"]'::jsonb, 1, 93405, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-16', 'year', '«كابوس ما قبل عيد الميلاد» نزل سنة كام؟', null, '["1993", "1996", "1986", "2001"]'::jsonb, 0, 9479, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-17', 'still', 'اللقطة دي من أنهي مسلسل؟', '/ydf1CeiBLfdxiyNTpskM0802TKl.jpg', '["صراع العروش", "منزل البوم", "دراغون بول زد", "أرض الوطن"]'::jsonb, 2, 12971, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-18', 'overview', 'من القصة دي، العمل اسمه إيه؟

بعد أن خذلته منتجات شركة "أكمي" مرات عديدة في سعيه الحثيث وراء "رود رنر"، قرر وايل إي. كايوتي توكيل محامٍ متخصص في الإعلانات لرفع دعوى قضائية ضد شركة "أكمي".', null, '["كايوتي ضد أكمي", "سيد الخواتم: رفقة الخاتم ‏", "نادي القتال", "حرب النجوم"]'::jsonb, 0, 1204680, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-19', 'still', 'اللقطة دي من أنهي فيلم؟', '/zuYEvft5fuzBDOeq4ClYpiu9LlO.jpg', '["هاري بوتر وحجرة الأسرار", "هوس", "المريخي", "حرب النجوم"]'::jsonb, 0, 672, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-20', 'year', '«سمولفيل» أول ما اتعرض كان سنة كام؟', null, '["1997", "2004", "2003", "2001"]'::jsonb, 3, 4604, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-21', 'still', 'اللقطة دي من أنهي فيلم؟', '/jdZM1Gs6DtRGvosgqaXRrIkvYX7.jpg', '["ذئب وول ستريت", "قلوب أرجوانية جريحة", "أطفال الذئب", "نهوض فارس الظلام"]'::jsonb, 1, 762975, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-22', 'overview', 'من القصة دي، العمل اسمه إيه؟

تدور الأحداث حول جويل الذي فقد ابنته في أعقاب انهيار العالم أمام فايروس خطير يحول البشر إلى وحوش قاتلة، ليجد جويل نفسه مجبرًا على مساعدة إيلي البالغة من العمر 14 عامًا على الهروب من أيدي العصابات والموتى.', null, '["بلاك كلوفر", "ساوث بارك", "ريتشر", "ما تبقى منا"]'::jsonb, 3, 100088, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-23', 'still', 'اللقطة دي من أنهي مسلسل؟', '/o5QLdLh4SDkY4yDncW0qTZXETdD.jpg', '["القانون والنظام: وحدة الضحايا الخاصة", "النسخ الأصلية", "المكتب", "المنيع"]'::jsonb, 3, 95557, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-24', 'year', '«حرب النجوم: حروب المستنسخين» أول ما اتعرض كان سنة كام؟', null, '["1996", "2009", "2001", "2008"]'::jsonb, 3, 4194, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-25', 'still', 'اللقطة دي من أنهي مسلسل؟', '/mU7l9UaEItxHbg2YBNs0sHjoFVY.jpg', '["لوكي", "ليونيس", "باتمان", "مغامرات جوجو العجيبة"]'::jsonb, 1, 113962, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-26', 'overview', 'من القصة دي، العمل اسمه إيه؟

يجد "برايان"، ساعي نقلٍ طبي، نفسه عالقًا في كابوس مرعب، حين تتحول ليلة واحدة إلى فوضى عارمة، ويصبح البقاء على قيد الحياة معركته الوحيدة.', null, '["غران تورينو", "خيال رخيص", "ريزدنت إيفل", "كلاوس"]'::jsonb, 2, 1423191, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-27', 'still', 'اللقطة دي من أنهي مسلسل؟', '/lH22EnM0ofC7GsVGU8dAA2RXV1c.jpg', '["سمولفيل", "المطهر", "ميراكيولوس: الدعسوقة و القط الأسود", "الخيميائي الفولاذي : الأخوَّة"]'::jsonb, 2, 65334, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-28', 'year', '«سبايدر-مان: يوم جديد» نزل سنة كام؟', null, '["2032", "2025", "2026", "2030"]'::jsonb, 2, 969681, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-29', 'still', 'اللقطة دي من أنهي فيلم؟', '/qjGrUmKW78MCFG8PTLDBp67S27p.jpg', '["كازبلانكا", "قاتل الشياطين: قطار اللانهاية", "المهمة المستحيلة - الحساب النهائي", "اخرج"]'::jsonb, 1, 635302, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-30', 'overview', 'من القصة دي، العمل اسمه إيه؟

"ريمي"، فأر يمتلك حاسة تذوق أكثر رُقيًا بكثير من بقية أبناء فصيلته. يحلم بأن يصبح طاهيًا، طاهيًا يبتكر الأطباق بدلًا من البحث عن بقايا الطعام. وعندما تقوده الأقدار إلى ما تحت أحد أرقى مطاعم باريس، يُقيم تحالفًا غير مألوف مع أحد العاملين…', null, '["الخطاة", "أطفال الذئب", "قراصنة الكاريبي - لعنة اللؤلؤة السوداء", "خلطبيطة بالصلصة"]'::jsonb, 3, 2062, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-01', 'still', 'اللقطة دي من أنهي مسلسل؟', '/l2gc2dPRUPe3bAfYCRTjc6uAMmB.jpg', '["سوتس", "ليونيس", "مغامرات جوجو العجيبة", "الخطايا السبع المميتة"]'::jsonb, 2, 45790, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-02', 'year', '«رجل العائلة» أول ما اتعرض كان سنة كام؟', null, '["2002", "2003", "1997", "1999"]'::jsonb, 3, 1434, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-03', 'still', 'اللقطة دي من أنهي فيلم؟', '/vDKRMZGFTKP9nQolzeSB1rB1w6p.jpg', '["الختم السابع", "هاكسو ريدج", "السلاح الأمثل: مافريك", "ثاندربولتس*"]'::jsonb, 1, 324786, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-04', 'year', '«كابتن أمريكا: الحرب الأهلية» نزل سنة كام؟', null, '["2022", "2016", "2012", "2015"]'::jsonb, 1, 271110, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-05', 'still', 'اللقطة دي من أنهي فيلم؟', '/keIxh0wPr2Ymj0Btjh4gW7JJ89e.jpg', '["المندالوري وغروغو", "الأرملة السوداء", "الغرفة الخلفية", "الشيء"]'::jsonb, 1, 497698, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-06', 'year', '«أخرجوا السكاكين» نزل سنة كام؟', null, '["2027", "2019", "2020", "2023"]'::jsonb, 1, 546554, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-07', 'still', 'اللقطة دي من أنهي فيلم؟', '/nlPCdZlHtRNcF6C9hzUH4ebmV1w.jpg', '["خيال رخيص", "لا لا لاند", "سجلات نارنيا: الأسد، الساحرة وخزانة الملابس", "هاكسو ريدج"]'::jsonb, 1, 313369, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-08', 'overview', 'من القصة دي، العمل اسمه إيه؟

ملحمة مظلمة حول الوعي الاصطناعي وتطور الخطيئة. تقع أحداثه عند تقاطع المستقبل القريب والماضي المعاد تخيله ، وتستكشف عالما يمكن الانغماس فيه بكل شهوة بشرية، نبيلة أم فاسدة.', null, '["جرافيتي فولز", "العَالَمُ الغَربِي", "عقول إجرامية", "قاتل الشياطين"]'::jsonb, 1, 63247, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-09', 'still', 'اللقطة دي من أنهي فيلم؟', '/b7xQ5fuyVO4c24igizCfPgF6n7q.jpg', '["غران تورينو", "فارس الظلام", "الأبطال الستة", "أعجوبة"]'::jsonb, 3, 406997, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-10', 'year', '«زوتروبوليس» نزل سنة كام؟', null, '["2016", "2022", "2013", "2004"]'::jsonb, 0, 269149, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-11', 'still', 'اللقطة دي من أنهي فيلم؟', '/kVd3a9YeLGkoeR50jGEXM6EqseS.jpg', '["سبايدرمان: عبر عالم العنكبوت", "كورالين", "كثيب: القسم الثاني", "الفتى العجوز"]'::jsonb, 0, 569094, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-12', 'overview', 'من القصة دي، العمل اسمه إيه؟

بالقرب من مدينة رمادية اللون وغير مسماة تقع المنطقة، وهي مكان تحرسه الأسلاك الشائكة والجنود، وحيث تقع قوانين الفيزياء العادية ضحية للشذوذ المتكرر. يقوم أحد المطاردين بإرشاد رجلين إلى المنطقة، وتحديدًا إلى منطقة تتحقق فيها الرغبات الدفينة.', null, '["المنتقمون", "الشيطان يرتدي برادا", "مطارد", "الهوبيت : رحلة غير متوقعة"]'::jsonb, 2, 1398, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-13', 'still', 'اللقطة دي من أنهي فيلم؟', '/hJ5R9d6QuH3tzr8L8neZZTuzNXm.jpg', '["بليد رانر", "أوبنهايمر", "المنتقمون: عهد الترون", "كابتن أمريكا: عالم جديد شجاع"]'::jsonb, 0, 78, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-14', 'year', '«فندق "هازبن"» أول ما اتعرض كان سنة كام؟', null, '["2027", "2028", "2024", "2017"]'::jsonb, 2, 94954, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-15', 'still', 'اللقطة دي من أنهي فيلم؟', '/rfkIeCaIHhN3K5wjJJqKmfUjYp8.jpg', '["البريق", "الماتريكس", "بداية باتمان", "أشخاص في الخفاء"]'::jsonb, 3, 381284, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-16', 'overview', 'من القصة دي، العمل اسمه إيه؟

راغنار لوثبروك محارب وفلاح من الفايكنغ يحلم باكتشاف أراضٍ جديدة خلف البحار، فيتحدى تقاليد قومه ويقود رحلات جريئة نحو الغرب بحثًا عن الثروات والمجد. وبفضل طموحه وشجاعته، يصعد راغنار من محارب مغمور إلى قائد قوي وملك يفرض نفوذه بين الفايكنغ،…', null, '["ميراكيولوس: الدعسوقة و القط الأسود", "وقت المغامرة", "الفايكنج", "عائلة × جاسوس"]'::jsonb, 2, 44217, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-17', 'still', 'اللقطة دي من أنهي فيلم؟', '/weAYfu6FfrNxEDJ3xH1XpgQcqUv.jpg', '["الخلاص من شاوشانك", "الشفق", "سيد الخواتم: رفقة الخاتم ‏", "دروب المجد"]'::jsonb, 1, 8966, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-18', 'year', '«إن سي آي أس» أول ما اتعرض كان سنة كام؟', null, '["2003", "1991", "2009", "2002"]'::jsonb, 0, 4614, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-19', 'still', 'اللقطة دي من أنهي فيلم؟', '/mbOx1wxMLikzwWUO9TKAcFIy6op.jpg', '["التاريخ الأمريكي إكس", "ديدبول", "الأب", "صمت الحملان"]'::jsonb, 3, 274, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-20', 'overview', 'من القصة دي، العمل اسمه إيه؟

تشير عملية سطو فاشلة إلى وجود مخبر شرطة ، ويتزايد الضغط في أعقاب ذلك في أحد المستودعات. الجريمة تولد العنف بينما يتفكك الناجون - المخضرم السيد وايت ، الوافد الجديد السيد أورانج ، السيكوباتي المشروط السيد بلوند ، ابن عرس المشاجرة السيد بينك…', null, '["بلاك بانثر", "البحث عن نيمو", "كلاب المستودع", "المندالوري وغروغو"]'::jsonb, 2, 500, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-21', 'still', 'اللقطة دي من أنهي فيلم؟', '/kIBK5SKwgqIIuRKhhWrJn3XkbPq.jpg', '["متسابق المتاهة", "المنتقمون: عهد الترون", "سبايدرمان: عبر عالم العنكبوت", "كابوس ما قبل عيد الميلاد"]'::jsonb, 1, 99861, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-22', 'year', '«قلعة هاول المتحركة» نزل سنة كام؟', null, '["1995", "1997", "2004", "2001"]'::jsonb, 2, 4935, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-23', 'still', 'اللقطة دي من أنهي فيلم؟', '/iVped1djsF0tvGkvnHbzsE3ZPTF.jpg', '["سندس في عالم قندس", "آيرون مان 3", "شانغ تشي وأسطورة الحلقات العشر", "هاري بوتر وسجين أزكابان"]'::jsonb, 1, 68721, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-24', 'overview', 'من القصة دي، العمل اسمه إيه؟

بعد هبوط مركبات فضائية غريبة في أنحاء العالم، تستعين القوات العسكرية بخبيرة في علم اللغات لمعرفة ما إذا كانت الكائنات القادمة تحمل نوايا سلمية أم تشكّل تهديدًا للبشرية.', null, '["وحيد في المنزل 3", "كفرناحوم", "الوافد", "القيامة الآن"]'::jsonb, 2, 329865, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-25', 'still', 'اللقطة دي من أنهي فيلم؟', '/5lAMQMWpXMsirvtLLvW7cJgEPkU.jpg', '["الخطاة", "فرقة العدالة: نسخة زاك سنايدر", "اخرج", "الحزن الصامت"]'::jsonb, 3, 378064, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-26', 'year', '«شركة المرعبين المحدودة» نزل سنة كام؟', null, '["2005", "2001", "1992", "2000"]'::jsonb, 1, 585, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-27', 'still', 'اللقطة دي من أنهي مسلسل؟', '/2eIlCirgcvEwmCSYh2wDfz5Sxvz.jpg', '["رجل المنشار", "دكتور هو", "القائمة السوداء", "شوغُن"]'::jsonb, 2, 46952, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-28', 'year', '«جاري توتورو» نزل سنة كام؟', null, '["1979", "1987", "1992", "1988"]'::jsonb, 3, 8392, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-29', 'still', 'اللقطة دي من أنهي فيلم؟', '/84beTJf26mfhoasUlKSOiNSutyS.jpg', '["ذات مرةٍ في أمريكا", "صاحب القلب الشجاع سيحوز على العروسة", "قلباً وقالباً", "دماء في الأفق"]'::jsonb, 1, 19404, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-30', 'year', '«التاريخ الأمريكي إكس» نزل سنة كام؟', null, '["1986", "1989", "1998", "2002"]'::jsonb, 2, 73, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-31', 'still', 'اللقطة دي من أنهي فيلم؟', '/uWOJbarUXfVf6B4o0368dh138eR.jpg', '["نوسفيراتو", "معجزة في الزنزانة ٧", "الطيب والشرير والقبيح", "فورمولا ١"]'::jsonb, 0, 426063, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-01', 'overview', 'من القصة دي، العمل اسمه إيه؟

انتهى الدفاع والادعاء من تقديم مرافعاتهما، ودخلت هيئة المحلفين إلى غرفة المداولة لتحديد ما إذا كان شاب أمريكي من أصل إسباني مذنبًا أم بريئًا من تهمة قتل والده. ما بدأ كقضية محسومة سرعان ما تحول إلى دراما مصغرة تعكس تحيزات كل محلف وأفكاره…', null, '["ذا بانشر: مهمة واحدة أخيرة", "شركة المرعبين المحدودة", "١٢ رجلاً غاضباً", "الشقة"]'::jsonb, 2, 389, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-02', 'still', 'اللقطة دي من أنهي فيلم؟', '/rQaHA74pevnGsxcKGaoZVGWe9TC.jpg', '["كايوتي ضد أكمي", "كازبلانكا", "مغامرة ذاتية", "أريد أن آكل بنكرياسك"]'::jsonb, 2, 508442, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-03', 'year', '«المنتقمون: الحرب الأبدية» نزل سنة كام؟', null, '["2018", "2024", "2021", "2009"]'::jsonb, 0, 299536, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-04', 'still', 'اللقطة دي من أنهي فيلم؟', '/o8d54pvtPMYQdR5uPSYaMzKZJdB.jpg', '["مشروع هيل ماري", "هاري بوتر وحجر الفيلسوف", "قلب الوحش", "نهوض فارس الظلام"]'::jsonb, 0, 687163, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-05', 'overview', 'من القصة دي، العمل اسمه إيه؟

تدور أحداث الفيلم حول عائلة عاطلة عن العمل، تُقيم داخل شقة فقيرة، تتغير حياتهم كُليًا عندما يلتحق الابن بوظيفة مدرس لابنة عائلة ثرية، وسرعان ما يصير جميع أفراد اﻷسرة الفقيرة عاملين لدى اﻷسرة الثرية إلى أن يتورطوا في حادث غير متوقع.', null, '["هاري بوتر وحجرة الأسرار", "طفيلي", "سبايدرمان: عبر عالم العنكبوت", "نادي القتال"]'::jsonb, 1, 496243, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-06', 'still', 'اللقطة دي من أنهي فيلم؟', '/tSPT36ZKlP2WVHJLM4cQPLSzv3b.jpg', '["العرّاب", "ذا بانشر: مهمة واحدة أخيرة", "سينما باراديزو الجديدة", "قلوب أرجوانية جريحة"]'::jsonb, 0, 238, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-07', 'year', '«جوجوتسو كايسن : ذا موفي» نزل سنة كام؟', null, '["2021", "2018", "2023", "2020"]'::jsonb, 0, 810693, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-08', 'still', 'اللقطة دي من أنهي مسلسل؟', '/uVOcz7JBOuZxsx9IYpx6Ah174LX.jpg', '["المكتب", "رجلان ونصف", "سيد الخواتم: خواتم السلطة", "ربات بيوت يائسات"]'::jsonb, 2, 84773, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-09', 'overview', 'من القصة دي، العمل اسمه إيه؟

تتابع السلسلة عمل ضباط الدائرة الحادية والعشرين في شرطة شيكاغو؛ فبينما تواجه فرق الدوريات جرائم الشوارع، تطارد وحدة الاستخبارات بقيادة الرقيب هانك فويت أخطر القضايا، من الجريمة المنظمة وتهريب المخدرات إلى جرائم القتل، في مساعٍ متواصلة…', null, '["دكتور ستون", "شيكاغو بي.دي.", "موشوكو تينسي", "لوكي"]'::jsonb, 1, 58841, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-10', 'still', 'اللقطة دي من أنهي فيلم؟', '/2XSeKDmIa2KxaiJy4J9e8FrIZhk.jpg', '["الرجل الفيل", "الانسياب", "بليد رانر", "الحقير أنا"]'::jsonb, 3, 20352, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-11', 'year', '«جمعية الشعراء الأموات» نزل سنة كام؟', null, '["1989", "1993", "1977", "1991"]'::jsonb, 0, 207, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-12', 'still', 'اللقطة دي من أنهي فيلم؟', '/3Na31ta8vDuKOgQuPLdSZLs8bCB.jpg', '["هاري بوتر ومقدسات الموت الجزء الأول", "حكاية اﻷميرة كاجويا", "برتقالة آلية", "تعال وانظر"]'::jsonb, 3, 25237, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-13', 'overview', 'من القصة دي، العمل اسمه إيه؟

يُعرض على (كوب)، وهو لصٌ بارع يتخصص في سرقة أسرار الشركات عبر التسلل إلى العقل الباطن لأهدافه، فرصة لاستعادة حياته السابقة مقابل تنفيذ مهمة يُعتقد أنها مستحيلة: "الاستهلال"، وهي زرع فكرة في العقل الباطن لشخص آخر بحيث يظن أنها فكرته هو.', null, '["استهلال", "الحقير أنا", "الدراما", "على بعد خمسة أقدام"]'::jsonb, 0, 27205, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-14', 'still', 'اللقطة دي من أنهي فيلم؟', '/u53UYu5XG2hNgWGvs3xGhAVzypl.jpg', '["ثاندربولتس*", "هاري بوتر وحجرة الأسرار", "سيد الخواتم: البرجان", "سندس في عالم قندس"]'::jsonb, 3, 1327819, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-15', 'year', '«المخطوفة» نزل سنة كام؟', null, '["2000", "2001", "2005", "1997"]'::jsonb, 1, 129, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-16', 'still', 'اللقطة دي من أنهي مسلسل؟', '/zOnLMRD3PIhwO5KZmWMVEnLokMo.jpg', '["كاوبوي بيباب", "كاسل", "سيد الخواتم: خواتم السلطة", "رجلان ونصف"]'::jsonb, 1, 1419, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-17', 'overview', 'من القصة دي، العمل اسمه إيه؟

يخرج دوايت مانفريدي، زعيم مافيا من نيويورك، من السجن بعد ٢٥ عامًا، لكن زعيمه يرسله إلى مدينة تولسا في أوكلاهوما ليبدأ حياة جديدة بعيدًا عن نفوذه السابق. هناك، يشكّل دوايت فريقًا من أشخاص غير متوقعين ويبدأ ببناء إمبراطوريته الإجرامية…', null, '["عالم غامبول المدهش", "ملك تولسا", "تشريح غراي", "الموروثات"]'::jsonb, 1, 153312, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-18', 'still', 'اللقطة دي من أنهي فيلم؟', '/rbZvGN1A1QyZuoKzhCw8QPmf2q0.jpg', '["بليد رانر", "جزيرة شاتر", "حدث ذات مرة في الغرب", "فارس الظلام"]'::jsonb, 1, 11324, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-19', 'year', '«برتقالة آلية» نزل سنة كام؟', null, '["1971", "1970", "1974", "1967"]'::jsonb, 0, 185, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-20', 'still', 'اللقطة دي من أنهي فيلم؟', '/cKvDv2LpwVEqbdXWoQl4XgGN6le.jpg', '["متسابق المتاهة", "أفاتار: طريق المياه", "العرّاب", "آيرون مان"]'::jsonb, 3, 1726, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-21', 'overview', 'من القصة دي، العمل اسمه إيه؟

يجب على الهوبيت الصغير فرودو باجينز ، بعد أن ورث خاتمًا غامضًا من عمه بيلبو ، مغادرة منزله لمنعه من الوقوع في أيدي خالقه الشرير. على طول الطريق ، يتم تشكيل زمالة لحماية حامل الحلقة والتأكد من وصول الحلقة إلى وجهتها النهائية: جبل. الموت…', null, '["باربي", "الشاهد للادعاء", "خلطبيطة بالصلصة", "سيد الخواتم: رفقة الخاتم ‏"]'::jsonb, 3, 120, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-22', 'still', 'اللقطة دي من أنهي مسلسل؟', '/cwKuMNndfjSl8iQIcAISL0C1tDZ.jpg', '["سوتس", "شيكاغو فاير", "صراع العروش", "دراغون بول زد"]'::jsonb, 0, 37680, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-23', 'year', '«السلاح الأمثل: مافريك» نزل سنة كام؟', null, '["2022", "2018", "2025", "2020"]'::jsonb, 0, 361743, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-24', 'still', 'اللقطة دي من أنهي فيلم؟', '/qc9zR02j2apoEwMdptMYBoAFYUC.jpg', '["العظمة", "ليون: المحترف", "سبعة", "المنبوذون"]'::jsonb, 0, 1124, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-25', 'overview', 'من القصة دي، العمل اسمه إيه؟

بعد الأحداث المدمّرة لفيلم Avengers: Infinity War، أصبح الكون في حالة خراب بسبب أفعال الفضائي المجنون، ثانوس. وبمساعدة الحلفاء المتبقين، يجب على المنتقمين أن يجتمعوا مرة أخرى من أجل التراجع عن أفعال ثانوس وإعادة النظام إلى الكون مرة أخيرة،…', null, '["الرجل العنكبوت: العودة للوطن", "حرب النجوم: الجيداي الأخير", "صمت الحملان", "المنتقمون: نهاية اللعبة"]'::jsonb, 3, 299534, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-26', 'still', 'اللقطة دي من أنهي فيلم؟', '/5bN06p5OwRUEqcfrtNs5egV16yb.jpg', '["النافذة الخلفية", "كلاب المستودع", "صمت الحملان", "آيرون مان"]'::jsonb, 0, 567, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-27', 'year', '«دكتور سترينج» نزل سنة كام؟', null, '["2016", "2012", "2007", "2004"]'::jsonb, 0, 284052, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-28', 'still', 'اللقطة دي من أنهي فيلم؟', '/FfAU0PUs8AJkMU2VbkVNFtRXR4.jpg', '["الرجل العنكبوت 3", "فرقة البوب الكورية: صائدات الشياطين", "حكاية اﻷميرة كاجويا", "حكاية لعبة ٥"]'::jsonb, 0, 559, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-29', 'overview', 'من القصة دي، العمل اسمه إيه؟

لا يزال بيتر كويل يعاني من صدمة فقدان غامورا، فيحشد فريقه للدفاع عن الكون وعن أحد أفرادهم - وهي مهمة قد تعني نهاية الحراس إذا لم تنجح.', null, '["جومانجي: مرحبًا بكم في الأدغال", "حرّاس المجرّة المجلد ٣", "أفاتار: طريق المياه", "جوكر"]'::jsonb, 1, 447365, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-30', 'still', 'اللقطة دي من أنهي مسلسل؟', '/yUOFocKDW7MCC5isx4FK8A68QFp.jpg', '["لوست", "هامشية", "وقت المغامرة", "ملك تولسا"]'::jsonb, 0, 4607, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-01', 'year', '«السرعة X» نزل سنة كام؟', null, '["2020", "2011", "2014", "2023"]'::jsonb, 3, 385687, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-02', 'still', 'اللقطة دي من أنهي فيلم؟', '/rthMuZfFv4fqEU4JVbgSW9wQ8rs.jpg', '["ثاندربولتس*", "المنتقمون", "متسابق المتاهة", "الخطاة"]'::jsonb, 0, 986056, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-03', 'overview', 'من القصة دي، العمل اسمه إيه؟

بعد أن اعترفت أليس ، زوجة الدكتور بيل هارفورد ، بوجود تخيلات جنسية عن رجل قابلته ، أصبح بيل مهووسًا بممارسة الجنس. يكتشف مجموعة جنسية سرية ويحضر أحد اجتماعاتهم - وسرعان ما يكتشف أنه فوق رأسه.', null, '["ذكريات قاتل", "عيون مغلقة على اتساعها", "دكتور سترينج", "المنبوذون"]'::jsonb, 1, 345, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-04', 'still', 'اللقطة دي من أنهي فيلم؟', '/4kix6fAblJIH6eMs0Ku2loyZJXK.jpg', '["تِذكار", "فضائيون", "هاكسو ريدج", "الختم السابع"]'::jsonb, 1, 679, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-05', 'year', '«حكاية اﻷميرة كاجويا» نزل سنة كام؟', null, '["2015", "2021", "2013", "2006"]'::jsonb, 2, 149871, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-06', 'still', 'اللقطة دي من أنهي فيلم؟', '/q6OGlZ1KMEb14AC8KbPCxyNOal6.jpg', '["المدمر 2 يوم القيامة", "الهوبيت : معركة الجيوش الخمسة", "هاكسو ريدج", "المنبوذون"]'::jsonb, 3, 77338, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-07', 'overview', 'من القصة دي، العمل اسمه إيه؟

أسد أمير صغير يطرد من أرضه من قبل عمه القاسي، الذي يدعي أنه كان السبب في موت والده. بينما يحكم العم المملكة بمخلب من حديد، يكبر الأمير خارج السافانا، ويعيش وفقًا لفلسفة "هاكونا ماتاتا"، أي أن تنسى الماضي ولا تقلق. لكن عندما يطارده ماضيه،…', null, '["ثور: العالم المظلم", "الأسد الملك", "العودة إلى المستقبل", "شركة المرعبين المحدودة"]'::jsonb, 1, 8587, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-08', 'still', 'اللقطة دي من أنهي فيلم؟', '/neeNHeXjMF5fXoCJRsOmkNGC7q.jpg', '["حكاية اﻷميرة كاجويا", "سيد الخواتم: رفقة الخاتم ‏", "تعال وانظر", "أوبنهايمر"]'::jsonb, 3, 872585, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-09', 'year', '«المندالوري وغروغو» نزل سنة كام؟', null, '["2019", "2017", "2026", "2028"]'::jsonb, 2, 1228710, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-10', 'still', 'اللقطة دي من أنهي فيلم؟', '/mITJS77BV4TSqdFB5FPGBc7JKXj.jpg', '["المنبوذون", "تعال وانظر", "سندس في عالم قندس", "هاري بوتر والأمير الهجين"]'::jsonb, 3, 767, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-11', 'overview', 'من القصة دي، العمل اسمه إيه؟

يرفض رجل كل المساعدات المقدمة له من ابنته التي تسعى للوقوف بجانبه بسبب التقدم في العمر، ليجد نفسه في دوامة من الشك حول حب الناس له، والشك في عقله والعالم من حوله.', null, '["سينما باراديزو الجديدة", "المغادرون", "شركة المرعبين المحدودة", "الأب"]'::jsonb, 3, 600354, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-12', 'still', 'اللقطة دي من أنهي فيلم؟', '/xg27NrXi7VXCGUr7MG75UqLl6Vg.jpg', '["سيد الخواتم: البرجان", "١٢ رجلاً غاضباً", "قلباً وقالباً 2", "السجناء"]'::jsonb, 2, 1022789, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-13', 'year', '«ثور: العالم المظلم» نزل سنة كام؟', null, '["2013", "2016", "2006", "2012"]'::jsonb, 0, 76338, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-14', 'still', 'اللقطة دي من أنهي فيلم؟', '/34jW8LvjRplM8Pv06cBFDpLlenR.jpg', '["سبايدرمان: بعيدًا عن الوطن", "نوسفيراتو", "جانغو الحر", "دكتور سترينجلوف أو: كيف توقفت عن القلق وأحببت القنبلة"]'::jsonb, 0, 429617, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-15', 'overview', 'من القصة دي، العمل اسمه إيه؟

في المستقبل القريب، يعتني لوغان المُرهق بالبروفيسور X المريض في مخبأ على الحدود المكسيكية. لكن محاولات لوغان للاختباء من العالم وإرثه تنقلب رأسا على عقب عندما تصل متحولة شابة، تلاحقها قوى الظلام.', null, '["حرّاس المجرّة المجلد ٢", "لوغان", "ويبلاش", "قلوب أرجوانية جريحة"]'::jsonb, 1, 263115, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-16', 'still', 'اللقطة دي من أنهي فيلم؟', '/aJn9XeesqsrSLKcHfHP4u5985hn.jpg', '["حرّاس المجرّة المجلد ٢", "غران تورينو", "لعبة التزييف", "قلب الوحش"]'::jsonb, 0, 283995, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-17', 'year', '«سينفيلد» أول ما اتعرض كان سنة كام؟', null, '["1993", "1989", "1987", "1980"]'::jsonb, 1, 1400, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-18', 'still', 'اللقطة دي من أنهي مسلسل؟', '/dzq83RHwQcnP6WGJ6YkenIqeaa5.jpg', '["يوميات مصاص الدماء", "عظام", "دكستر", "بيكي بلايندرز"]'::jsonb, 3, 60574, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-19', 'overview', 'من القصة دي، العمل اسمه إيه؟

يخوض التوأمان ديبر وميبل باينز مغامرة غير متوقعة عندما يقضيان الصيف في مساعدة عمهما الأكبر ستان في إدارة مصيدة سياحية في بلدة جرافيتي فولز الغامضة بولاية أوريغون', null, '["الموروثات", "ملك تولسا", "جرافيتي فولز", "فلاش"]'::jsonb, 2, 40075, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-20', 'still', 'اللقطة دي من أنهي مسلسل؟', '/cmziOVMQrqvVfrjjQdadMdi2bGL.jpg', '["مغامرات جوجو العجيبة", "قصة رعب امريكية", "الخطايا السبع المميتة", "القانون والنظام: وحدة الضحايا الخاصة"]'::jsonb, 2, 62104, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-21', 'year', '«الضيف الخفي» نزل سنة كام؟', null, '["2016", "2017", "2018", "2010"]'::jsonb, 1, 411088, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-22', 'still', 'اللقطة دي من أنهي فيلم؟', '/3czpqXzFy5UcNuD1AubecRLWkwD.jpg', '["استهلال", "جمعية الشعراء الأموات", "سيد الخواتم: البرجان", "اكس-مِن: أيام المستقبل الماضي"]'::jsonb, 3, 127585, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-23', 'overview', 'من القصة دي، العمل اسمه إيه؟

ثمان سنواتٍ مضت تحمْل فيها باتمان (كريستيان بال) مسئولية موت هارفي دنت حتى أنه عاش في ظلامٍ حالكٍ لفترةٍ طويلةٍ نتيجة ذلك. يعود باتمان مرةً أخرى عندما يهدد الشرير المقنع باين (توم هاردي) مدينة جوثام ويقودها نحو الهاوية؛ فيحاول باتمان إنقاذ…', null, '["نهوض فارس الظلام", "الرفاق الصالحون", "هاري بوتر وحجر الفيلسوف", "كان ياما كان في... هوليوود"]'::jsonb, 0, 49026, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-24', 'still', 'اللقطة دي من أنهي مسلسل؟', '/tKh3pc5MEjCIGV7hSJX76qi8aGA.jpg', '["القناص", "فلاش", "الرفاق", "حبيبي في فرانكس"]'::jsonb, 3, 76121, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-25', 'year', '«الساموراي السبعة» نزل سنة كام؟', null, '["1951", "1947", "1957", "1954"]'::jsonb, 3, 346, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-26', 'still', 'اللقطة دي من أنهي فيلم؟', '/yE766yhgg98tKwTKd8CyNvAtmn6.jpg', '["قلب الوحش", "البريق", "ديدبول", "المجالد"]'::jsonb, 0, 1263337, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-27', 'overview', 'من القصة دي، العمل اسمه إيه؟

تواصل الإمبراطورية مطاردة تحالف المتمردين بعد تدمير نجمة الموت، بينما يهرب لوك سكاي ووكر إلى كوكب ناء للتدرب على يد المعلم يودا. في الوقت نفسه، يقع هان سولو والأميرة ليا وتشوباكا في مواجهة مباشرة مع دارث فيدر، لتقود الأحداث الأبطال إلى…', null, '["عطلة عيد الميلاد من ناشيونال لامبون", "حرب النجوم : الإمبراطورية تضرب من جديد", "مايكل", "المنتقمون: نهاية اللعبة"]'::jsonb, 1, 1891, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-28', 'still', 'اللقطة دي من أنهي فيلم؟', '/vRTKNKNWLZ22fAgPa5kY8wT2b1F.jpg', '["العظمة", "فارس الظلام", "بليد رانر ٢٠٤٩", "الشقة"]'::jsonb, 3, 284, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-29', 'year', '«المبتدئ» أول ما اتعرض كان سنة كام؟', null, '["2013", "2020", "2006", "2018"]'::jsonb, 3, 79744, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-30', 'still', 'اللقطة دي من أنهي فيلم؟', '/eKUk4oN4ucwnLJml7wRnjuB9AQH.jpg', '["هاري بوتر ومقدسات الموت الجزء الثاني", "قلب الوحش", "الأزمنة الحديثة", "جومانجي: المستوى التالي"]'::jsonb, 0, 12445, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-31', 'year', '«هاري بوتر وحجر الفيلسوف» نزل سنة كام؟', null, '["1992", "2009", "1999", "2001"]'::jsonb, 3, 671, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-01', 'still', 'اللقطة دي من أنهي فيلم؟', '/x4biAVdPVCghBlsVIzB6NmbghIz.jpg', '["ذكريات قاتل", "سبايدرمان: بعيدًا عن الوطن", "الطيب والشرير والقبيح", "صاحب القلب الشجاع سيحوز على العروسة"]'::jsonb, 2, 429, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-02', 'year', '«الروبوت البري» نزل سنة كام؟', null, '["2023", "2022", "2024", "2012"]'::jsonb, 2, 1184918, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-03', 'still', 'اللقطة دي من أنهي مسلسل؟', '/kb9XvtEnDhBVVit4eeKygqll4EA.jpg', '["الموروثات", "ريفرديل", "باتمان", "سمولفيل"]'::jsonb, 1, 69050, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-04', 'overview', 'من القصة دي، العمل اسمه إيه؟

تعيش دمية في مدينة باربيلاند تُدعى باربي، وحينما تُطرد من المدينة بسبب عدم كونها مثالية، تنطلق باربي في مغامرة بالعالم الحقيقي على أمل إثبات جدارتها والعودة إلى وطنها.', null, '["الكتاب الأخضر", "المنتقمون: الحرب الأبدية", "الانسياب", "باربي"]'::jsonb, 3, 346698, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-05', 'still', 'اللقطة دي من أنهي فيلم؟', '/htmYEfH7TQgzsXHCnNXxmoYKQtL.jpg', '["هاري بوتر وحجر الفيلسوف", "سبعة", "قائمة شندلر", "هاري بوتر وسجين أزكابان"]'::jsonb, 3, 673, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-06', 'year', '«موشوكو تينسي» أول ما اتعرض كان سنة كام؟', null, '["2025", "2018", "2021", "2019"]'::jsonb, 2, 94664, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-07', 'still', 'اللقطة دي من أنهي مسلسل؟', '/jszr5nLTaK946h85MBl1K2dkvKN.jpg', '["الخطايا السبع المميتة", "عقول إجرامية", "باتمان", "سولو ليفلينغ"]'::jsonb, 2, 2098, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-08', 'year', '«بلاك بانثر» نزل سنة كام؟', null, '["2019", "2018", "2014", "2024"]'::jsonb, 1, 284054, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-09', 'still', 'اللقطة دي من أنهي فيلم؟', '/rlay2M5QYvi6igbGcFjq8jxeusY.jpg', '["في كل جسد حكاية", "سبايدرمان في بُعد العنكبوت", "جوكر", "وحيد في المنزل 2: ضائع في نيويورك"]'::jsonb, 2, 475557, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-10', 'year', '«صراع العروش» أول ما اتعرض كان سنة كام؟', null, '["2011", "2013", "2007", "2014"]'::jsonb, 0, 1399, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-11', 'still', 'اللقطة دي من أنهي فيلم؟', '/7Nwnmyzrtd0FkcRyPqmdzTPppQa.jpg', '["بليد رانر", "القط ذو الحذاء: الأمنية الأخيرة", "العودة إلى المستقبل", "ذئب وول ستريت"]'::jsonb, 3, 106646, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-12', 'overview', 'من القصة دي، العمل اسمه إيه؟

يجمع بروس واين مجموعة من الأبطال الخارقين من أجل الدفاع عن البشرية ضد داركسايد والحفاظ على تضحيات سوبرمان الراحل، ولكن سرعان ما تقع كوارث مروعة تدفع الفريق إلى فعل المستحيل.', null, '["شركة المرعبين المحدودة", "فرقة العدالة: نسخة زاك سنايدر", "المنتقمون: نهاية اللعبة", "أوغاد مجهولون"]'::jsonb, 1, 791373, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-13', 'still', 'اللقطة دي من أنهي فيلم؟', '/7Wev9JMo6R5XAfz2KDvXb7oPMmy.jpg', '["بين النجوم", "تِذكار", "المنتقمون", "جومانجي: المستوى التالي"]'::jsonb, 1, 77, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-14', 'year', '«اخرج» نزل سنة كام؟', null, '["2015", "2017", "2023", "2016"]'::jsonb, 1, 419430, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-15', 'still', 'اللقطة دي من أنهي فيلم؟', '/eTlcNXGv32zkVI7ZDHhfeaKHXKQ.jpg', '["حرارة", "متسابق المتاهة", "إنها حياة رائعة", "الأزمنة الحديثة"]'::jsonb, 1, 198663, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-16', 'overview', 'من القصة دي، العمل اسمه إيه؟

عندما يختفي جميع الأطفال من نفس الفصل بشكل غامض في نفس الليلة وفي نفس الوقت تمامًا، يتساءل المجتمع عن من أو ما الذي يقف وراء اختفائهم.', null, '["من أجل بضعة دولارات إضافية", "أسلحة", "المريخي", "كايوتي ضد أكمي"]'::jsonb, 1, 1078605, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-17', 'still', 'اللقطة دي من أنهي فيلم؟', '/5BBwSVytssbFuSPZE4DtJVhROjN.jpg', '["ديدبول", "كابتن أمريكا: الحرب الأهلية", "بين النجوم", "يوجيمبو"]'::jsonb, 3, 11878, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-18', 'year', '«بلاك بانثر: واكاندا إلى الأبد» نزل سنة كام؟', null, '["2010", "2023", "2022", "2018"]'::jsonb, 2, 505642, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-19', 'still', 'اللقطة دي من أنهي فيلم؟', '/rW2xRFlJRbTnBJlQTSjQmjevIwb.jpg', '["بلاك بانثر: واكاندا إلى الأبد", "كابتن أمريكا: الحرب الأهلية", "إنقاذ المجند ريان", "الدراما"]'::jsonb, 2, 857, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-20', 'overview', 'من القصة دي، العمل اسمه إيه؟

زين ، صبي يبلغ من العمر 12 عامًا يسعى للبقاء على قيد الحياة في شوارع بيروت ، يقاضي والديه لأنهما جلباه إلى عالم غير عادل ، حيث أن كونك لاجئًا بدون وثائق يعني أنه يمكن بسهولة حرمانك من حقوقك.', null, '["روكي", "ثاندربولتس*", "كفرناحوم", "أوغاد مجهولون"]'::jsonb, 2, 517814, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-21', 'still', 'اللقطة دي من أنهي مسلسل؟', '/2OAoGOvysScieVhIazrWTXj2ESp.jpg', '["فلاش", "قاتل الشياطين", "عائلة عصرية", "النسخ الأصلية"]'::jsonb, 3, 46896, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-22', 'year', '«أريد أن آكل بنكرياسك» نزل سنة كام؟', null, '["2014", "2020", "2018", "2019"]'::jsonb, 2, 504253, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-23', 'still', 'اللقطة دي من أنهي فيلم؟', '/rnQyWw68dPHPRtvSWMtLSueXf05.jpg', '["أماديوس", "الخلاص من شاوشانك", "تايتانيك", "هاري بوتر وحجر الفيلسوف"]'::jsonb, 0, 279, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-24', 'overview', 'من القصة دي، العمل اسمه إيه؟

أربعة طلاب بالمدرسة الثانوية يكتشفون لعبة قديمة تقحمهم داخل الغابة المرتبطة بإعدادات اللعبة ووحدة تحكمها، حرفيًا اللعبة تتجسد في اختياراتهم التي تقف عليها أنشطتهم، ليدركوا مع الوقت أن (جومانجي) ليست مجرد لعبة، بل تحدي للبقاء على قيد الحياة.', null, '["جومانجي: مرحبًا بكم في الأدغال", "كثيب", "الخارقون", "الطيب والشرير والقبيح"]'::jsonb, 0, 353486, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-25', 'still', 'اللقطة دي من أنهي مسلسل؟', '/z0YhJvomqedHF85bplUJEotkN5l.jpg', '["ناروتو شيبودن", "سوتس", "قاتل الشياطين", "الخطايا السبع المميتة"]'::jsonb, 0, 31910, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-26', 'year', '«قاتل الشياطين» أول ما اتعرض كان سنة كام؟', null, '["2019", "2021", "2017", "2014"]'::jsonb, 0, 85937, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-27', 'still', 'اللقطة دي من أنهي فيلم؟', '/ctiw6FZK4N36LmkjSklWEbuvlq9.jpg', '["المنتقمون", "قاتل الشياطين: قطار اللانهاية", "جوجوتسو كايسن : ذا موفي", "سيد الخواتم: عودة الملك"]'::jsonb, 3, 122, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-28', 'overview', 'من القصة دي، العمل اسمه إيه؟

بعد حصوله على البطاقة الخضراء مقابل اغتيال مسؤول حكومي كوبي ، يطالب توني مونتانا بتجارة المخدرات في ميامي. يقتل توني بوحشية أي شخص يقف في طريقه ، ويصبح في النهاية أكبر أباطرة مخدرات في الولاية ، حيث يتحكم تقريبًا في كل الكوكايين الذي يأتي…', null, '["حرائق", "الوجه ذو الندبة", "برتقالة آلية", "ويبلاش"]'::jsonb, 1, 111, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-29', 'still', 'اللقطة دي من أنهي فيلم؟', '/eCynaAOgYYiw5yN5lBwz3IxqvaW.jpg', '["كابوس ما قبل عيد الميلاد", "البحث عن نيمو", "غران تورينو", "صاحب القلب الشجاع سيحوز على العروسة"]'::jsonb, 1, 12, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-30', 'year', '«العفريت» أول ما اتعرض كان سنة كام؟', null, '["2004", "2009", "2016", "2012"]'::jsonb, 2, 67915, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-31', 'still', 'اللقطة دي من أنهي فيلم؟', '/4Xh2a1WeTp6b8Ksvug0pAMbX3dT.jpg', '["نادني باسمك", "كفرناحوم", "الطيب والشرير والقبيح", "تايتانيك"]'::jsonb, 0, 398818, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-01', 'overview', 'من القصة دي، العمل اسمه إيه؟

يعيش مايلز موراليس حياة طبيعية كمراهق في نيويورك، إلى أن يتعرض للدغة عنكبوت تمنحه قدرات خارقة وتغير حياته بالكامل. وبينما يحاول مايلز فهم قواه الجديدة والتكيف مع هويته كبطل خارق، يكتشف وجود عوالم موازية يصل منها عدد من نسخ سبايدرمان…', null, '["سبايدرمان في بُعد العنكبوت", "ثاندربولتس*", "قائمة شندلر", "الحزن الصامت"]'::jsonb, 0, 324857, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-02', 'still', 'اللقطة دي من أنهي فيلم؟', '/66Kn4XWhkuPkJxOJyPEx4U2CUfN.jpg', '["أطفال الذئب", "فورست غامب", "بلاك بانثر", "المندالوري وغروغو"]'::jsonb, 1, 13, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-03', 'year', '«فيلم سوبر ماريو جالاكسي» نزل سنة كام؟', null, '["2027", "2026", "2022", "2024"]'::jsonb, 1, 1226863, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-04', 'still', 'اللقطة دي من أنهي مسلسل؟', '/yOyzlRw54oYaGvhUBdPr7TFwtrX.jpg', '["آركين", "أكاديمية بطلي", "لوسيفر", "ستارغيت إس جي 1"]'::jsonb, 3, 4629, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-05', 'overview', 'من القصة دي، العمل اسمه إيه؟

تم طرد الإله القوي والمتغطرس ثور من أسغارد ليعيش بين البشر في ميدغارد (الأرض)، حيث سرعان ما أصبح أحد أفضل المدافعين عنهم.', null, '["العودة إلى المستقبل", "ثور", "آيرون مان 3", "كلاب المستودع"]'::jsonb, 1, 10195, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-06', 'still', 'اللقطة دي من أنهي فيلم؟', '/9uddYYTNcLWpzUkl5iw1RUYhLhY.jpg', '["سائق التاكسي", "الحياة جميلة", "حياة الأخرين", "كورالين"]'::jsonb, 0, 103, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-07', 'year', '«الغرفة الخلفية» نزل سنة كام؟', null, '["2014", "2028", "2026", "2021"]'::jsonb, 2, 1083381, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-08', 'still', 'اللقطة دي من أنهي فيلم؟', '/hND7xAaxxBgaIspp9iMsaEXOSTz.jpg', '["أوبنهايمر", "تايتانيك", "سيد الخواتم: عودة الملك", "المجالد"]'::jsonb, 3, 98, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-09', 'overview', 'من القصة دي، العمل اسمه إيه؟

بينما تزحف السكة الحديدية بلا توقف عبر صحراء أريزونا نحو البحر، تصل امرأة إلى بلدة صغيرة عازمة على بدء حياة جديدة، لتجد نفسها وسط صراع تحركه الأطماع حول الأرض.', null, '["الرجل العنكبوت 3", "صمت الحملان", "قاتل الشياطين: قطار اللانهاية", "حدث ذات مرة في الغرب"]'::jsonb, 3, 335, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-10', 'still', 'اللقطة دي من أنهي فيلم؟', '/6G73mNyooWAEQTpckPSnFxFoNmc.jpg', '["روكي", "سيد الخواتم: البرجان", "متسابق المتاهة", "أعجوبة"]'::jsonb, 1, 121, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-11', 'year', '«الهوبيت : معركة الجيوش الخمسة» نزل سنة كام؟', null, '["2014", "2010", "2007", "2012"]'::jsonb, 0, 122917, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-12', 'still', 'اللقطة دي من أنهي مسلسل؟', '/gmO3aezFgDcrhcymhNSJLGZ3CT.jpg', '["حرب النجوم: حروب المستنسخين", "دكتور هو", "ما تبقى منا", "عالم غامبول المدهش"]'::jsonb, 3, 37606, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-13', 'year', '«كيف الغرينش سرق عيد الميلاد» نزل سنة كام؟', null, '["1999", "1988", "2000", "1997"]'::jsonb, 2, 8871, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-14', 'still', 'اللقطة دي من أنهي فيلم؟', '/uRNgkJSkNBFbbn9fPsEjDIy8Sh3.jpg', '["إنها حياة رائعة", "قراصنة الكاريبي - لعنة اللؤلؤة السوداء", "الكتاب الأخضر", "جانغو الحر"]'::jsonb, 1, 22, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-15', 'year', '«شيكاغو فاير» أول ما اتعرض كان سنة كام؟', null, '["2012", "2013", "2020", "2011"]'::jsonb, 0, 44006, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-16', 'still', 'اللقطة دي من أنهي مسلسل؟', '/zPof3eV5fCtvMYqMMftFHYNhHmr.jpg', '["آن", "هجوم العمالقة", "خلف حائط الحديقة", "فيوتشراما"]'::jsonb, 3, 615, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-17', 'overview', 'من القصة دي، العمل اسمه إيه؟

يجد مجموعة من المسافرين أنفسهم عالقين في بلدة غامضة لا يمكنهم مغادرتها مهما حاولوا، حيث تتحول الطرق التي يسلكونها إلى طريق يعيدهم دائمًا إلى المكان نفسه. ومع حلول الليل، تظهر مخلوقات غامضة تتخذ هيئة بشرية وتطارد سكان البلدة، مما يجبرهم على…', null, '["سينفيلد", "شيكاغو فاير", "من", "منزل البوم"]'::jsonb, 2, 124364, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-18', 'still', 'اللقطة دي من أنهي فيلم؟', '/vL5LR6WdxWPjLPFRLe133jXWsh5.jpg', '["الختم السابع", "فرقة العدالة: نسخة زاك سنايدر", "أفاتار", "أشخاص في الخفاء"]'::jsonb, 2, 19995, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-19', 'year', '«أفنجرز: ظهور دكتور دووم» نزل سنة كام؟', null, '["2026", "2034", "2025", "2023"]'::jsonb, 0, 1003596, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-20', 'still', 'اللقطة دي من أنهي فيلم؟', '/8rpDcsfLJypbO6vREc0547VKqEv.jpg', '["العرّاب: الجزء الثاني", "سبايدرمان: بعيدًا عن الوطن", "أفاتار: طريق المياه", "فيلم سوبر ماريو جالاكسي"]'::jsonb, 2, 76600, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-21', 'year', '«كابتن أمريكا: عالم جديد شجاع» نزل سنة كام؟', null, '["2020", "2016", "2025", "2024"]'::jsonb, 2, 822119, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-22', 'still', 'اللقطة دي من أنهي فيلم؟', '/lkDYN0whyE82mcM20rwtwjbniKF.jpg', '["فورمولا ١", "مستعمرة", "كان ياما كان في... هوليوود", "كايوتي ضد أكمي"]'::jsonb, 0, 911430, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-23', 'year', '«الخارقون» نزل سنة كام؟', null, '["1992", "2001", "2004", "2000"]'::jsonb, 2, 9806, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-24', 'still', 'اللقطة دي من أنهي مسلسل؟', '/5GLTnUnyGVA2jGFFG9VcWRQGlM8.jpg', '["عظام", "جرائم في المبنى", "الوسيط الروحي", "معركة راغناروك"]'::jsonb, 1, 107113, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-25', 'overview', 'من القصة دي، العمل اسمه إيه؟

في المستقبل المروع ، تنقل أجهزة الكمبيوتر الخارقة المستبدة قاتل سايبورغ معروف باسم "المنهي" إلى عام 1984 لقتل سارة كونور ، التي من المقرر أن يقود ابنها الذي لم يولد بعد المتمردين ضد الهيمنة الميكانيكية في القرن الحادي والعشرين. في غضون ذلك…', null, '["المدمر", "بين النجوم", "ليون: المحترف", "الرجل الفيل"]'::jsonb, 0, 218, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-26', 'still', 'اللقطة دي من أنهي فيلم؟', '/pZfpUMEJzw9BZHtXuZzzOrRxtMa.jpg', '["الانسياب", "قلباً وقالباً 2", "هاري بوتر وحجرة الأسرار", "الخلاص من شاوشانك"]'::jsonb, 0, 823219, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-27', 'year', '«الشيطان يرتدي برادا» نزل سنة كام؟', null, '["2004", "2006", "1999", "2005"]'::jsonb, 1, 350, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-28', 'still', 'اللقطة دي من أنهي فيلم؟', '/Aa7iOVpdLgtwwtKXN6AfBQ57iHj.jpg', '["الميل الأخضر", "الختم السابع", "أطفال الذئب", "فورست غامب"]'::jsonb, 2, 110420, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-29', 'overview', 'من القصة دي، العمل اسمه إيه؟

بينما كان أعضاء فيلق قاتلي الشياطين و"الهشيرا" يخضعون لبرنامج تدريب جماعي يُعرف بتدريب الهشيرا استعدادًا للمعركة الحاسمة ضد الشياطين، يظهر موزان كيبوتسوجي في قصر عائلة أوبوياشيكي. ومع تعرّض قائد الفيلق للخطر، يندفع تانجيرو والهشيرا إلى…', null, '["الرجل العنكبوت 3", "الرجل النملة", "مستعمرة", "قاتل الشياطين: قلعة اللانهاية – الفصل الأول: عودة أكازا"]'::jsonb, 3, 1311031, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-30', 'still', 'اللقطة دي من أنهي فيلم؟', '/ogyUszy5ZjQyXpKd6f5aT4lHVaq.jpg', '["آيرون مان", "الخارقون", "معجزة في الزنزانة ٧", "اخرج"]'::jsonb, 2, 637920, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-01', 'year', '«الكتاب الأخضر» نزل سنة كام؟', null, '["2006", "2018", "2021", "2026"]'::jsonb, 1, 490132, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-02', 'still', 'اللقطة دي من أنهي فيلم؟', '/fj0hwDJEOOHllRim2BMt5L7tbjf.jpg', '["المدمر", "ليون: المحترف", "روكي", "المغادرون"]'::jsonb, 1, 101, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-03', 'year', '«دروب المجد» نزل سنة كام؟', null, '["1948", "1960", "1957", "1945"]'::jsonb, 2, 975, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-04', 'still', 'اللقطة دي من أنهي فيلم؟', '/4s2d3xdyqotiVNHTlTlJjrr3q0H.jpg', '["الأبطال الستة", "الضيف الخفي", "روكي", "في كل جسد حكاية"]'::jsonb, 0, 177572, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-05', 'year', '«شوغُن» أول ما اتعرض كان سنة كام؟', null, '["2019", "2021", "2024", "2028"]'::jsonb, 2, 126308, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-06', 'still', 'اللقطة دي من أنهي مسلسل؟', '/o0NsbcIvsllg6CJX0FBFY8wWbsn.jpg', '["رجلان ونصف", "موشوكو تينسي", "المطهر", "الهروب من السجن"]'::jsonb, 2, 30984, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-07', 'overview', 'من القصة دي، العمل اسمه إيه؟

يعود رجل عصابات يهودي سابق في عصر الحظر إلى الجانب الشرقي الأدنى من مانهاتن بعد أكثر من ثلاثين عامًا ، حيث يتعين عليه مرة أخرى مواجهة الأشباح والندم على حياته القديمة.', null, '["ذات مرةٍ في أمريكا", "الدراما", "كورالين", "الشاهد للادعاء"]'::jsonb, 0, 311, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-08', 'still', 'اللقطة دي من أنهي فيلم؟', '/1oKLEA9JOhvaBwLpqjROisvWMy7.jpg', '["متسابق المتاهة", "قاتل الشياطين: قطار اللانهاية", "القطار القطبي السريع", "الدراما"]'::jsonb, 3, 1325734, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-09', 'year', '«تشريح غراي» أول ما اتعرض كان سنة كام؟', null, '["2005", "2013", "1996", "2004"]'::jsonb, 0, 1416, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-10', 'still', 'اللقطة دي من أنهي فيلم؟', '/9UAKA6ceZi6TgQwTAAMt7DWwYPI.jpg', '["الشيء", "دماء في الأفق", "كل شيء في كل مكان في وقت واحد", "سائق التاكسي"]'::jsonb, 1, 7345, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-11', 'year', '«الفتى العجوز» نزل سنة كام؟', null, '["2004", "2006", "2003", "2001"]'::jsonb, 2, 670, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-12', 'still', 'اللقطة دي من أنهي مسلسل؟', '/coHpOy9OJyFiHWeH36cSHMpLUHC.jpg', '["السلك", "رجلان ونصف", "شيكاغو فاير", "فلاش"]'::jsonb, 1, 2691, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-13', 'year', '«الذئب المراهق» أول ما اتعرض كان سنة كام؟', null, '["2017", "2008", "2011", "2002"]'::jsonb, 2, 34524, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-14', 'still', 'اللقطة دي من أنهي فيلم؟', '/5lWIYxYEqWi8j3ZloxXntw3ImBo.jpg', '["غران تورينو", "الجرينش", "الدراما", "أخرجوا السكاكين"]'::jsonb, 1, 360920, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-15', 'overview', 'من القصة دي، العمل اسمه إيه؟

سلسلة من القصص الدرامية المختارة التي تركز على شخصيات ومواقع مختلفة، بما في ذلك منزل له ماضٍ قاتل، ملجأ، ساحرة ، عرض غريب، فندق، مزرعة في روانوك وطائفة دينية.', null, '["دراغون بول زد", "تشيرنوبيل", "قصة رعب امريكية", "ميراكيولوس: الدعسوقة و القط الأسود"]'::jsonb, 2, 1413, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-16', 'still', 'اللقطة دي من أنهي مسلسل؟', '/l0qVZIpXtIo7km9u5Yqh0nKPOr5.jpg', '["أصدقاء", "وقح", "يوميات مصاص الدماء", "الخطايا السبع المميتة"]'::jsonb, 0, 1668, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-17', 'year', '«نادي القتال» نزل سنة كام؟', null, '["2007", "2003", "1999", "1992"]'::jsonb, 2, 550, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-18', 'still', 'اللقطة دي من أنهي مسلسل؟', '/AsaEmDMgrt9MCCTXxUzY9PtFZko.jpg', '["لوكي", "بلاك كلوفر", "عائلة × جاسوس", "شوغُن"]'::jsonb, 1, 73223, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-19', 'overview', 'من القصة دي، العمل اسمه إيه؟

يبدأ باتمان فى محاربة العدو الجديد (الجوكر) الذي يسعى لنشر الذعر والشر في جوثام، وإثبات أن العيش بدون قواعد أفضل، مما يؤدي لصراع بين الاثنين يشترك فيه المفتش جوردن والمدعى العام هارفي دينت وراشيل صديقة بروس وين.', null, '["شانغ تشي وأسطورة الحلقات العشر", "فارس الظلام", "تِذكار", "ثور: راغناروك"]'::jsonb, 1, 155, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-20', 'still', 'اللقطة دي من أنهي مسلسل؟', '/nS5ZSmrX92lu1GYAlXZye1mkDfd.jpg', '["المبتدئ", "دكستر", "إينوياشا", "آل سيمبسون"]'::jsonb, 1, 1405, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-21', 'year', '«الرجل العنكبوت: لا طريق للوطن» نزل سنة كام؟', null, '["2016", "2025", "2021", "2009"]'::jsonb, 2, 634649, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-22', 'still', 'اللقطة دي من أنهي فيلم؟', '/5Iw7zQTHVRBOYpA0V6z0yypOPZh.jpg', '["دروب المجد", "أعجوبة", "حرب النجوم: الجيداي الأخير", "ويبلاش"]'::jsonb, 2, 181808, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-23', 'overview', 'من القصة دي، العمل اسمه إيه؟

يعمل بول إدجكومب حارسًا في سجن كولد ماونتن، حيث يتولى الإشراف على المحكوم عليهم بالإعدام، إلى أن يصل السجين جون كوفي، رجل ضخم الجثة يتمتع بطيبة غريبة وقدرات خارقة لا يفهمها أحد. يُتهم كوفي بقتل طفلتين صغيرتين، لكن بول وزملاءه يبدأون في…', null, '["المدمر 2 يوم القيامة", "المجالد", "المغادرون", "الميل الأخضر"]'::jsonb, 3, 497, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-24', 'still', 'اللقطة دي من أنهي مسلسل؟', '/3ILMlmC30QUnYkY3XEBOyJ82Dqu.jpg', '["المنيع", "ستارغيت إس جي 1", "أكاديمية بطلي", "مذكرة الموت"]'::jsonb, 2, 65930, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-25', 'year', '«الماندالوري» أول ما اتعرض كان سنة كام؟', null, '["2012", "2027", "2019", "2007"]'::jsonb, 2, 82856, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-26', 'still', 'اللقطة دي من أنهي فيلم؟', '/sqkSVOijtdqP1yPQ8vZidxXFauQ.jpg', '["جمعية الشعراء الأموات", "فوق", "الخطاة", "باربي"]'::jsonb, 2, 1233413, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-27', 'overview', 'من القصة دي، العمل اسمه إيه؟

أثناء عودتها إلى الأرض، تعترض سفينة الفضاء التجارية "نوسترومو" إشارة استغاثة قادمة من كوكب بعيد. وعندما يكتشف فريق مكوّن من ثلاثة أفراد من الطاقم حجرةً تحتوي على آلاف البيوض على الكوكب، يهاجم مخلوقٌ يخرج من إحدى البيوض أحد المستكشفين. لا…', null, '["حكاية اﻷميرة كاجويا", "فضائي", "جاري توتورو", "اخرج"]'::jsonb, 1, 348, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-28', 'still', 'اللقطة دي من أنهي مسلسل؟', '/rYlIRj9NA945UuYohw9jUbDEbts.jpg', '["يلوستون", "أرض الوطن", "هامشية", "سولو ليفلينغ"]'::jsonb, 2, 1705, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-29', 'year', '«هوس» نزل سنة كام؟', null, '["2026", "2023", "2027", "2022"]'::jsonb, 0, 1339713, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-30', 'still', 'اللقطة دي من أنهي فيلم؟', '/ih2xVgeMS8R5WUetYE8Mr9hVTlB.jpg', '["وحيد في المنزل", "أسلحة", "الكتاب الأخضر", "حكاية لعبة ٣"]'::jsonb, 0, 771, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-31', 'overview', 'من القصة دي، العمل اسمه إيه؟

يقبل كاتب وظيفة حارس شتوي لفندق جبلي معزول، ليعيش فيه مع زوجته وابنه الصغير بعيدًا عن العالم طوال الشتاء، لكنهم لم يكونوا مستعدين للجنون الكامن في أروقة المكان.', null, '["إنقاذ المجند ريان", "أخرجوا السكاكين", "البريق", "نادني باسمك"]'::jsonb, 2, 694, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-01', 'still', 'اللقطة دي من أنهي فيلم؟', '/en971MEXui9diirXlogOrPKmsEn.jpg', '["ديدبول", "دروب المجد", "الشفق", "كان ياما كان في... هوليوود"]'::jsonb, 0, 293660, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-02', 'year', '«اسمك» نزل سنة كام؟', null, '["2020", "2016", "2012", "2011"]'::jsonb, 1, 372058, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-03', 'still', 'اللقطة دي من أنهي مسلسل؟', '/xhK9YCxNwnE0OB1SWvCY39heHQI.jpg', '["وقح", "العفريت", "القانون والنظام: وحدة الضحايا الخاصة", "لوكي"]'::jsonb, 2, 2734, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-04', 'overview', 'من القصة دي، العمل اسمه إيه؟

يروي الفيلم قصة حياة مايكل جاكسون بعيداً عن الموسيقى، متتبعاً رحلته منذ اكتشاف موهبته الاستثنائية كقائد لفرقة "جاكسون فايف"، وصولاً إلى الفنان الملهم الذي دفع طموحه الإبداعي سعياً حثيثاً ليصبح أعظم فنان استعراضي في العالم. ومن خلال تسليط…', null, '["آيرون مان 3", "السرعة X", "هاري بوتر ومقدسات الموت الجزء الأول", "مايكل"]'::jsonb, 3, 936075, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-05', 'still', 'اللقطة دي من أنهي فيلم؟', '/6qgSKYgkHLL0vAVbsqRfo8KmZgL.jpg', '["لعبة التزييف", "كثيب", "الرفاق الصالحون", "هاري بوتر ومقدسات الموت الجزء الثاني"]'::jsonb, 2, 769, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-06', 'year', '«ساوث بارك» أول ما اتعرض كان سنة كام؟', null, '["2005", "1997", "1992", "1990"]'::jsonb, 1, 2190, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-07', 'still', 'اللقطة دي من أنهي فيلم؟', '/6aNKD81RHR1DqUUa8kOZ1TBY1Lp.jpg', '["كل شيء في كل مكان في وقت واحد", "الحياة جميلة", "خلطبيطة بالصلصة", "من أجل بضعة دولارات إضافية"]'::jsonb, 1, 637, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-08', 'overview', 'من القصة دي، العمل اسمه إيه؟

عندما تنتقل "رايلي" البالغة من العمر 11 عامًا إلى مدينة جديدة، تتعاون مشاعرها الداخلية لمساعدتها على التأقلم مع التغيير. يعمل كل من "الفرح" و"الخوف" و"الغضب" و"الاشمئزاز" و"الحزن" معًا للحفاظ على توازنها، لكن بعد أن يضيع "الفرح" و"الحزن"،…', null, '["قبر اليراعات", "نادي القتال", "قلباً وقالباً", "المجالد"]'::jsonb, 2, 150540, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-09', 'still', 'اللقطة دي من أنهي فيلم؟', '/bMJxwgLyD47CDQ6BFCT2AMMlID7.jpg', '["بليد رانر", "أوغاد مجهولون", "نادي القتال", "بين النجوم"]'::jsonb, 1, 16869, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-10', 'year', '«لوسيفر» أول ما اتعرض كان سنة كام؟', null, '["2016", "2015", "2014", "2022"]'::jsonb, 0, 63174, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-11', 'still', 'اللقطة دي من أنهي مسلسل؟', '/w00lfexrsOeR25dO4hsWhbcUnmD.jpg', '["لعبة الحبّار", "ريتشر", "هاي سكول دي اكس دي", "ملفات إكس"]'::jsonb, 3, 4087, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-12', 'overview', 'من القصة دي، العمل اسمه إيه؟

في خضم حرب أهلية تهدد المجرة، تستولي الإمبراطورية على سلاح مدمر قادر على إبادة الكواكب. يجد الشاب لوك سكاي ووكر نفسه في قلب الصراع بعدما يعثر على رسالة من الأميرة ليا تطلب المساعدة. برفقة أوبي وان كينوبي وهان سولو وتشوباكا، ينطلق لوك في…', null, '["حرب النجوم", "كلاب المستودع", "السرعة X", "كازبلانكا"]'::jsonb, 0, 11, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-13', 'still', 'اللقطة دي من أنهي فيلم؟', '/klH8ti8LUaEhktnjdHb1RW8Yq6w.jpg', '["نوسفيراتو", "عطلة عيد الميلاد من ناشيونال لامبون", "هاري بوتر والأمير الهجين", "اسمك"]'::jsonb, 1, 5825, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-14', 'year', '«القناص» أول ما اتعرض كان سنة كام؟', null, '["2019", "2011", "2010", "2009"]'::jsonb, 1, 46298, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-15', 'still', 'اللقطة دي من أنهي مسلسل؟', '/efeMgQn6iRALsOqDa2cqlf6Pw5O.jpg', '["النسخ الأصلية", "المطهر", "الطبيب الطيّب", "شخص محل إهتمام"]'::jsonb, 3, 1411, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-16', 'overview', 'من القصة دي، العمل اسمه إيه؟

بعد أن شاهد والدته تقتل على يد شيء خارق للطبيعة وإدانة والده بالجريمة التي لم يرتكبها، يذهب باري ألين للعيش مع المحقق جو ويست وعائلته. يكبر ألين ويصبح محقق جرائم ذكي لكن غريب الاطوار في دائرة شرطة سنترال سيتي. في يوم من الأيام تضرب عاصفة…', null, '["أكاديمية بطلي", "باتمان", "فلاش", "المكتب"]'::jsonb, 2, 60735, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-17', 'still', 'اللقطة دي من أنهي فيلم؟', '/1e0KDRYKRPHiVNj8yQKYuU2jVyQ.jpg', '["يوم الإفصاح", "أطفال الذئب", "مستعمرة", "سندس في عالم قندس"]'::jsonb, 0, 1275779, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-18', 'year', '«هاري بوتر وجماعة العنقاء» نزل سنة كام؟', null, '["1998", "2007", "2000", "2015"]'::jsonb, 1, 675, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-19', 'still', 'اللقطة دي من أنهي فيلم؟', '/5UX6M0aEphiW6Xmy5rpYX75glbo.jpg', '["مخلوقات الغريملين", "جوكر", "العظمة", "مُختل"]'::jsonb, 0, 927, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-20', 'overview', 'من القصة دي، العمل اسمه إيه؟

يسافر أفراد عائلة "كيفن" إلى فلوريدا، لكنه ينتهي به المطاف وحيدًا في نيويورك بعد أن يفترق عنهم. وهناك، يستغل بطاقة والده الائتمانية للإقامة في فندق، رغم محاولات موظفيه إفساد إقامته. إلا أن رحلته تأخذ منعطفًا آخر عندما يصادف اللصّين اللذين…', null, '["وحيد في المنزل 2: ضائع في نيويورك", "الأبطال الستة", "ماكس المجنون طريق الغضب", "مايكل"]'::jsonb, 0, 772, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-21', 'still', 'اللقطة دي من أنهي فيلم؟', '/iDiTY1wA35YWzTmXLTtqaxtN6tc.jpg', '["بليد رانر ٢٠٤٩", "الأوديسة", "أحدهم طار فوق عش الوقواق", "تِذكار"]'::jsonb, 1, 1368337, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-22', 'year', '«سولو ليفلينغ» أول ما اتعرض كان سنة كام؟', null, '["2015", "2022", "2032", "2024"]'::jsonb, 3, 127532, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-23', 'still', 'اللقطة دي من أنهي فيلم؟', '/jHxCeXnSchAuwHnmVatTgqMYdX8.jpg', '["الرجل العنكبوت", "الضيف الخفي", "الأبطال الستة", "ديدبول"]'::jsonb, 0, 557, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-24', 'overview', 'من القصة دي، العمل اسمه إيه؟

تروي روز ديويت بوكاتر البالغة من العمر 101 عامًا قصة حياتها على متن تيتانيك ، بعد 84 عامًا. روز شابة تصعد على متن السفينة مع والدتها وخطيبها. في هذه الأثناء ، فاز جاك داوسون وفابريزيو دي روسي بتذاكر درجة ثالثة على متن السفينة. تروي روز…', null, '["المنتقمون: عهد الترون", "الغرفة الخلفية", "تايتانيك", "قراصنة الكاريبي - لعنة اللؤلؤة السوداء"]'::jsonb, 2, 597, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-25', 'still', 'اللقطة دي من أنهي فيلم؟', '/bFrAd2tAgmuS81EOSrNobqZ0eks.jpg', '["إشراقة أبدية لعقل نظيف", "أفاتار: النار و الرماد", "صاحب القلب الشجاع سيحوز على العروسة", "الماتريكس"]'::jsonb, 3, 603, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-26', 'year', '«المدمر 2 يوم القيامة» نزل سنة كام؟', null, '["1995", "1999", "1990", "1991"]'::jsonb, 3, 280, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-27', 'still', 'اللقطة دي من أنهي مسلسل؟', '/900tHlUYUkp7Ol04XFSoAaEIXcT.jpg', '["تشيرنوبيل", "القائمة السوداء", "العَالَمُ الغَربِي", "هاوس"]'::jsonb, 0, 87108, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-28', 'overview', 'من القصة دي، العمل اسمه إيه؟

(روكي) شاب لا يملك من المواهب سوى قدرته على الملاكمة، وتستغله العصابات في هذا المجال، يحب (روكي) فتاة تدعى (إدريان) وهى تشبهه في نقائه وبراءته، بعد ذلك يُعلن بطل العالم في الملاكمة عن عودته للملاعب مع خصم جديد غير معروف، و يقع الاختيار على…', null, '["روكي", "آيرون مان 3", "جوكر", "بليد رانر ٢٠٤٩"]'::jsonb, 0, 1366, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-29', 'still', 'اللقطة دي من أنهي مسلسل؟', '/ktZaQ4FEmKpRgetiBooZETYQbmQ.jpg', '["قاتل الشياطين", "آل سيمبسون", "مناورة الملكة", "معركة راغناروك"]'::jsonb, 2, 87739, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-30', 'year', '«ذكريات قاتل» نزل سنة كام؟', null, '["2006", "2004", "2003", "1994"]'::jsonb, 2, 11423, 'movie')
on conflict (play_date) do nothing;
commit;
