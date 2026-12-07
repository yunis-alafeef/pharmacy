import path from 'node:path';
import fs from 'node:fs';
import { createWorkbook, addRtlSheet, addSheetBanner, styleHeaderRow, styleDataRow, setWidths, XL_COLORS } from './lib/excel_styles.mjs';

const wb = createWorkbook();
const USD_FMT = '$#,##0.00';
const USD_INT = '$#,##0';
const YER_FMT = '#,##0';
const PCT_FMT = '0.0%';
const INT_FMT = '#,##0';

// ===========================================================================
// SHEET 1: Assumptions
// ===========================================================================
const wsA = addRtlSheet(wb, 'Assumptions');
addSheetBanner(wsA, 'Sheet 1: الافتراضات الأساسية للمشروع (Assumptions)', 'الخلايا المظللة بالأزرق قابلة للتعديل الفوري وتُحدّث كامل النموذج المالي آلياً. العملة المرجعية: الدولار الأمريكي (USD).', 6);
styleHeaderRow(Object.assign(wsA.getRow(3), { values: ['المجموعة', 'المعامل / البند', 'القيمة المرجعية', 'الوحدة', 'تصنيف البيانات', 'المصدر والتاريخ / ملاحظات'] }), 6);

const assumptionsRows = [
  // Row 4..5: Exchange Rates (Dual Yemen context)
  ['سعر الصرف', 'سعر الصرف — عدن والمحافظات المحررة', 1565, 'YER / USD', 'بيان سوقي موثق', 'سوق الصرف عدن (ديسمبر 2026، نطاق 1,550–1,630، المصدر: aden-tm.net / ydn.news)'],
  ['سعر الصرف', 'سعر الصرف — صنعاء ومناطق التحكم النقدي', 530, 'YER / USD', 'بيان سوقي موثق', 'سوق الصرف صنعاء (ديسمبر 2026، نطاق 520–545، المصدر: aden-tm.net / yementdy.com)'],
  // Row 6..10: Documented Technical Unit Prices
  ['تكاليف تقنية موثقة', 'Google Cloud Vision OCR (بعد 1,000 مجانية)', 0.0015, 'USD / صورة', 'سعر معلن موثق', 'Google Cloud Vision API: $1.50 لكل 1,000 وحدة (تاريخ الوصول: 2026-12-07)'],
  ['تكاليف تقنية موثقة', 'استدلال الذكاء الاصطناعي للمطابقة والمساعد (Flash Tier)', 0.0025, 'USD / استعلام', 'افتراض مبني على موثق', 'تقدير ~1,500 توكن إدخال/إخراج استناداً لتسعير Gemini Flash المعلن'],
  ['تكاليف تقنية موثقة', 'رسالة التحقق النصية SMS OTP إلى اليمن', 0.19, 'USD / رسالة', 'سعر معلن موثق', 'Firebase Phone Auth لليمن $0.19 (Twilio $0.2929) — تاريخ الوصول: 2026-12-07'],
  ['تكاليف تقنية موثقة', 'Cloudflare R2 Storage (صفر رسوم سحب Egress)', 0.015, 'USD / GB-شهر', 'سعر معلن موثق', 'تسعير Cloudflare R2 المعلن $0.015/GB شهرياً (تاريخ الوصول: 2026-12-07)'],
  ['تكاليف تقنية موثقة', 'حصة العمليات المجانية اليومية للمستخدم', 5, 'عملية / يوم', 'قاعدة عمل إلزامية', 'قراءة وصفة أو استعلام مساعد ذكي مجاني يومياً لكل حساب موثق'],
  // Row 11..21: Market & Growth Assumptions (Conservative/Base operational assumptions)
  ['نمو السوق (الشهر 1)', 'عدد المستخدمين المسجلين (الشهر الأول)', 800, 'مستخدم', 'افتراض تقديري', 'إطلاق تجريبي مركز في مدينتين رئيسيتين'],
  ['نمو السوق', 'معدل النمو الشهري الصافي للمستخدمين', 0.16, '% شهرياً', 'افتراض تقديري', 'قابل للتعديل في تحليل الحساسية والسيناريوهات'],
  ['نمو السوق', 'عدد الصيدليات المشتركة (الشهر الأول)', 10, 'صيدلية', 'افتراض تقديري', 'صيدليات المرحلة التجريبية الموثقة'],
  ['نمو السوق', 'إضافة صيدليات جديدة شهرياً', 5, 'صيدلية / شهر', 'افتراض تقديري', 'توسع تدريجي مرتبط بفريق الإدخال الميداني'],
  ['التحويل والتسعير', 'نسبة تحول المستخدمين إلى باقة مدفوعة (Standard)', 0.04, '% من المسجلين', 'افتراض تقديري', 'معدل تحول متحفظ يراعي القدرة الشرائية'],
  ['التحويل والتسعير', 'سعر اشتراك المستخدم الشهري (مقترح قابل للتعديل)', 3.5, 'USD / شهر', 'مقترح قابل للتعديل', 'ليس سعراً نهائياً؛ يُراجع قبل الإطلاق مع تسعير السوق'],
  ['التحويل والتسعير', 'سعر اشتراك الصيدلي الاحترافي الشهري (مقترح)', 9.0, 'USD / شهر', 'مقترح قابل للتعديل', 'يشمل أدوات التداخلات والمطابقة المتقدمة'],
  ['التحويل والتسعير', 'سعر اشتراك الصيدلية الشهري B2B (خريطة + مخزون)', 29.0, 'USD / شهر', 'مقترح قابل للتعديل', 'يشمل الفهرسة 2D، المزامنة دون إنترنت، ولوحة الطلبات'],
  ['المتجر والتوصيل', 'متوسط الطلبات الشهرية لكل صيدلية نشطة', 35, 'طلب / صيدلية', 'افتراض تقديري', 'طلبات OTC والوصفات المعتمدة عبر المنصة'],
  ['المتجر والتوصيل', 'متوسط قيمة الطلب الواحد (AOV)', 14.0, 'USD / طلب', 'افتراض تقديري', 'سلة دوائية وشبه دوائية متوسطة'],
  ['المتجر والتوصيل', 'نسبة عمولة المنصة من قيمة الطلب', 0.07, '% من GMV', 'مقترح قابل للتعديل', 'تُخصم من الصيدلية عند تسوية الطلب'],
  ['المتجر والتوصيل', 'رسوم التوصيل المحصلة لكل طلب', 1.5, 'USD / طلب', 'افتراض تقديري', 'تعكس متوسط التوصيل الحضري قصير المدى'],
  ['المتجر والتوصيل', 'تكلفة المندوب المدفوعة لكل طلب توصيل', 1.2, 'USD / طلب', 'افتراض تقديري', 'هامش تغطية 0.30$ للمنصة أو تعادل حسب المسافة'],
  ['الاستشارات والدفع', 'عمولة المنصة على الاستشارة الطبية (بعد الترخيص)', 0.15, '% من رسوم الكشف', 'مقترح قابل للتعديل', 'يُفعل في المرحلة 6 بعد استيفاء قرار 71/2025'],
  ['الاستشارات والدفع', 'متوسط رسوم الاستشارة الطبية الواحدة', 8.0, 'USD / استشارة', 'افتراض تقديري', 'استشارة نصية أو مرئية مع طبيب مرخص'],
  ['الاستشارات والدفع', 'عدد الاستشارات المدفوعة شهرياً (بعد التفعيل)', 60, 'استشارة / شهر', 'افتراض تقديري', 'تُفعل لاحقاً ولا يُبنى عليها جدوى MVP'],
  ['عمولات الدفع', 'متوسط عمولة بوابات الدفع والمحافظ الإلكترونية', 0.02, '% من المدفوع إلكترونياً', 'افتراض تقديري', 'على الطلبات المدفوعة عبر المحافظ (يُفترض 35% إلكتروني و65% COD)'],
  ['عمولات الدفع', 'نسبة الطلبات المدفوعة إلكترونياً (غير COD)', 0.35, '% من الطلبات', 'افتراض تقديري', 'الغالبية في السوق اليمني الدفع عند الاستلام COD'],
  ['الاستخدام اليومي', 'متوسط عمليات OCR/AI لكل مستخدم مجاني نشط شهرياً', 4, 'عملية / شهر', 'افتراض تقديري', 'ضمن سقف 5 عمليات يومياً وبمعدل نشاط واقعي'],
  ['الاستخدام اليومي', 'متوسط عمليات OCR/AI لكل مشترك مدفوع شهرياً', 25, 'عملية / شهر', 'افتراض تقديري', 'استخدام مكثف لقراءة الوصفات والمساعد الصحي'],
  ['الاستخدام اليومي', 'متوسط رسائل OTP لكل مستخدم جديد أو جلسة حساسة', 1.5, 'رسالة / مستخدم جديد', 'افتراض تقديري', 'تحقق التسجيل واستعادة الحساب فقط لتقليص التكلفة'],
  ['الاقتصاد الوحدوي', 'نسبة الفقد/الإلغاء الشهري للاشتراكات (Churn)', 0.06, '% شهرياً', 'افتراض تقديري', 'متوسط عمر المشترك = 1 / Churn ≈ 16.7 شهراً'],
];

