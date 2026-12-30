begin;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2026-12-30', 'poster', 'المسلسل ده اسمه إيه؟', '/gigxjNnACiXAfrwoMox5WJFgc0I.jpg', '["عقول إجرامية", "وقت المغامرة", "رجل المنشار", "من"]'::jsonb, 0, 4057, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2026-12-31', 'overview', 'من القصة دي، العمل اسمه إيه؟

تقدم ميا ، الممثلة الطموحة ، اللاتيه لنجوم السينما بين الاختبارات وسيباستيان ، موسيقي الجاز ، يخدش من خلال لعب حفلات الكوكتيل في الحانات الصغيرة ، ولكن مع تزايد النجاح ، يواجهون قرارات تبدأ بإفساد النسيج الهش لحبهم. والأحلام التي عملوا بجد…', null, '["لا لا لاند", "الساموراي السبعة", "الخطاة", "ديدبول"]'::jsonb, 0, 313369, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-01', 'poster', 'الفيلم ده اسمه إيه؟', '/rkVTv5n3smtuyNIdmWi4beCHa1k.jpg', '["ويبلاش", "نهوض فارس الظلام", "سيد الخواتم: عودة الملك", "سبايدر-مان: يوم جديد"]'::jsonb, 0, 244786, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-02', 'year', '«آن» أول ما اتعرض كان سنة كام؟', null, '["2018", "2017", "2021", "2020"]'::jsonb, 1, 70785, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-03', 'poster', 'المسلسل ده اسمه إيه؟', '/zftx59xeJOJtsmRdwqo4rn6zNpj.jpg', '["تشريح غراي", "ون بيس", "السهم", "دكستر"]'::jsonb, 1, 37854, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-04', 'overview', 'من القصة دي، العمل اسمه إيه؟

بينما تزحف السكة الحديدية بلا توقف عبر صحراء أريزونا نحو البحر، تصل امرأة إلى بلدة صغيرة عازمة على بدء حياة جديدة، لتجد نفسها وسط صراع تحركه الأطماع حول الأرض.', null, '["كايوتي ضد أكمي", "حدث ذات مرة في الغرب", "١٢ رجلاً غاضباً", "سبايدرمان: بعيدًا عن الوطن"]'::jsonb, 1, 335, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-05', 'poster', 'الفيلم ده اسمه إيه؟', '/gZxKU63FVnAVsgEcB6qK5MQkTW8.jpg', '["المنبوذون", "إنقاذ المجند ريان", "القيامة الآن", "حافة الظل"]'::jsonb, 2, 28, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-06', 'year', '«قاتل الشياطين» أول ما اتعرض كان سنة كام؟', null, '["2014", "2007", "2020", "2019"]'::jsonb, 3, 85937, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-07', 'poster', 'المسلسل ده اسمه إيه؟', '/jHXGiVEA1bWC1m6PB7rRL5Uzzql.jpg', '["هجوم العمالقة", "دكتور ستون", "رِباط الأخوة", "رانما ½"]'::jsonb, 0, 1429, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-08', 'overview', 'من القصة دي، العمل اسمه إيه؟

تدور أحداث الفيلم حول الروبوت وول-ي، وهو روبوت مُصمم لتنظيف الأرض المهجورة والمغطاة بالنفايات في المستقبل البعيد. يقع وول-ي في حب روبوت آخر إسمها إيف، فيتبعها إلى الفضاء الخارجي في مغامرة تُغير مصير جنسه والجنس البشري. يُظهر كل من…', null, '["جوكر", "وول·ي", "ذات مرةٍ في أمريكا", "الخلاص من شاوشانك"]'::jsonb, 1, 10681, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-09', 'poster', 'الفيلم ده اسمه إيه؟', '/3ThtMXP24MxSkUOTqFElQdWzAXe.jpg', '["دكتور سترينج في جنون الأكوان المتعددة", "سبايدرمان في بُعد العنكبوت", "الرجل العنكبوت: العودة للوطن", "المجالد"]'::jsonb, 3, 98, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-10', 'year', '«دراغون بول زد» أول ما اتعرض كان سنة كام؟', null, '["1991", "1989", "1988", "1987"]'::jsonb, 1, 12971, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-11', 'poster', 'الفيلم ده اسمه إيه؟', '/1kIRs8u3Tp5JzWTIWTsbGiwZfoa.jpg', '["سبايدرمان: بعيدًا عن الوطن", "العظمة", "غود ويل هانتينغ", "كايوتي ضد أكمي"]'::jsonb, 3, 1204680, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-12', 'poster', 'الفيلم ده اسمه إيه؟', '/wxvfNXS8j86eEYHYNAadz73ocbq.jpg', '["جانغو الحر", "كثيب: القسم الثاني", "تعال وانظر", "اسمك"]'::jsonb, 0, 68718, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-13', 'poster', 'الفيلم ده اسمه إيه؟', '/69pwROJE4v6uzaYyGtcJ5Bb7bfo.jpg', '["أفاتار: النار و الرماد", "عطلة عيد الميلاد من ناشيونال لامبون", "أفنجرز: ظهور دكتور دووم", "نادي القتال"]'::jsonb, 3, 550, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-14', 'year', '«إميلي في باريس» أول ما اتعرض كان سنة كام؟', null, '["2016", "2011", "2020", "2008"]'::jsonb, 2, 82596, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-15', 'poster', 'المسلسل ده اسمه إيه؟', '/74UmeevNyZYR1kyIAwkoIQ1EzCw.jpg', '["سمولفيل", "العفريت", "الوسيط الروحي", "المكتب"]'::jsonb, 0, 4604, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-16', 'poster', 'الفيلم ده اسمه إيه؟', '/nzr1oupKQQOBtfKLZ0iLetz2Hy6.jpg', '["المخطوفة", "دكتور سترينج في جنون الأكوان المتعددة", "حكاية لعبة", "هاري بوتر وحجر الفيلسوف"]'::jsonb, 0, 129, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-17', 'poster', 'الفيلم ده اسمه إيه؟', '/c2m0KshJuJMxVhPaB352U8Tuk5E.jpg', '["مشروع هيل ماري", "دروب المجد", "ديدبول", "في كل جسد حكاية"]'::jsonb, 3, 1007757, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-18', 'year', '«المبتدئ» أول ما اتعرض كان سنة كام؟', null, '["2022", "2024", "2018", "2016"]'::jsonb, 2, 79744, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-19', 'poster', 'الفيلم ده اسمه إيه؟', '/hHluN6hbekvzOYh45UGfnNq5R2p.jpg', '["صاحب القلب الشجاع سيحوز على العروسة", "حكاية لعبة", "العودة إلى المستقبل", "الرفاق الصالحون"]'::jsonb, 2, 105, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-20', 'overview', 'من القصة دي، العمل اسمه إيه؟

