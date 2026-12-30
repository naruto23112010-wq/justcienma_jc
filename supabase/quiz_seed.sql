begin;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2026-12-30', 'poster', 'الفيلم ده اسمه إيه؟', '/3SN9KBaflW5nOZDjQrD4zHmILCW.jpg', '["متسابق المتاهة", "خيال رخيص", "قاتل الشياطين: قطار اللانهاية", "ديدبول وولفرين"]'::jsonb, 1, 680, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2026-12-31', 'overview', 'من القصة دي، العمل اسمه إيه؟

في أقصى أطراف الأرض، وسط صحراء قاحلة وعالم ممزق، يقاتل الجميع بجنون من أجل البقاء. في قلب الفوضى، يهرب متمردان... وقد يكون بيدهما أمل استعادة النظام.', null, '["حرّاس المجرّة المجلد ٢", "ماكس المجنون طريق الغضب", "سبايدرمان: بعيدًا عن الوطن", "اخرج"]'::jsonb, 1, 76341, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-01', 'poster', 'الفيلم ده اسمه إيه؟', '/A3rDnu6jv1h9bfS4N84yT1G2HZC.jpg', '["كان ياما كان في... هوليوود", "الرجل العنكبوت: العودة للوطن", "الخلاص من شاوشانك", "وحيد في المنزل 2: ضائع في نيويورك"]'::jsonb, 2, 278, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-02', 'year', '«الأب» نزل سنة كام؟', null, '["2024", "2020", "2023", "2021"]'::jsonb, 1, 600354, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-03', 'poster', 'الفيلم ده اسمه إيه؟', '/7oWhRnD2lgofpPlMBnDt1pj2Ej.jpg', '["أوبنهايمر", "فورست غامب", "الانسياب", "أحدهم طار فوق عش الوقواق"]'::jsonb, 2, 823219, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-04', 'overview', 'من القصة دي، العمل اسمه إيه؟

نيكولاس برودي هو رقيب في البحرية الأمريكية يعود إلى الوطن بعد ثماني سنوات من اختفائه في العراق. لكنه يصبح محط أنظار عميلة المخابرات الأمريكية كاري ماثيسون، التي تشتبه أنه قد يخطط لهجوم على الولايات المتحدة.', null, '["أرض الوطن", "إميلي في باريس", "يوميات مصاص الدماء", "مذكرة الموت"]'::jsonb, 0, 1407, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-05', 'poster', 'الفيلم ده اسمه إيه؟', '/8qZIrVzFJkhX9hErfoWrMvdor1F.jpg', '["وحيد في المنزل 3", "رابونزل", "المجالد", "إشراقة أبدية لعقل نظيف"]'::jsonb, 1, 38757, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-06', 'year', '«المنتقمون» نزل سنة كام؟', null, '["2013", "2007", "2000", "2012"]'::jsonb, 3, 24428, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-07', 'poster', 'المسلسل ده اسمه إيه؟', '/uTP81XMRbAIRY3wH3w1r8NpR2wq.jpg', '["المطهر", "لوسيفر", "القناص", "آل سيمبسون"]'::jsonb, 2, 46298, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-08', 'overview', 'من القصة دي، العمل اسمه إيه؟

يكتشف بوس أن شغفه بالمغامرة قد تسبب في خسائر فادحة وذلك لأنه قضى على ثمانية من حياته التسع . فينطلق بوس في رحلة ملحمية للعثور على آخر أمنية أسطورية واستعادة حياته التسعة.', null, '["العرّاب", "القط ذو الحذاء: الأمنية الأخيرة", "المجالد", "وحيد في المنزل 3"]'::jsonb, 1, 315162, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-09', 'poster', 'الفيلم ده اسمه إيه؟', '/gZxKU63FVnAVsgEcB6qK5MQkTW8.jpg', '["القيامة الآن", "بين النجوم", "كابتن أمريكا: الحرب الأهلية", "الطيب والشرير والقبيح"]'::jsonb, 0, 28, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-10', 'year', '«إنقاذ المجند ريان» نزل سنة كام؟', null, '["1997", "1998", "1996", "2000"]'::jsonb, 1, 857, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-11', 'poster', 'المسلسل ده اسمه إيه؟', '/pTLCakNJsuKnHTQKPcgOUT8wpLr.jpg', '["آركين", "يلوستون", "سولو ليفلينغ", "الخطايا السبع المميتة"]'::jsonb, 0, 94605, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-12', 'overview', 'من القصة دي، العمل اسمه إيه؟

أنت لا تعرف ما لديك "حتى ... بعد أن أصبح اختفاء زوجته محور سيرك إعلامي مكثف ، يرى الرجل أن الأضواء تتجه إليه عندما يشتبه في أنه قد لا يكون بريئا.', null, '["الفتاة المفقودة", "شانغ تشي وأسطورة الحلقات العشر", "جومانجي: مرحبًا بكم في الأدغال", "اسمك"]'::jsonb, 0, 210577, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-13', 'poster', 'المسلسل ده اسمه إيه؟', '/g11y0jZ1ugmlpDdZrw8hOr6NEFo.jpg', '["شرلوك", "هامشية", "ميراكيولوس: الدعسوقة و القط الأسود", "سولو ليفلينغ"]'::jsonb, 0, 19885, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-14', 'year', '«أبناء الفوضى» أول ما اتعرض كان سنة كام؟', null, '["1996", "2004", "2008", "1999"]'::jsonb, 2, 1409, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-15', 'poster', 'المسلسل ده اسمه إيه؟', '/dJFMw4g86jVOzfmGI2Q1NTE5h8c.jpg', '["تشيرنوبيل", "معركة راغناروك", "الهروب من السجن", "آل سيمبسون"]'::jsonb, 0, 87108, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-16', 'overview', 'من القصة دي، العمل اسمه إيه؟

قصة حب مأساوية تدور أحداثها في برلين الشرقية على خلفية ثقافة سرية خاضعة لسيطرة ستاسي. أمر كابتن Stasi Wieler بمراقبة المؤلف Dreyman والأنغماس بشكل أعمق وأعمق في حياته حتى يصل إلى عتبة الشك في النظام.', null, '["خيال رخيص", "الميل الأخضر", "حياة الأخرين", "تايتانيك"]'::jsonb, 2, 582, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-17', 'poster', 'الفيلم ده اسمه إيه؟', '/jQhJ2XxkjVNNJN6FPdr2zfxlhfM.jpg', '["الأرملة السوداء", "آيرون مان 3", "مطارد", "حدث ذات مرة في الغرب"]'::jsonb, 3, 335, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-18', 'year', '«حكاية اﻷميرة كاجويا» نزل سنة كام؟', null, '["2019", "2011", "2013", "2017"]'::jsonb, 2, 149871, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-19', 'poster', 'الفيلم ده اسمه إيه؟', '/2Vnj1oILFBQ1wzZcfvqare5FjXS.jpg', '["نهوض فارس الظلام", "صاحب القلب الشجاع سيحوز على العروسة", "خلطبيطة بالصلصة", "فوق"]'::jsonb, 1, 19404, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-20', 'overview', 'من القصة دي، العمل اسمه إيه؟

عندما عاد الفارس السويدي أنطونيوس بلوك المحبط إلى وطنه من الحروب الصليبية ليجد بلده في قبضة الموت الأسود ، يتحدى الموت في مباراة شطرنج طوال حياته. بعد تعذيبه بالاعتقاد بأن الله غير موجود ، ينطلق Block في رحلة ، حيث يلتقي باللاعبين…', null, '["ديدبول وولفرين", "الختم السابع", "ثور: راغناروك", "كثيب"]'::jsonb, 1, 490, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-21', 'poster', 'الفيلم ده اسمه إيه؟', '/sAPf9MtWp72tTW1OMcEUNu5vVOB.jpg', '["دكتور سترينجلوف أو: كيف توقفت عن القلق وأحببت القنبلة", "فرقة البوب الكورية: صائدات الشياطين", "المهمة المستحيلة - الحساب النهائي", "الأَبَدِيُّون"]'::jsonb, 2, 575265, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-22', 'year', '«الفايكنج» أول ما اتعرض كان سنة كام؟', null, '["2015", "2013", "2001", "2019"]'::jsonb, 1, 44217, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-23', 'poster', 'الفيلم ده اسمه إيه؟', '/hHluN6hbekvzOYh45UGfnNq5R2p.jpg', '["الجرينش", "قاتل الشياطين: قلعة اللانهاية – الفصل الأول: عودة أكازا", "الغرفة الخلفية", "العودة إلى المستقبل"]'::jsonb, 3, 105, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-24', 'overview', 'من القصة دي، العمل اسمه إيه؟

توني سوبرانو زعيم مافيا يعيش في نيوجيرسي ويحاول الموازنة بين حياته الإجرامية المعقدة ومسؤولياته تجاه عائلته وزوجته وأبنائه. ورغم نفوذه وقوته في عالم الجريمة، يعاني توني من ضغوط نفسية تدفعه إلى طلب المساعدة من طبيبة نفسية، فيبدأ بالكشف عن…', null, '["آل سوبرانو", "أرض الوطن", "يلوستون", "جريم"]'::jsonb, 0, 1398, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-25', 'poster', 'المسلسل ده اسمه إيه؟', '/znUDLRYlfPEt7peusifvIXAc5GX.jpg', '["ناروتو", "إينوياشا", "العفريت", "عقول إجرامية"]'::jsonb, 0, 46260, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-26', 'year', '«الأرملة السوداء» نزل سنة كام؟', null, '["2009", "2021", "2029", "2020"]'::jsonb, 1, 497698, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-27', 'poster', 'الفيلم ده اسمه إيه؟', '/AnxpYFkCarHnT6yrgVW8WmJ5SMk.jpg', '["قبر اليراعات", "أخرجوا السكاكين", "المغادرون", "السلاح الأمثل: مافريك"]'::jsonb, 3, 361743, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-28', 'poster', 'المسلسل ده اسمه إيه؟', '/lMqqaErxkHLpRoR2byygKhpvCLp.jpg', '["دكتور هو", "أصدقاء", "رجل المنشار", "الخطايا السبع المميتة"]'::jsonb, 1, 1668, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-29', 'poster', 'الفيلم ده اسمه إيه؟', '/pISy0e4JlOqAU0Exa6X0svaTHJk.jpg', '["ذكريات قاتل", "هاري بوتر وحجر الفيلسوف", "دكتور سترينج", "يوم الإفصاح"]'::jsonb, 3, 1275779, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-30', 'year', '«العظمة» نزل سنة كام؟', null, '["2002", "2005", "2006", "2014"]'::jsonb, 2, 1124, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-31', 'poster', 'الفيلم ده اسمه إيه؟', '/c2m0KshJuJMxVhPaB352U8Tuk5E.jpg', '["الخلاص من شاوشانك", "استهلال", "في كل جسد حكاية", "وحيد في المنزل 2: ضائع في نيويورك"]'::jsonb, 2, 1007757, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-01', 'overview', 'من القصة دي، العمل اسمه إيه؟

بعد أن عثرت راي على لوك سكاي ووكر، تحاول إقناعه بالعودة لمواجهة قوى الظلام، بينما يواصل تحالف المتمردين الهروب من قوات الدرجة الأولى بقيادة كايلو رين. ومع احتدام الصراع، تجد راي نفسها ممزقة بين النور والظلام، وتبدأ في فهم حقيقتها ودورها في…', null, '["القط ذو الحذاء: الأمنية الأخيرة", "المهمة المستحيلة - الحساب النهائي", "حرب النجوم: الجيداي الأخير", "عطلة عيد الميلاد من ناشيونال لامبون"]'::jsonb, 2, 181808, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-02', 'poster', 'الفيلم ده اسمه إيه؟', '/1hqkM7Xo7d5zylpSolUeYAbFbe5.jpg', '["الشاهد للادعاء", "نهوض فارس الظلام", "ديدبول", "سبايدر-مان: يوم جديد"]'::jsonb, 3, 969681, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-03', 'year', '«الأَبَدِيُّون» نزل سنة كام؟', null, '["2021", "2024", "2023", "2029"]'::jsonb, 0, 524434, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-04', 'poster', 'الفيلم ده اسمه إيه؟', '/nmGvUT4BPVVubwUUwKqdWMcFi7p.jpg', '["ثور: الحب والرعد", "تايتانيك", "المدمر 2 يوم القيامة", "أعجوبة"]'::jsonb, 0, 616037, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-05', 'overview', 'من القصة دي، العمل اسمه إيه؟

يحقق المحققان ويليام سومرست وديفيد ميلز في سلسلة جرائم قتل مروعة يرتكبها قاتل متسلسل يختار ضحاياه وفق الخطايا السبع المميتة، ويترك خلف كل جريمة أدلة ورموزًا تكشف عن أفكاره الملتوية. ومع استمرار التحقيق، يجد المحققان نفسيهما أمام قاتل شديد…', null, '["بليد رانر", "بلاك بانثر", "سبعة", "فضائيون"]'::jsonb, 2, 807, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-06', 'poster', 'الفيلم ده اسمه إيه؟', '/8AlzqvBM7bOO98LM61BBWMGkplH.jpg', '["الأب", "شركة المرعبين المحدودة", "جمعية الشعراء الأموات", "الحزن الصامت"]'::jsonb, 1, 585, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-07', 'year', '«١٢ رجلاً غاضباً» نزل سنة كام؟', null, '["1965", "1957", "1961", "1953"]'::jsonb, 1, 389, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-08', 'poster', 'الفيلم ده اسمه إيه؟', '/thqTmnNXS5sRAgqYsL6XoBb8AzI.jpg', '["حكاية لعبة ٥", "تِذكار", "حكاية لعبة ٣", "البحث عن نيمو"]'::jsonb, 3, 12, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-09', 'overview', 'من القصة دي، العمل اسمه إيه؟