assumptionsRows.forEach((row, idx) => {
  const rNum = 4 + idx;
  const r = wsA.getRow(rNum);
  r.values = row;
  styleDataRow(r, 6, idx % 2 === 1, { centerCols: [3, 4, 5], boldCols: [2], inputCols: [3], height: 24 });
  const valCell = r.getCell(3);
  if (row[3].includes('%')) valCell.numFmt = PCT_FMT;
  else if (row[3].startsWith('USD')) valCell.numFmt = row[2] < 1 ? '$#,##0.0000' : USD_FMT;
  else valCell.numFmt = INT_FMT;
});
setWidths(wsA, [22, 42, 16, 18, 20, 48]);

// ===========================================================================
// SHEET 3: Development Cost (Created early so Initial Costs & ROI can reference it safely)
// ===========================================================================
const wsDev = addRtlSheet(wb, 'Development Cost', XL_COLORS.warnText);
addSheetBanner(wsDev, 'Sheet 3: تكلفة تطوير النظام البرمجي (Development Cost)', 'تنبيه إلزامي: تُترك خانة قيمة تكلفة التطوير فارغة تماماً ليتم إدخالها لاحقاً بعد استلام عروض الشركات البرمجية.', 4);
styleHeaderRow(Object.assign(wsDev.getRow(3), { values: ['البند', 'الحالة التعاقدية', 'التكلفة بالدولار (USD)', 'ملاحظات الحوكمة'] }), 4);

const devRow = wsDev.getRow(4);
devRow.getCell(1).value = 'تكلفة تطوير النظام (البرمجة، التصميم، الاختبار التقني)';
devRow.getCell(2).value = '[تُحدد لاحقاً بواسطة الجهة المنفذة]';
devRow.getCell(3).value = null; // STRICTLY BLANK AS INSTRUCTED
devRow.getCell(3).numFmt = USD_FMT;
devRow.getCell(4).value = 'اترك الخلية C4 فارغة حتى التعاقد. لن تفرض المعادلات أي قيمة افتراضية لها.';
styleDataRow(devRow, 4, false, { centerCols: [2, 3], boldCols: [1, 2], inputCols: [3], height: 32 });

const devNote = wsDev.getRow(6);
devNote.getCell(1).value = 'حالة الإدخال الحالية:';
devNote.getCell(2).value = { formula: 'IF(ISBLANK(C4),"فارغة — بانتظار تسعيرة الجهة المنفذة","تم إدخال التكلفة: "&TEXT(C4,"$#,##0"))' };
wsDev.mergeCells(6, 2, 6, 4);
styleDataRow(devNote, 4, true, { bold: true, fill: XL_COLORS.warnBg });
setWidths(wsDev, [40, 32, 22, 48]);

// ===========================================================================
// SHEET 2: Initial Costs
// ===========================================================================
const wsInit = addRtlSheet(wb, 'Initial Costs');
addSheetBanner(wsInit, 'Sheet 2: تكاليف التأسيس الرأسمالية (Initial / CAPEX Costs)', 'تشمل التأسيس القانوني والتجهيزات والبنية التحتية الأولية، مفصولة كلياً عن تكلفة التطوير البرمجي.', 7);
styleHeaderRow(Object.assign(wsInit.getRow(3), { values: ['الرمز', 'بند التأسيس', 'التكلفة التقديرية (USD)', 'المعادل بالريال (عدن)', 'المعادل بالريال (صنعاء)', 'تصنيف البيان', 'التفاصيل والاعتماديات'] }), 7);

const initItems = [
  ['CAP-01', 'تكاليف التراخيص والتسجيل التجاري والصحي الأولي', 2500, 'افتراض تقديري', 'سجل تجاري، رسوم ملف ترخيص المنصة، مراجعة وزارة الصحة والهيئة'],
  ['CAP-02', 'تكاليف الاستشارات القانونية وصياغة العقود والسياسات', 2000, 'افتراض تقديري', 'رأي قانوني حول قرار 71/2025، عقود الصيدليات، سياسة الخصوصية'],
  ['CAP-03', 'تكاليف التجهيزات المكتبية ومقر الإدارة المحدود', 3500, 'افتراض تقديري', 'تجهيز مكتب صغير لفريق الإدارة والدعم ومراجعة البيانات'],
  ['CAP-04', 'تكاليف الأجهزة (حواسيب مراجعة، ماسحات باركود، هواتف اختبار)', 4000, 'افتراض تقديري', '4 محطات عمل + أجهزة اختبار ميدانية للصيدليات'],
  ['CAP-05', 'إعداد البنية التحتية والأنظمة الخارجية (نطاقات، SSL، حسابات سحابية)', 800, 'تقدير تقني', 'إعداد بيئات التشغيل والاختبار وبوابة الرسائل والنسخ الاحتياطي'],
  ['CAP-06', 'تجهيز وتنقيح قاعدة البيانات الدوائية الأولية (Data Curation)', 2500, 'افتراض تقديري', 'مواءمة قوائم الهيئة العليا للأدوية مع RxNorm وربط الباركود'],
  ['CAP-07', 'تكاليف الإطلاق والتسويق الأولي وحملات استقطاب الصيدليات', 4500, 'افتراض تقديري', 'مطبوعات تعريفية، زيارات ميدانية، حملات رقمية، وأكواد ترويجية'],
];

initItems.forEach((it, idx) => {
  const rn = 4 + idx;
  const r = wsInit.getRow(rn);
  r.getCell(1).value = it[0];
  r.getCell(2).value = it[1];
  r.getCell(3).value = it[2];
  r.getCell(3).numFmt = USD_FMT;
  r.getCell(4).value = { formula: `C${rn}*Assumptions!$C$4` };
  r.getCell(4).numFmt = YER_FMT;
  r.getCell(5).value = { formula: `C${rn}*Assumptions!$C$5` };
  r.getCell(5).numFmt = YER_FMT;
  r.getCell(6).value = it[3];
  r.getCell(7).value = it[4];
  styleDataRow(r, 7, idx % 2 === 1, { centerCols: [1, 6], boldCols: [1], inputCols: [3], height: 25 });
});

const subInitRow = wsInit.getRow(11);
subInitRow.getCell(1).value = 'SUB-CAP';
subInitRow.getCell(2).value = 'إجمالي تكاليف التأسيس (باستثناء تكلفة التطوير البرمجي)';
subInitRow.getCell(3).value = { formula: 'SUM(C4:C10)' };
subInitRow.getCell(3).numFmt = USD_FMT;
subInitRow.getCell(4).value = { formula: 'SUM(D4:D10)' };
subInitRow.getCell(4).numFmt = YER_FMT;
subInitRow.getCell(5).value = { formula: 'SUM(E4:E10)' };
subInitRow.getCell(5).numFmt = YER_FMT;
subInitRow.getCell(6).value = 'محسوب تلقائياً';
subInitRow.getCell(7).value = 'لا يشمل تكلفة تطوير النظام البرمجي';
styleDataRow(subInitRow, 7, false, { bold: true, fill: XL_COLORS.tint, centerCols: [1, 6] });

const devLinkRow = wsInit.getRow(12);
devLinkRow.getCell(1).value = 'CAP-DEV';
devLinkRow.getCell(2).value = 'تكلفة تطوير النظام (مرتبطة بورقة Development Cost)';
devLinkRow.getCell(3).value = { formula: `IF(ISBLANK('Development Cost'!C4),"[تُحدد لاحقاً بواسطة الجهة المنفذة]",'Development Cost'!C4)` };
devLinkRow.getCell(3).numFmt = USD_FMT;
devLinkRow.getCell(4).value = { formula: `IF(ISBLANK('Development Cost'!C4),"—",'Development Cost'!C4*Assumptions!$C$4)` };
devLinkRow.getCell(4).numFmt = YER_FMT;
devLinkRow.getCell(5).value = { formula: `IF(ISBLANK('Development Cost'!C4),"—",'Development Cost'!C4*Assumptions!$C$5)` };
devLinkRow.getCell(5).numFmt = YER_FMT;
devLinkRow.getCell(6).value = 'خانة مفتوحة';
devLinkRow.getCell(7).value = 'تبقى فارغة إلى حين إدخال قيمة العرض المعتمد في Sheet 3';
styleDataRow(devLinkRow, 7, false, { bold: true, fill: XL_COLORS.warnBg, centerCols: [1, 3, 4, 5, 6] });

const totInitRow = wsInit.getRow(13);
totInitRow.getCell(1).value = 'TOT-CAP';
totInitRow.getCell(2).value = 'إجمالي رأس المال التأسيسي الشامل للتطوير (عند إدخاله)';
totInitRow.getCell(3).value = { formula: `IF(ISBLANK('Development Cost'!C4),C11&" + [تكلفة التطوير لاحقاً]",C11+'Development Cost'!C4)` };
totInitRow.getCell(3).numFmt = USD_FMT;
totInitRow.getCell(4).value = { formula: `IF(ISBLANK('Development Cost'!C4),"بانتظار تكلفة التطوير",C13*Assumptions!$C$4)` };
totInitRow.getCell(4).numFmt = YER_FMT;
totInitRow.getCell(5).value = { formula: `IF(ISBLANK('Development Cost'!C4),"بانتظار تكلفة التطوير",C13*Assumptions!$C$5)` };
totInitRow.getCell(5).numFmt = YER_FMT;
totInitRow.getCell(6).value = 'إجمالي ديناميكي';
totInitRow.getCell(7).value = 'يتحدث تلقائياً فور إدخال قيمة C4 في ورقة Development Cost';
styleDataRow(totInitRow, 7, false, { bold: true, fill: XL_COLORS.tint, centerCols: [1, 6] });