في القرن الثاني والعشرين، يُرسَل جندي سابق من مشاة البحرية الأمريكية، يعاني من شلل في ساقيه، إلى قمر يُدعى باندورا في مهمة فريدة من نوعها. لكن مع مرور الوقت، يجد نفسه ممزقًا بين تنفيذ الأوامر التي تلقّاها وبين حماية حضارة غريبة أصبحت تعني…', null, '["ديدبول وولفرين", "قاتل الشياطين: قلعة اللانهاية – الفصل الأول: عودة أكازا", "جزيرة شاتر", "أفاتار"]'::jsonb, 3, 19995, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-21', 'poster', 'الفيلم ده اسمه إيه؟', '/7acYqHE1t9m4fJwUkepFgXgSAiI.jpg', '["الفتى العجوز", "الشاهد للادعاء", "المنتقمون", "صمت الحملان"]'::jsonb, 1, 37257, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-22', 'year', '«الخيميائي الفولاذي : الأخوَّة» أول ما اتعرض كان سنة كام؟', null, '["2015", "2009", "2011", "1997"]'::jsonb, 1, 31911, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-23', 'poster', 'المسلسل ده اسمه إيه؟', '/zEuutNuGMlAM98K5iWnDJb6Gqb5.jpg', '["وقح", "دكتور هو", "عظام", "رانما ½"]'::jsonb, 1, 57243, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-24', 'overview', 'من القصة دي، العمل اسمه إيه؟

كلاريس ستارلينج طالبة متفوقة في أكاديمية التدريب التابعة لمكتب التحقيقات الفيدرالي. يريد جاك كروفورد من كلاريس إجراء مقابلة مع الدكتور هانيبال ليكتر ، وهو طبيب نفسي لامع ومختل عقليًا عنيفًا ، ويقضي الحياة خلف القضبان بسبب جرائم قتل وأكل…', null, '["هاري بوتر والأمير الهجين", "فضائي", "صمت الحملان", "المدمر 2 يوم القيامة"]'::jsonb, 2, 274, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-25', 'poster', 'المسلسل ده اسمه إيه؟', '/aqHmsRsmfkCO6WJESeUHwv970Yd.jpg', '["هايكيو!!", "من", "رجل المنشار", "إينوياشا"]'::jsonb, 2, 114410, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-26', 'year', '«هاي سكول دي اكس دي» أول ما اتعرض كان سنة كام؟', null, '["2020", "2012", "2000", "2011"]'::jsonb, 1, 45950, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-27', 'poster', 'المسلسل ده اسمه إيه؟', '/6rpGWSi8ejtX0MATnHNJRXUHkYM.jpg', '["مذكرة الموت", "النسخ الأصلية", "هجوم العمالقة", "ريتشر"]'::jsonb, 0, 13916, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-28', 'overview', 'من القصة دي، العمل اسمه إيه؟

أثناء رحلة تدريبية في منطقة جبال بايان-كالا في مقاطعة تشينغهاي في الصين، رانما ساوتومي ووالده جينما سقطا في ينابيع جوسنكيو. عندما يسقط شخص ما في ينبوع ملعون، فإنه يأخذ المظهر الشكلي لأي شيء غرق فيه منذ مئات أو آلاف السنين متى ما أصيبوا…', null, '["ناروتو", "رانما ½", "إينوياشا", "السهم"]'::jsonb, 1, 57706, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-29', 'poster', 'المسلسل ده اسمه إيه؟', '/rEdj5QilkxWy9jykcl7ICdSmSQO.jpg', '["الخيميائي الفولاذي : الأخوَّة", "العفريت", "القائمة السوداء", "ناروتو شيبودن"]'::jsonb, 2, 46952, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-30', 'year', '«هاري بوتر ومقدسات الموت الجزء الثاني» نزل سنة كام؟', null, '["2010", "2007", "2011", "2019"]'::jsonb, 2, 12445, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-01-31', 'poster', 'المسلسل ده اسمه إيه؟', '/8y3OFzklWYy3qsZhSrfZIQldSOC.jpg', '["رِباط الأخوة", "رجل المنشار", "القناص", "ريتشر"]'::jsonb, 0, 4613, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-01', 'overview', 'من القصة دي، العمل اسمه إيه؟

يمتد من عام 1945 إلى عام 1955 ، وهو سرد تاريخي لعائلة جريمة كورليوني الإيطالية الأمريكية الخيالية. عندما ينجو مؤسس عائلة الجريمة المنظمة ، فيتو كورليوني ، بالكاد من محاولة اغتيال ، يتدخل ابنه الأصغر مايكل لرعاية القتلة المحتملين ، ويطلق…', null, '["أوبنهايمر", "سبايدرمان: عبر عالم العنكبوت", "جمعية الشعراء الأموات", "العرّاب"]'::jsonb, 3, 238, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-02', 'poster', 'الفيلم ده اسمه إيه؟', '/sKSS1sbCKPNqItHSY2RLz9orJ6x.jpg', '["هاري بوتر وجماعة العنقاء", "وحيد في المنزل", "المنتقمون: عهد الترون", "حرب النجوم"]'::jsonb, 0, 675, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-03', 'year', '«شانغ تشي وأسطورة الحلقات العشر» نزل سنة كام؟', null, '["2021", "2024", "2023", "2029"]'::jsonb, 0, 566525, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-04', 'poster', 'الفيلم ده اسمه إيه؟', '/1hqkM7Xo7d5zylpSolUeYAbFbe5.jpg', '["أحدهم طار فوق عش الوقواق", "حرب النجوم", "سبايدر-مان: يوم جديد", "الرجل العنكبوت: لا طريق للوطن"]'::jsonb, 2, 969681, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-05', 'overview', 'من القصة دي، العمل اسمه إيه؟