أمنيات الأم الأخيرة ترسل التوأم جين وسيمون في رحلة إلى الشرق الأوسط بحثًا عن جذورهما المتشابكة. مقتبس من مسرحية وجدي معوض الشهيرة ، يروي إنكينديز قصة قوية ومؤثرة لرحلة شابين بالغين إلى جوهر الكراهية العميقة الجذور والحروب التي لا تنتهي…', null, '["حرائق", "روكي", "الهوبيت : معركة الجيوش الخمسة", "أعجوبة"]'::jsonb, 0, 46738, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-10', 'poster', 'الفيلم ده اسمه إيه؟', '/jFTVD4XoWQTcg7wdyJKa8PEds5q.jpg', '["المجالد", "المدمر 2 يوم القيامة", "مطارد", "ذات مرةٍ في أمريكا"]'::jsonb, 1, 280, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-11', 'year', '«كل شيء في كل مكان في وقت واحد» نزل سنة كام؟', null, '["2028", "2022", "2026", "2017"]'::jsonb, 1, 545611, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-12', 'poster', 'المسلسل ده اسمه إيه؟', '/keJOhJXGiLL54EW6QocbyvQGquA.jpg', '["النسخ الأصلية", "رجلان ونصف", "آل سيمبسون", "سمولفيل"]'::jsonb, 0, 46896, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-13', 'overview', 'من القصة دي، العمل اسمه إيه؟

مسلسل رسوم متحركة خيالي كوميدي يتبع لوز ، وهي فتاة مراهقة واثقة من نفسها تتعثر عن طريق الخطأ على بوابة إلى عالم سحري حيث تصادق ساحرة متمردة ، إيدا ، ومحارب صغير بشكل رائع ، الملك. على الرغم من عدم امتلاكها قدرات سحرية ، إلا أن لوز تسعى…', null, '["عقول إجرامية", "منزل البوم", "قاتل الشياطين", "القانون والنظام: وحدة الضحايا الخاصة"]'::jsonb, 1, 92685, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-14', 'poster', 'الفيلم ده اسمه إيه؟', '/2L3nYWbUw92Jt9otZ4RF8noVTPu.jpg', '["الماتريكس", "قائمة شندلر", "من أجل بضعة دولارات إضافية", "هاكسو ريدج"]'::jsonb, 2, 938, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-15', 'year', '«شخص محل إهتمام» أول ما اتعرض كان سنة كام؟', null, '["2002", "2019", "2012", "2011"]'::jsonb, 3, 1411, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-16', 'poster', 'المسلسل ده اسمه إيه؟', '/8Ij1O2nU8exLgwPXU8Eo6PZdCDC.jpg', '["تشيرنوبيل", "الذئب المراهق", "الوسيط الروحي", "القائمة السوداء"]'::jsonb, 1, 34524, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-17', 'overview', 'من القصة دي، العمل اسمه إيه؟

تبدأ قصة Stargate SG-1 بعد حوالي عام من أحداث الفيلم الروائي ، عندما علمت حكومة الولايات المتحدة أن جهازًا فضائيًا قديمًا يسمى Stargate يمكنه الوصول إلى شبكة من هذه الأجهزة على العديد من الكواكب. SG-1 هو فريق عمليات خاص من نخبة القوات…', null, '["عائلة عصرية", "لوست", "ستارغيت إس جي 1", "دكتور هو"]'::jsonb, 2, 4629, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-18', 'poster', 'الفيلم ده اسمه إيه؟', '/7kOgRAsZJOAw3sFu45ediQcL1zF.jpg', '["فضائيون", "المدمر", "ليون: المحترف", "متسابق المتاهة"]'::jsonb, 2, 101, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-19', 'year', '«المريخي» نزل سنة كام؟', null, '["2008", "2019", "2015", "2017"]'::jsonb, 2, 286217, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-20', 'poster', 'المسلسل ده اسمه إيه؟', '/qRnaQNbSrtdlvMR1ZAXnWbsZRmD.jpg', '["عالم غامبول المدهش", "إن سي آي أس", "العَالَمُ الغَربِي", "دكتور ستون"]'::jsonb, 2, 63247, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-21', 'overview', 'من القصة دي، العمل اسمه إيه؟

يعيش دكستر مورغان حياة مزدوجة في مدينة ميامي، حيث يعمل خبيرًا في تحليل أنماط الدم لدى الشرطة، بينما يخفي عن الجميع جانبًا مظلمًا من شخصيته. يستغل دكستر مهاراته وخبرته في التحقيق لتعقب القتلة والمجرمين الذين تمكنوا من الإفلات من العدالة، ثم…', null, '["دكستر", "فلاش", "رِباط الأخوة", "دراغون بول زد"]'::jsonb, 0, 1405, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-22', 'poster', 'الفيلم ده اسمه إيه؟', '/783TC3fhSq7kMyWdPfuHZp9SfSR.jpg', '["هولك المذهل", "فضائيون", "الضيف الخفي", "الختم السابع"]'::jsonb, 0, 1724, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-23', 'year', '«روكي» نزل سنة كام؟', null, '["1974", "1978", "1964", "1976"]'::jsonb, 3, 1366, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-24', 'poster', 'الفيلم ده اسمه إيه؟', '/bhbpXNwE41PhELXQDI6xRrUdDz7.jpg', '["باربي", "فرقة العدالة: نسخة زاك سنايدر", "سوبرجيرل", "ثور: الحب والرعد"]'::jsonb, 1, 791373, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-25', 'overview', 'من القصة دي، العمل اسمه إيه؟

تدور أحداث الفيلم حول الروبوت وول-ي، وهو روبوت مُصمم لتنظيف الأرض المهجورة والمغطاة بالنفايات في المستقبل البعيد. يقع وول-ي في حب روبوت آخر إسمها إيف، فيتبعها إلى الفضاء الخارجي في مغامرة تُغير مصير جنسه والجنس البشري. يُظهر كل من…', null, '["أعجوبة", "وول·ي", "سبايدر-مان: يوم جديد", "قائمة شندلر"]'::jsonb, 1, 10681, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-26', 'poster', 'المسلسل ده اسمه إيه؟', '/8RukSzEsRnNIPIOQflg5cBwx5f2.jpg', '["عائلة عصرية", "آفاتار: مسخر الهواء الأخير", "موشوكو تينسي", "حرب النجوم: حروب المستنسخين"]'::jsonb, 2, 94664, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-27', 'year', '«أحدهم طار فوق عش الوقواق» نزل سنة كام؟', null, '["1974", "1977", "1968", "1975"]'::jsonb, 3, 510, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-28', 'poster', 'الفيلم ده اسمه إيه؟', '/vfTPgrupVi7eJFd4v1BYuNNsoQ6.jpg', '["جومانجي: مرحبًا بكم في الأدغال", "البحث عن نيمو", "كيف الغرينش سرق عيد الميلاد", "أوغاد مجهولون"]'::jsonb, 2, 8871, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-01', 'overview', 'من القصة دي، العمل اسمه إيه؟

يحكي المسلسل مغامرات صبي توصيل البيتزا (فيليب جي فراي) في مدينة نيويورك في أواخر القرن العشرين الذي تم تجميده عن غير قصد لألف عام، بعدها وجد عملاً في القرن الحادي والثلاثين المستقبلي في شركة التوصيل بين الكواكب Planet Express.', null, '["الرفاق", "ساوث بارك", "فيوتشراما", "معركة راغناروك"]'::jsonb, 2, 615, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-02', 'poster', 'الفيلم ده اسمه إيه؟', '/cWsBscZzwu5brg9YjNkGewRUvJX.jpg', '["الروبوت البري", "حرّاس المجرّة المجلد ٢", "ثور: راغناروك", "الخادمة"]'::jsonb, 3, 1368166, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-03', 'year', '«قلوب أرجوانية جريحة» نزل سنة كام؟', null, '["2022", "2028", "2017", "2015"]'::jsonb, 0, 762975, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-04', 'poster', 'الفيلم ده اسمه إيه؟', '/uK4n2OTAUcwS0T1JVYohioFTaZF.jpg', '["آيرون مان", "باربي", "قراصنة الكاريبي - لعنة اللؤلؤة السوداء", "بداية باتمان"]'::jsonb, 1, 346698, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-05', 'overview', 'من القصة دي، العمل اسمه إيه؟

الفيلم يتحدث عن ذكريات العجوز كارل فريدريكسون (كرم فَريد زين في النسخة العربية) البالغ 87 عاماً الذي حلم طيلة حياته هو وزوجته أن يزورا حدائق وغابات أمريكا الجنوبية، إلا أنها توفيت قبل أن يحقق لها ما تريد، فيقرر الذهاب إلى هناك مباشرة.…', null, '["العرّاب: الجزء الثاني", "مغامرة ذاتية", "الروبوت البري", "فوق"]'::jsonb, 3, 14160, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-06', 'poster', 'المسلسل ده اسمه إيه؟', '/cRTEP5vGQn6ETKcIyYv2U3QPSeH.jpg', '["آفاتار: مسخر الهواء الأخير", "سمولفيل", "السهم", "ميراكيولوس: الدعسوقة و القط الأسود"]'::jsonb, 2, 1412, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-07', 'year', '«سندس في عالم قندس» نزل سنة كام؟', null, '["2025", "2029", "2026", "2019"]'::jsonb, 2, 1327819, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-08', 'poster', 'الفيلم ده اسمه إيه؟', '/9lfz2W2uGjyow3am00rsPJ8iOyq.jpg', '["أشخاص في الخفاء", "حرب النجوم", "المندالوري وغروغو", "سيد الخواتم: البرجان"]'::jsonb, 0, 381284, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-09', 'overview', 'من القصة دي، العمل اسمه إيه؟

يعيش هيوي كامبل حياة هادئة إلى أن يفقد الشخص الذي يحبه في حادث مأساوي يتسبب فيه أحد الأبطال الخارقين، فيكتشف أن أصحاب القدرات الخارقة ليسوا أبطالًا مثاليين كما يعتقد الناس. يلتقي هيوي ببيلي بوتشر، الذي يقوده إلى مجموعة سرية تُعرف باسم…', null, '["آن", "الرفاق", "قصة رعب امريكية", "دكتور هو"]'::jsonb, 1, 76479, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-10', 'poster', 'الفيلم ده اسمه إيه؟', '/pwuKaYEhycpPZmiCIwzKWETy6Zk.jpg', '["آيرون مان 3", "ريزدنت إيفل", "فورمولا ١", "تِذكار"]'::jsonb, 2, 911430, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-11', 'year', '«جانغو الحر» نزل سنة كام؟', null, '["2018", "2011", "2005", "2012"]'::jsonb, 3, 68718, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-12', 'poster', 'الفيلم ده اسمه إيه؟', '/26lxs7z8jVA8u6KN5P60p4qOAY6.jpg', '["القيامة الآن", "الرجل العنكبوت: العودة للوطن", "جومانجي: مرحبًا بكم في الأدغال", "برتقالة آلية"]'::jsonb, 1, 315635, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-13', 'overview', 'من القصة دي، العمل اسمه إيه؟

عندما تحصل "بوني" على جهاز "ليلي باد" اللوحي كهدية وتنجذب إليه بشكلٍ كبير، يجد "وودي" و"باز" و"جيسي" وبقية الألعاب أنفسهم أمام تحدٍ غير مسبوق، إذ تصبح مهمتهم في لفت انتباهها أصعب من أي وقت مضى، بينما يواجهون تهديدًا جديدًا يهدد عالم اللعب…', null, '["الختم السابع", "حكاية لعبة ٥", "النافذة الخلفية", "كل شيء في كل مكان في وقت واحد"]'::jsonb, 1, 1084244, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-14', 'poster', 'المسلسل ده اسمه إيه؟', '/oroqsEu9qKeYE1lS4Y7FXTiffb2.jpg', '["آن", "عائلة × جاسوس", "القانون والنظام: وحدة الضحايا الخاصة", "يلوستون"]'::jsonb, 3, 73586, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-15', 'year', '«برتقالة آلية» نزل سنة كام؟', null, '["1971", "1966", "1968", "1974"]'::jsonb, 0, 185, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-16', 'poster', 'الفيلم ده اسمه إيه؟', '/7Yd1qVsFRypQPCiVbzZNDExJFo7.jpg', '["سبايدرمان: عبر عالم العنكبوت", "سوبرجيرل", "وحيد في المنزل 2: ضائع في نيويورك", "الوافد"]'::jsonb, 3, 329865, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-17', 'overview', 'من القصة دي، العمل اسمه إيه؟

1986 مقاطعة جيونجي. تم العثور على جثة شابة مغتصبة ومقتولة بوحشية. بعد شهرين ، بدأت سلسلة من عمليات الاغتصاب والقتل في ظل ظروف مماثلة. وفي بلد لم يعرف مثل هذه الجرائم من قبل ، تزداد أصوات الهمسات السوداء حول قاتل متسلسل. تم تشكيل فرقة عمل…', null, '["حرب النجوم : الإمبراطورية تضرب من جديد", "ذكريات قاتل", "جمعية الشعراء الأموات", "لوغان"]'::jsonb, 1, 11423, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-18', 'poster', 'الفيلم ده اسمه إيه؟', '/yA29YRrLgZaM1o0SYSEyUx7il7W.jpg', '["برتقالة آلية", "البحث عن نيمو", "غود ويل هانتينغ", "بين النجوم"]'::jsonb, 3, 157336, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-19', 'year', '«ثور: راغناروك» نزل سنة كام؟', null, '["2017", "2014", "2008", "2005"]'::jsonb, 0, 284053, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-20', 'poster', 'المسلسل ده اسمه إيه؟', '/aqHmsRsmfkCO6WJESeUHwv970Yd.jpg', '["سمولفيل", "رجل المنشار", "سولو ليفلينغ", "شرلوك"]'::jsonb, 1, 114410, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-21', 'poster', 'الفيلم ده اسمه إيه؟', '/lGCEKlJo2CnWydQj7aamY7s1S7Q.jpg', '["جوكر", "كازبلانكا", "ريزدنت إيفل", "الانسياب"]'::jsonb, 1, 289, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-22', 'poster', 'المسلسل ده اسمه إيه؟', '/zftx59xeJOJtsmRdwqo4rn6zNpj.jpg', '["موشوكو تينسي", "ون بيس", "هاي سكول دي اكس دي", "المطهر"]'::jsonb, 1, 37854, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-23', 'year', '«بلاك كلوفر» أول ما اتعرض كان سنة كام؟', null, '["2020", "2005", "2010", "2017"]'::jsonb, 3, 73223, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-24', 'poster', 'الفيلم ده اسمه إيه؟', '/gP9LE3KXJPfqSad6TZuJFcYua2k.jpg', '["الأزمنة الحديثة", "جوكر", "أطفال الذئب", "جاري توتورو"]'::jsonb, 2, 110420, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-25', 'overview', 'من القصة دي، العمل اسمه إيه؟