setWidths(wsInit, [11, 38, 22, 20, 20, 18, 44]);

// ===========================================================================
// SHEET 4: Monthly OPEX (All 22 items required by prompt!)
// ===========================================================================
const wsOpex = addRtlSheet(wb, 'Monthly OPEX');
addSheetBanner(wsOpex, 'Sheet 4: التكاليف التشغيلية الشهرية (Monthly OPEX — 22 بنداً)', 'تمثيل متوسط التشغيل الشهري في السنة الأولى (قابلة للتعديل والربط التلقائي بالاستهلاك والطلبات).', 10);
styleHeaderRow(Object.assign(wsOpex.getRow(3), { values: ['الرمز', 'بند التكلفة', 'وحدة القياس', 'الطبيعة', 'الكمية / المحرك الشهري', 'تكلفة الوحدة (USD)', 'التكلفة الشهرية (USD)', 'التكلفة السنوية (USD)', 'المعادل عدن (YER)', 'العوامل المؤثرة والمصدر'] }), 10);

// Note: We'll compute baseline monthly operational drivers cleanly and allow direct overrides
const opexItems = [
  ['OPX-01', 'استضافة الخوادم (VPS / App Cluster)', 'خادم شهرياً', 'ثابتة', 2, 48, 'DigitalOcean 8GB/4vCPU ($48/شهر موثق) × عقدتين للتوفر'],
  ['OPX-02', 'قواعد البيانات المدارة (PostgreSQL + Replica)', 'عقدة شهرياً', 'ثابتة', 1, 60, 'حجم البيانات والفهارس البحثية والنسخ المتماثل'],
  ['OPX-03', 'تخزين الصور والملفات (Cloudflare R2)', 'جيجابايت (GB)', 'متغيرة', 200, { formula: 'Assumptions!$C$9' }, 'حجم صور الوصفات والمنتجات ($0.015/GB موثق، صفر egress)'],
  ['OPX-04', 'خدمات استخراج النصوص (OCR)', '1,000 صورة', 'متغيرة', { formula: "'AI Usage Costs'!C17/1000" }, 1.5, 'Google Cloud Vision $1.50/1000 صورة (بعد 1,000 مجانية)'],
  ['OPX-05', 'استهلاك نماذج الذكاء الاصطناعي (AI Tokens)', 'استعلام ذكي', 'متغيرة', { formula: "'AI Usage Costs'!D17" }, { formula: 'Assumptions!$C$7' }, 'عدد المستخدمين النشطين وحصة 5 عمليات يومياً'],
  ['OPX-06', 'واجهات API الخارجية (بيانات/تحديثات)', 'اشتراك شهري', 'شبه ثابتة', 1, 50, 'openFDA/RxNorm/DailyMed مجانية؛ مخصص لبوابات مساعدة'],
  ['OPX-07', 'الرسائل النصية (SMS OTP)', 'رسالة SMS', 'متغيرة', { formula: "'AI Usage Costs'!E17" }, { formula: 'Assumptions!$C$8' }, 'Firebase Auth $0.19/SMS لليمن (موثق) × عدد التسجيلات'],
  ['OPX-08', 'الإشعارات الفورية (Push Notifications)', 'خدمة شهرية', 'ثابتة', 1, 15, 'FCM مجاني؛ التكلفة للبريد الإلكتروني التنبيهي والنسخ البديل'],
  ['OPX-09', 'خدمات الخرائط وتحديد المواقع (Maps API)', 'باقة شهرياً', 'متغيرة', 1, 45, 'تحديد مواقع الصيدليات وحساب المسافة (بعد الرصيد المجاني)'],
  ['OPX-10', 'خدمات الدفع الإلكتروني (رسوم بوابة ثابتة)', 'اشتراك بوابة', 'ثابتة', 1, 35, 'رسوم الربط والصيانة الشهرية لمزود الدفع/المحافظ'],
  ['OPX-11', 'النسخ الاحتياطي المشفر خارج الموقع', 'باقة شهرياً', 'ثابتة', 1, 35, 'حجم القاعدة اليومي + سجل WAL والاستبقاء لـ 30 يوماً'],
  ['OPX-12', 'المراقبة والأمان والجدار الناري (WAF/APM)', 'باقة شهرياً', 'ثابتة', 1, 40, 'Cloudflare Pro + مراقبة السجلات والتنبيهات'],
  ['OPX-13', 'الصيانة البرمجية والدعم التقني المستمر', 'عقد شهري', 'ثابتة', 1, 900, 'تحديثات أمنية، إصلاح أعطال، توافق أنظمة التشغيل (افتراض)'],
  ['OPX-14', 'فريق الإدارة والتشغيل الأساسي', 'راتب / مخصص', 'ثابتة', 2, 700, 'مدير تشغيل + منسق صيدليات (افتراض تقديري للسوق المحلي)'],
  ['OPX-15', 'موظفو خدمة العملاء والدعم', 'موظف', 'شبه ثابتة', 2, 300, 'تغطية نوبتين لحل مشكلات الطلبات والعملاء (افتراض)'],
  ['OPX-16', 'الصيادلة المراجعون والمراقبون الدوائيون', 'صيدلي مراجع', 'شبه متغيرة', 2, 450, 'مراجعة جودة البيانات الدوائية والإشراف على الوصفات (افتراض)'],
  ['OPX-17', 'الأطباء (مستحقات إشراف أو استشارات)', 'ساعة / باقة', 'متغيرة', 1, 0, 'في نموذج الوساطة يحصل الطبيب على 85% من رسوم الاستشارة مباشرة'],
  ['OPX-18', 'التسويق والإعلانات الرقمية والميدانية', 'ميزانية شهرية', 'متغيرة', 1, 600, 'تكلفة اكتساب العملاء CAC وجذب الصيدليات (افتراض)'],
  ['OPX-19', 'تكاليف التشغيل والتوصيل (مستحقات المناديب)', 'طلب توصيل', 'متغيرة', { formula: "'Orders Forecast'!D17" }, { formula: 'Assumptions!$C$23' }, 'يرتبط طردياً بعدد الطلبات المسلمة'],
  ['OPX-20', 'عمولات الدفع الإلكتروني على المبيعات', 'قيمة إلكترونية USD', 'متغيرة', { formula: "'Orders Forecast'!F17*Assumptions!$C$28" }, { formula: 'Assumptions!$C$27' }, '2% × المبيعات المدفوعة بالمحافظ الإلكترونية'],
  ['OPX-21', 'الاتصالات والإنترنت والطاقة للمكتب', 'فاتورة شهرية', 'ثابتة', 1, 180, 'إنترنت ألياف/تجاري + طاقة بديلة للمقر (افتراض)'],
  ['OPX-22', 'المصاريف الإدارية والمحاسبية والقانونية', 'مخصص شهري', 'ثابتة', 1, 250, 'محاسبة، ضرائب، استشارات جارية، مستلزمات (افتراض)'],
];

opexItems.forEach((it, idx) => {
  const rn = 4 + idx;
  const r = wsOpex.getRow(rn);
  r.getCell(1).value = it[0];
  r.getCell(2).value = it[1];
  r.getCell(3).value = it[2];
  r.getCell(4).value = it[3];
  r.getCell(5).value = it[4];
  r.getCell(5).numFmt = '#,##0.0';
  r.getCell(6).value = it[5];
  r.getCell(6).numFmt = '$#,##0.000';
  r.getCell(7).value = { formula: `E${rn}*F${rn}` };
  r.getCell(7).numFmt = USD_FMT;
  r.getCell(8).value = { formula: `G${rn}*12` };
  r.getCell(8).numFmt = USD_FMT;
  r.getCell(9).value = { formula: `G${rn}*Assumptions!$C$4` };
  r.getCell(9).numFmt = YER_FMT;
  r.getCell(10).value = it[6];
  const isFormulaQty = typeof it[4] === 'object';
  const isFormulaUnit = typeof it[5] === 'object';
  styleDataRow(r, 10, idx % 2 === 1, {
    centerCols: [1, 3, 4],
    boldCols: [1],
    inputCols: [...(isFormulaQty ? [] : [5]), ...(isFormulaUnit ? [] : [6])],
    height: 25,
  });
});