يتناول العمل قصة حياة مجموعة من رجال اﻹطفاء، في قسم مكافحة الحرائق بشيكاغو، والصعاب التي يواجهونها يوميًا، بالإضافة إلى علاقتهم ببعضهم البعض، والتي يشوبها العديد من التغيرات.', null, '["سينفيلد", "وقت المغامرة", "شيكاغو فاير", "القانون والنظام: وحدة الضحايا الخاصة"]'::jsonb, 2, 44006, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-06', 'poster', 'المسلسل ده اسمه إيه؟', '/d38Mrhak4dD4HvkyxgY7mKG2vrr.jpg', '["من", "العفريت", "إن سي آي أس", "العرض العاديّ"]'::jsonb, 3, 31132, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-07', 'year', '«ليون: المحترف» نزل سنة كام؟', null, '["1990", "1994", "1998", "2002"]'::jsonb, 1, 101, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-08', 'poster', 'الفيلم ده اسمه إيه؟', '/qyMgYhGLfxPQ5qADUcH0hdtGTLS.jpg', '["كان ياما كان في... هوليوود", "آيرون مان", "الأسد الملك", "حرّاس المجرّة المجلد ٣"]'::jsonb, 1, 1726, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-09', 'overview', 'من القصة دي، العمل اسمه إيه؟

يسافر أفراد عائلة "كيفن" إلى فلوريدا، لكنه ينتهي به المطاف وحيدًا في نيويورك بعد أن يفترق عنهم. وهناك، يستغل بطاقة والده الائتمانية للإقامة في فندق، رغم محاولات موظفيه إفساد إقامته. إلا أن رحلته تأخذ منعطفًا آخر عندما يصادف اللصّين اللذين…', null, '["وحيد في المنزل 2: ضائع في نيويورك", "طفيلي", "لا لا لاند", "القيامة الآن"]'::jsonb, 0, 772, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-10', 'poster', 'المسلسل ده اسمه إيه؟', '/mj4keOCfUYLjpHITYMZ3pd0hz4W.jpg', '["فندق \"هازبن\"", "آن", "الهروب من السجن", "سينفيلد"]'::jsonb, 2, 2288, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-11', 'year', '«حرب النجوم» نزل سنة كام؟', null, '["1983", "1977", "1981", "1972"]'::jsonb, 1, 11, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-12', 'poster', 'الفيلم ده اسمه إيه؟', '/vAHuvaUC885P78BNS3BMu9qM7ve.jpg', '["وول·ي", "الميل الأخضر", "الخادمة", "قلب الوحش"]'::jsonb, 1, 497, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-13', 'overview', 'من القصة دي، العمل اسمه إيه؟

يحكي الفيلم عن الأخ الأكبر (ديريك) ذو النزعات العدوانية الشديدة تجاه من هم غير أمريكيين من المهاجرين وبالخصوص أصحاب البشرة السوداء، وصراعه الدائم معهم إلى أن ينتهي به الحال في السجن بعد جريمةِ بشعة قام بها تجاه أحدهم والتغير الجذري ﻷفكاره…', null, '["أفاتار: النار و الرماد", "سبايدرمان في بُعد العنكبوت", "التاريخ الأمريكي إكس", "كلاوس"]'::jsonb, 2, 73, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-14', 'poster', 'المسلسل ده اسمه إيه؟', '/QoVdxKG9XNHJn5jcRJ5LZOLDzu.jpg', '["الهروب من السجن", "شرلوك", "القائمة السوداء", "دكستر"]'::jsonb, 3, 1405, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-15', 'year', '«نهوض فارس الظلام» نزل سنة كام؟', null, '["2003", "2020", "2013", "2012"]'::jsonb, 3, 49026, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-16', 'poster', 'المسلسل ده اسمه إيه؟', '/fxmigTNZHRfBQ7h13vs8K5H5f77.jpg', '["آن", "دكتور ستون", "الموتى السائرون", "ربات بيوت يائسات"]'::jsonb, 1, 86031, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-17', 'overview', 'من القصة دي، العمل اسمه إيه؟

بعد سنوات من الهروب، يعود شقيقان توأمان إلى بلدتهما الهادئة على أمل فتح صفحة جديدة. لكن ماضيهما لم ينسَهما، وشرّ أعظم ينتظرهما هناك… شرّ لا يمكن الهروب منه هذه المرة.', null, '["التاريخ الأمريكي إكس", "الخطاة", "قبر اليراعات", "زوتروبوليس"]'::jsonb, 1, 1233413, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-18', 'poster', 'الفيلم ده اسمه إيه؟', '/tevlzPwtzc5KYPONsS2sGqYQoPG.jpg', '["أفنجرز: ظهور دكتور دووم", "القط ذو الحذاء: الأمنية الأخيرة", "على بعد خمسة أقدام", "الشاهد للادعاء"]'::jsonb, 1, 315162, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-19', 'year', '«حبيبي في فرانكس» أول ما اتعرض كان سنة كام؟', null, '["2011", "2022", "2018", "2020"]'::jsonb, 2, 76121, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-20', 'poster', 'المسلسل ده اسمه إيه؟', '/lCqWWEyW8GlEm3z87OnCFYWQwhJ.jpg', '["آن", "دكتور ستون", "إينوياشا", "صراع العروش"]'::jsonb, 3, 1399, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-21', 'overview', 'من القصة دي، العمل اسمه إيه؟

تتناول حلقات المسلسل قصة العديد من المخاطر التي يتعرض لها العملاء السريين التابعين لمكتب العمليات الخاصة، والذي يتوجب عليهم التخفي الدائم في عملهم عن طريق استخدام هويات مزيفة للإيقاع بالخارجين عن القانون والذين يمثلون خطرًا وتهديدًا كبيرًا…', null, '["أصدقاء", "القائمة السوداء", "إن سي آي أس", "النسخ الأصلية"]'::jsonb, 2, 4614, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-22', 'poster', 'المسلسل ده اسمه إيه؟', '/w2ixtWu3QU3hUtDzmaeR1ebd3xF.jpg', '["هاوس", "دكتور هو", "القانون والنظام: وحدة الضحايا الخاصة", "عالم غامبول المدهش"]'::jsonb, 0, 1408, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-23', 'year', '«هاري بوتر وحجر الفيلسوف» نزل سنة كام؟', null, '["1999", "2003", "1989", "2001"]'::jsonb, 3, 671, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-24', 'poster', 'الفيلم ده اسمه إيه؟', '/uNEdnBfvjWgO6V5ITnHuWhLVFrK.jpg', '["فضائي", "الرجل العنكبوت: لا طريق للوطن", "عطلة عيد الميلاد من ناشيونال لامبون", "الرفاق الصالحون"]'::jsonb, 3, 769, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-25', 'overview', 'من القصة دي، العمل اسمه إيه؟