يتابع المسلسل طفولة شيلدون كوبر، العبقري الصغير الذي نشأ في بلدة متواضعة بولاية تكساس خلال أواخر الثمانينيات وبداية التسعينيات. رغم امتلاكه ذكاءً استثنائيًا في الرياضيات والفيزياء، يواجه شيلدون صعوبة في فهم المشاعر والتعامل مع الآخرين بسبب…', null, '["المنيع", "آل التنين", "شيلدون الصغير", "من"]'::jsonb, 2, 71728, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-26', 'poster', 'الفيلم ده اسمه إيه؟', '/qukypUmPwd21UnNTRvUdZHd4pNJ.jpg', '["متسابق المتاهة", "جمعية الشعراء الأموات", "الكتاب الأخضر", "هوس"]'::jsonb, 3, 1339713, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-27', 'year', '«سبايدرمان: عبر عالم العنكبوت» نزل سنة كام؟', null, '["2026", "2023", "2021", "2011"]'::jsonb, 1, 569094, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-28', 'poster', 'الفيلم ده اسمه إيه؟', '/2G3dQUuoFWPvNxVamp5RvogGv83.jpg', '["أخرجوا السكاكين", "ديدبول", "سيد الخواتم: عودة الملك", "أفاتار: النار و الرماد"]'::jsonb, 3, 83533, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-29', 'overview', 'من القصة دي، العمل اسمه إيه؟

مسلسل رسوم متحركة لاذع لا يعرف حدود اللياقة، يرصد مغامرات عائلة غريفين المختلّة: بيتر الأب الأخرق، ولويس الزوجة الصبور، وأبناؤهما الثلاثة؛ ستيوي رضيع عبقري وسادي يخطط لقتل أمه والسيطرة على العالم، وميغ الكبرى وأقل فتيات البلدة شعبية، وكريس…', null, '["فيوتشراما", "رجل العائلة", "السلك", "دكتور هو"]'::jsonb, 1, 1434, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-30', 'poster', 'الفيلم ده اسمه إيه؟', '/i7MrDT1Y9RNtSl2cdFiCJaDtYso.jpg', '["سينما باراديزو الجديدة", "الهوبيت : معركة الجيوش الخمسة", "خلطبيطة بالصلصة", "حرب النجوم"]'::jsonb, 1, 122917, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-31', 'year', '«حكاية لعبة» نزل سنة كام؟', null, '["1992", "1997", "1995", "1998"]'::jsonb, 2, 862, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-01', 'poster', 'الفيلم ده اسمه إيه؟', '/etkCEQyNLiJQiMj7ih9LLuhpjpz.jpg', '["البحث عن نيمو", "أفاتار: النار و الرماد", "البريق", "ريزدنت إيفل"]'::jsonb, 3, 1423191, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-02', 'overview', 'من القصة دي، العمل اسمه إيه؟

ستيلا جرانت فتاة في السابعة عشر من عمرها، تلازم المستشفى طوال الوقت بسبب إصابتها بمرض التليف الكيسي، مما يجعل حياتها مليئة بالقيود والروتين، وفي يوم تقابل ويل نيومان المصاب هو اﻷخر بالتليف الكيسي، ورغم انجذابهما لبعضهما البعض، عليهما…', null, '["زوتروبوليس", "الميل الأخضر", "قاتل الشياطين: قطار اللانهاية", "على بعد خمسة أقدام"]'::jsonb, 3, 527641, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-03', 'poster', 'الفيلم ده اسمه إيه؟', '/lIbwlZe5KHKfrFykpOTWHzPdqbO.jpg', '["يوم الإفصاح", "الحزن الصامت", "الوافد", "يوجيمبو"]'::jsonb, 3, 11878, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-04', 'year', '«الموروثات» أول ما اتعرض كان سنة كام؟', null, '["2017", "2018", "2024", "2019"]'::jsonb, 1, 79460, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-05', 'poster', 'الفيلم ده اسمه إيه؟', '/tYdEoMovmyUnQ6DyUvtCHomVGly.jpg', '["مغامرة ذاتية", "كابتن أمريكا: عالم جديد شجاع", "أسلحة", "المشتبه بهم المعتادون"]'::jsonb, 0, 508442, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-06', 'overview', 'من القصة دي، العمل اسمه إيه؟

مدفوعًا بالمأساة ، كرّس الملياردير بروس واين حياته لكشف ودحر الفساد الذي ابتلي بمنزله ، مدينة جوثام. غير قادر على العمل داخل النظام ، بدلاً من ذلك ، أنشأ هوية جديدة ، رمزًا للخوف على عالم الجريمة الإجرامي - باتمان.', null, '["بداية باتمان", "كفرناحوم", "روكي", "أوبنهايمر"]'::jsonb, 0, 272, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-07', 'poster', 'الفيلم ده اسمه إيه؟', '/SImOPMuE5fIbEziSd35VyUfHus.jpg', '["كوكو", "غران تورينو", "كلاب المستودع", "جومانجي: مرحبًا بكم في الأدغال"]'::jsonb, 0, 354912, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-08', 'year', '«شانغ تشي وأسطورة الحلقات العشر» نزل سنة كام؟', null, '["2021", "2024", "2016", "2020"]'::jsonb, 0, 566525, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-09', 'poster', 'المسلسل ده اسمه إيه؟', '/6rpGWSi8ejtX0MATnHNJRXUHkYM.jpg', '["الفايكنج", "العفريت", "مذكرة الموت", "المنيع"]'::jsonb, 2, 13916, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-10', 'overview', 'من القصة دي، العمل اسمه إيه؟

المصور المحترف L.B. "جيف" كسر جيفريز ساقه أثناء تصويره في سباق سيارات. كان محتجزًا في شقته في نيويورك ، ويقضي وقته في النظر من النافذة الخلفية لملاحظة الجيران. عندما يبدأ في الشك في أن رجلاً عبر الفناء ربما قتل زوجته ، يستعين جيف بمساعدة…', null, '["الحزن الصامت", "أفاتار: طريق المياه", "الطيب والشرير والقبيح", "النافذة الخلفية"]'::jsonb, 3, 567, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-11', 'poster', 'المسلسل ده اسمه إيه؟', '/gigxjNnACiXAfrwoMox5WJFgc0I.jpg', '["عقول إجرامية", "مذكرة الموت", "وقت المغامرة", "آن"]'::jsonb, 0, 4057, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-12', 'year', '«قصة رعب امريكية» أول ما اتعرض كان سنة كام؟', null, '["2011", "2012", "2010", "2006"]'::jsonb, 0, 1413, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-13', 'poster', 'الفيلم ده اسمه إيه؟', '/kVfk8f1jdgZllkqjAqi3Kyz6kOP.jpg', '["تِذكار", "ثاندربولتس*", "حافة الظل", "قلوب أرجوانية جريحة"]'::jsonb, 0, 77, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-14', 'overview', 'من القصة دي، العمل اسمه إيه؟

يبدأ المحقق جيمي ماكنولتي وفريق من رجال شرطة بالتيمور تحقيقًا معقدًا في واحدة من أخطر شبكات تجارة المخدرات في المدينة، بقيادة أفون باركسديل وشريكه سترينغر بيل. يعتمد الفريق على التنصت ومراقبة الاتصالات لكشف طريقة عمل المنظمة وتتبع أفرادها،…', null, '["مذكرة الموت", "رِباط الأخوة", "عقول إجرامية", "السلك"]'::jsonb, 3, 1438, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-15', 'poster', 'الفيلم ده اسمه إيه؟', '/9LWGezzYZIszFwiZv2AdusCIiuo.jpg', '["الأب", "هاري بوتر وحجر الفيلسوف", "فضائي", "أفاتار"]'::jsonb, 2, 348, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-16', 'year', '«الطيب والشرير والقبيح» نزل سنة كام؟', null, '["1966", "1974", "1969", "1959"]'::jsonb, 0, 429, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-17', 'poster', 'الفيلم ده اسمه إيه؟', '/z2yFF5Zh86tZAzlcZ4Y0jBUQDRe.jpg', '["مطارد", "كل شيء في كل مكان في وقت واحد", "حدث ذات مرة في الغرب", "مايكل"]'::jsonb, 3, 936075, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-18', 'overview', 'من القصة دي، العمل اسمه إيه؟

يحكي مسلسل الكرتون المتحرك للبالغين قصة "تشارلي" أميرة الجحيم التي تسعى لتحقيق هدفها الذي يبدو مستحيلاً، وهو إعادة تأهيل الشياطين للتقليل من الاكتظاظ السكاني في مملكتها سلمياً. فبعد الإبادة السماوية التي تنزل بهم، تفتتح فندقاً على أمل أن…', null, '["ون بيس", "فندق \"هازبن\"", "عقول إجرامية", "ستارغيت إس جي 1"]'::jsonb, 1, 94954, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-19', 'poster', 'الفيلم ده اسمه إيه؟', '/dVtYvgvHrA1E8TWyxtOBx4i6tMm.jpg', '["هاري بوتر وحجرة الأسرار", "ذا باتمان", "كل شيء في كل مكان في وقت واحد", "السجناء"]'::jsonb, 0, 672, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-20', 'year', '«ثاندربولتس*» نزل سنة كام؟', null, '["2021", "2028", "2027", "2025"]'::jsonb, 3, 986056, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-21', 'poster', 'الفيلم ده اسمه إيه؟', '/qdSh923DHzTh9vWz4pGTbYpkXIy.jpg', '["ثور: راغناروك", "سوبرجيرل", "أسلحة", "وحيد في المنزل 2: ضائع في نيويورك"]'::jsonb, 1, 1081003, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-22', 'overview', 'من القصة دي، العمل اسمه إيه؟

تدور الأحداث قبل 200 عام من أحداث مسلسل صراع العروش. حيث سيركز على تفاصيل عائلة "آل تارغيريان" ولمحات هامة في تاريخ العائلة التي حكمت ويستروس منذ زمن بعيد، وصولًا إلى رقصة التنانين والصراعات الداخلية في العائلة التي دمرت كل شيء وهددت…', null, '["تشريح غراي", "ناروتو شيبودن", "تشيرنوبيل", "آل التنين"]'::jsonb, 3, 94997, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-23', 'poster', 'المسلسل ده اسمه إيه؟', '/c1ILRwUexqSSehtQVfQmsjb5VON.jpg', '["سوتس", "تشريح غراي", "أكاديمية بطلي", "مناورة الملكة"]'::jsonb, 3, 87739, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-24', 'year', '«جرائم في المبنى» أول ما اتعرض كان سنة كام؟', null, '["2009", "2014", "2022", "2021"]'::jsonb, 3, 107113, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-25', 'poster', 'الفيلم ده اسمه إيه؟', '/vWHqv3l0QiOnqAbVfDcPwIDnPcO.jpg', '["أفنجرز: ظهور دكتور دووم", "الرجل العنكبوت 3", "حرّاس المجرّة المجلد ٣", "هولك المذهل"]'::jsonb, 0, 1003596, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-26', 'overview', 'من القصة دي، العمل اسمه إيه؟

يخرج دوايت مانفريدي، زعيم مافيا من نيويورك، من السجن بعد ٢٥ عامًا، لكن زعيمه يرسله إلى مدينة تولسا في أوكلاهوما ليبدأ حياة جديدة بعيدًا عن نفوذه السابق. هناك، يشكّل دوايت فريقًا من أشخاص غير متوقعين ويبدأ ببناء إمبراطوريته الإجرامية…', null, '["ملك تولسا", "دكتور هو", "وقت المغامرة", "الذئب المراهق"]'::jsonb, 0, 153312, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-27', 'poster', 'الفيلم ده اسمه إيه؟', '/sOfUbzu6OUL5cscGODPdpHn9C1g.jpg', '["حرّاس المجرّة المجلد ٢", "المندالوري وغروغو", "قلباً وقالباً", "معجزة في الزنزانة ٧"]'::jsonb, 3, 637920, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-28', 'year', '«قاتل الشياطين» أول ما اتعرض كان سنة كام؟', null, '["2025", "2018", "2019", "2023"]'::jsonb, 2, 85937, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-29', 'poster', 'الفيلم ده اسمه إيه؟', '/qFhv4ZSrehpCjREFiaxOabsdBd8.jpg', '["متسابق المتاهة", "الجرينش", "الانسياب", "كان ياما كان في... هوليوود"]'::jsonb, 1, 360920, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-30', 'overview', 'من القصة دي، العمل اسمه إيه؟