const opexTot = wsOpex.getRow(26);
opexTot.getCell(1).value = 'TOT-OPEX';
opexTot.getCell(2).value = 'إجمالي التكاليف التشغيلية (المتوسط الشهري / السنوي)';
opexTot.getCell(4).value = 'ثابت + متغير';
opexTot.getCell(7).value = { formula: 'SUM(G4:G25)' };
opexTot.getCell(7).numFmt = USD_FMT;
opexTot.getCell(8).value = { formula: 'SUM(H4:H25)' };
opexTot.getCell(8).numFmt = USD_FMT;
opexTot.getCell(9).value = { formula: 'SUM(I4:I25)' };
opexTot.getCell(9).numFmt = YER_FMT;
opexTot.getCell(10).value = 'يشمل جميع البنود الـ 22 بما فيها المتغيرة المرتبطة بالطلبات والـ AI';
styleDataRow(opexTot, 10, false, { bold: true, fill: XL_COLORS.tint, centerCols: [1, 4] });

const opexFix = wsOpex.getRow(27);
opexFix.getCell(1).value = 'FIX-OPEX';
opexFix.getCell(2).value = 'التكاليف الثابتة وشبه الثابتة فقط (أساس نقطة التعادل)';
opexFix.getCell(7).value = { formula: 'SUMIF(D4:D25,"ثابتة",G4:G25)+SUMIF(D4:D25,"شبه ثابتة",G4:G25)' };
opexFix.getCell(7).numFmt = USD_FMT;
opexFix.getCell(8).value = { formula: 'G27*12' };
opexFix.getCell(8).numFmt = USD_FMT;
opexFix.getCell(9).value = { formula: 'G27*Assumptions!$C$4' };
opexFix.getCell(9).numFmt = YER_FMT;
styleDataRow(opexFix, 10, false, { bold: true, fill: XL_COLORS.tintAlt, centerCols: [1] });
setWidths(wsOpex, [11, 34, 15, 13, 16, 15, 16, 16, 18, 42]);

// ===========================================================================
// SHEET 7: Subscription Forecast (M01..M12)
// ===========================================================================
const wsSub = addRtlSheet(wb, 'Subscription Forecast');
addSheetBanner(wsSub, 'Sheet 7: توقعات المستخدمين والاشتراكات (12 شهراً)', 'نمو المستخدمين، المشتركين المدفوعين (أفراد وصيادلة)، ومعدلات التحويل والإيراد المتكرر (MRR).', 10);
styleHeaderRow(Object.assign(wsSub.getRow(3), { values: ['الشهر', 'إجمالي المستخدمين', 'المستخدمون الجدد', 'مشتركو الباقة الأساسية', 'الصيادلة المحترفون', 'إيراد اشتراكات الأفراد (USD)', 'إيراد الصيادلة (USD)', 'إجمالي MRR الاشتراكات (USD)', 'المعادل عدن (YER)', 'المعادل صنعاء (YER)'] }), 10);

for (let m = 1; m <= 12; m++) {
  const rn = 3 + m;
  const r = wsSub.getRow(rn);
  r.getCell(1).value = `الشهر ${m}`;
  r.getCell(2).value = m === 1 ? { formula: 'Assumptions!$C$11' } : { formula: `ROUND(B${rn - 1}*(1+Assumptions!$C$12),0)` };
  r.getCell(3).value = m === 1 ? { formula: `B${rn}` } : { formula: `MAX(0,B${rn}-B${rn - 1})` };
  r.getCell(4).value = { formula: `ROUND(B${rn}*Assumptions!$C$15,0)` };
  r.getCell(5).value = { formula: `ROUND(B${rn}*0.015,0)` };
  r.getCell(6).value = { formula: `D${rn}*Assumptions!$C$16` };
  r.getCell(7).value = { formula: `E${rn}*Assumptions!$C$17` };
  r.getCell(8).value = { formula: `F${rn}+G${rn}` };
  r.getCell(9).value = { formula: `H${rn}*Assumptions!$C$4` };
  r.getCell(10).value = { formula: `H${rn}*Assumptions!$C$5` };
  styleDataRow(r, 10, m % 2 === 0, { centerCols: [1], boldCols: [1] });
  [2, 3, 4, 5].forEach(c => r.getCell(c).numFmt = INT_FMT);
  [6, 7, 8].forEach(c => r.getCell(c).numFmt = USD_FMT);
  [9, 10].forEach(c => r.getCell(c).numFmt = YER_FMT);
}
const subSum = wsSub.getRow(16);
subSum.getCell(1).value = 'إجمالي السنة 1';
subSum.getCell(2).value = { formula: 'B15' };
subSum.getCell(3).value = { formula: 'SUM(C4:C15)' };
subSum.getCell(4).value = { formula: 'D15' };
subSum.getCell(5).value = { formula: 'E15' };
subSum.getCell(6).value = { formula: 'SUM(F4:F15)' };
subSum.getCell(7).value = { formula: 'SUM(G4:G15)' };
subSum.getCell(8).value = { formula: 'SUM(H4:H15)' };
subSum.getCell(9).value = { formula: 'SUM(I4:I15)' };
subSum.getCell(10).value = { formula: 'SUM(J4:J15)' };
styleDataRow(subSum, 10, false, { bold: true, fill: XL_COLORS.tint, centerCols: [1] });
[2, 3, 4, 5].forEach(c => subSum.getCell(c).numFmt = INT_FMT);
[6, 7, 8].forEach(c => subSum.getCell(c).numFmt = USD_FMT);
[9, 10].forEach(c => subSum.getCell(c).numFmt = YER_FMT);

const subAvg = wsSub.getRow(17);
subAvg.getCell(1).value = 'المتوسط الشهري';
for (let c = 2; c <= 10; c++) {
  const col = wsSub.getColumn(c).letter;
  subAvg.getCell(c).value = { formula: `AVERAGE(${col}4:${col}15)` };
  subAvg.getCell(c).numFmt = c <= 5 ? INT_FMT : (c <= 8 ? USD_FMT : YER_FMT);
}
styleDataRow(subAvg, 10, false, { bold: true, fill: XL_COLORS.tintAlt, centerCols: [1] });
setWidths(wsSub, [16, 16, 16, 18, 16, 20, 18, 22, 18, 18]);

// ===========================================================================
// SHEET 8: Pharmacy Revenue (M01..M12)
// ===========================================================================
const wsPh = addRtlSheet(wb, 'Pharmacy Revenue');
addSheetBanner(wsPh, 'Sheet 8: إيرادات الصيدليات والشركات (Pharmacy & B2B Revenue)', 'توقعات اشتراكات الصيدليات والخدمات المضافة واتفاقيات الموردين خلال السنة الأولى.', 7);
styleHeaderRow(Object.assign(wsPh.getRow(3), { values: ['الشهر', 'الصيدليات النشطة', 'اشتراك الصيدليات (USD)', 'الخدمات الإضافية / تمييز (USD)', 'اتفاقيات الشركات والموردين (USD)', 'إجمالي إيراد B2B (USD)', 'المعادل عدن (YER)'] }), 7);

for (let m = 1; m <= 12; m++) {
  const rn = 3 + m;
  const r = wsPh.getRow(rn);
  r.getCell(1).value = `الشهر ${m}`;
  r.getCell(2).value = m === 1 ? { formula: 'Assumptions!$C$13' } : { formula: `B${rn - 1}+Assumptions!$C$14` };
  r.getCell(3).value = { formula: `B${rn}*Assumptions!$C$18` };
  r.getCell(4).value = { formula: `IF(${m}>=4,B${rn}*6,0)` }; // VAS starts month 4
  r.getCell(5).value = { formula: `IF(${m}>=6,500,0)` };     // Supplier agreements start month 6
  r.getCell(6).value = { formula: `C${rn}+D${rn}+E${rn}` };
  r.getCell(7).value = { formula: `F${rn}*Assumptions!$C$4` };
  styleDataRow(r, 7, m % 2 === 0, { centerCols: [1], boldCols: [1] });
  r.getCell(2).numFmt = INT_FMT;
  [3, 4, 5, 6].forEach(c => r.getCell(c).numFmt = USD_FMT);
  r.getCell(7).numFmt = YER_FMT;
}
const phSum = wsPh.getRow(16);
phSum.getCell(1).value = 'إجمالي السنة 1';
phSum.getCell(2).value = { formula: 'B15' };
phSum.getCell(2).numFmt = INT_FMT;
for (let c = 3; c <= 7; c++) {
  const col = wsPh.getColumn(c).letter;
  phSum.getCell(c).value = { formula: `SUM(${col}4:${col}15)` };
  phSum.getCell(c).numFmt = c < 7 ? USD_FMT : YER_FMT;
}
styleDataRow(phSum, 7, false, { bold: true, fill: XL_COLORS.tint, centerCols: [1] });

const phAvg = wsPh.getRow(17);
phAvg.getCell(1).value = 'المتوسط الشهري';
for (let c = 2; c <= 7; c++) {
  const col = wsPh.getColumn(c).letter;
  phAvg.getCell(c).value = { formula: `AVERAGE(${col}4:${col}15)` };
  phAvg.getCell(c).numFmt = c === 2 ? INT_FMT : (c < 7 ? USD_FMT : YER_FMT);
}
styleDataRow(phAvg, 7, false, { bold: true, fill: XL_COLORS.tintAlt, centerCols: [1] });
setWidths(wsPh, [16, 18, 22, 24, 24, 22, 20]);