يجد مجموعة من المسافرين أنفسهم عالقين في بلدة غامضة لا يمكنهم مغادرتها مهما حاولوا، حيث تتحول الطرق التي يسلكونها إلى طريق يعيدهم دائمًا إلى المكان نفسه. ومع حلول الليل، تظهر مخلوقات غامضة تتخذ هيئة بشرية وتطارد سكان البلدة، مما يجبرهم على…', null, '["أكاديمية بطلي", "العفريت", "من", "العرض العاديّ"]'::jsonb, 2, 124364, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-26', 'poster', 'الفيلم ده اسمه إيه؟', '/tvUCcLra2WbjwcFjtsq0gLpvMNh.jpg', '["المدمر 2 يوم القيامة", "سيد الخواتم: البرجان", "بليد رانر ٢٠٤٩", "كان ياما كان في... هوليوود"]'::jsonb, 2, 335984, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-27', 'year', '«الوافد» نزل سنة كام؟', null, '["2015", "2018", "2009", "2016"]'::jsonb, 3, 329865, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-02-28', 'poster', 'الفيلم ده اسمه إيه؟', '/26lxs7z8jVA8u6KN5P60p4qOAY6.jpg', '["يوم الإفصاح", "نهوض فارس الظلام", "الرجل العنكبوت: العودة للوطن", "صمت الحملان"]'::jsonb, 2, 315635, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-01', 'overview', 'من القصة دي، العمل اسمه إيه؟

مدفوعًا بالمأساة ، كرّس الملياردير بروس واين حياته لكشف ودحر الفساد الذي ابتلي بمنزله ، مدينة جوثام. غير قادر على العمل داخل النظام ، بدلاً من ذلك ، أنشأ هوية جديدة ، رمزًا للخوف على عالم الجريمة الإجرامي - باتمان.', null, '["تايتانيك", "مُختل", "كابتن أمريكا: الحرب الأهلية", "بداية باتمان"]'::jsonb, 3, 272, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-02', 'poster', 'الفيلم ده اسمه إيه؟', '/uYhI0A8dGa15GJD4mgaqaAhqPwA.jpg', '["أريد أن آكل بنكرياسك", "لا لا لاند", "سيد الخواتم: البرجان", "وحيد في المنزل"]'::jsonb, 3, 771, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-03', 'year', '«منزل البوم» أول ما اتعرض كان سنة كام؟', null, '["2020", "2013", "2026", "2015"]'::jsonb, 0, 92685, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-04', 'poster', 'الفيلم ده اسمه إيه؟', '/p2Gqd16nWnvKRuehF8Kqx1T5nUN.jpg', '["الخطاة", "سيد الخواتم: رفقة الخاتم ‏", "الشقة", "القطار القطبي السريع"]'::jsonb, 1, 120, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-05', 'overview', 'من القصة دي، العمل اسمه إيه؟

تدور احداث القصة في طوكيو عن فتاة جامعية تدعى هانا تقع في حب رجل مستذئب وتنجب منه طفلين، ابنتها تدعى يوكي وابنها أصغر من اخته بسنة أسمه آمي، يقتل والدهم في حادث اثناء صيد الطعام لأولاده، وتعيش هانا حياة صعبة في تربية أولادها.', null, '["أوبنهايمر", "فضائي", "أطفال الذئب", "الفتى العجوز"]'::jsonb, 2, 110420, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-06', 'poster', 'المسلسل ده اسمه إيه؟', '/lKTdcwcuV2hVZSbgjGXJwBKKnIB.jpg', '["مغامرات جوجو العجيبة", "ملك تولسا", "القناص", "النسخ الأصلية"]'::jsonb, 1, 153312, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-07', 'year', '«الحزن الصامت» نزل سنة كام؟', null, '["2009", "2015", "2016", "2019"]'::jsonb, 2, 378064, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-08', 'poster', 'المسلسل ده اسمه إيه؟', '/4qeI51jDzH81PpUUNaJCBrfm7f6.jpg', '["ساوث بارك", "آفاتار: مسخر الهواء الأخير", "جرافيتي فولز", "ربات بيوت يائسات"]'::jsonb, 3, 693, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-09', 'overview', 'من القصة دي، العمل اسمه إيه؟

بعد أن وجدوا أنفسهم محاصرين في فخ الموت، يجب على سبعة من المنبوذين المحبطين الشروع في مهمة خطيرة ستجبرهم على مواجهة أظلم زوايا ماضيهم.', null, '["ثاندربولتس*", "شانغ تشي وأسطورة الحلقات العشر", "إنقاذ المجند ريان", "على بعد خمسة أقدام"]'::jsonb, 0, 986056, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-10', 'poster', 'الفيلم ده اسمه إيه؟', '/SImOPMuE5fIbEziSd35VyUfHus.jpg', '["كوكو", "العرّاب: الجزء الثاني", "قلب الوحش", "كثيب"]'::jsonb, 0, 354912, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-11', 'year', '«القناص» أول ما اتعرض كان سنة كام؟', null, '["2017", "2010", "2004", "2011"]'::jsonb, 3, 46298, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-12', 'poster', 'المسلسل ده اسمه إيه؟', '/58OYfGhS2Qvvx1iU4LvPR51rZPp.jpg', '["هجوم العمالقة", "مغامرات جوجو العجيبة", "السلك", "خلف حائط الحديقة"]'::jsonb, 1, 45790, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-13', 'overview', 'من القصة دي، العمل اسمه إيه؟