تواصل الإمبراطورية مطاردة تحالف المتمردين بعد تدمير نجمة الموت، بينما يهرب لوك سكاي ووكر إلى كوكب ناء للتدرب على يد المعلم يودا. في الوقت نفسه، يقع هان سولو والأميرة ليا وتشوباكا في مواجهة مباشرة مع دارث فيدر، لتقود الأحداث الأبطال إلى…', null, '["طفيلي", "قاتل الشياطين: قطار اللانهاية", "حرب النجوم", "حرب النجوم : الإمبراطورية تضرب من جديد"]'::jsonb, 3, 1891, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-01', 'poster', 'الفيلم ده اسمه إيه؟', '/90s6kuQ8qUHJFrjnCnUCWQXnu1V.jpg', '["ليون: المحترف", "أفاتار", "حافة الظل", "ألعاب الجوع: أنشودة الطيور المغردة والثعابين"]'::jsonb, 2, 1419406, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-02', 'year', '«الوسيط الروحي» أول ما اتعرض كان سنة كام؟', null, '["2011", "2012", "2006", "2008"]'::jsonb, 3, 5920, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-03', 'poster', 'الفيلم ده اسمه إيه؟', '/uNEdnBfvjWgO6V5ITnHuWhLVFrK.jpg', '["غران تورينو", "الرفاق الصالحون", "الأميرة مونونوكي", "الميل الأخضر"]'::jsonb, 1, 769, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-04', 'poster', 'الفيلم ده اسمه إيه؟', '/sRnRPoTbACDUb9pHIpadrOfcSIv.jpg', '["مطارد", "كابتن أمريكا: عالم جديد شجاع", "مشروع هيل ماري", "كابتن أمريكا: الحرب الأهلية"]'::jsonb, 3, 271110, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-05', 'poster', 'المسلسل ده اسمه إيه؟', '/hzaQf6KjsWAO2jW1ixcTG7XClYp.jpg', '["خلف حائط الحديقة", "ريك ومورتي", "آل سوبرانو", "القانون والنظام: وحدة الضحايا الخاصة"]'::jsonb, 1, 60625, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-06', 'year', '«العرّاب: الجزء الثاني» نزل سنة كام؟', null, '["1982", "1974", "1978", "1975"]'::jsonb, 1, 240, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-07', 'poster', 'الفيلم ده اسمه إيه؟', '/mGOxV6zkDTBeeDHeD7JlYzSXbX8.jpg', '["خيال رخيص", "متسابق المتاهة", "السلاح الأمثل: مافريك", "تِذكار"]'::jsonb, 1, 198663, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-08', 'overview', 'من القصة دي، العمل اسمه إيه؟

يعود رجل عصابات يهودي سابق في عصر الحظر إلى الجانب الشرقي الأدنى من مانهاتن بعد أكثر من ثلاثين عامًا ، حيث يتعين عليه مرة أخرى مواجهة الأشباح والندم على حياته القديمة.', null, '["باربي", "ذات مرةٍ في أمريكا", "في كل جسد حكاية", "متسابق المتاهة"]'::jsonb, 1, 311, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-09', 'poster', 'الفيلم ده اسمه إيه؟', '/sMWONj2DmjKdr4ralq7cD90DIIt.jpg', '["هولك المذهل", "وحيد في المنزل 2: ضائع في نيويورك", "سيد الخواتم: عودة الملك", "دماء في الأفق"]'::jsonb, 3, 7345, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-10', 'year', '«لا لا لاند» نزل سنة كام؟', null, '["2016", "2022", "2013", "2004"]'::jsonb, 0, 313369, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-11', 'poster', 'الفيلم ده اسمه إيه؟', '/tPKoYDjAkizAn30HcdkU9JFIJ48.jpg', '["الأميرة مونونوكي", "يوم الإفصاح", "سبايدر-مان: يوم جديد", "الضيف الخفي"]'::jsonb, 0, 128, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-12', 'overview', 'من القصة دي، العمل اسمه إيه؟

تتناول حلقات المسلسل قصة العديد من المخاطر التي يتعرض لها العملاء السريين التابعين لمكتب العمليات الخاصة، والذي يتوجب عليهم التخفي الدائم في عملهم عن طريق استخدام هويات مزيفة للإيقاع بالخارجين عن القانون والذين يمثلون خطرًا وتهديدًا كبيرًا…', null, '["إن سي آي أس", "مغامرات جوجو العجيبة", "الوسيط الروحي", "عقول إجرامية"]'::jsonb, 0, 4614, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-13', 'poster', 'الفيلم ده اسمه إيه؟', '/fnOMP6mjmOmZwmlC1n0K7ivrzt1.jpg', '["هاكسو ريدج", "أوبنهايمر", "كابتن أمريكا: الحرب الأهلية", "المجالد"]'::jsonb, 0, 324786, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-14', 'year', '«البدائي» أول ما اتعرض كان سنة كام؟', null, '["2022", "2023", "2019", "2012"]'::jsonb, 2, 89456, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-15', 'poster', 'الفيلم ده اسمه إيه؟', '/A90rKuB1UP3nH7ZgxwYf3IUt2IW.jpg', '["فورمولا ١", "دكتور سترينجلوف أو: كيف توقفت عن القلق وأحببت القنبلة", "العظمة", "ديدبول وولفرين"]'::jsonb, 3, 533535, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-16', 'overview', 'من القصة دي، العمل اسمه إيه؟

تدور الأحداث حول جويل الذي فقد ابنته في أعقاب انهيار العالم أمام فايروس خطير يحول البشر إلى وحوش قاتلة، ليجد جويل نفسه مجبرًا على مساعدة إيلي البالغة من العمر 14 عامًا على الهروب من أيدي العصابات والموتى.', null, '["لعبة الحبّار", "قصة رعب امريكية", "ما تبقى منا", "بيكي بلايندرز"]'::jsonb, 2, 100088, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-17', 'poster', 'الفيلم ده اسمه إيه؟', '/8912AsVuS7Sj915apArUFbv6F9L.jpg', '["هوس", "الشيطان يرتدي برادا", "المجالد", "الضيف الخفي"]'::jsonb, 1, 350, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-18', 'year', '«حرب النجوم: حروب المستنسخين» أول ما اتعرض كان سنة كام؟', null, '["2008", "2007", "1996", "2014"]'::jsonb, 0, 4194, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-19', 'poster', 'الفيلم ده اسمه إيه؟', '/gEi9HS7OZwdpiU3Uc8aVIF88Pa6.jpg', '["هاكسو ريدج", "قاتل الشياطين: قطار اللانهاية", "سيد الخواتم: عودة الملك", "زوتروبوليس"]'::jsonb, 3, 269149, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-20', 'overview', 'من القصة دي، العمل اسمه إيه؟

في لوس أنجلوس الملبدة بالضباب الدخاني في عام 2019، يُستدعى صائد الجوائز "ريك ديكارد" من تقاعده لتنفيذ مهمة تقضي بإنهاء أربعة من النسخ المتماثلة الذين هربوا إلى الأرض بحثًا عن صانعهم، أملًا في إيجاد طريقة لإطالة أعمارهم القصيرة.', null, '["المنبوذون", "عرض ترومان", "بليد رانر", "سينما باراديزو الجديدة"]'::jsonb, 2, 78, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-21', 'poster', 'الفيلم ده اسمه إيه؟', '/aDQ9lv1eNAlnX0e1iW8WGFks0Av.jpg', '["بلاك بانثر", "المنتقمون: عهد الترون", "الوجه ذو الندبة", "ريزدنت إيفل"]'::jsonb, 1, 99861, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-22', 'year', '«مُختل» نزل سنة كام؟', null, '["1957", "1951", "1960", "1953"]'::jsonb, 2, 539, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-23', 'poster', 'الفيلم ده اسمه إيه؟', '/4Q6Hz03vIoMYZhD4mT1yua7U96K.jpg', '["حكاية لعبة", "آيرون مان 3", "معجزة في الزنزانة ٧", "ثاندربولتس*"]'::jsonb, 1, 68721, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-24', 'overview', 'من القصة دي، العمل اسمه إيه؟

يعمل بول إدجكومب حارسًا في سجن كولد ماونتن، حيث يتولى الإشراف على المحكوم عليهم بالإعدام، إلى أن يصل السجين جون كوفي، رجل ضخم الجثة يتمتع بطيبة غريبة وقدرات خارقة لا يفهمها أحد. يُتهم كوفي بقتل طفلتين صغيرتين، لكن بول وزملاءه يبدأون في…', null, '["بين النجوم", "فوق", "الميل الأخضر", "القيامة الآن"]'::jsonb, 2, 497, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-25', 'poster', 'المسلسل ده اسمه إيه؟', '/kT3ANL1tE8m0SjRsxbIJhCwc1wo.jpg', '["ميراكيولوس: الدعسوقة و القط الأسود", "بيكي بلايندرز", "ربات بيوت يائسات", "الفايكنج"]'::jsonb, 0, 65334, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-26', 'year', '«الأسد الملك» نزل سنة كام؟', null, '["1985", "1994", "1998", "1993"]'::jsonb, 1, 8587, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-27', 'poster', 'المسلسل ده اسمه إيه؟', '/klL4yhwiU8aF4AuF5dCfJA9sRnS.jpg', '["أصدقاء", "الفايكنج", "عائلة عصرية", "إينوياشا"]'::jsonb, 2, 1421, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-28', 'overview', 'من القصة دي، العمل اسمه إيه؟

نيل مكولي، لصّ محترف، يقود عصابة تنفّذ سرقات جريئة في لوس أنجلوس، بينما يلاحقه المحقق فنسنت هانا. ومع محاولات كلٍّ منهما إحباط خطط الآخر، ينشأ بينهما احترام متبادل رغم وقوفهما على طرفين متضادين من القانون.', null, '["الماتريكس", "المنتقمون: الحرب الأبدية", "الهوبيت : معركة الجيوش الخمسة", "حرارة"]'::jsonb, 3, 949, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-29', 'poster', 'المسلسل ده اسمه إيه؟', '/8y3OFzklWYy3qsZhSrfZIQldSOC.jpg', '["هامشية", "ناروتو شيبودن", "رِباط الأخوة", "ربات بيوت يائسات"]'::jsonb, 2, 4613, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-30', 'year', '«نادني باسمك» نزل سنة كام؟', null, '["2005", "2008", "2017", "2021"]'::jsonb, 2, 398818, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-31', 'poster', 'الفيلم ده اسمه إيه؟', '/snufihuPBUWwEtdsGQH8StkfkSA.jpg', '["الرجل الفيل", "بليد رانر", "قلعة هاول المتحركة", "الماتريكس"]'::jsonb, 0, 1955, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-01', 'overview', 'من القصة دي، العمل اسمه إيه؟

طفلة تنتقل إلى منزل جديد، تعاني فيه من انشغال والديها بالعمل على تأليف بعض الكتب، تحصل على دمية كهدية من طفل الجيران، ثم تتمكن من الانتقال لعالم موازي من العرائس يحققون ويلبون كل طلباتها، فقط مقابل أن تبقى معهم عليها أن تتخلى عن عينيها…', null, '["بداية باتمان", "اخرج", "كورالين", "نادي القتال"]'::jsonb, 2, 14836, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-02', 'poster', 'الفيلم ده اسمه إيه؟', '/qkXpq1mjx5Bh9TpW3zMBRirDwEU.jpg', '["مطارد", "قلعة هاول المتحركة", "على بعد خمسة أقدام", "فارس الظلام"]'::jsonb, 1, 4935, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-03', 'year', '«المنتقمون: الحرب الأبدية» نزل سنة كام؟', null, '["2018", "2024", "2021", "2009"]'::jsonb, 0, 299536, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-04', 'poster', 'الفيلم ده اسمه إيه؟', '/a5WD4e0OKof3ZbiazFskYtn5LWf.jpg', '["حرّاس المجرّة المجلد ٣", "فورست غامب", "الخطاة", "ثور: راغناروك"]'::jsonb, 0, 447365, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-05', 'overview', 'من القصة دي، العمل اسمه إيه؟

تدور أحداث الفيلم حول عائلة عاطلة عن العمل، تُقيم داخل شقة فقيرة، تتغير حياتهم كُليًا عندما يلتحق الابن بوظيفة مدرس لابنة عائلة ثرية، وسرعان ما يصير جميع أفراد اﻷسرة الفقيرة عاملين لدى اﻷسرة الثرية إلى أن يتورطوا في حادث غير متوقع.', null, '["جزيرة شاتر", "طفيلي", "سوبرجيرل", "أفاتار"]'::jsonb, 1, 496243, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-06', 'poster', 'الفيلم ده اسمه إيه؟', '/i0EypgL6f5IUYoTPkzXJGrLBMi7.jpg', '["العرّاب", "الرجل العنكبوت: العودة للوطن", "أشخاص في الخفاء", "مغامرة ذاتية"]'::jsonb, 0, 238, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-07', 'year', '«الشاهد للادعاء» نزل سنة كام؟', null, '["1957", "1954", "1959", "1956"]'::jsonb, 0, 37257, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-08', 'poster', 'الفيلم ده اسمه إيه؟', '/mBaXZ95R2OxueZhvQbcEWy2DqyO.jpg', '["تايتانيك", "ألعاب الجوع: أنشودة الطيور المغردة والثعابين", "كازبلانكا", "فضائي"]'::jsonb, 1, 695721, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-09', 'overview', 'من القصة دي، العمل اسمه إيه؟

مسلسل يدور في إطار درامي كوميدي عن حياة النجم (جيري سينفلد) اليومية برفقة مجموعة من أصدقائه بمدينة (نيويورك)، والمواقف التي يتعرض لها وما يتعرض له من مفارقات كوميدية.', null, '["لوسيفر", "ون بيس", "سينفيلد", "شيكاغو بي.دي."]'::jsonb, 2, 1400, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-10', 'poster', 'الفيلم ده اسمه إيه؟', '/tvUCcLra2WbjwcFjtsq0gLpvMNh.jpg', '["النافذة الخلفية", "سيد الخواتم: البرجان", "غود ويل هانتينغ", "بليد رانر ٢٠٤٩"]'::jsonb, 3, 335984, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-11', 'year', '«أوبنهايمر» نزل سنة كام؟', null, '["2023", "2011", "2025", "2027"]'::jsonb, 0, 872585, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-12', 'poster', 'المسلسل ده اسمه إيه؟', '/f8veuQ7sKT4x7bh9TUUXvUo0hul.jpg', '["باتمان", "ما تبقى منا", "خارق للطبيعة", "يوميات مصاص الدماء"]'::jsonb, 0, 2098, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-13', 'overview', 'من القصة دي، العمل اسمه إيه؟