// ===========================================================================
// SHEET 9: Orders Forecast (M01..M12)
// ===========================================================================
const wsOrd = addRtlSheet(wb, 'Orders Forecast');
addSheetBanner(wsOrd, 'Sheet 9: توقعات الطلبات والمتجر والتوصيل والاستشارات', 'عدد الطلبات، إجمالي قيمة المبيعات (GMV)، العمولات، رسوم التوصيل، وعمولات الاستشارات الطبية.', 9);
styleHeaderRow(Object.assign(wsOrd.getRow(3), { values: ['الشهر', 'الصيدليات', 'الطلبات/صيدلية', 'إجمالي الطلبات', 'متوسط الطلب (USD)', 'إجمالي المبيعات GMV (USD)', 'عمولة الطلبات (USD)', 'رسوم التوصيل المحصلة (USD)', 'عمولة الاستشارات (USD)'] }), 9);

for (let m = 1; m <= 12; m++) {
  const rn = 3 + m;
  const r = wsOrd.getRow(rn);
  r.getCell(1).value = `الشهر ${m}`;
  r.getCell(2).value = { formula: `'Pharmacy Revenue'!B${rn}` };
  r.getCell(3).value = { formula: 'Assumptions!$C$19' };
  r.getCell(4).value = { formula: `B${rn}*C${rn}` };
  r.getCell(5).value = { formula: 'Assumptions!$C$20' };
  r.getCell(6).value = { formula: `D${rn}*E${rn}` };
  r.getCell(7).value = { formula: `F${rn}*Assumptions!$C$21` };
  r.getCell(8).value = { formula: `D${rn}*Assumptions!$C$22` };
  r.getCell(9).value = { formula: `IF(${m}>=9,Assumptions!$C$26*Assumptions!$C$25*Assumptions!$C$24,0)` }; // Telehealth starts M9 after license
  styleDataRow(r, 9, m % 2 === 0, { centerCols: [1], boldCols: [1] });
  [2, 3, 4].forEach(c => r.getCell(c).numFmt = INT_FMT);
  [5, 6, 7, 8, 9].forEach(c => r.getCell(c).numFmt = USD_FMT);
}
const ordSum = wsOrd.getRow(16);
ordSum.getCell(1).value = 'إجمالي السنة 1';
ordSum.getCell(2).value = { formula: 'B15' };
ordSum.getCell(3).value = { formula: 'AVERAGE(C4:C15)' };
ordSum.getCell(4).value = { formula: 'SUM(D4:D15)' };
ordSum.getCell(5).value = { formula: 'AVERAGE(E4:E15)' };
for (let c = 6; c <= 9; c++) {
  const col = wsOrd.getColumn(c).letter;
  ordSum.getCell(c).value = { formula: `SUM(${col}4:${col}15)` };
  ordSum.getCell(c).numFmt = USD_FMT;
}
[2, 3, 4].forEach(c => ordSum.getCell(c).numFmt = INT_FMT);
ordSum.getCell(5).numFmt = USD_FMT;
styleDataRow(ordSum, 9, false, { bold: true, fill: XL_COLORS.tint, centerCols: [1] });

const ordAvg = wsOrd.getRow(17);
ordAvg.getCell(1).value = 'المتوسط الشهري';
for (let c = 2; c <= 9; c++) {
  const col = wsOrd.getColumn(c).letter;
  ordAvg.getCell(c).value = { formula: `AVERAGE(${col}4:${col}15)` };
  ordAvg.getCell(c).numFmt = c <= 4 ? INT_FMT : USD_FMT;
}
styleDataRow(ordAvg, 9, false, { bold: true, fill: XL_COLORS.tintAlt, centerCols: [1] });
setWidths(wsOrd, [16, 14, 15, 16, 18, 22, 20, 22, 22]);

// ===========================================================================
// SHEET 10: AI Usage Costs (M01..M12)
// ===========================================================================
const wsAI = addRtlSheet(wb, 'AI Usage Costs');
addSheetBanner(wsAI, 'Sheet 10: تكاليف استخدام الذكاء الاصطناعي ورسائل OTP', 'حساب الاستهلاك الشهري لصور OCR واستعلامات المساعد الصحي ورسائل التحقق، مع احتساب الحصة المجانية (1,000 صورة/شهر في Vision).', 8);
styleHeaderRow(Object.assign(wsAI.getRow(3), { values: ['الشهر', 'المستخدمون', 'عمليات OCR الشهرية', 'استعلامات المساعد/المطابقة', 'رسائل SMS OTP', 'تكلفة OCR (USD)', 'تكلفة AI Tokens (USD)', 'تكلفة OTP (USD)'] }), 8);

for (let m = 1; m <= 12; m++) {
  const rn = 3 + m;
  const r = wsAI.getRow(rn);
  r.getCell(1).value = `الشهر ${m}`;
  r.getCell(2).value = { formula: `'Subscription Forecast'!B${rn}` };
  r.getCell(3).value = { formula: `ROUND((B${rn}-'Subscription Forecast'!D${rn})*Assumptions!$C$29*0.5 + 'Subscription Forecast'!D${rn}*Assumptions!$C$30*0.5,0)` };
  r.getCell(4).value = { formula: `ROUND((B${rn}-'Subscription Forecast'!D${rn})*Assumptions!$C$29*0.5 + 'Subscription Forecast'!D${rn}*Assumptions!$C$30*0.5,0)` };
  r.getCell(5).value = { formula: `ROUND('Subscription Forecast'!C${rn}*Assumptions!$C$31,0)` };
  r.getCell(6).value = { formula: `MAX(0,C${rn}-1000)*Assumptions!$C$6` };
  r.getCell(7).value = { formula: `D${rn}*Assumptions!$C$7` };
  r.getCell(8).value = { formula: `E${rn}*Assumptions!$C$8` };
  styleDataRow(r, 8, m % 2 === 0, { centerCols: [1], boldCols: [1] });
  [2, 3, 4, 5].forEach(c => r.getCell(c).numFmt = INT_FMT);
  [6, 7, 8].forEach(c => r.getCell(c).numFmt = USD_FMT);
}
const aiSum = wsAI.getRow(16);
aiSum.getCell(1).value = 'إجمالي السنة 1';
aiSum.getCell(2).value = { formula: 'B15' };
aiSum.getCell(2).numFmt = INT_FMT;
for (let c = 3; c <= 8; c++) {
  const col = wsAI.getColumn(c).letter;
  aiSum.getCell(c).value = { formula: `SUM(${col}4:${col}15)` };
  aiSum.getCell(c).numFmt = c <= 5 ? INT_FMT : USD_FMT;
}
styleDataRow(aiSum, 8, false, { bold: true, fill: XL_COLORS.tint, centerCols: [1] });

const aiAvg = wsAI.getRow(17);
aiAvg.getCell(1).value = 'المتوسط الشهري';
for (let c = 2; c <= 8; c++) {
  const col = wsAI.getColumn(c).letter;
  aiAvg.getCell(c).value = { formula: `AVERAGE(${col}4:${col}15)` };
  aiAvg.getCell(c).numFmt = c <= 5 ? INT_FMT : USD_FMT;
}
styleDataRow(aiAvg, 8, false, { bold: true, fill: XL_COLORS.tintAlt, centerCols: [1] });
setWidths(wsAI, [16, 15, 20, 22, 16, 18, 20, 18]);

// ===========================================================================
// SHEET 5: Annual OPEX (Now Monthly OPEX & drivers exist!)
// ===========================================================================
const wsAnnOpex = addRtlSheet(wb, 'Annual OPEX');
addSheetBanner(wsAnnOpex, 'Sheet 5: الملخص السنوي للتكاليف التشغيلية (Years 1–3)', 'إسقاط التكاليف التشغيلية لثلاث سنوات مع مراعاة نمو التكاليف المتغيرة والتضخم التشغيلي.', 6);
styleHeaderRow(Object.assign(wsAnnOpex.getRow(3), { values: ['تصنيف التكلفة', 'السنة الأولى (USD)', 'السنة الثانية (USD +25%)', 'السنة الثالثة (USD +25%)', 'إجمالي 3 سنوات (USD)', 'ملاحظات النمو التشغيلي'] }), 6);