يتناول المسلسل في إطار كوميدي يوميات العمل المستمر في إحدى الشركات المتخصصة في الورق، والعلاقات التي تجمع بين موظفي الشركة أجمعين، وعلاقتهم بالمدير غريب الأطوار مايكل سكوت.', null, '["هاوس", "ريتشر", "المكتب", "الهروب من السجن"]'::jsonb, 2, 2316, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-14', 'poster', 'الفيلم ده اسمه إيه؟', '/4sNhrboN0uohCagbqds8NQ9d9r.jpg', '["معجزة في الزنزانة ٧", "القط ذو الحذاء: الأمنية الأخيرة", "حدث ذات مرة في الغرب", "الغرفة الخلفية"]'::jsonb, 3, 1083381, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-15', 'year', '«الروبوت البري» نزل سنة كام؟', null, '["2024", "2027", "2019", "2021"]'::jsonb, 0, 1184918, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-16', 'poster', 'المسلسل ده اسمه إيه؟', '/u5jkdUFMGI2CG4kz1wjbA6Wiilr.jpg', '["الموتى السائرون", "إينوياشا", "أكاديمية بطلي", "القائمة السوداء"]'::jsonb, 0, 1402, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-17', 'overview', 'من القصة دي، العمل اسمه إيه؟

تحكي القصة عن فتى صغيرٍ تراوده الشكوك حول وجود سانتا كلوز، في عشية عيد الميلاد يجد البطل الصغير نفسه دون مقدمات على متن قطارٍ سحري متجه إلى القطب الشمالي حيث منزل سانتا كلوز. خلال تلك الرحلة المثيرة، يواجه الفتى الكثير من المفاجآت ويخوض…', null, '["القطار القطبي السريع", "سبايدرمان في بُعد العنكبوت", "قائمة شندلر", "حافة الظل"]'::jsonb, 0, 5255, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-18', 'poster', 'الفيلم ده اسمه إيه؟', '/z2yFF5Zh86tZAzlcZ4Y0jBUQDRe.jpg', '["مايكل", "قاتل الشياطين: قلعة اللانهاية – الفصل الأول: عودة أكازا", "الشقة", "الخلاص من شاوشانك"]'::jsonb, 0, 936075, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-19', 'year', '«الطيب والشرير والقبيح» نزل سنة كام؟', null, '["1966", "1957", "1954", "1963"]'::jsonb, 0, 429, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-20', 'poster', 'المسلسل ده اسمه إيه؟', '/lMqqaErxkHLpRoR2byygKhpvCLp.jpg', '["رجل المنشار", "شيكاغو فاير", "جرافيتي فولز", "أصدقاء"]'::jsonb, 3, 1668, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-21', 'poster', 'الفيلم ده اسمه إيه؟', '/sxSvb0bb5MonuwiT21gxTcrrOL0.jpg', '["صمت الحملان", "حكاية لعبة", "الماتريكس", "ديدبول"]'::jsonb, 3, 293660, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-22', 'poster', 'الفيلم ده اسمه إيه؟', '/d2HnL98pzqOKpfEmVtBYN1NgMKk.jpg', '["الخطاة", "جزيرة شاتر", "حدث ذات مرة في الغرب", "قائمة شندلر"]'::jsonb, 1, 11324, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-23', 'year', '«سبايدرمان في بُعد العنكبوت» نزل سنة كام؟', null, '["2021", "2006", "2011", "2018"]'::jsonb, 3, 324857, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-24', 'poster', 'المسلسل ده اسمه إيه؟', '/klL4yhwiU8aF4AuF5dCfJA9sRnS.jpg', '["وقح", "ساوث بارك", "مذكرة الموت", "عائلة عصرية"]'::jsonb, 3, 1421, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-25', 'overview', 'من القصة دي، العمل اسمه إيه؟

في فرنسا التي احتلها النازيون خلال الحرب العالمية الثانية ، تم اختيار مجموعة من الجنود الأمريكيين اليهود المعروفين باسم "الباستردز" على وجه التحديد لنشر الخوف في جميع أنحاء الرايخ الثالث عن طريق المضاربة وقتل النازيين بوحشية. سرعان ما…', null, '["آيرون مان", "سبايدرمان في بُعد العنكبوت", "المنبوذون", "أوغاد مجهولون"]'::jsonb, 3, 16869, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-26', 'poster', 'الفيلم ده اسمه إيه؟', '/1An4KVbAJAYOcroStdZmIl6MoxY.jpg', '["الساموراي السبعة", "الجرينش", "بين النجوم", "المنتقمون: عهد الترون"]'::jsonb, 0, 346, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-27', 'year', '«سيد الخواتم: البرجان» نزل سنة كام؟', null, '["2000", "2002", "1990", "2005"]'::jsonb, 1, 121, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-28', 'poster', 'الفيلم ده اسمه إيه؟', '/aDQ9lv1eNAlnX0e1iW8WGFks0Av.jpg', '["صاحب القلب الشجاع سيحوز على العروسة", "هاري بوتر والأمير الهجين", "ماكس المجنون طريق الغضب", "المنتقمون: عهد الترون"]'::jsonb, 3, 99861, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-29', 'overview', 'من القصة دي، العمل اسمه إيه؟

بينما كان يقضي وقتًا بسبب الجنون في مستشفى للأمراض العقلية التابعة للدولة ، يلهم راندل باتريك مكمورفي ، المحرض على الجماهير العنيد ، زملائه المرضى على التمرد على الحكم الاستبدادي للممرضة الرئيسية ، ميلدريد راتشد.', null, '["صمت الحملان", "أحدهم طار فوق عش الوقواق", "الرجل العنكبوت: العودة للوطن", "أوبنهايمر"]'::jsonb, 1, 510, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-30', 'poster', 'المسلسل ده اسمه إيه؟', '/pKf7GfJcuU4ypEUjGnts2D83oqL.jpg', '["دكتور ستون", "رجل المنشار", "ناروتو", "المنيع"]'::jsonb, 3, 95557, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-03-31', 'year', '«يوم الإفصاح» نزل سنة كام؟', null, '["2028", "2029", "2026", "2023"]'::jsonb, 2, 1275779, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-01', 'poster', 'الفيلم ده اسمه إيه؟', '/qAfOKolnPqKcSrtNLQxUhbDVHwW.jpg', '["ذا باتمان", "فورست غامب", "يوم الإفصاح", "سبعة"]'::jsonb, 1, 13, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-02', 'overview', 'من القصة دي، العمل اسمه إيه؟