يُعرض على (كوب)، وهو لصٌ بارع يتخصص في سرقة أسرار الشركات عبر التسلل إلى العقل الباطن لأهدافه، فرصة لاستعادة حياته السابقة مقابل تنفيذ مهمة يُعتقد أنها مستحيلة: "الاستهلال"، وهي زرع فكرة في العقل الباطن لشخص آخر بحيث يظن أنها فكرته هو.', null, '["استهلال", "إنها حياة رائعة", "بين النجوم", "الرجل العنكبوت: العودة للوطن"]'::jsonb, 0, 27205, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-14', 'poster', 'الفيلم ده اسمه إيه؟', '/hHpKF31vOU6TMN60AHiUQGtKQWb.jpg', '["آيرون مان", "يوجيمبو", "قراصنة الكاريبي - لعنة اللؤلؤة السوداء", "ذا بانشر: مهمة واحدة أخيرة"]'::jsonb, 3, 1439930, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-15', 'year', '«خلطبيطة بالصلصة» نزل سنة كام؟', null, '["2003", "2007", "2006", "2011"]'::jsonb, 1, 2062, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-16', 'poster', 'المسلسل ده اسمه إيه؟', '/5pMVrmb6tGmNAH0sX7guM9WbrU3.jpg', '["إينوياشا", "خلف حائط الحديقة", "حبيبي في فرانكس", "الطبيب الطيّب"]'::jsonb, 0, 35610, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-17', 'overview', 'من القصة دي، العمل اسمه إيه؟

حلّ عيد الميلاد، وتستعد عائلة غريسوولد للاحتفال بهذه المناسبة السعيدة. لكن الأمور لا تسير على ما يرام أبدًا بالنسبة لكلارك وزوجته إيلين وطفليهما. ويزداد سوء حظ كلارك المتواصل بسبب ضيوف عائلته المزعجين، لكنه مع ذلك يواصل حياته، لعلمه أن…', null, '["اسمك", "قلباً وقالباً", "في كل جسد حكاية", "عطلة عيد الميلاد من ناشيونال لامبون"]'::jsonb, 3, 5825, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-18', 'poster', 'الفيلم ده اسمه إيه؟', '/d2HnL98pzqOKpfEmVtBYN1NgMKk.jpg', '["الماتريكس", "جزيرة شاتر", "على بعد خمسة أقدام", "حدث ذات مرة في الغرب"]'::jsonb, 1, 11324, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-19', 'year', '«الوجه ذو الندبة» نزل سنة كام؟', null, '["1983", "1986", "1979", "1982"]'::jsonb, 0, 111, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-20', 'poster', 'الفيلم ده اسمه إيه؟', '/qyMgYhGLfxPQ5qADUcH0hdtGTLS.jpg', '["المنتقمون", "إنها حياة رائعة", "آيرون مان", "المدمر 2 يوم القيامة"]'::jsonb, 2, 1726, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-21', 'overview', 'من القصة دي، العمل اسمه إيه؟

يجب على الهوبيت الصغير فرودو باجينز ، بعد أن ورث خاتمًا غامضًا من عمه بيلبو ، مغادرة منزله لمنعه من الوقوع في أيدي خالقه الشرير. على طول الطريق ، يتم تشكيل زمالة لحماية حامل الحلقة والتأكد من وصول الحلقة إلى وجهتها النهائية: جبل. الموت…', null, '["فارس الظلام", "كلاوس", "مُختل", "سيد الخواتم: رفقة الخاتم ‏"]'::jsonb, 3, 120, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-22', 'poster', 'الفيلم ده اسمه إيه؟', '/bLrtE1H0wuO4Dt07zw51HzbH4g4.jpg', '["الخطاة", "بلاك بانثر: واكاندا إلى الأبد", "أعجوبة", "نادي القتال"]'::jsonb, 0, 1233413, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-23', 'year', '«المشتبه بهم المعتادون» نزل سنة كام؟', null, '["1995", "1998", "1993", "1991"]'::jsonb, 0, 629, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-24', 'poster', 'المسلسل ده اسمه إيه؟', '/u5jkdUFMGI2CG4kz1wjbA6Wiilr.jpg', '["آل سوبرانو", "الموتى السائرون", "رجل المنشار", "آفاتار: مسخر الهواء الأخير"]'::jsonb, 1, 1402, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-25', 'overview', 'من القصة دي، العمل اسمه إيه؟

بعد الأحداث المدمّرة لفيلم Avengers: Infinity War، أصبح الكون في حالة خراب بسبب أفعال الفضائي المجنون، ثانوس. وبمساعدة الحلفاء المتبقين، يجب على المنتقمين أن يجتمعوا مرة أخرى من أجل التراجع عن أفعال ثانوس وإعادة النظام إلى الكون مرة أخيرة،…', null, '["باربي", "مستعمرة", "الرفاق الصالحون", "المنتقمون: نهاية اللعبة"]'::jsonb, 3, 299534, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-26', 'poster', 'الفيلم ده اسمه إيه؟', '/eOoCzH0MqeGr2taUZO4SwG416PF.jpg', '["القطار القطبي السريع", "كلاوس", "الأبطال الستة", "الوافد"]'::jsonb, 0, 5255, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-27', 'year', '«دكتور سترينج» نزل سنة كام؟', null, '["2016", "2012", "2007", "2004"]'::jsonb, 0, 284052, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-28', 'poster', 'المسلسل ده اسمه إيه؟', '/jKGGOdghg2qgz4UlaPPOJJC7hIl.jpg', '["حرب النجوم: حروب المستنسخين", "رجلان ونصف", "ريتشر", "لوسيفر"]'::jsonb, 3, 63174, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-29', 'overview', 'من القصة دي، العمل اسمه إيه؟

أخوان يسيران على خطى والدهما كصيادَين للخوارق، ويواجهان كائنات شريرة من كل نوع تجوب الأرض، منها الوحوش والشياطين والآلهة.', null, '["أكاديمية بطلي", "مناورة الملكة", "القائمة السوداء", "خارق للطبيعة"]'::jsonb, 3, 1622, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-06-30', 'poster', 'المسلسل ده اسمه إيه؟', '/wb2pg7zNS0u6DFxrWCRFkP555z4.jpg', '["آفاتار: مسخر الهواء الأخير", "سوتس", "الموروثات", "فلاش"]'::jsonb, 0, 246, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-01', 'year', '«الأوديسة» نزل سنة كام؟', null, '["2014", "2017", "2023", "2026"]'::jsonb, 3, 1368337, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-02', 'poster', 'الفيلم ده اسمه إيه؟', '/s52HzALUNxGGC1EMCYNQgiXSF6p.jpg', '["أسلحة", "المنتقمون", "الكتاب الأخضر", "جوكر"]'::jsonb, 0, 1078605, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-03', 'poster', 'الفيلم ده اسمه إيه؟', '/6m0F7fsXjQvUbCZrPWcJNrjvIui.jpg', '["الطيب والشرير والقبيح", "دروب المجد", "مخلوقات الغريملين", "بليد رانر ٢٠٤٩"]'::jsonb, 2, 927, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-04', 'poster', 'الفيلم ده اسمه إيه؟', '/dPQDQjMyhleSuHZNyln4qLAaa5O.jpg', '["التاريخ الأمريكي إكس", "سندس في عالم قندس", "دكتور سترينج في جنون الأكوان المتعددة", "المدمر"]'::jsonb, 2, 453395, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-05', 'year', '«تعال وانظر» نزل سنة كام؟', null, '["1993", "1978", "1985", "1987"]'::jsonb, 2, 25237, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-06', 'poster', 'الفيلم ده اسمه إيه؟', '/gRKpFNeghRPLsayN14dC2611o7J.jpg', '["حرّاس المجرّة المجلد ٣", "سينما باراديزو الجديدة", "كازبلانكا", "ثور: العالم المظلم"]'::jsonb, 3, 76338, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-07', 'overview', 'من القصة دي، العمل اسمه إيه؟

في عالم اﻷرض الوسطى، يروي الفيلم قصة الهوبيت (بيلبو باجنز) الذي يجد نفسه دون حسابات جزء من مغامرة كبرى مع الساحر (جاندالف) وثلاثة عشر قزمًا يقودهم (ثورين أوكنشيلد)، وذلك بهدف استعادة مملكة اﻷقزام المفقودة التي يحرسها التنين (سموج)، والحصول…', null, '["دكتور سترينج في جنون الأكوان المتعددة", "الهوبيت : رحلة غير متوقعة", "العودة إلى المستقبل", "الأميرة مونونوكي"]'::jsonb, 1, 49051, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-08', 'poster', 'المسلسل ده اسمه إيه؟', '/yKsCXibdrkB9NOE7urQ1f3HEvHe.jpg', '["ريفرديل", "رجل المنشار", "العَالَمُ الغَربِي", "لوكي"]'::jsonb, 3, 84958, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-09', 'year', '«كاوبوي بيباب» أول ما اتعرض كان سنة كام؟', null, '["1989", "2000", "1998", "1991"]'::jsonb, 2, 30991, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-10', 'poster', 'الفيلم ده اسمه إيه؟', '/nRzoM8Lvjyz3jAWAWHqbiJFUptu.jpg', '["دماء في الأفق", "هولك المذهل", "أفاتار", "عرض ترومان"]'::jsonb, 3, 37165, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-11', 'overview', 'من القصة دي، العمل اسمه إيه؟

يسلّم هارب عبقري نفسه لمكتب التحقيقات الفيدرالي ويعرض مساعدته في القبض على المجرمين، على أن تكون المحققة إليزابيث كين شريكته في المهمة.', null, '["السلك", "الذئب المراهق", "القائمة السوداء", "لعبة الحبّار"]'::jsonb, 2, 46952, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-12', 'poster', 'الفيلم ده اسمه إيه؟', '/dJWrpKLtVg7Jt42PxKNEscMrb2L.jpg', '["كان ياما كان في... هوليوود", "بليد رانر", "الروبوت البري", "الخادمة"]'::jsonb, 2, 1184918, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-13', 'year', '«صمت الحملان» نزل سنة كام؟', null, '["1991", "1984", "1990", "1994"]'::jsonb, 0, 274, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-14', 'poster', 'الفيلم ده اسمه إيه؟', '/rkVTv5n3smtuyNIdmWi4beCHa1k.jpg', '["ويبلاش", "قاتل الشياطين: قطار اللانهاية", "المنتقمون: الحرب الأبدية", "كايوتي ضد أكمي"]'::jsonb, 0, 244786, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-15', 'overview', 'من القصة دي، العمل اسمه إيه؟

يُكلَّف هاري بوتر بمهمة خطيرة تبدو مستحيلة، ألا وهي تحديد مكان الهوركروكسات المتبقية لفولدمورت وتدميرها. يجب على هاري الاعتماد على رون وهيرميون أكثر من أي وقت مضى، لكن قوى الظلام تُهدد بتفريقهما.', null, '["دكتور سترينجلوف أو: كيف توقفت عن القلق وأحببت القنبلة", "هاري بوتر ومقدسات الموت الجزء الأول", "قلوب أرجوانية جريحة", "على بعد خمسة أقدام"]'::jsonb, 1, 12444, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-16', 'poster', 'الفيلم ده اسمه إيه؟', '/3kGckArA1uCjkbzwMmFFyGx0J4N.jpg', '["يوم الإفصاح", "أفنجرز: ظهور دكتور دووم", "هاري بوتر والأمير الهجين", "حرّاس المجرّة المجلد ٢"]'::jsonb, 3, 283995, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-17', 'year', '«قاتل الشياطين: قلعة اللانهاية – الفصل الأول: عودة أكازا» نزل سنة كام؟', null, '["2016", "2025", "2029", "2023"]'::jsonb, 1, 1311031, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-18', 'poster', 'المسلسل ده اسمه إيه؟', '/hI8ocEmWWaf3kY8EwOmqriU5UqV.jpg', '["منزل البوم", "ون بيس", "إميلي في باريس", "الماندالوري"]'::jsonb, 3, 82856, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-19', 'overview', 'من القصة دي، العمل اسمه إيه؟

يصل جاك ريتشر، الضابط السابق في الشرطة العسكرية، إلى بلدة مارغريف الصغيرة، لكنه يجد نفسه متورطًا في قضية قتل غامضة بعد وقت قصير من وصوله. يكتشف ريتشر أن الجريمة ليست حادثًا عابرًا، بل جزء من مؤامرة كبيرة تضم رجال أعمال ومسؤولين وشخصيات…', null, '["ريتشر", "المطهر", "ليونيس", "رِباط الأخوة"]'::jsonb, 0, 108978, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-20', 'poster', 'الفيلم ده اسمه إيه؟', '/mOTQybv6QNfjlyiDKvqOmQnbqQX.jpg', '["أماديوس", "حرّاس المجرّة المجلد ٣", "الروبوت البري", "الانسياب"]'::jsonb, 0, 279, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-21', 'year', '«الخطايا السبع المميتة» أول ما اتعرض كان سنة كام؟', null, '["2015", "2014", "2007", "2013"]'::jsonb, 1, 62104, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-22', 'poster', 'الفيلم ده اسمه إيه؟', '/8HDpQ9nCTfM5xYM9EQf2vACEXWb.jpg', '["الرجل الفيل", "تايتانيك", "كان ياما كان في... هوليوود", "الحقير أنا"]'::jsonb, 3, 20352, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-23', 'overview', 'من القصة دي، العمل اسمه إيه؟