const annRows = [
  ['البنية السحابية والتقنية (OPX-01..12)', { formula: 'SUM(\'Monthly OPEX\'!H4:H15)' }, { formula: 'B4*1.25' }, { formula: 'C4*1.25' }, 'تتزايد مع تضاعف المستخدمين وحجم الصور'],
  ['الصيانة والدعم والتشغيل البشري (OPX-13..17)', { formula: 'SUM(\'Monthly OPEX\'!H16:H20)' }, { formula: 'B5*1.20' }, { formula: 'C5*1.20' }, 'توسع محدود في طاقم الدعم والمراجعة الدوائية'],
  ['التسويق والنمو (OPX-18)', { formula: '\'Monthly OPEX\'!H21' }, { formula: 'B6*1.30' }, { formula: 'C6*1.25' }, 'حملات توسع لمحافظات إضافية'],
  ['تكاليف الطلبات والتوصيل وعمولات الدفع (OPX-19..20)', { formula: 'SUM(\'Monthly OPEX\'!H22:H23)' }, { formula: 'B7*1.50' }, { formula: 'C7*1.40' }, 'متغيرة طردياً مع نمو حجم الطلبات'],
  ['الاتصالات والمصاريف الإدارية (OPX-21..22)', { formula: 'SUM(\'Monthly OPEX\'!H24:H25)' }, { formula: 'B8*1.10' }, { formula: 'C8*1.10' }, 'نفقات إدارية مستقرة نسبياً'],
];
annRows.forEach((ar, idx) => {
  const rn = 4 + idx;
  const r = wsAnnOpex.getRow(rn);
  r.getCell(1).value = ar[0];
  r.getCell(2).value = ar[1];
  r.getCell(3).value = ar[2];
  r.getCell(4).value = ar[3];
  r.getCell(5).value = { formula: `SUM(B${rn}:D${rn})` };
  r.getCell(6).value = ar[4];
  styleDataRow(r, 6, idx % 2 === 1, { boldCols: [1] });
  [2, 3, 4, 5].forEach(c => r.getCell(c).numFmt = USD_FMT);
});
const annTot = wsAnnOpex.getRow(9);
annTot.getCell(1).value = 'إجمالي المصاريف التشغيلية السنوية (OPEX)';
for (let c = 2; c <= 5; c++) {
  const col = wsAnnOpex.getColumn(c).letter;
  annTot.getCell(c).value = { formula: `SUM(${col}4:${col}8)` };
  annTot.getCell(c).numFmt = USD_FMT;
}
annTot.getCell(6).value = 'مرجع مقارنة مباشر مع الإيرادات في ورقة ROI';
styleDataRow(annTot, 6, false, { bold: true, fill: XL_COLORS.tint });
setWidths(wsAnnOpex, [40, 20, 22, 22, 22, 40]);

// ===========================================================================
// SHEET 6: Revenue Model (All 8 Revenue Streams)
// ===========================================================================
const wsRev = addRtlSheet(wb, 'Revenue Model');
addSheetBanner(wsRev, 'Sheet 6: نموذج الإيرادات الشامل (Revenue Model — 8 مصادر)', 'تجميع مصادر الإيرادات الثمانية وربطها بجداول التوقعات الشهرية والسنوية.', 7);
styleHeaderRow(Object.assign(wsRev.getRow(3), { values: ['المصدر', 'المنتج / التدفق الإيرادي', 'السنة 1 (USD)', 'المتوسط الشهري س1 (USD)', 'السنة 2 التقديرية (USD)', 'السنة 3 التقديرية (USD)', 'حصة المصدر في س1'] }), 7);

const revStreams = [
  ['REV-01', 'اشتراكات المستخدمين (الباقة الأساسية)', { formula: "'Subscription Forecast'!F16" }, 2.1],
  ['REV-02', 'الاشتراكات الاحترافية (الصيادلة)', { formula: "'Subscription Forecast'!G16" }, 2.0],
  ['REV-03', 'اشتراكات الصيدليات B2B (خريطة + مخزون)', { formula: "'Pharmacy Revenue'!C16" }, 2.3],
  ['REV-04', 'عمولات الطلبات عبر المتجر', { formula: "'Orders Forecast'!G16" }, 2.4],
  ['REV-05', 'رسوم التوصيل المحصلة', { formula: "'Orders Forecast'!H16" }, 2.4],
  ['REV-06', 'عمولات الاستشارات الطبية عن بعد (مشروطة)', { formula: "'Orders Forecast'!I16" }, 3.0],
  ['REV-07', 'الخدمات الإضافية (تمييز وتقارير)', { formula: "'Pharmacy Revenue'!D16" }, 2.2],
  ['REV-08', 'اتفاقيات الشركات والموردين', { formula: "'Pharmacy Revenue'!E16" }, 2.0],
];
revStreams.forEach((rv, idx) => {
  const rn = 4 + idx;
  const r = wsRev.getRow(rn);
  r.getCell(1).value = rv[0];
  r.getCell(2).value = rv[1];
  r.getCell(3).value = rv[2];
  r.getCell(4).value = { formula: `C${rn}/12` };
  r.getCell(5).value = { formula: `C${rn}*${rv[3]}` };
  r.getCell(6).value = { formula: `E${rn}*1.45` };
  r.getCell(7).value = { formula: `IF($C$12=0,0,C${rn}/$C$12)` };
  styleDataRow(r, 7, idx % 2 === 1, { centerCols: [1, 7], boldCols: [1] });
  [3, 4, 5, 6].forEach(c => r.getCell(c).numFmt = USD_FMT);
  r.getCell(7).numFmt = PCT_FMT;
});
const revTot = wsRev.getRow(12);
revTot.getCell(1).value = 'TOT-REV';
revTot.getCell(2).value = 'إجمالي الإيرادات المتوقعة';
for (let c = 3; c <= 7; c++) {
  const col = wsRev.getColumn(c).letter;
  revTot.getCell(c).value = { formula: `SUM(${col}4:${col}11)` };
  revTot.getCell(c).numFmt = c < 7 ? USD_FMT : PCT_FMT;
}
styleDataRow(revTot, 7, false, { bold: true, fill: XL_COLORS.tint, centerCols: [1, 7] });
setWidths(wsRev, [12, 38, 18, 20, 20, 20, 16]);

// ===========================================================================
// SHEET 11: Break Even
// ===========================================================================
const wsBE = addRtlSheet(wb, 'Break Even');
addSheetBanner(wsBE, 'Sheet 11: تحليل نقطة التعادل التشغيلي (Break-even Analysis)', 'حساب نقطة التعادل الشهري لتغطية التكاليف التشغيلية الثابتة والمتغيرة (دون افتراض رقم لتكلفة التطوير الفارغة).', 4);
styleHeaderRow(Object.assign(wsBE.getRow(3), { values: ['المؤشر', 'القيمة المحسوبة', 'الوحدة', 'المعادلة والتفسير'] }), 4);

const beRows = [
  ['التكاليف التشغيلية الثابتة وشبه الثابتة شهرياً', { formula: "'Monthly OPEX'!G27" }, 'USD / شهر', 'مجموع البنود الثابتة وشبه الثابتة من Monthly OPEX'],
  ['متوسط الإيراد الشهري المتوقع في السنة 1', { formula: "'Revenue Model'!D12" }, 'USD / شهر', 'إجمالي إيرادات السنة 1 ÷ 12 شهراً'],
  ['متوسط التكاليف المتغيرة شهرياً في السنة 1', { formula: "'Monthly OPEX'!G26-'Monthly OPEX'!G27" }, 'USD / شهر', 'التوصيل، AI، OCR، OTP، وعمولات الدفع'],
  ['نسبة هامش المساهمة (Contribution Margin %)', { formula: 'IF(B5=0,0,(B5-B6)/B5)' }, '%', '(الإيراد - التكاليف المتغيرة) ÷ الإيراد'],
  ['إيرادات التعادل التشغيلي الشهرية المطلوبة', { formula: 'IF(B7<=0,0,B4/B7)' }, 'USD / شهر', 'التكاليف الثابتة ÷ نسبة هامش المساهمة'],
  ['عدد الصيدليات المكافئة للتعادل (بافتراض متوسط عائد الصيدلية الشامل)', { formula: "IF(B8=0,0,ROUNDUP(B8/(Assumptions!$C$18 + Assumptions!$C$19*Assumptions!$C$20*Assumptions!$C$21),0))" }, 'صيدلية نشطة', 'يعكس عدد الصيدليات التي تحقق اشتراك B2B + عمولة طلباتها تغطية المصاريف الثابتة'],
  ['نقطة تعادل التأسيس غير البرمجي (CAPEX Excl. Dev)', { formula: "IF(('Revenue Model'!D12-'Monthly OPEX'!G26)<=0,\"لم يتحقق في السنة 1\",ROUND('Initial Costs'!C11/('Revenue Model'!D12-'Monthly OPEX'!G26),1))" }, 'شهر تشغيلي', 'عدد الأشهر لتغطية CAPEX غير البرمجي بعد الوصول للتوازن التشغيلي'],
];
beRows.forEach((br, idx) => {
  const rn = 4 + idx;
  const r = wsBE.getRow(rn);
  r.getCell(1).value = br[0];
  r.getCell(2).value = br[1];
  r.getCell(3).value = br[2];
  r.getCell(4).value = br[3];
  styleDataRow(r, 4, idx % 2 === 1, { centerCols: [2, 3], boldCols: [1] });
  if (br[2].includes('USD')) r.getCell(2).numFmt = USD_FMT;
  else if (br[2] === '%') r.getCell(2).numFmt = PCT_FMT;
  else r.getCell(2).numFmt = INT_FMT;
});
setWidths(wsBE, [44, 22, 18, 48]);

// ===========================================================================
// SHEET 12: ROI
// ===========================================================================
const wsROI = addRtlSheet(wb, 'ROI');
addSheetBanner(wsROI, 'Sheet 12: العائد على الاستثمار وفترة الاسترداد (ROI & Payback)', 'يقيس صافي الربح التشغيلي لـ 3 سنوات. يحسب العائد الشامل تلقائياً بمجرد إدخال تكلفة التطوير في Sheet 3.', 6);
styleHeaderRow(Object.assign(wsROI.getRow(3), { values: ['البيان المالي', 'السنة الأولى', 'السنة الثانية', 'السنة الثالثة', 'إجمالي 3 سنوات', 'ملاحظة'] }), 6);