تدور القصة في عالم السحرة وبطلها هو فتى يطمح أن يكون الأفضل في هذا المجال ولكنه يفتقر للقدرة. يحصل في يوم من الأيام على كتاب تعويذات ليحصنه من التعاويذ السحرية.', null, '["المبتدئ", "بلاك كلوفر", "العفريت", "جرافيتي فولز"]'::jsonb, 1, 73223, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-03', 'poster', 'الفيلم ده اسمه إيه؟', '/yLglTwyFOUZt5fNKm0PWL1PK5gm.jpg', '["ماكس المجنون طريق الغضب", "الرجل العنكبوت: العودة للوطن", "مشروع هيل ماري", "اسمك"]'::jsonb, 3, 372058, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-04', 'year', '«ريك ومورتي» أول ما اتعرض كان سنة كام؟', null, '["2012", "2013", "2019", "2014"]'::jsonb, 1, 60625, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-05', 'poster', 'الفيلم ده اسمه إيه؟', '/dPQDQjMyhleSuHZNyln4qLAaa5O.jpg', '["المنتقمون", "دكتور سترينج في جنون الأكوان المتعددة", "الرجل العنكبوت", "النافذة الخلفية"]'::jsonb, 1, 453395, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-06', 'poster', 'الفيلم ده اسمه إيه؟', '/vfTPgrupVi7eJFd4v1BYuNNsoQ6.jpg', '["قلعة هاول المتحركة", "كيف الغرينش سرق عيد الميلاد", "ثاندربولتس*", "الرجل العنكبوت"]'::jsonb, 1, 8871, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-07', 'poster', 'الفيلم ده اسمه إيه؟', '/pbwpPj45MqdItpPcUjFSuu9pV3Z.jpg', '["ماكس المجنون طريق الغضب", "أحدهم طار فوق عش الوقواق", "١٢ رجلاً غاضباً", "ذات مرةٍ في أمريكا"]'::jsonb, 2, 389, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-08', 'year', '«فضائي» نزل سنة كام؟', null, '["1979", "1982", "1978", "1974"]'::jsonb, 0, 348, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-09', 'poster', 'الفيلم ده اسمه إيه؟', '/sOfUbzu6OUL5cscGODPdpHn9C1g.jpg', '["معجزة في الزنزانة ٧", "هوس", "ذا بانشر: مهمة واحدة أخيرة", "الرجل العنكبوت: لا طريق للوطن"]'::jsonb, 0, 637920, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-10', 'poster', 'المسلسل ده اسمه إيه؟', '/ta75MLN3LkcNJxzFZNqSNZkOdnV.jpg', '["عظام", "سولو ليفلينغ", "الوسيط الروحي", "البدائي"]'::jsonb, 3, 89456, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-11', 'poster', 'الفيلم ده اسمه إيه؟', '/c61m0gG3D2zlsqhh4NnaVb9EymE.jpg', '["العرّاب: الجزء الثاني", "حكاية لعبة ٥", "طفيلي", "الكتاب الأخضر"]'::jsonb, 2, 496243, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-12', 'year', '«هاري بوتر وحجرة الأسرار» نزل سنة كام؟', null, '["2002", "2003", "2001", "1997"]'::jsonb, 0, 672, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-13', 'poster', 'المسلسل ده اسمه إيه؟', '/cRTEP5vGQn6ETKcIyYv2U3QPSeH.jpg', '["منزل البوم", "مذكرة الموت", "أكاديمية بطلي", "السهم"]'::jsonb, 3, 1412, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-14', 'overview', 'من القصة دي، العمل اسمه إيه؟

يصارع المحارب ذو العباءة للتغلب على هواجسه بينما يقاتل الأشرار الأكثر شهرة والأسوأ سمعة في "غوثام"، ومن بينهم "الجوكر" و"بينغوين" و"هارلي كوين".', null, '["ون بيس", "رانما ½", "الموتى السائرون", "باتمان"]'::jsonb, 3, 2098, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-15', 'poster', 'المسلسل ده اسمه إيه؟', '/stl0Ia1p9Y8ZMJlkjDI0YcHlcXi.jpg', '["هايكيو!!", "السلك", "سمولفيل", "خلف حائط الحديقة"]'::jsonb, 3, 61617, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-16', 'year', '«باربي» نزل سنة كام؟', null, '["2023", "2026", "2016", "2031"]'::jsonb, 0, 346698, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-17', 'poster', 'الفيلم ده اسمه إيه؟', '/dnB8WsuU7VAIznRIPJHJHhF1ht0.jpg', '["المنتقمون: الحرب الأبدية", "حرب النجوم : الإمبراطورية تضرب من جديد", "كثيب", "كوكو"]'::jsonb, 2, 438631, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-18', 'overview', 'من القصة دي، العمل اسمه إيه؟

توني سوبرانو زعيم مافيا يعيش في نيوجيرسي ويحاول الموازنة بين حياته الإجرامية المعقدة ومسؤولياته تجاه عائلته وزوجته وأبنائه. ورغم نفوذه وقوته في عالم الجريمة، يعاني توني من ضغوط نفسية تدفعه إلى طلب المساعدة من طبيبة نفسية، فيبدأ بالكشف عن…', null, '["الوسيط الروحي", "آل سوبرانو", "المبتدئ", "إن سي آي أس"]'::jsonb, 1, 1398, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-19', 'poster', 'الفيلم ده اسمه إيه؟', '/uUlBggcbl57uuvDAlMm0Tmuli3N.jpg', '["الخطاة", "قاتل الشياطين: قلعة اللانهاية – الفصل الأول: عودة أكازا", "أفنجرز: ظهور دكتور دووم", "سبايدرمان: عبر عالم العنكبوت"]'::jsonb, 3, 569094, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-20', 'year', '«الماتريكس» نزل سنة كام؟', null, '["1995", "2002", "2001", "1999"]'::jsonb, 3, 603, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-21', 'poster', 'المسلسل ده اسمه إيه؟', '/gO8Fo47KV1opiutRDdBS5jclTQB.jpg', '["دكتور ستون", "آركين", "باتمان", "تشريح غراي"]'::jsonb, 3, 1416, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-22', 'overview', 'من القصة دي، العمل اسمه إيه؟