ثمان سنواتٍ مضت تحمْل فيها باتمان (كريستيان بال) مسئولية موت هارفي دنت حتى أنه عاش في ظلامٍ حالكٍ لفترةٍ طويلةٍ نتيجة ذلك. يعود باتمان مرةً أخرى عندما يهدد الشرير المقنع باين (توم هاردي) مدينة جوثام ويقودها نحو الهاوية؛ فيحاول باتمان إنقاذ…', null, '["نهوض فارس الظلام", "هاري بوتر والأمير الهجين", "بليد رانر ٢٠٤٩", "تعال وانظر"]'::jsonb, 0, 49026, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-24', 'poster', 'الفيلم ده اسمه إيه؟', '/2ndvx03fmREMxEgaZ1vWt756TOQ.jpg', '["دماء في الأفق", "زوتروبوليس", "نوسفيراتو", "جوجوتسو كايسن : ذا موفي"]'::jsonb, 3, 810693, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-25', 'year', '«الغرفة الخلفية» نزل سنة كام؟', null, '["2023", "2019", "2029", "2026"]'::jsonb, 3, 1083381, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-26', 'poster', 'المسلسل ده اسمه إيه؟', '/1l7vsAIkqOzrqiPwjO27Cb5QdfJ.jpg', '["منزل البوم", "معركة راغناروك", "ملك تولسا", "وحدة التدخل السريع"]'::jsonb, 3, 71790, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-27', 'poster', 'الفيلم ده اسمه إيه؟', '/vF4DLUBzZaTod30QTq4cwqodN1S.jpg', '["المنبوذون", "هولك المذهل", "الغرفة الخلفية", "المهمة المستحيلة - الحساب النهائي"]'::jsonb, 0, 77338, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-28', 'poster', 'المسلسل ده اسمه إيه؟', '/nY6dXYDto9rGUdq3eK8bg6AdnQ.jpg', '["كاسل", "الخيميائي الفولاذي : الأخوَّة", "هاي سكول دي اكس دي", "كاوبوي بيباب"]'::jsonb, 1, 31911, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-29', 'year', '«وقح» أول ما اتعرض كان سنة كام؟', null, '["2006", "2013", "1999", "2011"]'::jsonb, 3, 34307, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-30', 'poster', 'الفيلم ده اسمه إيه؟', '/rOR7C5KhvwzR1r6ZGvMe3TKB5RK.jpg', '["هاري بوتر ومقدسات الموت الجزء الثاني", "المدمر", "حرب النجوم : الإمبراطورية تضرب من جديد", "إنقاذ المجند ريان"]'::jsonb, 0, 12445, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-07-31', 'poster', 'الفيلم ده اسمه إيه؟', '/lzI5v4Ha8dFGqkytH022avaAvlh.jpg', '["تِذكار", "حرّاس المجرّة المجلد ٢", "هاري بوتر وحجر الفيلسوف", "الوافد"]'::jsonb, 2, 671, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-01', 'poster', 'الفيلم ده اسمه إيه؟', '/gYlIM1EmVfO2HnyuyWQ1xIqJGSQ.jpg', '["الحزن الصامت", "سبايدرمان: بعيدًا عن الوطن", "جومانجي: المستوى التالي", "طفيلي"]'::jsonb, 2, 512200, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-02', 'year', '«دكتور سترينجلوف أو: كيف توقفت عن القلق وأحببت القنبلة» نزل سنة كام؟', null, '["1963", "1962", "1964", "1952"]'::jsonb, 2, 935, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-03', 'poster', 'الفيلم ده اسمه إيه؟', '/uYhI0A8dGa15GJD4mgaqaAhqPwA.jpg', '["الشاهد للادعاء", "ثور: العالم المظلم", "الطيب والشرير والقبيح", "وحيد في المنزل"]'::jsonb, 3, 771, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-04', 'overview', 'من القصة دي، العمل اسمه إيه؟

بعد أن شاهد والدته تقتل على يد شيء خارق للطبيعة وإدانة والده بالجريمة التي لم يرتكبها، يذهب باري ألين للعيش مع المحقق جو ويست وعائلته. يكبر ألين ويصبح محقق جرائم ذكي لكن غريب الاطوار في دائرة شرطة سنترال سيتي. في يوم من الأيام تضرب عاصفة…', null, '["وقح", "أرض الوطن", "ناروتو شيبودن", "فلاش"]'::jsonb, 3, 60735, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-05', 'poster', 'الفيلم ده اسمه إيه؟', '/cjkm4EKCT3SF11wUnJ4dwPqcJfk.jpg', '["زوتروبوليس", "القطار القطبي السريع", "الرجل العنكبوت: العودة للوطن", "هاري بوتر وسجين أزكابان"]'::jsonb, 3, 673, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-06', 'year', '«ليونيس» أول ما اتعرض كان سنة كام؟', null, '["2027", "2020", "2023", "2021"]'::jsonb, 2, 113962, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-07', 'poster', 'المسلسل ده اسمه إيه؟', '/stl0Ia1p9Y8ZMJlkjDI0YcHlcXi.jpg', '["خلف حائط الحديقة", "هاوس", "رجل العائلة", "العفريت"]'::jsonb, 0, 61617, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-08', 'poster', 'الفيلم ده اسمه إيه؟', '/sksOGFDEd9f2mvIM68m8i1XRS30.jpg', '["حكاية لعبة", "بلاك بانثر", "قبر اليراعات", "فرقة البوب الكورية: صائدات الشياطين"]'::jsonb, 1, 284054, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-09', 'poster', 'الفيلم ده اسمه إيه؟', '/8p4ieXDbr398GMoiVN5lAW9Anq8.jpg', '["القط ذو الحذاء: الأمنية الأخيرة", "الكتاب الأخضر", "جوكر", "كايوتي ضد أكمي"]'::jsonb, 2, 475557, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-10', 'year', '«صراع العروش» أول ما اتعرض كان سنة كام؟', null, '["2011", "2013", "2007", "2014"]'::jsonb, 0, 1399, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-11', 'poster', 'الفيلم ده اسمه إيه؟', '/dthIkG1QqqVZhXWnVHgLCf2KvXH.jpg', '["من أجل بضعة دولارات إضافية", "في كل جسد حكاية", "سيد الخواتم: البرجان", "ذئب وول ستريت"]'::jsonb, 3, 106646, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-12', 'overview', 'من القصة دي، العمل اسمه إيه؟

في سبرينغفيلد، البلدة الأمريكية النموذجية، تمضي حياة عائلة سيمبسون بين المقالب والمواقف اليومية: هومر ومارج وبارت وليزا وماغي، ومعهم جمهور لا ينتهي من أهل البلدة. أيقونة في ثقافة البوب استضافت مئات المشاهير، وصنعت اسمها بسخرية جريئة من…', null, '["سولو ليفلينغ", "فلاش", "آل سيمبسون", "لوكي"]'::jsonb, 2, 456, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-13', 'poster', 'الفيلم ده اسمه إيه؟', '/ywBU342Zhiwi1ZlGA8SX4VwkYDT.jpg', '["الخطاة", "جاري توتورو", "إشراقة أبدية لعقل نظيف", "أفاتار"]'::jsonb, 2, 38, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-14', 'year', '«الخارقون» نزل سنة كام؟', null, '["2010", "2004", "2003", "2002"]'::jsonb, 1, 9806, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-15', 'poster', 'الفيلم ده اسمه إيه؟', '/dbDGLUEev5ZvDcRIurhWMvrM2dj.jpg', '["روكي", "سبايدرمان في بُعد العنكبوت", "صاحب القلب الشجاع سيحوز على العروسة", "زوتروبوليس"]'::jsonb, 1, 324857, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-16', 'poster', 'الفيلم ده اسمه إيه؟', '/uEMekS25hwXrCJOZZ3NKMGcAFJo.jpg', '["الختم السابع", "الأزمنة الحديثة", "كل شيء في كل مكان في وقت واحد", "على بعد خمسة أقدام"]'::jsonb, 1, 3082, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-17', 'poster', 'الفيلم ده اسمه إيه؟', '/qgxSRw1vFLzDGehJqyWdLzitZZQ.jpg', '["جومانجي: مرحبًا بكم في الأدغال", "حرارة", "روكي", "مستعمرة"]'::jsonb, 3, 1375646, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-18', 'year', '«هجوم العمالقة» أول ما اتعرض كان سنة كام؟', null, '["2009", "2014", "2013", "2001"]'::jsonb, 2, 1429, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-19', 'poster', 'المسلسل ده اسمه إيه؟', '/uI8ij7csb43a4DblctmTnzjWLAi.jpg', '["لعبة الحبّار", "النسخ الأصلية", "معركة راغناروك", "الخطايا السبع المميتة"]'::jsonb, 0, 93405, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-20', 'overview', 'من القصة دي، العمل اسمه إيه؟

تدور أحداث القصة في المستقبل البعيد. دمرت الأرض ، وأنشأت البشرية مدينة الحصن المتنقلة بلانتيشن. يعيش الطيارون المنتجون داخل بلانتيشن في مستلتين ، ويعرفون أيضًا باسم "قفص العصافير". يعيش الأطفال هناك ولا يعرفون شيئًا عن العالم الخارجي أو…', null, '["حبيبي في فرانكس", "أصدقاء", "العرض العاديّ", "الخطايا السبع المميتة"]'::jsonb, 0, 76121, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-21', 'poster', 'المسلسل ده اسمه إيه؟', '/q01ehpXMsa8VxRpflinG4l5gIP3.jpg', '["المبتدئ", "الذئب المراهق", "ريفرديل", "البدائي"]'::jsonb, 0, 79744, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-22', 'year', '«عالم غامبول المدهش» أول ما اتعرض كان سنة كام؟', null, '["2007", "2013", "2011", "2012"]'::jsonb, 2, 37606, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-23', 'poster', 'المسلسل ده اسمه إيه؟', '/fvLQrLIdcIn80laWrcLtYCSagBn.jpg', '["دكتور ستون", "آن", "فيوتشراما", "ناروتو شيبودن"]'::jsonb, 1, 70785, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-24', 'overview', 'من القصة دي، العمل اسمه إيه؟

بيلا سوان فتاة في سن المراهقة، تنتقل للعيش في بلدة صغيرة، وهناك تدخل في قصة حب مع شاب يدعى إدوارد كولن، وهو زميل دراستها الغامض الذي يتضح فيما بعد أنه مصاص دماء.', null, '["أريد أن آكل بنكرياسك", "حرائق", "التاريخ الأمريكي إكس", "الشفق"]'::jsonb, 3, 8966, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-25', 'poster', 'الفيلم ده اسمه إيه؟', '/jzTt78x9Khn67UQKGtDiRjxYT6d.jpg', '["أعجوبة", "الشاهد للادعاء", "هولك المذهل", "كابتن أمريكا: الحرب الأهلية"]'::jsonb, 0, 406997, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-26', 'year', '«قلباً وقالباً 2» نزل سنة كام؟', null, '["2024", "2019", "2026", "2022"]'::jsonb, 0, 1022789, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-27', 'poster', 'الفيلم ده اسمه إيه؟', '/4C4AoMSAI96wrnaLY5dzaL5uw09.jpg', '["سيد الخواتم: رفقة الخاتم ‏", "جومانجي: مرحبًا بكم في الأدغال", "الرجل العنكبوت: لا طريق للوطن", "سيد الخواتم: عودة الملك"]'::jsonb, 3, 122, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-28', 'overview', 'من القصة دي، العمل اسمه إيه؟

تم التعاقد مع توني ليب، الحارس في عام 1962، لقيادة عازف البيانو دون شيرلي في جولة عبر أعماق جنوب الولايات المتحدة في الأيام التي كان فيها الأميركيون الأفارقة مجبرون على إيجاد أماكن وخدمات بديلة بسبب قوانين الفصل تحت خط ماسون-ديكسون,', null, '["هاري بوتر والأمير الهجين", "الكتاب الأخضر", "غران تورينو", "حكاية لعبة"]'::jsonb, 1, 490132, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-29', 'poster', 'الفيلم ده اسمه إيه؟', '/26LrQAVnCF5RlDEHKoXOr5ohlX0.jpg', '["أفاتار", "لوغان", "يوم الإفصاح", "الرجل العنكبوت 3"]'::jsonb, 1, 263115, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-30', 'year', '«هامشية» أول ما اتعرض كان سنة كام؟', null, '["1996", "2001", "2008", "2004"]'::jsonb, 2, 1705, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-08-31', 'poster', 'المسلسل ده اسمه إيه؟', '/lniwLyBHJ5PSqHpFdEBC3XgPqal.jpg', '["باتمان", "الطبيب الطيّب", "رجل العائلة", "رجل المنشار"]'::jsonb, 1, 71712, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-01', 'overview', 'من القصة دي، العمل اسمه إيه؟

القصة الحقيقية لكيفية إنقاذ رجل الأعمال "أوسكار شندلر" أكثر من ألف يهودي من أرواح النازيين أثناء عملهم كعبيد في مصنعه خلال الحرب العالمية الثانية.', null, '["قائمة شندلر", "التاريخ الأمريكي إكس", "فورمولا ١", "البريق"]'::jsonb, 0, 424, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-02', 'poster', 'الفيلم ده اسمه إيه؟', '/qAfOKolnPqKcSrtNLQxUhbDVHwW.jpg', '["المشتبه بهم المعتادون", "فورست غامب", "تعال وانظر", "دكتور سترينج"]'::jsonb, 1, 13, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-03', 'year', '«رجلان ونصف» أول ما اتعرض كان سنة كام؟', null, '["2004", "2003", "1999", "2001"]'::jsonb, 1, 2691, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-04', 'poster', 'الفيلم ده اسمه إيه؟', '/cXOItoGg1XMN8qMrec0XjmLxarD.jpg', '["متسابق المتاهة", "أريد أن آكل بنكرياسك", "الرجل الفيل", "حرائق"]'::jsonb, 1, 504253, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-05', 'overview', 'من القصة دي، العمل اسمه إيه؟