const roiRows = [
  ['إجمالي الإيرادات (Revenue)', { formula: "'Revenue Model'!C12" }, { formula: "'Revenue Model'!E12" }, { formula: "'Revenue Model'!F12" }, { formula: 'SUM(B4:D4)' }, 'مجموع المصادر الثمانية'],
  ['إجمالي المصاريف التشغيلية (OPEX)', { formula: "'Annual OPEX'!B9" }, { formula: "'Annual OPEX'!C9" }, { formula: "'Annual OPEX'!D9" }, { formula: 'SUM(B5:D5)' }, 'شامل الثابت والمتغير'],
  ['صافي الربح / العجز التشغيلي (EBITDA)', { formula: 'B4-B5' }, { formula: 'C4-C5' }, { formula: 'D4-D5' }, { formula: 'SUM(B6:D6)' }, 'الإيرادات مطروحاً منها OPEX'],
  ['هامش الربح التشغيلي (%)', { formula: 'IF(B4=0,0,B6/B4)' }, { formula: 'IF(C4=0,0,C6/C4)' }, { formula: 'IF(D4=0,0,D6/D4)' }, { formula: 'IF(E4=0,0,E6/E4)' }, 'نسبة الربحية التشغيلية'],
  ['تكاليف التأسيس غير البرمجية (CAPEX Excl. Dev)', { formula: "'Initial Costs'!C11" }, 0, 0, { formula: "'Initial Costs'!C11" }, 'مدفوعة في بداية المشروع'],
  ['تكلفة التطوير البرمجي (Development Cost)', { formula: `IF(ISBLANK('Development Cost'!C4),"[تُحدد لاحقاً]",'Development Cost'!C4)` }, 0, 0, { formula: `IF(ISBLANK('Development Cost'!C4),"[تُحدد لاحقاً]",'Development Cost'!C4)` }, 'تُسحب من Sheet 3 عند إدخالها'],
  ['صافي التدفق النقدي التراكمي (دون تكلفة التطوير)', { formula: 'B6-B8' }, { formula: 'B10+C6' }, { formula: 'C10+D6' }, { formula: 'D10' }, 'للتوضيح التشغيلي قبل طرح التطوير'],
  ['ROI على رأس المال التأسيسي غير البرمجي (3 سنوات)', '', '', '', { formula: '(E6-E8)/E8' }, 'مؤشر تشغيلي جزئي (لا يمثل ROI الكامل دون التطوير)'],
  ['العائد الشامل على الاستثمار (ROI الشامل للتطوير)', '', '', '', { formula: `IF(ISBLANK('Development Cost'!C4),"بانتظار إدخال تكلفة التطوير في Sheet 3",(E6-(E8+'Development Cost'!C4))/(E8+'Development Cost'!C4))` }, 'يتفعل آلياً عند إدخال تكلفة التطوير'],
  ['فترة استرداد رأس المال الشاملة (سنوات)', '', '', '', { formula: `IF(ISBLANK('Development Cost'!C4),"بانتظار إدخال تكلفة التطوير في Sheet 3",(E8+'Development Cost'!C4)/(E6/3))` }, 'تقدير متوسط مبني على متوسط الربح السنوي'],
];
roiRows.forEach((rr, idx) => {
  const rn = 4 + idx;
  const r = wsROI.getRow(rn);
  r.getCell(1).value = rr[0];
  for (let c = 2; c <= 6; c++) r.getCell(c).value = rr[c - 1];
  styleDataRow(r, 6, idx % 2 === 1, { boldCols: [1], fill: rn >= 11 ? XL_COLORS.tint : undefined });
  [2, 3, 4, 5].forEach(c => {
    if (rn === 7 || rn === 11 || rn === 12) r.getCell(c).numFmt = PCT_FMT;
    else if (rn === 13) r.getCell(c).numFmt = '0.0';
    else r.getCell(c).numFmt = USD_FMT;
  });
});
setWidths(wsROI, [44, 18, 18, 18, 28, 38]);

// ===========================================================================
// SHEET 13: Scenarios (Conservative, Moderate, Optimistic)
// ===========================================================================
const wsScen = addRtlSheet(wb, 'Scenarios');
addSheetBanner(wsScen, 'Sheet 13: السيناريوهات المالية الثلاثة (السنة الأولى)', 'مقارنة السيناريو المتحفظ (Conservative)، المتوسط الأساسي (Moderate)، والمتفائل (Optimistic) بمعادلات ربحية ديناميكية.', 5);
styleHeaderRow(Object.assign(wsScen.getRow(3), { values: ['المؤشر / الافتراض', 'السيناريو المتحفظ (70%)', 'السيناريو المتوسط الأساسي (100%)', 'السيناريو المتفائل (145%)', 'ملاحظات الافتراض'] }), 5);

const scenRows = [
  ['معامل نمو الإيرادات والطلبات', 0.70, 1.00, 1.45, 'المتوسط يطابق التوقعات الأساسية المرجعية'],
  ['معامل التكاليف المتغيرة (AI/OTP/توصيل)', 0.75, 1.00, 1.40, 'ترتفع التكاليف المتغيرة مع توسع الطلبات'],
  ['إجمالي المستخدمين في نهاية السنة 1', { formula: "ROUND('Subscription Forecast'!B15*B4,0)" }, { formula: "'Subscription Forecast'!B15" }, { formula: "ROUND('Subscription Forecast'!B15*D4,0)" }, 'تأثير سرعة التبني في المدن المستهدفة'],
  ['عدد الصيدليات النشطة في نهاية السنة 1', { formula: "ROUND('Pharmacy Revenue'!B15*B4,0)" }, { formula: "'Pharmacy Revenue'!B15" }, { formula: "ROUND('Pharmacy Revenue'!B15*D4,0)" }, 'اتساع التغطية الجغرافية للصيدليات'],
  ['إجمالي الإيرادات السنوية (السنة 1) USD', { formula: "'Revenue Model'!C12*B4" }, { formula: "'Revenue Model'!C12" }, { formula: "'Revenue Model'!C12*D4" }, 'مجموع المصادر الثمانية'],
  ['التكاليف الثابتة السنوية (USD)', { formula: "'Monthly OPEX'!H27" }, { formula: "'Monthly OPEX'!H27" }, { formula: "'Monthly OPEX'!H27*1.1" }, 'ثابتة نسبياً مع زيادة طفيفة لدعم المتفائل'],
  ['التكاليف المتغيرة السنوية (USD)', { formula: "('Annual OPEX'!B9-'Monthly OPEX'!H27)*B5" }, { formula: "'Annual OPEX'!B9-'Monthly OPEX'!H27" }, { formula: "('Annual OPEX'!B9-'Monthly OPEX'!H27)*D5" }, 'تكلفة AI، OCR، OTP، والتوصيل'],
  ['إجمالي التكاليف التشغيلية السنوية (OPEX)', { formula: 'B9+B10' }, { formula: 'C9+C10' }, { formula: 'D9+D10' }, 'ثابت + متغير'],
  ['صافي الربح / العجز التشغيلي (السنة 1)', { formula: 'B8-B11' }, { formula: 'C8-C11' }, { formula: 'D8-D11' }, 'الإيرادات - OPEX (دون تكلفة التطوير)'],
  ['هامش التشغيل (%)', { formula: 'IF(B8=0,0,B12/B8)' }, { formula: 'IF(C8=0,0,C12/C8)' }, { formula: 'IF(D8=0,0,D12/D8)' }, 'مؤشر الكفاءة التشغيلية'],
];
scenRows.forEach((sr, idx) => {
  const rn = 4 + idx;
  const r = wsScen.getRow(rn);
  r.getCell(1).value = sr[0];
  r.getCell(2).value = sr[1];
  r.getCell(3).value = sr[2];
  r.getCell(4).value = sr[3];
  r.getCell(5).value = sr[4];
  styleDataRow(r, 5, idx % 2 === 1, { centerCols: [2, 3, 4], boldCols: [1], inputCols: rn <= 5 ? [2, 3, 4] : [], fill: rn === 12 ? XL_COLORS.tint : undefined });
  [2, 3, 4].forEach(c => {
    if (rn <= 5 || rn === 13) r.getCell(c).numFmt = PCT_FMT;
    else if (rn <= 7) r.getCell(c).numFmt = INT_FMT;
    else r.getCell(c).numFmt = USD_FMT;
  });
});
setWidths(wsScen, [38, 22, 24, 22, 40]);

// ===========================================================================
// SHEET 14: Sensitivity Analysis
// ===========================================================================
const wsSens = addRtlSheet(wb, 'Sensitivity Analysis');
addSheetBanner(wsSens, 'Sheet 14: تحليل الحساسية للمتغيرات الحرجة (Sensitivity Analysis)', 'قياس أثر 6 صدمات تشغيلية وسوقية على صافي الربح التشغيلي السنوي مقارنة بالسيناريو الأساسي.', 7);
styleHeaderRow(Object.assign(wsSens.getRow(3), { values: ['الصدمة / المتغير المختبر', 'نسبة التغير', 'الإيراد المعدل س1 (USD)', 'المصاريف المعدلة س1 (USD)', 'صافي التشغيل المعدل (USD)', 'التغير عن الأساس (USD)', 'النتيجة والتوصية الوقائية'] }), 7);