- شيكاقو فرانك - أب وحيد، فخور بستة أطفال أذكياء، مثقلين، مستقلين، والذين بدونه سيكونون... أفضل حالاً. ينفق المال القليل الذي يملكه في الحانات. لكن الأطفال وجدوا طرقاً اخرى على الرغم من ذلك. قد لا يكونوا مثل أي عائلة تعرفهم، لكنهم لا…', null, '["ون بيس", "وقح", "الخيميائي الفولاذي : الأخوَّة", "ربات بيوت يائسات"]'::jsonb, 1, 34307, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-23', 'poster', 'الفيلم ده اسمه إيه؟', '/cXOItoGg1XMN8qMrec0XjmLxarD.jpg', '["حافة الظل", "في كل جسد حكاية", "أريد أن آكل بنكرياسك", "النافذة الخلفية"]'::jsonb, 2, 504253, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-24', 'year', '«بين النجوم» نزل سنة كام؟', null, '["2015", "2007", "2002", "2014"]'::jsonb, 3, 157336, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-25', 'poster', 'المسلسل ده اسمه إيه؟', '/pTLCakNJsuKnHTQKPcgOUT8wpLr.jpg', '["آركين", "دكستر", "العفريت", "رجل المنشار"]'::jsonb, 0, 94605, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-26', 'overview', 'من القصة دي، العمل اسمه إيه؟

زيارة كوينتين تارانتينو ذات مرة في هوليوود عام 1969 إلى لوس أنجلوس ، حيث يتغير كل شيء ، حيث يشق النجم التلفزيوني ريك دالتون (ليوناردو دي كابريو) وحملته المزدوجة الطويلة كليف بوث (براد بيت) طريقهما حول صناعة بالكاد يتعرفان عليها أي أكثر من…', null, '["كان ياما كان في... هوليوود", "أوغاد مجهولون", "الأميرة مونونوكي", "قائمة شندلر"]'::jsonb, 0, 466272, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-27', 'poster', 'الفيلم ده اسمه إيه؟', '/riB38nhSGVrJxGYv6v3ldetcFta.jpg', '["سبعة", "الطيب والشرير والقبيح", "حافة الظل", "ذا بانشر: مهمة واحدة أخيرة"]'::jsonb, 0, 807, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-28', 'year', '«الخلاص من شاوشانك» نزل سنة كام؟', null, '["2000", "1993", "1994", "1998"]'::jsonb, 2, 278, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-29', 'poster', 'الفيلم ده اسمه إيه؟', '/2G3dQUuoFWPvNxVamp5RvogGv83.jpg', '["حكاية لعبة", "الرجل العنكبوت: لا طريق للوطن", "جمعية الشعراء الأموات", "أفاتار: النار و الرماد"]'::jsonb, 3, 83533, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-04-30', 'overview', 'من القصة دي، العمل اسمه إيه؟

يصل جاك ريتشر، الضابط السابق في الشرطة العسكرية، إلى بلدة مارغريف الصغيرة، لكنه يجد نفسه متورطًا في قضية قتل غامضة بعد وقت قصير من وصوله. يكتشف ريتشر أن الجريمة ليست حادثًا عابرًا، بل جزء من مؤامرة كبيرة تضم رجال أعمال ومسؤولين وشخصيات…', null, '["ريتشر", "قاتل الشياطين", "السلك", "عالم غامبول المدهش"]'::jsonb, 0, 108978, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-01', 'poster', 'الفيلم ده اسمه إيه؟', '/jI3FT6WTcqj5fNAVb9u5q5lfM54.jpg', '["ديدبول", "ذات مرةٍ في أمريكا", "هاري بوتر وجماعة العنقاء", "ذا بانشر: مهمة واحدة أخيرة"]'::jsonb, 1, 311, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-02', 'year', '«قائمة شندلر» نزل سنة كام؟', null, '["1996", "1997", "1991", "1993"]'::jsonb, 3, 424, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-03', 'poster', 'الفيلم ده اسمه إيه؟', '/aLjG4lfp14lkPySCZeAre2Rq5c2.jpg', '["المنتقمون: نهاية اللعبة", "المنبوذون", "هاكسو ريدج", "دروب المجد"]'::jsonb, 3, 975, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-04', 'overview', 'من القصة دي، العمل اسمه إيه؟

قصة مؤثرة لبائع كتب إيطالي من أصول يهودية يعيش في قصته الخيالية الصغيرة. ستتوقف حياته الإبداعية والسعيدة بشكل مفاجئ عندما يتم ترحيل عائلته بأكملها إلى معسكر اعتقال خلال الحرب العالمية الثانية. أثناء حبسه ، يحاول إقناع ابنه بأن الأمر برمته…', null, '["أفاتار: النار و الرماد", "الشاهد للادعاء", "الحياة جميلة", "ذا باتمان"]'::jsonb, 2, 637, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-05', 'poster', 'الفيلم ده اسمه إيه؟', '/sCoh9F6BRsvvkYwFNNlKvIla6sQ.jpg', '["الجرينش", "وحيد في المنزل 2: ضائع في نيويورك", "إنقاذ المجند ريان", "قلباً وقالباً"]'::jsonb, 3, 150540, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-06', 'year', '«حكاية لعبة» نزل سنة كام؟', null, '["2003", "1995", "1996", "1999"]'::jsonb, 1, 862, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-07', 'poster', 'المسلسل ده اسمه إيه؟', '/wb2pg7zNS0u6DFxrWCRFkP555z4.jpg', '["آفاتار: مسخر الهواء الأخير", "إن سي آي أس", "الهروب من السجن", "دكتور هو"]'::jsonb, 0, 246, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-08', 'overview', 'من القصة دي، العمل اسمه إيه؟

ترومان بوربانك هو نجم برنامج ترومان شو ، وهو برنامج تلفزيوني واقعي مدته 24 ساعة في اليوم يبث كل جانب من جوانب حياته دون علمه. كانت حياته بأكملها عبارة عن مسلسل تلفزيوني لا ينتهي للاستهلاك من قبل بقية العالم. وكل شخص يعرفه ، بما في ذلك…', null, '["عرض ترومان", "بداية باتمان", "المنتقمون", "ذا بانشر: مهمة واحدة أخيرة"]'::jsonb, 0, 37165, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-09', 'poster', 'المسلسل ده اسمه إيه؟', '/x9KpblRgPJhGBfKKzqlQvHfSiWO.jpg', '["البدائي", "جرافيتي فولز", "مغامرات جوجو العجيبة", "جرائم في المبنى"]'::jsonb, 3, 107113, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-10', 'year', '«كثيب: القسم الثاني» نزل سنة كام؟', null, '["2024", "2030", "2021", "2012"]'::jsonb, 0, 693134, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-11', 'poster', 'الفيلم ده اسمه إيه؟', '/90s6kuQ8qUHJFrjnCnUCWQXnu1V.jpg', '["الأوديسة", "حافة الظل", "طفيلي", "مشروع هيل ماري"]'::jsonb, 1, 1419406, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-12', 'overview', 'من القصة دي، العمل اسمه إيه؟