تم طرد الإله القوي والمتغطرس ثور من أسغارد ليعيش بين البشر في ميدغارد (الأرض)، حيث سرعان ما أصبح أحد أفضل المدافعين عنهم.', null, '["ويبلاش", "ثور", "الروبوت البري", "خلطبيطة بالصلصة"]'::jsonb, 1, 10195, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-06', 'poster', 'المسلسل ده اسمه إيه؟', '/aKc9Cw3vPYuHMbkiP5Ca9YDh2Z2.jpg', '["ريفرديل", "رجل المنشار", "عائلة × جاسوس", "هاوس"]'::jsonb, 0, 69050, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-07', 'year', '«سيد الخواتم: خواتم السلطة» أول ما اتعرض كان سنة كام؟', null, '["2010", "2024", "2022", "2017"]'::jsonb, 2, 84773, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-08', 'poster', 'الفيلم ده اسمه إيه؟', '/3ThtMXP24MxSkUOTqFElQdWzAXe.jpg', '["التاريخ الأمريكي إكس", "المجالد", "الختم السابع", "بليد رانر"]'::jsonb, 1, 98, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-09', 'poster', 'المسلسل ده اسمه إيه؟', '/f2zhRLqwRLrKhEMeIM7Z5buJFo3.jpg', '["الذئب المراهق", "دراغون بول زد", "أصدقاء", "المنيع"]'::jsonb, 1, 12971, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-10', 'poster', 'الفيلم ده اسمه إيه؟', '/cUwFwAGsKVgfLXhI2TpOC9gUrXc.jpg', '["هاري بوتر ومقدسات الموت الجزء الأول", "دماء في الأفق", "حرب النجوم: الجيداي الأخير", "سيد الخواتم: البرجان"]'::jsonb, 3, 121, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-11', 'year', '«كان ياما كان في... هوليوود» نزل سنة كام؟', null, '["2019", "2017", "2015", "2012"]'::jsonb, 0, 466272, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-12', 'poster', 'الفيلم ده اسمه إيه؟', '/1kIRs8u3Tp5JzWTIWTsbGiwZfoa.jpg', '["كايوتي ضد أكمي", "حرائق", "الخادمة", "ديدبول وولفرين"]'::jsonb, 0, 1204680, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-13', 'overview', 'من القصة دي، العمل اسمه إيه؟

يقود الطبيب العبقري غريغوري هاوس فريقًا متخصصًا في الطب التشخيصي داخل مستشفى تعليمي، حيث يتولى الحالات الطبية الغامضة التي يعجز الأطباء الآخرون عن تشخيصها، مستعينًا بذكائه الحاد وأساليبه غير التقليدية. وبينما ينجح في إنقاذ حياة مرضاه،…', null, '["هامشية", "صراع العروش", "دكستر", "هاوس"]'::jsonb, 3, 1408, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-14', 'poster', 'الفيلم ده اسمه إيه؟', '/poHwCZeWzJCShH7tOjg8RIoyjcw.jpg', '["غران تورينو", "قراصنة الكاريبي - لعنة اللؤلؤة السوداء", "مايكل", "وحيد في المنزل 2: ضائع في نيويورك"]'::jsonb, 1, 22, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-15', 'year', '«عائلة × جاسوس» أول ما اتعرض كان سنة كام؟', null, '["2022", "2021", "2023", "2030"]'::jsonb, 0, 120089, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-16', 'poster', 'المسلسل ده اسمه إيه؟', '/PF1W9KIpL7c2QzgLzsSOHJmPO4.jpg', '["دكستر", "إن سي آي أس", "يلوستون", "ملفات إكس"]'::jsonb, 3, 4087, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-17', 'overview', 'من القصة دي، العمل اسمه إيه؟

في نظام العدالة الجنائية، تعتبر الجرائم الجنسية شنيعة بشكل خاص. في مدينة نيويورك، المحققون المتخصصون الذين يحققون في هذه الجنايات الشريرة هم أعضاء فريق من النخبة يعرف باسم وحدة الضحايا الخاصة. هذه قصصهم.', null, '["وقح", "سيد الخواتم: خواتم السلطة", "القانون والنظام: وحدة الضحايا الخاصة", "ملك تولسا"]'::jsonb, 2, 2734, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-18', 'poster', 'الفيلم ده اسمه إيه؟', '/8Zhq0uyk9MLaqJNW3EhDHepAFSP.jpg', '["المشتبه بهم المعتادون", "فوق", "أفاتار", "الطيب والشرير والقبيح"]'::jsonb, 2, 19995, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-19', 'year', '«إميلي في باريس» أول ما اتعرض كان سنة كام؟', null, '["2020", "2019", "2017", "2028"]'::jsonb, 0, 82596, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-20', 'poster', 'الفيلم ده اسمه إيه؟', '/xCr0LgHwZa1lid5yREqC1qNwv1I.jpg', '["الحقير أنا", "غود ويل هانتينغ", "هاري بوتر وحجرة الأسرار", "بين النجوم"]'::jsonb, 1, 489, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-21', 'overview', 'من القصة دي، العمل اسمه إيه؟

يتم تكليف (نيك بوكهاردت) محقق جرائم القتل في إدارة شرطة (بورتلاند) بأن يكون من (الأوصياء) المكلفين بحفظ التوازن بين البشر ، والمخلوقات الخارقة ، وعليه محاربة مجموعة من المخلوقات الخطرة ، بمساعدة صديقه ، وشريكه المحقق (هانك جريفين) .', null, '["رِباط الأخوة", "جريم", "سينفيلد", "ما تبقى منا"]'::jsonb, 1, 39351, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-22', 'poster', 'الفيلم ده اسمه إيه؟', '/nBVbXDcSbILsoSnNSC0GWuyO2e5.jpg', '["سينما باراديزو الجديدة", "التاريخ الأمريكي إكس", "١٢ رجلاً غاضباً", "على بعد خمسة أقدام"]'::jsonb, 0, 11216, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-23', 'year', '«المخطوفة» نزل سنة كام؟', null, '["1998", "1997", "2001", "1989"]'::jsonb, 2, 129, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-24', 'poster', 'المسلسل ده اسمه إيه؟', '/d38Mrhak4dD4HvkyxgY7mKG2vrr.jpg', '["رِباط الأخوة", "العرض العاديّ", "شخص محل إهتمام", "ريفرديل"]'::jsonb, 1, 31132, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-25', 'overview', 'من القصة دي، العمل اسمه إيه؟

أربعة طلاب بالمدرسة الثانوية يكتشفون لعبة قديمة تقحمهم داخل الغابة المرتبطة بإعدادات اللعبة ووحدة تحكمها، حرفيًا اللعبة تتجسد في اختياراتهم التي تقف عليها أنشطتهم، ليدركوا مع الوقت أن (جومانجي) ليست مجرد لعبة، بل تحدي للبقاء على قيد الحياة.', null, '["جومانجي: مرحبًا بكم في الأدغال", "الأَبَدِيُّون", "الأب", "قاتل الشياطين: قلعة اللانهاية – الفصل الأول: عودة أكازا"]'::jsonb, 0, 353486, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-26', 'poster', 'المسلسل ده اسمه إيه؟', '/py2GkXY5GjuL83mgypDFJ5z081g.jpg', '["رجل العائلة", "الهروب من السجن", "فيوتشراما", "العفريت"]'::jsonb, 3, 67915, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-27', 'year', '«سائق التاكسي» نزل سنة كام؟', null, '["1969", "1976", "1975", "1974"]'::jsonb, 1, 103, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-28', 'poster', 'المسلسل ده اسمه إيه؟', '/mqwUwexSSiBGC9qGgu38tKczFn.jpg', '["شيكاغو فاير", "ستارغيت إس جي 1", "شيلدون الصغير", "الموروثات"]'::jsonb, 0, 44006, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-29', 'overview', 'من القصة دي، العمل اسمه إيه؟

تحكي قصة الأنمي عن فتى في 15 من عمره يدعى كوروساكي إتشيغو لديه القدرة على رؤية الأشباح و الهولو و الشينيغاميين ….. ثم تبدأ الأحداث بمقابلة إتشيغو لروكيا كوتشيكي شينيغامية قادمة من مجتمع الأطياف ،، جاءت إلى العالم الحقيقي حتى تقضي على…', null, '["المطهر", "حبيبي في فرانكس", "الماندالوري", "القانون والنظام: وحدة الضحايا الخاصة"]'::jsonb, 0, 30984, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-09-30', 'poster', 'الفيلم ده اسمه إيه؟', '/1An4KVbAJAYOcroStdZmIl6MoxY.jpg', '["سائق التاكسي", "قلباً وقالباً", "من أجل بضعة دولارات إضافية", "الساموراي السبعة"]'::jsonb, 3, 346, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-01', 'year', '«جمعية الشعراء الأموات» نزل سنة كام؟', null, '["1992", "1989", "1977", "1997"]'::jsonb, 1, 207, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-02', 'poster', 'الفيلم ده اسمه إيه؟', '/dnB8WsuU7VAIznRIPJHJHhF1ht0.jpg', '["كثيب", "المنبوذون", "الرجل العنكبوت: لا طريق للوطن", "في كل جسد حكاية"]'::jsonb, 0, 438631, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-03', 'overview', 'من القصة دي، العمل اسمه إيه؟

(أليكس بروت) صبي صغير يعيش في شيكاغو، ويحاول درء اللصوص الذين يسعون إلى الحصول على رقاقة سرية في سيارته اللعبة لدعم عمل منظمة ارهابية في كوريا الشمالية.', null, '["الرجل العنكبوت", "وحيد في المنزل 3", "وول·ي", "إشراقة أبدية لعقل نظيف"]'::jsonb, 1, 9714, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-04', 'poster', 'الفيلم ده اسمه إيه؟', '/gCFUL8SKO9gPamfQ2SY1uhkJl4o.jpg', '["المغادرون", "الروبوت البري", "الساموراي السبعة", "القط ذو الحذاء: الأمنية الأخيرة"]'::jsonb, 0, 1422, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-05', 'year', '«معركة راغناروك» أول ما اتعرض كان سنة كام؟', null, '["2016", "2018", "2021", "2025"]'::jsonb, 2, 114868, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-06', 'poster', 'الفيلم ده اسمه إيه؟', '/fLFXaQzRYbgTZQ17FBVZvxBbWgY.jpg', '["الدراما", "الحياة جميلة", "مايكل", "ثور: الحب والرعد"]'::jsonb, 0, 1325734, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-07', 'overview', 'من القصة دي، العمل اسمه إيه؟

مارك غرايسون مراهق عادي يبلغ من العمر 17 عامًا، لكن حياته تتغير عندما يرث قوى خارقة من والده نولان، المعروف باسم أومني مان، أحد أقوى الأبطال الخارقين على الأرض. يبدأ مارك في اكتشاف قدراته وتعلم كيفية استخدامها، بينما يحاول الموازنة بين…', null, '["ريتشر", "المنيع", "آل سوبرانو", "وقت المغامرة"]'::jsonb, 1, 95557, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-08', 'poster', 'المسلسل ده اسمه إيه؟', '/4qeI51jDzH81PpUUNaJCBrfm7f6.jpg', '["بيكي بلايندرز", "رِباط الأخوة", "ربات بيوت يائسات", "وقح"]'::jsonb, 2, 693, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-09', 'year', '«الفتى العجوز» نزل سنة كام؟', null, '["2003", "2002", "2011", "1994"]'::jsonb, 0, 670, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-10', 'poster', 'الفيلم ده اسمه إيه؟', '/xeIPQU1ZSKjs6rq3NiZb2OSeGHH.jpg', '["الوافد", "السجناء", "عيون مغلقة على اتساعها", "جوكر"]'::jsonb, 2, 345, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-11', 'overview', 'من القصة دي، العمل اسمه إيه؟

بعد وفاة والديها، تحاول إيلينا جيلبرت بناء حياة جديدة في ميستيك فولز، فتلتقي بالأخوين ستيفان ودامون سالفاتور، اللذين يخفيان حقيقة كونهما مصاصي دماء وتربطهما بها علاقة معقدة. وتزداد حياتها اضطرابًا حين تكتشف أن ملامحها تشبه كاثرين، المرأة…', null, '["العرض العاديّ", "ليونيس", "يوميات مصاص الدماء", "المكتب"]'::jsonb, 2, 18165, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-12', 'poster', 'الفيلم ده اسمه إيه؟', '/xMisbwEVoh099ZwOhZ2io29Bd4m.jpg', '["كابتن أمريكا: عالم جديد شجاع", "الرجل العنكبوت: لا طريق للوطن", "هاري بوتر ومقدسات الموت الجزء الأول", "كفرناحوم"]'::jsonb, 0, 822119, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-13', 'year', '«سمولفيل» أول ما اتعرض كان سنة كام؟', null, '["1998", "1992", "2001", "2007"]'::jsonb, 2, 4604, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-14', 'poster', 'المسلسل ده اسمه إيه؟', '/f3Fxwsq7WzrhyVuqY34hgMOL7Db.jpg', '["مناورة الملكة", "سيد الخواتم: خواتم السلطة", "يلوستون", "من"]'::jsonb, 3, 124364, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-15', 'overview', 'من القصة دي، العمل اسمه إيه؟

بينما كان يهرب من صفقة بيع المخدرات، مايك روس، وهو طالب جامعي مفصول، يجد نفسة في مقابلة عمل مع أحد أفضل القانونيين في مدينة نيويورك، هارفي سبيكتر. بعد أن سئم هارفي من خريجي كليات الحقوق، غامر بتعيين مايك على الفور بعد ادراك موهبته وذاكرته…', null, '["سوتس", "دكتور هو", "هامشية", "ريتشر"]'::jsonb, 0, 37680, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-16', 'poster', 'الفيلم ده اسمه إيه؟', '/3fZc7kZ09aZB0rtYBVK2hPojZec.jpg', '["كثيب: القسم الثاني", "فضائي", "أفاتار", "روكي"]'::jsonb, 0, 693134, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-17', 'year', '«نادي القتال» نزل سنة كام؟', null, '["2007", "2003", "1999", "1992"]'::jsonb, 2, 550, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-18', 'poster', 'المسلسل ده اسمه إيه؟', '/diXBeMzvfJb2iJg3G0kCUaMCzEc.jpg', '["فيوتشراما", "الموروثات", "كاسل", "دكتور هو"]'::jsonb, 2, 1419, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-19', 'overview', 'من القصة دي، العمل اسمه إيه؟