const sensRows = [
  ['الحالة الأساسية (Baseline)', 0, { formula: "'Revenue Model'!C12" }, { formula: "'Annual OPEX'!B9" }, 'المرجع الأساسي للتقييم'],
  ['1. انخفاض عدد المستخدمين النشطين (-30%)', -0.30, { formula: "C4 - ('Subscription Forecast'!H16*0.30)" }, { formula: "D4 - ('AI Usage Costs'!F16+'AI Usage Costs'!G16+'AI Usage Costs'!H16)*0.30" }, 'تأثير محدود نسبياً إذا استقرت اشتراكات الصيدليات B2B'],
  ['2. ارتفاع تكلفة الذكاء الاصطناعي وOCR (+100%)', 1.00, { formula: 'C4' }, { formula: "D4 + ('AI Usage Costs'!F16+'AI Usage Costs'!G16)*1.0" }, 'قابل للاحتواء عبر سقف الـ 5 عمليات يومياً وضغط الصور'],
  ['3. ارتفاع تكلفة الاستضافة والسحابة (+40%)', 0.40, { formula: 'C4' }, { formula: "D4 + ('Monthly OPEX'!H4+'Monthly OPEX'!H5+'Monthly OPEX'!H6)*0.40" }, 'أثر طفيف نظراً لاعتماد بنية Modular Monolith خفيفة'],
  ['4. انخفاض معدل الاشتراك المدفوع (-25%)', -0.25, { formula: "C4 - ('Subscription Forecast'!H16 + 'Pharmacy Revenue'!C16)*0.25" }, { formula: 'D4' }, 'يمثل الخطر الأكبر؛ يستدعي تثبيت القيمة للـ B2B'],
  ['5. زيادة حجم الطلبات عبر المتجر (+40%)', 0.40, { formula: "C4 + ('Orders Forecast'!G16 + 'Orders Forecast'!H16)*0.40" }, { formula: "D4 + ('Monthly OPEX'!H22 + 'Monthly OPEX'!H23)*0.40" }, 'أثر إيجابي صافٍ شريطة تغطية رسوم التوصيل لتكلفتها'],
  ['6. ارتفاع تكاليف التوصيل للمندوب (+30%)', 0.30, { formula: 'C4' }, { formula: "D4 + ('Monthly OPEX'!H22*0.30)" }, 'يستوجب ربط رسوم التوصيل بالمسافة الفعليّة وعدم تثبيتها بخسارة'],
];
sensRows.forEach((sr, idx) => {
  const rn = 4 + idx;
  const r = wsSens.getRow(rn);
  r.getCell(1).value = sr[0];
  r.getCell(2).value = sr[1];
  r.getCell(2).numFmt = PCT_FMT;
  r.getCell(3).value = sr[2];
  r.getCell(3).numFmt = USD_FMT;
  r.getCell(4).value = sr[3];
  r.getCell(4).numFmt = USD_FMT;
  r.getCell(5).value = { formula: `C${rn}-D${rn}` };
  r.getCell(5).numFmt = USD_FMT;
  r.getCell(6).value = { formula: `E${rn}-$E$4` };
  r.getCell(6).numFmt = USD_FMT;
  r.getCell(7).value = sr[4];
  styleDataRow(r, 7, idx % 2 === 1, { centerCols: [2], boldCols: [1], fill: idx === 0 ? XL_COLORS.tint : undefined, height: 28 });
});
setWidths(wsSens, [36, 13, 20, 22, 22, 20, 44]);

// ===========================================================================
// SHEET 15: Dashboard (Executive KPIs)
// ===========================================================================
const wsDash = addRtlSheet(wb, 'Dashboard');
addSheetBanner(wsDash, 'Sheet 15: لوحة المؤشرات المالية التنفيذية (Executive Financial Dashboard)', 'ملخص ديناميكي لأهم مؤشرات الجدوى واقتصاديات الوحدة (ARPU, CAC, LTV). تتحدث جميع الأرقام تلقائياً من الأوراق المرتبطة.', 5);
styleHeaderRow(Object.assign(wsDash.getRow(3), { values: ['المؤشر المالي (KPI)', 'القيمة (USD)', 'المعادل عدن (YER)', 'المعادل صنعاء (YER)', 'المرجع والتفسير التنفيذي'] }), 5);

const dashRows = [
  ['تكاليف التأسيس غير البرمجية (CAPEX Excl. Dev)', { formula: "'Initial Costs'!C11" }, 'USD', 'التراخيص، القانونية، التجهيز، الإطلاق (دون التطوير)'],
  ['حالة تكلفة التطوير البرمجي', { formula: `IF(ISBLANK('Development Cost'!C4),"غير محددة بعد — خانة فارغة",'Development Cost'!C4)` }, 'Status', 'تُدرج في Sheet 3 بعد التفاوض مع الجهة المنفذة'],
  ['إيرادات السنة الأولى المتوقعة (الأساسي)', { formula: "'Revenue Model'!C12" }, 'USD', 'مجموع المصادر الـ 8 خلال 12 شهراً'],
  ['المصاريف التشغيلية السنوية (OPEX السنة 1)', { formula: "'Annual OPEX'!B9" }, 'USD', 'مجموع الـ 22 بنداً تشغيلياً سنوياً'],
  ['صافي الربح التشغيلي (السنة 1 - EBITDA)', { formula: "'ROI'!B6" }, 'USD', 'الإيرادات مطروحاً منها المصاريف التشغيلية'],
  ['هامش التشغيل (السنة 1)', { formula: "'ROI'!B7" }, '%', 'نسبة الربح التشغيلي قبل التطوير والاستهلاك'],
  ['صافي الربح التشغيلي التراكمي (3 سنوات)', { formula: "'ROI'!E6" }, 'USD', 'قبل طرح تكاليف التأسيس والتطوير'],
  ['نقطة التعادل الشهرية (إيراد شهري مطلوب)', { formula: "'Break Even'!B8" }, 'USD', 'الحد الأدنى لتغطية المصاريف الثابتة والمتغيرة'],
  ['متوسط الإيراد الشهري لكل مستخدم مسجل (Blended ARPU)', { formula: "IF('Subscription Forecast'!B17=0,0,('Revenue Model'!D12)/'Subscription Forecast'!B17)" }, 'USD', 'إجمالي الإيراد الشهري ÷ متوسط قاعدة المستخدمين'],
  ['تكلفة اكتساب المستخدم المسجل (Blended CAC)', { formula: "IF('Subscription Forecast'!C17=0,0,'Monthly OPEX'!G21/'Subscription Forecast'!C17)" }, 'USD', 'ميزانية التسويق الشهرية ÷ متوسط المسجلين الجدد شهرياً'],
  ['القيمة العمرية للمشترك المدفوع (Paid Subscriber LTV)', { formula: "IF(Assumptions!$C$32=0,0,(Assumptions!$C$16*0.85)/Assumptions!$C$32)" }, 'USD', '(سعر الاشتراك × 85% هامش صافي) ÷ معدل الفقد Churn'],
  ['نسبة القيمة العمرية للمشترك إلى CAC التسويقي', { formula: 'IF(B13=0,0,B14/B13)' }, 'Ratio', 'مقارنة القيمة العمرية للمشترك بتكلفة الاكتساب التقديرية'],
];

dashRows.forEach((dr, idx) => {
  const rn = 4 + idx;
  const r = wsDash.getRow(rn);
  r.getCell(1).value = dr[0];
  r.getCell(2).value = dr[1];
  const isMoney = dr[2] === 'USD';
  r.getCell(3).value = isMoney ? { formula: `IF(ISNUMBER(B${rn}),B${rn}*Assumptions!$C$4,"—")` } : '—';
  r.getCell(4).value = isMoney ? { formula: `IF(ISNUMBER(B${rn}),B${rn}*Assumptions!$C$5,"—")` } : '—';
  r.getCell(5).value = dr[3];
  styleDataRow(r, 5, idx % 2 === 1, { centerCols: [2, 3, 4], boldCols: [1, 2], fill: rn === 5 ? XL_COLORS.warnBg : (rn === 8 ? XL_COLORS.tint : undefined), height: 25 });
  if (isMoney) {
    r.getCell(2).numFmt = USD_FMT;
    r.getCell(3).numFmt = YER_FMT;
    r.getCell(4).numFmt = YER_FMT;
  } else if (dr[2] === '%') {
    r.getCell(2).numFmt = PCT_FMT;
  } else if (dr[2] === 'Ratio') {
    r.getCell(2).numFmt = '0.0"x"';
  }
});
setWidths(wsDash, [42, 24, 20, 20, 48]);

const out = path.resolve('SMART_PHARMACY_PROJECT_DOCUMENTATION/06_Financial_Model/20_Financial_Model_and_Operating_Costs.xlsx');
fs.mkdirSync(path.dirname(out), { recursive: true });
await wb.xlsx.writeFile(out);
console.log('Generated 15-sheet Financial Model:', out);