تم التعاقد مع توني ليب، الحارس في عام 1962، لقيادة عازف البيانو دون شيرلي في جولة عبر أعماق جنوب الولايات المتحدة في الأيام التي كان فيها الأميركيون الأفارقة مجبرون على إيجاد أماكن وخدمات بديلة بسبب قوانين الفصل تحت خط ماسون-ديكسون,', null, '["الكتاب الأخضر", "جزيرة شاتر", "تعال وانظر", "حرب النجوم"]'::jsonb, 0, 490132, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-13', 'poster', 'المسلسل ده اسمه إيه؟', '/voLbSUAVu1RfZWx0qeTFqVAixIO.jpg', '["آل سيمبسون", "مغامرات جوجو العجيبة", "آفاتار: مسخر الهواء الأخير", "قاتل الشياطين"]'::jsonb, 0, 456, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-14', 'year', '«جمعية الشعراء الأموات» نزل سنة كام؟', null, '["1993", "1982", "1989", "1992"]'::jsonb, 2, 207, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-15', 'poster', 'المسلسل ده اسمه إيه؟', '/a3GlsRvZx7i1a77IVMxuvR7TZj0.jpg', '["أكاديمية بطلي", "إينوياشا", "إميلي في باريس", "تشريح غراي"]'::jsonb, 0, 65930, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-16', 'overview', 'من القصة دي، العمل اسمه إيه؟

المسلسل يصوّر شرلوك هولمز وهو "محققٌ مستشارٌ" يُساعد شرطة ميتروبوليتان، على الأخص المحقق المفتش جريج لستراد (روبرت غريفز) أثناء حلّه للجرائم، يُساعد هولمز زميله في السكن د. جون واطسون الذي عاد من خدمته العسكرية، وعلى الرغم من أن المسلسل…', null, '["ملك تولسا", "آركين", "شرلوك", "عائلة عصرية"]'::jsonb, 2, 19885, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-17', 'poster', 'الفيلم ده اسمه إيه؟', '/bvjEvjhrumkl7FnzR3oopkR5pvx.jpg', '["الأوديسة", "الشقة", "الميل الأخضر", "حرب النجوم : الإمبراطورية تضرب من جديد"]'::jsonb, 0, 1368337, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-18', 'year', '«مشروع هيل ماري» نزل سنة كام؟', null, '["2026", "2014", "2032", "2025"]'::jsonb, 0, 687163, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-19', 'poster', 'الفيلم ده اسمه إيه؟', '/miFcvcpi7L5QVs5o29hlreSPzVi.jpg', '["سبايدرمان: عبر عالم العنكبوت", "قاتل الشياطين: قطار اللانهاية", "الحزن الصامت", "أوبنهايمر"]'::jsonb, 3, 872585, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-20', 'overview', 'من القصة دي، العمل اسمه إيه؟

يبدأ باتمان فى محاربة العدو الجديد (الجوكر) الذي يسعى لنشر الذعر والشر في جوثام، وإثبات أن العيش بدون قواعد أفضل، مما يؤدي لصراع بين الاثنين يشترك فيه المفتش جوردن والمدعى العام هارفي دينت وراشيل صديقة بروس وين.', null, '["المجالد", "سبايدر-مان: يوم جديد", "فارس الظلام", "الأوديسة"]'::jsonb, 2, 155, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-21', 'poster', 'المسلسل ده اسمه إيه؟', '/cL3HzcoWagj2qvrkBHciAehImhs.jpg', '["منزل البوم", "خلف حائط الحديقة", "وقت المغامرة", "بلاك كلوفر"]'::jsonb, 2, 15260, 'tv')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-22', 'year', '«استهلال» نزل سنة كام؟', null, '["2003", "2007", "2010", "2001"]'::jsonb, 2, 27205, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-23', 'poster', 'الفيلم ده اسمه إيه؟', '/a5WD4e0OKof3ZbiazFskYtn5LWf.jpg', '["فارس الظلام", "اسمك", "بليد رانر ٢٠٤٩", "حرّاس المجرّة المجلد ٣"]'::jsonb, 3, 447365, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-24', 'overview', 'من القصة دي، العمل اسمه إيه؟

تروي روز ديويت بوكاتر البالغة من العمر 101 عامًا قصة حياتها على متن تيتانيك ، بعد 84 عامًا. روز شابة تصعد على متن السفينة مع والدتها وخطيبها. في هذه الأثناء ، فاز جاك داوسون وفابريزيو دي روسي بتذاكر درجة ثالثة على متن السفينة. تروي روز…', null, '["تايتانيك", "كان ياما كان في... هوليوود", "ماكس المجنون طريق الغضب", "المدمر 2 يوم القيامة"]'::jsonb, 0, 597, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-25', 'poster', 'الفيلم ده اسمه إيه؟', '/jswRLBRYSEP1B8EgCLEy5OkyxE3.jpg', '["الخطاة", "هاري بوتر ومقدسات الموت الجزء الأول", "أوبنهايمر", "الروبوت البري"]'::jsonb, 1, 12444, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-26', 'year', '«هاري بوتر وسجين أزكابان» نزل سنة كام؟', null, '["2003", "2004", "1995", "2008"]'::jsonb, 1, 673, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-27', 'poster', 'الفيلم ده اسمه إيه؟', '/uEMekS25hwXrCJOZZ3NKMGcAFJo.jpg', '["أوغاد مجهولون", "الأزمنة الحديثة", "آيرون مان", "ذا بانشر: مهمة واحدة أخيرة"]'::jsonb, 1, 3082, 'movie')
on conflict (play_date) do nothing;
insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)
values ('2027-05-28', 'overview', 'من القصة دي، العمل اسمه إيه؟

"ويل هانتينغ" عبقري عنيد من الطبقة العاملة، لكنه يفشل في دروس الحياة. بعد مواجهات متكررة مع القانون، تصبح فرصته الأخيرة بين يدي أستاذ في علم النفس، والذي قد يكون الرجل الوحيد القادر على الوصول إليه ومساعدته.', null, '["المنتقمون: عهد الترون", "سبايدرمان: بعيدًا عن الوطن", "غود ويل هانتينغ", "الخادمة"]'::jsonb, 2, 489, 'movie')
on conflict (play_date) do nothing;
commit;