يبدأ باتمان فى محاربة العدو الجديد (الجوكر) الذي يسعى لنشر الذعر والشر في جوثام، وإثبات أن العيش بدون قواعد أفضل، مما يؤدي لصراع بين الاثنين يشترك فيه المفتش جوردن والمدعى العام هارفي دينت وراشيل صديقة بروس وين.', null, '["خيال رخيص", "سبعة", "فارس الظلام", "قائمة شندلر"]'::jsonb, 2, 155, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-20', 'poster', 'المسلسل ده اسمه إيه؟', '/x9YamgRP5NRnX3s4oWqN3riJjvR.jpg', '["دكتور ستون", "المكتب", "دكتور هو", "رجل العائلة"]'::jsonb, 1, 2316, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-21', 'year', '«الرجل العنكبوت: لا طريق للوطن» نزل سنة كام؟', null, '["2016", "2025", "2021", "2009"]'::jsonb, 2, 634649, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-22', 'poster', 'الفيلم ده اسمه إيه؟', '/jV4eWv8jPH5uLa5yNUfRqWdWZTG.jpg', '["التاريخ الأمريكي إكس", "هاكسو ريدج", "حكاية لعبة ٣", "الفتى العجوز"]'::jsonb, 2, 10193, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-23', 'overview', 'من القصة دي، العمل اسمه إيه؟

يقبل كاتب وظيفة حارس شتوي لفندق جبلي معزول، ليعيش فيه مع زوجته وابنه الصغير بعيدًا عن العالم طوال الشتاء، لكنهم لم يكونوا مستعدين للجنون الكامن في أروقة المكان.', null, '["برتقالة آلية", "فرقة العدالة: نسخة زاك سنايدر", "المدمر 2 يوم القيامة", "البريق"]'::jsonb, 3, 694, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-24', 'poster', 'الفيلم ده اسمه إيه؟', '/2aDS5gmgvcw7P7BfoxqtnIktHDk.jpg', '["المجالد", "الأب", "المنتقمون: نهاية اللعبة", "الضيف الخفي"]'::jsonb, 3, 411088, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-25', 'year', '«وحيد في المنزل 2: ضائع في نيويورك» نزل سنة كام؟', null, '["1985", "1980", "1992", "2000"]'::jsonb, 2, 772, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-26', 'poster', 'المسلسل ده اسمه إيه؟', '/k7n2EVge7G77eMr3brztRGG1fFU.jpg', '["ساوث بارك", "جرافيتي فولز", "الوسيط الروحي", "ريفرديل"]'::jsonb, 0, 2190, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-27', 'poster', 'الفيلم ده اسمه إيه؟', '/wE5Up7xUJpnpaTKrnyatIraQS74.jpg', '["بليد رانر ٢٠٤٩", "جانغو الحر", "الأبطال الستة", "قاتل الشياطين: قلعة اللانهاية – الفصل الأول: عودة أكازا"]'::jsonb, 2, 177572, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-28', 'poster', 'الفيلم ده اسمه إيه؟', '/uJyAijBsmQOxB1QA6wQTEjhpHvB.jpg', '["ليون: المحترف", "كابتن أمريكا: عالم جديد شجاع", "الشقة", "متسابق المتاهة"]'::jsonb, 2, 284, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-29', 'year', '«السرعة X» نزل سنة كام؟', null, '["2023", "2020", "2024", "2019"]'::jsonb, 0, 385687, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-30', 'poster', 'الفيلم ده اسمه إيه؟', '/yLglTwyFOUZt5fNKm0PWL1PK5gm.jpg', '["السرعة X", "كابتن أمريكا: عالم جديد شجاع", "اسمك", "هاري بوتر ومقدسات الموت الجزء الثاني"]'::jsonb, 2, 372058, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-10-31', 'overview', 'من القصة دي، العمل اسمه إيه؟

يرافق شاب حبيبته لزيارة والديها في الريف خلال عطلة نهاية الأسبوع. في البداية يفسّر حفاوتهم المبالغ فيها بأنها محاولات متوترة لتقبّل علاقة ابنتهم برجل من عرق آخر، لكن مع مرور الأيام تقوده اكتشافات مقلقة متتالية إلى حقيقة لم يكن ليتخيلها.', null, '["حدث ذات مرة في الغرب", "اخرج", "فورست غامب", "الميل الأخضر"]'::jsonb, 1, 419430, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-01', 'poster', 'الفيلم ده اسمه إيه؟', '/sxSvb0bb5MonuwiT21gxTcrrOL0.jpg', '["كابتن أمريكا: عالم جديد شجاع", "ديدبول", "نوسفيراتو", "أحدهم طار فوق عش الوقواق"]'::jsonb, 1, 293660, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-02', 'year', '«ذا باتمان» نزل سنة كام؟', null, '["2026", "2022", "2018", "2017"]'::jsonb, 1, 414906, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-03', 'poster', 'الفيلم ده اسمه إيه؟', '/7VA48lQiDtKlvDr8tqtAcDNPFsI.jpg', '["فيلم سوبر ماريو جالاكسي", "القط ذو الحذاء: الأمنية الأخيرة", "نادني باسمك", "نوسفيراتو"]'::jsonb, 3, 426063, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-04', 'overview', 'من القصة دي، العمل اسمه إيه؟

قصة فيلم Kimetsu no Yaiba Movie: Mugen Ressha-hen تتمة لاحداث الانمي، حيث يقوم “تانجيرو” و “زينتسو” و“اينوسوكي” بشراء تذاكر ل“القطار الغير محدود” للبحث عن “رينغوكو كونجيرو” عمود اللهب. بأمل أن لديه بعض المعلومات عن رقصة إلاه النار. يخبرهم…', null, '["هاري بوتر وحجر الفيلسوف", "عرض ترومان", "آيرون مان", "قاتل الشياطين: قطار اللانهاية"]'::jsonb, 3, 635302, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-05', 'poster', 'الفيلم ده اسمه إيه؟', '/1DhuwSFoe3pGfS8YscrYZU6U7y0.jpg', '["صمت الحملان", "الطيب والشرير والقبيح", "المريخي", "أخرجوا السكاكين"]'::jsonb, 3, 546554, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-06', 'year', '«إنها حياة رائعة» نزل سنة كام؟', null, '["1939", "1946", "1954", "1941"]'::jsonb, 1, 1585, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-07', 'poster', 'الفيلم ده اسمه إيه؟', '/auvghlkqRMjVrDmEWjtb2FbtONW.jpg', '["سيد الخواتم: البرجان", "السجناء", "الهوبيت : معركة الجيوش الخمسة", "لوغان"]'::jsonb, 1, 146233, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-08', 'overview', 'من القصة دي، العمل اسمه إيه؟

عندما تنتقل "رايلي" البالغة من العمر 11 عامًا إلى مدينة جديدة، تتعاون مشاعرها الداخلية لمساعدتها على التأقلم مع التغيير. يعمل كل من "الفرح" و"الخوف" و"الغضب" و"الاشمئزاز" و"الحزن" معًا للحفاظ على توازنها، لكن بعد أن يضيع "الفرح" و"الحزن"،…', null, '["اسمك", "دكتور سترينج", "قلباً وقالباً", "ثور"]'::jsonb, 2, 150540, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-09', 'poster', 'الفيلم ده اسمه إيه؟', '/6Fzavx3TDDFSZctwGn4j60EHyN.jpg', '["كابتن أمريكا: عالم جديد شجاع", "أوغاد مجهولون", "قاتل الشياطين: قطار اللانهاية", "تايتانيك"]'::jsonb, 1, 16869, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-10', 'year', '«المدمر» نزل سنة كام؟', null, '["1984", "1983", "1982", "1990"]'::jsonb, 0, 218, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-11', 'poster', 'المسلسل ده اسمه إيه؟', '/56RefW3pLAslW2x6oiPq4njaCkd.jpg', '["هجوم العمالقة", "منزل البوم", "ميراكيولوس: الدعسوقة و القط الأسود", "جرافيتي فولز"]'::jsonb, 3, 40075, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-12', 'overview', 'من القصة دي، العمل اسمه إيه؟

في خضم حرب أهلية تهدد المجرة، تستولي الإمبراطورية على سلاح مدمر قادر على إبادة الكواكب. يجد الشاب لوك سكاي ووكر نفسه في قلب الصراع بعدما يعثر على رسالة من الأميرة ليا تطلب المساعدة. برفقة أوبي وان كينوبي وهان سولو وتشوباكا، ينطلق لوك في…', null, '["حرب النجوم", "حرب النجوم: الجيداي الأخير", "كثيب: القسم الثاني", "هاري بوتر ومقدسات الموت الجزء الثاني"]'::jsonb, 0, 11, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-13', 'poster', 'الفيلم ده اسمه إيه؟', '/mzJxTxIODATNaYUwyJ2C2XPkhXW.jpg', '["وول·ي", "الأزمنة الحديثة", "الشيطان يرتدي برادا", "مطارد"]'::jsonb, 3, 1398, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-14', 'year', '«المندالوري وغروغو» نزل سنة كام؟', null, '["2034", "2026", "2025", "2024"]'::jsonb, 1, 1228710, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-15', 'poster', 'المسلسل ده اسمه إيه؟', '/3hrI9aoEHWt3e4XM2g0jIcYGRB.jpg', '["شوغُن", "سولو ليفلينغ", "آل التنين", "مذكرة الموت"]'::jsonb, 1, 127532, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-16', 'overview', 'من القصة دي، العمل اسمه إيه؟

تركزت إنجلترا على عصابة قامت بخياطة شفرات الحلاقة في قمم قبعاتها، ورئيسها الشرس تومي شيلبي، الذي يريد الصعود إلى أعلى العالم.', null, '["سمولفيل", "لعبة الحبّار", "بيكي بلايندرز", "هاي سكول دي اكس دي"]'::jsonb, 2, 60574, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-17', 'poster', 'الفيلم ده اسمه إيه؟', '/dZZ9xaBYu1bltMP5nWVTG1o67CO.jpg', '["سيد الخواتم: البرجان", "فيلم سوبر ماريو جالاكسي", "التاريخ الأمريكي إكس", "متسابق المتاهة"]'::jsonb, 1, 1226863, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-18', 'year', '«هاري بوتر وجماعة العنقاء» نزل سنة كام؟', null, '["1998", "2007", "2000", "2015"]'::jsonb, 1, 675, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-19', 'poster', 'الفيلم ده اسمه إيه؟', '/aTNt3eSvxagDH4k1kC5EyIE1IDV.jpg', '["أوغاد مجهولون", "غران تورينو", "أفنجرز: ظهور دكتور دووم", "قبر اليراعات"]'::jsonb, 3, 12477, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-20', 'poster', 'المسلسل ده اسمه إيه؟', '/gO8Fo47KV1opiutRDdBS5jclTQB.jpg', '["المبتدئ", "من", "تشريح غراي", "العرض العاديّ"]'::jsonb, 2, 1416, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-21', 'poster', 'المسلسل ده اسمه إيه؟', '/mj4keOCfUYLjpHITYMZ3pd0hz4W.jpg', '["ناروتو", "فندق \"هازبن\"", "لوكي", "الهروب من السجن"]'::jsonb, 3, 2288, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-22', 'year', '«كفرناحوم» نزل سنة كام؟', null, '["2026", "2009", "2016", "2018"]'::jsonb, 3, 517814, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-23', 'poster', 'الفيلم ده اسمه إيه؟', '/tkChFTzy4cpFfGPjWbpk4OzJFxa.jpg', '["الرجل العنكبوت", "سينما باراديزو الجديدة", "الخارقون", "دماء في الأفق"]'::jsonb, 0, 557, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-24', 'overview', 'من القصة دي، العمل اسمه إيه؟

تروي روز ديويت بوكاتر البالغة من العمر 101 عامًا قصة حياتها على متن تيتانيك ، بعد 84 عامًا. روز شابة تصعد على متن السفينة مع والدتها وخطيبها. في هذه الأثناء ، فاز جاك داوسون وفابريزيو دي روسي بتذاكر درجة ثالثة على متن السفينة. تروي روز…', null, '["العرّاب: الجزء الثاني", "غران تورينو", "تايتانيك", "غود ويل هانتينغ"]'::jsonb, 2, 597, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-25', 'poster', 'الفيلم ده اسمه إيه؟', '/nrTnHdza19bagccAj9LX5VCsU7g.jpg', '["على بعد خمسة أقدام", "الانسياب", "الماتريكس", "هاري بوتر ومقدسات الموت الجزء الأول"]'::jsonb, 2, 603, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-26', 'year', '«أفاتار: طريق المياه» نزل سنة كام؟', null, '["2026", "2030", "2021", "2022"]'::jsonb, 3, 76600, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-27', 'poster', 'الفيلم ده اسمه إيه؟', '/l6M5yhxJ9gIPXK3Pf9Yehj6RBZa.jpg', '["بلاك بانثر: واكاندا إلى الأبد", "يوم الإفصاح", "الشيطان يرتدي برادا", "على بعد خمسة أقدام"]'::jsonb, 0, 505642, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-28', 'overview', 'من القصة دي، العمل اسمه إيه؟

اوزوماكي ناروتو اصبح الآن اكثر نضجا واكبر عمرا. يسعى لإنقاذ صديقه اوتشيها ساسكي من قبضة أوروتشيمارو. بعد عامين ونصف يعود نارتو أخيراً إلى قريته - كونوها - ويبدأ في وضع طموحاته للعمل، على الرغم من أنه لن يكون سهلاً، حيث أنه جمع عددًا من…', null, '["السلك", "ناروتو شيبودن", "تشيرنوبيل", "رجلان ونصف"]'::jsonb, 1, 31910, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-29', 'poster', 'المسلسل ده اسمه إيه؟', '/og6S0aTZU6YUJAbqxeKjCa3kY1E.jpg', '["هامشية", "شيلدون الصغير", "لوست", "ستارغيت إس جي 1"]'::jsonb, 2, 4607, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-11-30', 'year', '«الحزن الصامت» نزل سنة كام؟', null, '["2007", "2019", "2016", "2017"]'::jsonb, 2, 378064, 'movie')
on conflict (play_date) do nothing;
commit;
