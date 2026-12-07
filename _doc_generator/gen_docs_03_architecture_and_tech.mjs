import path from 'node:path';
import {
  buildDoc, saveDocx, h1, h2, h3, p, bullet, callout, makeTable, spacer, embedDiagram
} from './lib/docx_builder.mjs';

const F03 = 'SMART_PHARMACY_PROJECT_DOCUMENTATION/03_Design_and_Technical_Architecture';
const DIAG = 'SMART_PHARMACY_PROJECT_DOCUMENTATION/07_Diagrams';

// ===========================================================================
// FILE 08: 08_System_Architecture_Document.docx
// ===========================================================================
async function gen08() {
  const doc = buildDoc({
    docCode: 'DOC-08',
    titleAr: 'وثيقة الهندسة المعمارية للنظام',
    titleEn: 'System Architecture Document (SAD)',
    subtitle: 'المقارنة المعمارية المبررة، تصميم الطبقات الـ 12، الفهرسة المكانية 2D، وبروتوكول المزامنة دون إنترنت',
    relatedDocs: ['DOC-04 (SRS)', 'DOC-09 (قاعدة البيانات)', 'DOC-10 (واجهات API)', 'DOC-11 (الذكاء الاصطناعي)', 'DOC-12 (الأمان)'],
    sectionsOutline: [
      'المقارنة المعمارية: Modular Monolith مقابل Microservices مقابل Hybrid',
      'التوصية المعمارية النهائية والمبررات الهندسية والمالية',
      'التصميم التفصيلي للطبقات الـ 12 (Frontend, Backend, DB, AI, Gateway, Auth, Cache, Queue, Storage, Monitoring, Backup, Offline)',
      'التصميم التقني لخريطة الصيدلية الداخلية 2D وبروتوكول المزامنة دون إنترنت',
    ],
    bodyChildren: [
      h1('1. المقارنة المعمارية لاختيار النمط الأنسب'),
      p('تتعمد كثير من المشاريع الناشئة اعتماد Microservices دون مبرر تشغيلي، مما يضاعف كلفة البنية السحابية وفريق DevOps ويعقّد المعاملات الذرية (مثل خصم المخزون والتوكن). يقارن الجدول الآتي بين الخيارات الثلاثة لمشروع الصيدلية الذكية:'),
      makeTable(
        ['معيار التقييم', 'Modular Monolith (المترابط المعياري)', 'Microservices (الخدمات المصغرة)', 'Hybrid (نواة معيارية + خدمة AI معزولة)'],
        [
          ['تكلفة الاستضافة الشهرية', 'منخفضة ($96–$160/شهر)', 'مرتفعة ($350–$800+/شهر)', 'مثالية ومضبوطة ($150–$220/شهر)'],
          ['سلامة المعاملات الذرية (ACID)', 'عالية جداً (Transaction واحد في PostgreSQL)', 'معقدة (تتطلب Saga / 2PC)', 'عالية للنواة الأساسية (الطلبات، المخزون، التوكن)'],
          ['تعقيد التطوير والـ DevOps', 'بسيط ومناسب لفريق 3–6 مطورين', 'مرتفع جداً (Service Mesh, Tracing)', 'متوازن وقابل للصيانة السريعة'],
          ['عزل أحمال الذكاء الاصطناعي والـ OCR', 'يؤثر على خيوط الخادم الرئيسي إن لم يُفصل', 'معزول بالكامل', 'معزول بالكامل عبر Redis Queue + AI Worker'],
          ['قابلية التوسع المستقبلي', 'ممتازة عند الحاجة عبر استخراج وحدات محددة', 'عالية من اليوم الأول دون حاجة فعلية مبكرة', 'تجمع بساطة Monolith مع مرونة توسيع AI وTelehealth'],
        ],
        { colWidths: [22, 26, 26, 26], boldFirstCol: true }
      ),
      spacer(100),
      callout('recommendation', 'التوصية المعمارية النهائية: Hybrid Modular Monolith + Isolated AI Worker', [
        'يُوصى باعتماد نمط Hybrid: بناء نواة المنصة الخلفية كـ Modular Monolith منظم في وحدات معزولة برمجياً (Domain Modules: Auth, Catalog, Pharmacy/Shelf, Orders, Subscriptions/Tokens, OfflineSync, Telehealth) ضمن مستودع وخدمة نشر واحدة مترابطة عبر قاعدة بيانات PostgreSQL مع فواصل منطقية صارمة، مع عزل محرك OCR والذكاء الاصطناعي في خدمة Worker مستقلة تتواصل عبر Redis Message Queue.',
        'المبررات: (1) تضمن المعاملات الذرية ACID لحجز المخزون وتفعيل أكواد الاشتراك وخصم التوكن دون مشاكل التوزيع، (2) تخفض فاتورة الخوادم في السنة الأولى إلى ~150$ شهرياً، (3) تمنع تعطل واجهات التطبيق أثناء معالجة صور الوصفات الثقيلة، و(4) تتيح استخراج وحدة المتجر أو الاستشارات إلى خدمة مستقلة مستقبلاً إذا تجاوزت المنصة 500 صيدلية.',
      ]),
      ...embedDiagram(`${DIAG}/02_System_Architecture_Diagram.png`, 'شكل (8-1): المخطط العام للهندسة المعمارية المقترحة (Hybrid Modular Monolith)', 580),

      h1('2. التصميم التفصيلي للطبقات الـ 12 للنظام'),
      makeTable(
        ['المكون المعماري', 'التقنية المقترحة', 'الدور الهندسي والمبررات'],
        [
          ['1. Frontend Architecture', 'Mobile: Flutter أو React Native (مع SQLite) | Web: React + TypeScript + Tailwind', 'تطبيق موحد لنظامي Android/iOS بحزمة خفيفة لواقع الشبكة اليمنية، وبوابة ويب سريعة للصيدلي والإدارة.'],
          ['2. Backend Architecture', 'Node.js (NestJS / TypeScript) — Modular Monolith', 'تنظيم صارم بوحدات DI، التحقق بالـ Zod/DTO، وتوافق لغوي مع فريق الويب.'],
          ['3. Database Architecture', 'PostgreSQL 16 (Primary + Read Replica) + pg_trgm + pgvector', 'دعم ACID، البحث التقريبي العربي/الإنجليزي بـ Trigram، والبحث الدلالي مستقبلاً بـ pgvector.'],
          ['4. AI Services Architecture', 'Python FastAPI Worker أو Node AI Orchestrator معزول', 'تنفيذ Preprocessing للصور، استدعاء Vision OCR، NER، وحماية Guardrails للمساعد الصحي.'],
          ['5. API Gateway', 'Cloudflare WAF + Nginx Reverse Proxy', 'توجيه الطلبات، إنهاء TLS 1.3، تقييد المعدل Rate Limiting، وحماية DDoS.'],
          ['6. Authentication', 'JWT قصير العمر (15 د) + Refresh Token مجمّع + OTP + TOTP 2FA', 'أمان عالٍ مع قدرة الإبطال الفوري للجلسات والأجهزة المشبوهة.'],
          ['7. Caching', 'Redis 7 Cluster', 'تخزين جلسات OTP، عدادات التوكن الذرية (Lua/INCR)، ونتائج البحث الدوائي الأكثر تكراراً.'],
          ['8. Message Queue', 'BullMQ / Redis Streams (أو RabbitMQ عند التوسع)', 'طابور مهام OCR، إرسال الإشعارات، ومعالجة ملفات استيراد الموردين غير المتزامنة.'],
          ['9. File Storage', 'Cloudflare R2 (متوافق S3 بدون رسوم Egress)', 'حفظ صور الوصفات والأدوية المشفرة بـ $0.015/GB مع Signed URLs قصيرة العمر (5 دقائق).'],
          ['10. Monitoring', 'Prometheus + Grafana + Sentry + Structured JSON Logs', 'رصد زمن الاستجابة، أخطاء التطبيق، ومراقبة استهلاك AI والتوكن لحظياً.'],
          ['11. Backup & DR', 'pg_basebackup + WAL Archiving يومي لـ R2 في منطقة منفصلة', 'ضمان RPO <= 1 ساعة وRTO <= 4 ساعات مع اختبار استعادة شهري.'],
          ['12. Offline Synchronization', 'SQLite + FTS5 + Outbox Table + Delta Sync Endpoints', 'عمل كامل للبحث والخريطة الداخلية دون شبكة ومزامنة آمنة عند عودة الاتصال.'],
        ],
        { colWidths: [22, 30, 48], boldFirstCol: true }
      ),
      ...embedDiagram(`${DIAG}/07_Deployment_Diagram.png`, 'شكل (8-2): مخطط النشر السحابي والبنية التحتية (Deployment Diagram)', 550),
      ...embedDiagram(`${DIAG}/08_Component_Diagram.png`, 'شكل (8-3): مخطط المكونات البرمجية وبوابات الأمان والتحقق (Component Diagram)', 560),

      h1('3. التصميم الهندسي لفهرسة الصيدلية الداخلية (2D Spatial Shelf Mapping)'),
      p('لتحقيق التوازن بين السهولة التشغيلية للصيدلي والدقة البصرية، يُوصى بتمثيل الصيدلية بنموذج هجين يجمع بين الهرمية الهيكلية الخماسية ومخطط إحداثيات ثنائي الأبعاد (2D Floor Canvas) بدلاً من النمذجة ثلاثية الأبعاد 3D المكلفة وغير العملية على الهواتف المتوسطة:'),
      bullet('كل صيدلية تحتوي على واجهات/أقسام (Zones: Z1, Z2...) تمثل بإحداثيات (x, y, width, height, rotation) على لوحة 2D قياسية (مثلاً 1000×800 وحدة).', 'المستوى 1 — الواجهة/القسم'),
      bullet('داخل كل واجهة تُعرّف وحدات الرفوف/الخزائن (Racks: R01, R02...) مع موقعها النسبي داخل القسم.', 'المستوى 2 — وحدة الرفوف'),
      bullet('كل وحدة رفوف تضم مستويات رأسية (Shelf Levels: L1 أعلى إلى L5 أسفل).', 'المستوى 3 — مستوى الرف'),
      bullet('كل مستوى ينقسم إلى خانات أو أدراج (Storage Bins: B01, B02...) ولكل خانة رمز فريد: PH01-Z1-R01-L2-B01.', 'المستوى 4 — الدرج/الخانة'),
      bullet('عند البحث عن دواء أو فتح وصفة، تُسلّط الخريطة الضوء (Highlight) على الخزانة في مسقط 2D وتعرض شريط المستوى والدرج باللون التركوازي المضيء مع الرصيد وتاريخ الصلاحية الأقرب انتهاءً (FEFO).', 'تجربة الاستخدام'),
      ...embedDiagram(`${DIAG}/15_Pharmacy_Shelf_Mapping_Diagram.png`, 'شكل (8-4): النموذج الهرمي والمكاني لفهرسة الصيدلية والرفوف 2D', 540),

      h1('4. استراتيجية العمل دون إنترنت وحل تعارض المزامنة (Offline Sync)'),
      p('يعتمد تطبيق الصيدلية قاعدة SQLite محلية مشفرة (SQLCipher) مع جدول Outbox يسجل الحركات المسموحة محلياً فقط. القاعدة الهندسية الصارمة: يُسمح بالبحث وقراءة الخريطة وتسجيل حركات نقل الرفوف والجرد المبدئي دون إنترنت، بينما تُحجب العمليات التنافسية الحرجة (تفعيل كود اشتراك، خصم توكن مدفوع، صرف وصفة Rx) حتى يتوفر اتصال بالخادم.'),
      ...embedDiagram(`${DIAG}/13_Offline_Synchronization_Flow.png`, 'شكل (8-5): تدفق العمل دون إنترنت وخوارزمية حل تعارض المزامنة', 540),
    ],
  });

  await saveDocx(doc, path.join(F03, '08_System_Architecture_Document.docx'));
  console.log('Generated 08_System_Architecture_Document.docx');
}

// ===========================================================================
// FILE 09: 09_Database_Design.docx
// ===========================================================================
async function gen09() {
  const tablesSpec = [
    ['1. users', 'المستخدمون', 'id (UUID PK), phone (UNIQUE), password_hash, full_name, role_id (FK), totp_secret_enc, status, created_at', 'INDEX(phone, role_id) | قيد فريد لرقم الهاتف لمنع تعدد الحسابات المجانية'],
    ['2. user_devices', 'الأجهزة والجلسات', 'id (UUID PK), user_id (FK), device_hash, refresh_token_hash, last_ip, revoked_at, expires_at', 'INDEX(user_id, device_hash) | دعم إبطال الجلسات الفوري'],
    ['3. pharmacies', 'الصيدليات', 'id (UUID PK), owner_id (FK users), name_ar, license_number (UNIQUE), license_doc_url, city, address, lat, lng, approval_status, is_24h', 'INDEX(city, approval_status) | Geo Index للبحث عن الأقرب'],
    ['4. pharmacy_staff', 'طاقم الصيدلية', 'id (UUID PK), pharmacy_id (FK), user_id (FK), staff_role, pharmacist_license_no, is_active', 'UNIQUE(pharmacy_id, user_id) | ربط كل موظف بصيدلية محددة'],
    ['5. companies_suppliers', 'الشركات والموردون', 'id (UUID PK), name_ar, name_en, type (MANUFACTURER/SUPPLIER), country, api_mode (API/CSV/MANUAL)', 'INDEX(name_ar, name_en)'],
    ['6. drug_categories', 'التصنيفات الدوائية', 'id (UUID PK), parent_id (FK self), name_ar, name_en, taxonomy_type (THERAPEUTIC/SYSTEM/INDICATION), path', 'INDEX(parent_id, path) | تصنيف هرمي متعدد المستويات'],
    ['7. active_ingredients', 'المواد الفعالة', 'id (UUID PK), inn_name_en (UNIQUE), name_ar, atc_code, narrow_therapeutic_index (BOOL)', 'INDEX(inn_name_en, atc_code) | تمييز الأدوية الحرجة NTI'],
    ['8. drugs', 'الأدوية المرجعية', 'id (UUID PK), trade_name_ar, trade_name_en, scientific_name, manufacturer_id (FK), supplier_id (FK), category_id (FK), dosage_form, strength, pack_size, barcode (UNIQUE), rx_class (OTC/RX/CONTROLLED), reference_price_usd, storage_conditions, approval_status, verified_by (FK)', 'GIN INDEX(pg_trgm) على الأسماء العربية والإنجليزية + INDEX(barcode)'],
    ['9. drug_monographs', 'الملف الدوائي التفصيلي', 'drug_id (PK/FK), indications, warnings, contraindications, side_effects, interactions, composition, shelf_life_months, source_name, source_url, reviewed_at, reviewer_id (FK)', 'فصل النصوص السريرية الثقيلة لتحسين سرعة بحث الجدول الرئيسي'],
    ['10. drug_ingredients', 'ربط الأدوية بالمواد', 'drug_id (FK), ingredient_id (FK), strength_value, strength_unit, PRIMARY KEY(drug_id, ingredient_id)', 'يمكّن من استعلام المثائل المطابقة للمادة الفعالة فوراً'],
    ['11. drug_images', 'صور الأدوية', 'id (UUID PK), drug_id (FK), image_url, angle (FRONT/BOX/LEAFLET), is_primary', 'INDEX(drug_id)'],
    ['12. pharmacy_zones', 'واجهات وأقسام الصيدلية', 'id (UUID PK), pharmacy_id (FK), code, name_ar, pos_x, pos_y, width, height, color_hex', 'UNIQUE(pharmacy_id, code)'],
    ['13. shelf_units', 'وحدات الرفوف/الخزائن', 'id (UUID PK), zone_id (FK), code, name_ar, pos_x, pos_y, width, height, levels_count', 'UNIQUE(zone_id, code)'],
    ['14. shelf_levels', 'مستويات الرفوف', 'id (UUID PK), shelf_unit_id (FK), level_number, label', 'UNIQUE(shelf_unit_id, level_number)'],
    ['15. storage_bins', 'الأدراج والخانات', 'id (UUID PK), shelf_level_id (FK), bin_code, full_slot_code (UNIQUE), capacity', 'INDEX(full_slot_code) | مثال: PH01-Z1-R02-L3-B04'],
    ['16. inventory_items', 'مخزون الصيدلية والتشغيلات', 'id (UUID PK), pharmacy_id (FK), drug_id (FK), bin_id (FK storage_bins), batch_number, expiry_date, qty_on_hand, qty_reserved, sell_price_yer, version_no, updated_at', 'CHECK(qty_on_hand >= 0) | CHECK(qty_reserved <= qty_on_hand) | INDEX(pharmacy_id, drug_id, expiry_date)'],
    ['17. prescriptions', 'الوصفات الطبية', 'id (UUID PK), patient_id (FK), pharmacy_id (FK), image_object_key, status (DRAFT_UNVERIFIED/UNDER_REVIEW/PHARMACIST_VERIFIED/REJECTED), ocr_raw_json, reviewed_by (FK), reviewed_at, created_at', 'INDEX(patient_id, status) | حظر الصرف دون PHARMACIST_VERIFIED'],
    ['18. prescription_items', 'تفاصيل الوصفات', 'id (UUID PK), prescription_id (FK), extracted_text, matched_drug_id (FK), confidence_score, is_ambiguous (BOOL), dosage_text, frequency_text, duration_days, pharmacist_corrected_drug_id (FK), pharmacist_note', 'INDEX(prescription_id) | حفظ القراءة الآلية وتصحيح الصيدلي بشكل مستقل للمساءلة'],
    ['19. orders', 'الطلبات الإلكترونية', 'id (UUID PK), order_number (UNIQUE), customer_id (FK), pharmacy_id (FK), prescription_id (FK nullable), delivery_agent_id (FK), address_json, subtotal, delivery_fee, total_amount, payment_method (WALLET/COD), status, created_at', 'INDEX(pharmacy_id, status, created_at)'],
    ['20. order_items', 'بنود الطلبات', 'id (UUID PK), order_id (FK), inventory_item_id (FK), drug_id (FK), quantity, unit_price, line_total', 'INDEX(order_id) | قيد CHECK(quantity > 0)'],
    ['21. payments', 'المدفوعات والتسويات', 'id (UUID PK), order_id (FK), subscription_id (FK), provider (MFLOOS/JAWALI/FLOOSAK/COD), provider_tx_ref (UNIQUE), amount, currency, status, paid_at', 'UNIQUE(provider, provider_tx_ref) لمنع تسجيل الدفع مرتين'],
    ['22. subscription_plans', 'باقات الاشتراك', 'id (UUID PK), code (UNIQUE), name_ar, target_role, price_usd, duration_days, daily_token_limit, monthly_token_quota, is_active', 'أسعار مرنة قابلة للتعديل من Super Admin'],
    ['23. subscriptions', 'اشتراكات المستخدمين', 'id (UUID PK), user_id (FK), plan_id (FK), status (ACTIVE/SUSPENDED/EXPIRED), starts_at, ends_at, auto_renew', 'INDEX(user_id, status, ends_at)'],
    ['24. activation_codes', 'أكواد التفعيل', 'id (UUID PK), code_hash (UNIQUE), batch_id, plan_id (FK), duration_days, status (UNUSED/REDEEMED/REVOKED), redeemed_by (FK), redeemed_at, expires_at', 'تخزين Hash للكود + قفل ذري SELECT FOR UPDATE عند التفعيل'],
    ['25. token_transactions', 'سجل التوكن والاستهلاك', 'id (UUID PK), user_id (FK), op_type (OCR_SCAN/AI_HEALTH), source (DAILY_FREE/SUBSCRIPTION), delta, idempotency_key (UNIQUE), created_at', 'UNIQUE(idempotency_key) لمنع خصم التوكن مرتين عند إعادة الطلب'],
    ['26. doctors & appointments & consultations & notifications & audit_logs', 'الأطباء والاستشارات والإشعارات والتدقيق', 'doctors(license_no, specialty, verified_at), appointments(doctor_id, patient_id, slot_at, status), consultations(appointment_id, notes, rx_attachment_url), notifications(user_id, channel, status), audit_logs(id, actor_id, action, entity, entity_id, old_val, new_val, ip, created_at)', 'audit_logs بصلاحية INSERT ONLY (منع UPDATE/DELETE على مستوى قاعدة البيانات)'],
  ];

  const doc = buildDoc({
    docCode: 'DOC-09',
    titleAr: 'وثيقة تصميم قاعدة البيانات (Database Design)',
    titleEn: 'Relational Database Schema & ERD Specification',
    subtitle: 'تصميم قاعدة البيانات العلائقية الكاملة في PostgreSQL لـ 26+ جدولاً مع المفاتيح والفهارس وقواعد السلامة ومخطط ERD',
    relatedDocs: ['DOC-08 (الهندسة المعمارية)', 'DOC-10 (واجهات API)', 'DOC-12 (الأمان)'],
    sectionsOutline: [
      'مخطط العلاقات الكيانية الكامل (ERD)',
      'استراتيجية التصميم، الفهرسة العربية، وسلامة البيانات',
      'قاموس الجداول والأعمدة والقيود والفهارس (26+ جدولاً)',
    ],
    bodyChildren: [
      h1('1. مخطط العلاقات الكيانية (Entity Relationship Diagram)'),
      ...embedDiagram(`${DIAG}/06_Entity_Relationship_Diagram.png`, 'شكل (9-1): مخطط علاقات الكيانات الشامل (ERD) لمنصة الصيدلية الذكية', 600),

      h1('2. مبادئ التصميم وسلامة البيانات (Data Integrity Rules)'),
      bullet('اعتماد UUID v7 للمفاتيح الأساسية لتسهيل العمل دون إنترنت وتجنب تضارب المعرفات عند المزامنة.', 'المفاتيح الأساسية'),
      bullet('تقييد الأرصدة بقيود SQL الصارمة (qty_on_hand >= 0 و qty_reserved <= qty_on_hand) مع قفل متفائل (version_no) أو تشاؤمي (FOR UPDATE) عند تأكيد الطلب.', 'سلامة المخزون'),
      bullet('حفظ القراءة الآلية في prescription_items منفصلة عن تصحيح الصيدلي (pharmacist_corrected_drug_id) لضمان المساءلة السريرية وتدريب تقييم الدقة لاحقاً.', 'سلامة الوصفات'),
      bullet('منع حذف السجلات الطبية والمالية (Soft Delete عبر deleted_at) وجعل جدول audit_logs للإضافة فقط (Append-Only).', 'الاستبقاء والتدقيق'),

      h1('3. قاموس الجداول والأعمدة والقيود والفهارس'),
      makeTable(
        ['الجدول', 'الوصف', 'الأعمدة الرئيسية والمفاتيح (PK / FK)', 'الفهارس وقواعد السلامة'],
        tablesSpec,
        { colWidths: [15, 16, 40, 29], boldFirstCol: true }
      ),
    ],
  });

  await saveDocx(doc, path.join(F03, '09_Database_Design.docx'));
  console.log('Generated 09_Database_Design.docx');
}

// ===========================================================================
// FILE 10: 10_API_Specification.docx
// ===========================================================================
async function gen10() {
  const endpoints = [
    ['POST', '/api/v1/auth/otp/request', 'طلب رمز OTP للتسجيل أو الاستعادة', 'Public + Rate Limit (3/hr)', 'phone, purpose (REGISTER|LOGIN|RESET)', '200: {request_id, expires_in: 300}', '429 Too Many Requests / 400 Invalid Yemen Phone'],
    ['POST', '/api/v1/auth/otp/verify', 'التحقق من OTP وإصدار رموز الجلسة', 'Public', 'phone, otp_code, device_fingerprint', '200: {access_token, refresh_token, user}', '401 Invalid/Expired OTP / 423 Account Locked'],
    ['GET', '/api/v1/drugs/search', 'البحث الذكي عن الأدوية (عربي/إنجليزي/باركود)', 'Bearer JWT (أو Guest محدود)', 'q, barcode, form, strength, category_id, page', '200: {items: [{id, trade_name, active_ingredient, match_score}], total}', '400 Query Too Short (<2 chars)'],
    ['GET', '/api/v1/drugs/{drug_id}', 'عرض الملف الدوائي التفصيلي والبدائل', 'Bearer JWT', 'path: drug_id', '200: {profile, monograph_19_fields, same_ingredient_alternatives}', '404 Drug Not Found / Not Published'],
    ['POST', '/api/v1/prescriptions/scan', 'رفع صورة وصفة لمعالجتها بـ OCR وحجز توكن', 'Bearer JWT + Idempotency-Key', 'multipart/form-data: image, pharmacy_id?', '202: {prescription_id, status: "PROCESSING", token_used: 1}', '402 Daily Quota Exceeded (5/day) / 415 Bad Image'],
    ['GET', '/api/v1/prescriptions/{id}', 'جلب نتائج القراءة الأولية ونسب الثقة ومواقع المخزون', 'Bearer JWT (Owner/Pharmacist)', 'path: id', '200: {status, items: [{raw, drug_id, confidence, ambiguous, bin_slot}]}', '403 Forbidden / 404 Not Found'],
    ['PATCH', '/api/v1/prescriptions/{id}/verify', 'مراجعة وتصحيح واعتماد الوصفة من الصيدلي', 'Bearer JWT (Role: Pharmacist + 2FA)', 'items: [{item_id, approved_drug_id, dosage, note}], decision', '200: {status: "PHARMACIST_VERIFIED", verified_at}', '403 Not Licensed Pharmacist / 409 Already Processed'],
    ['POST', '/api/v1/pharmacies/{id}/shelf-map/nodes', 'إنشاء/تحديث الواجهات والرفوف والأدراج 2D', 'Bearer JWT (Owner/Pharmacist)', 'zones[], racks[], levels[], bins[] with (x,y,w,h)', '201: {created_slots_count, map_version}', '409 Duplicate Slot Code / 422 Non-empty Bin Delete'],
    ['PATCH', '/api/v1/pharmacies/{id}/inventory/move', 'نقل دواء من رف/درج إلى آخر أو تحديث الرصيد', 'Bearer JWT (Pharmacy Staff)', 'inventory_item_id, target_bin_id, delta_qty, batch', '200: {new_slot_code, qty_on_hand, version_no}', '409 Negative Stock / Version Mismatch'],
    ['POST', '/api/v1/offline/sync', 'مزامنة عمليات Outbox وسحب التحديثات التفاضلية', 'Bearer JWT (Pharmacy Staff)', 'last_sync_at, outbox_events: [{uuid, type, payload}]', '200: {applied[], conflicts[], server_deltas[]}', '422 Restricted Offline Op Rejected'],
    ['POST', '/api/v1/orders', 'إنشاء طلب شراء مع التحقق من قيود Rx/OTC', 'Bearer JWT (Customer)', 'pharmacy_id, items[], prescription_id?, address, payment_method', '201: {order_id, total, payment_url?, status}', '422 Rx Drug Requires Verified Prescription / 409 Out of Stock'],
    ['PATCH', '/api/v1/orders/{id}/status', 'تحديث حالة الطلب (تجهيز، استلام مندوب، تسليم، إرجاع)', 'Bearer JWT (Pharmacist/Courier)', 'next_status, proof_code?', '200: {order_id, status, updated_at}', '400 Invalid State Transition'],
    ['POST', '/api/v1/subscriptions/activate-code', 'تفعيل اشتراك بواسطة كود تفعيل مسبق الدفع', 'Bearer JWT', 'activation_code', '200: {subscription_id, plan, ends_at, daily_tokens}', '404 Invalid Code / 409 Already Redeemed'],
    ['POST', '/api/v1/ai-assistant/sessions/{id}/messages', 'إرسال أعراض للمساعد التثقيفي الآمن', 'Bearer JWT + Token Quota', 'message_text, context_answers[]', '200: {reply, red_flag_triggered, suggested_specialty, disclaimer}', '402 Quota Exhausted'],
    ['POST', '/api/v1/telehealth/appointments', 'حجز موعد استشارة طبية (مفعل بعد قرار 71/2025)', 'Bearer JWT (Feature Flag Enabled)', 'doctor_id, slot_at, chief_complaint', '201: {appointment_id, payment_required}', '503 Service Disabled Pending Regulatory License'],
    ['POST', '/api/v1/admin/import/drugs', 'استيراد دفعة أدوية من Excel/CSV لقائمة المراجعة', 'Bearer JWT (Admin/Reviewer + 2FA)', 'multipart: file.csv/xlsx, source_name', '202: {import_job_id, rows_queued}', '400 Schema Validation Error'],
  ];

  const doc = buildDoc({
    docCode: 'DOC-10',
    titleAr: 'وثيقة تصميم واجهات البرمجة (API Specification)',
    titleEn: 'RESTful API Specification & Contracts',
    subtitle: 'المواصفات الكاملة لنقاط النهاية (Endpoints)، التوثيق، التحقق من المدخلات، رموز الأخطاء، وأمثلة JSON',
    relatedDocs: ['DOC-08 (الهندسة المعمارية)', 'DOC-09 (قاعدة البيانات)', 'DOC-12 (الأمان)'],
    sectionsOutline: [
      'معايير التصميم الموحدة لواجهات RESTful API وإدارة الأخطاء',
      'تدفقات التسلسل الأساسية (Sequence Diagrams للوصفة، الشراء، والاشتراك)',
      'دليل نقاط النهاية الكامل (Endpoints Matrix)',
      'نماذج حزم JSON التفصيلية للعمليات الحرجة',
    ],
    bodyChildren: [
      h1('1. المعايير العامة لواجهات API'),
      bullet('جميع الواجهات تعمل عبر HTTPS TLS 1.3 تحت البادئة /api/v1 بصيغة JSON UTF-8 ودعم ترويسة Accept-Language: ar|en.', 'البروتوكول والترميز'),
      bullet('تُستخدم ترويسة Idempotency-Key (UUID) إلزامياً في عمليات مسح الوصفة، إنشاء الطلبات، الدفع، وتفعيل الأكواد لمنع التكرار عند تقطع شبكة الهاتف في اليمن.', 'منع التكرار (Idempotency)'),
      bullet('تعتمد الردود الخاطئة هيكلاً موحداً: { "error": { "code": "RX_VERIFICATION_REQUIRED", "message_ar": "...", "details": [] } }.', 'معيار الأخطاء'),

      h1('2. مخططات التسلسل الرئيسية (Sequence Diagrams)'),
      ...embedDiagram(`${DIAG}/09_Sequence_Prescription_Reading.png`, 'شكل (10-1): مخطط تسلسل قراءة الوصفة الطبية وبوابة الاعتماد الصيدلاني', 580),
      ...embedDiagram(`${DIAG}/10_Sequence_Order_Checkout.png`, 'شكل (10-2): مخطط تسلسل إتمام الطلب والتحقق من قيود الصرف والتوصيل', 580),
      ...embedDiagram(`${DIAG}/11_Sequence_Subscription_Activation.png`, 'شكل (10-3): مخطط تسلسل توليد وتفعيل أكواد الاشتراك بالقفل الذري', 560),

      h1('3. جدول مواصفات واجهات API الرئيسية'),
      makeTable(
        ['Method', 'Endpoint', 'الغرض', 'المصادقة', 'المدخلات', 'الاستجابة', 'أكواد الخطأ والتحقق'],
        endpoints,
        { colWidths: [8, 20, 17, 13, 14, 14, 14], centerCols: [1], boldFirstCol: true }
      ),

      h1('4. أمثلة JSON مرجعية للعمليات الحرجة'),
      h2('4.1 استجابة قراءة الوصفة الأولية (GET /api/v1/prescriptions/{id})'),
      p('{\n  "prescription_id": "0193a2b4-7c11-7000-8000-000000000101",\n  "status": "DRAFT_UNVERIFIED",\n  "can_dispense": false,\n  "safety_notice_ar": "نتيجة قراءة آلية أولية غير مؤكدة — يجب مراجعة الصيدلي قبل أي صرف.",\n  "items": [\n    {\n      "item_id": "itm_01",\n      "ocr_raw_text": "Augmentin 1g tab #14",\n      "confidence": 0.91,\n      "is_ambiguous": false,\n      "matched_drug": { "id": "drg_502", "trade_name": "Augmentin 1g", "rx_class": "RX" },\n      "dosage_extracted": { "dose": "1 tablet", "frequency": "Every 12 hours", "duration_days": 7 },\n      "pharmacy_stock": { "available": true, "qty": 18, "slot_code": "PH01-Z2-R01-L2-B03" }\n    },\n    {\n      "item_id": "itm_02",\n      "ocr_raw_text": "Az??ol 500",\n      "confidence": 0.44,\n      "is_ambiguous": true,\n      "candidates": ["Azithromycin 500mg", "Albendazole 400mg"],\n      "dosage_extracted": null\n    }\n  ]\n}', { size: 17 }),
      h2('4.2 رفض الطلب المخالف لقيود الأدوية الوصفية (HTTP 422)'),
      p('{\n  "error": {\n    "code": "RX_VERIFICATION_REQUIRED",\n    "message_ar": "الصنف (Amoxicillin 500mg) يتطلب وصفة طبية معتمدة من الصيدلي قبل إتمام الطلب.",\n    "blocked_drug_ids": ["drg_108"]\n  }\n}', { size: 17 }),
    ],
  });

  await saveDocx(doc, path.join(F03, '10_API_Specification.docx'));
  console.log('Generated 10_API_Specification.docx');
}

// ===========================================================================
// FILE 11: 11_AI_Architecture_and_Model_Analysis.docx
// ===========================================================================
async function gen11() {
  const aiFuncs = [
    ['1. استخراج نصوص الوصفات (OCR)', 'Preprocess (OpenCV) + Cloud Vision OCR / Multimodal Vision', 'Google Cloud Vision ($1.50/1k) مقابل Gemini Vision مقابل PaddleOCR مفتوح المصدر', 'لا يتطلب تدريباً من الصفر؛ يعتمد نماذج جاهزة مع Prompting موجه طبياً', 'دقة >92% للمطبوعة، وتنخفض إلى 55–75% في خط اليد الطبي الرديء', 'قراءة خاطئة للتركيز أو الاسم المتشابه (LASA Drugs) -> إبراز الشك وإلزام الصيدلي'],
    ['2. مطابقة الأدوية والكيانات (NER & Matching)', 'NLP Extraction + PostgreSQL pg_trgm + Levenshtein + RxNorm Synonyms', 'نموذج لغوي خفيف (Gemini Flash) + فهارس محلية مهيكلة', 'تجهيز قاموس المرادفات المحلية فقط (Zero Training)', 'دقة مطابقة >90% عند وضوح الأحرف الأساسية', 'اقتراح دواء مشابه بالاسم مختلف بالمادة -> عرض المادة الفعالة وإلزام التأكيد'],
    ['3. التعرف على صورة الدواء (Pill/Box Recognition)', 'OCR على العبوة + مطابقة باركود + Vector Similarity', 'Cloud Vision Text + OpenCLIP / Gemini Multimodal', 'مجموعة صور عبوات السوق اليمني (500–2,000 صورة مرجعية)', 'دقة >85% عند وضوح واجهة العلبة وإضاءة جيدة', 'تشابه عبوات نفس الشركة بتركيزات مختلفة -> إظهار التركيز بخط عريض والمطالبة بمسح الباركود'],
    ['4. البحث الدلالي ومعالجة العربية (Semantic & Arabic NLP)', 'Arabic Normalization + pg_trgm + Multilingual Embeddings', 'bge-m3 مفتوح المصدر أو Gemini Embeddings API', 'تضمين قاعدة الأدوية مرة واحدة عند الإدخال أو التحديث (تكلفة شبه صفرية)', 'تحسن كبير في البحث العامي/الأعراض والأخطاء الإملائية', 'استرجاع دواء بدواعي استعمال غير دقيقة -> تقييد البحث بالبيانات المعتمدة فقط'],
    ['5. المساعد الصحي التثقيفي (AI Health Assistant)', 'RAG على مراجع طبية موثقة + Guardrails + Red-Flag Classifier', 'Gemini Flash مع System Instructions صارمة + قاعدة أسئلة طوارئ حتمية', 'لا يُدرب نموذج من الصفر؛ يضبط بـ RAG وتقييم سريري مستمر', 'ممتاز في التثقيف والتوجيه؛ غير مصرح له بالتشخيص', 'الهلوسة الطبية أو اقتراح دواء -> حظر كتابة أسماء الأدوية الوصفية وإظهار إخلاء المسؤولية'],
    ['6. تحليل صور الأمراض الجلدية (Skin Analysis)', 'مؤجل لما بعد MVP (Won\'t Have for Now)', 'نماذج رؤية طبية متخصصة أو واجهات معتمدة بعد ترخيص هيئة الدواء/الصحة', 'يتطلب بيانات سريرية مرخصة وتجارب تحقق (Validation) على ألوان البشرة المحلية', 'تفاوت الدقة بحسب الإضاءة وجودة الكاميرا', 'خطر طبي وقانوني مرتفع (تطمين كاذب لحالة خبيثة أو عدوى) -> تأجيل تام لحين الترخيص'],
  ];

  const doc = buildDoc({
    docCode: 'DOC-11',
    titleAr: 'وثيقة معمارية الذكاء الاصطناعي وتحليل النماذج',
    titleEn: 'AI Architecture & Model Evaluation Analysis',
    subtitle: 'دراسة تقنيات OCR والرؤية الحاسوبية ومعالجة العربية والمساعد التثقيفي، التكاليف المتغيرة، حدود الدقة، ومكافحة الهلوسة',
    relatedDocs: ['DOC-04 (SRS)', 'DOC-08 (الهندسة المعمارية)', 'DOC-15 (تقييم نماذج AI)', 'DOC-19 (القانونية)'],
    sectionsOutline: [
      'مخطط مسار معالجة الوصفات الذكية وبوابات الأمان',
      'المقارنة الهندسية للوظائف الذكية الست (جاهز/API مقابل مفتوح المصدر مقابل تدريب)',
      'التكاليف التشغيلية المتغيرة وحدود الدقة السريرية',
      'منهجية منع الهلوسة الطبية والتحيز وحماية الخصوصية',
    ],
    bodyChildren: [
      h1('1. مسار معالجة الوصفات الطبية الذكي (AI Prescription Pipeline)'),
      p('يمر استخراج الوصفة بخمس مراحل متتابعة تبدأ بتحسين الصورة وتنتهي إلزامياً ببوابة التحقق الصيدلاني، ولا يسمح المخطط في أي حال بتحويل مخرجات الذكاء الاصطناعي إلى صرف تلقائي:'),
      ...embedDiagram(`${DIAG}/14_AI_Prescription_Processing_Flow.png`, 'شكل (11-1): تدفق معالجة الوصفة بالذكاء الاصطناعي وبوابات الثقة والمراجعة الصيدلانية', 540),

      h1('2. تحليل التقنيات والخيارات ومصادر البيانات والتدريب'),
      callout('fact', 'قرار معماري حاسم: لا حاجة لتدريب نماذج لغوية من الصفر', 'تثبت المقارنة التقنية أن تدريب نموذج OCR أو LLM طبي من الصفر يتطلب مئات آلاف الدولارات وبيانات سريرية مصنفة غير متوفرة حالياً، بينما توفر النماذج الجاهزة متعددة الوسائط وواجهات Vision OCR مع طبقة RAG ومحرك مطابقة دوائية محلي دقة أعلى بتكلفة هامشية منخفضة جداً ($0.0015–$0.004 لكل عملية).'),
      spacer(80),
      makeTable(
        ['الوظيفة الذكية', 'التقنية الموصى بها', 'مقارنة الخيارات', 'متطلبات البيانات والتدريب', 'حدود الدقة المتوقعة', 'المخاطر وآلية التحقق البشري'],
        aiFuncs,
        { colWidths: [14, 17, 17, 16, 15, 21], boldFirstCol: true }
      ),

      h1('3. ضوابط منع الهلوسة الطبية والفصل بين المستويات الخمسة'),
      p('يلتزم المساعد الصحي الذكي بفصل صارم في المخرجات والمنطق البرمجي بين المستويات الخمسة التالية:'),
      bullet('معلومات عامة موثقة عن الحالات الصحية (مسموح في المساعد الذكي عبر RAG موثق فقط).', '1. التثقيف الصحي'),
      bullet('أسئلة استيضاحية لرصد علامات الخطر (Red Flags) وتوجيه المريض للطوارئ أو التخصص المناسب (مسموح بضوابط حتمية).', '2. الفرز الأولي (Triage)'),
      bullet('عرض التداخلات الدوائية والتحذيرات الموثقة للصيدلي أو الطبيب المرخص فقط (مسموح للكوادر الطبية).', '3. دعم اتخاذ القرار (CDS)'),
      bullet('إصدار حكم مرضي قاطع للمريض — محظور كلياً على الذكاء الاصطناعي.', '4. التشخيص الطبي (محظور آلياً)'),
      bullet('تحديد دواء أو جرعة للمريض دون مراجعة طبيب/صيدلي — محظور كلياً على الذكاء الاصطناعي.', '5. وصف العلاج (محظور آلياً)'),

      h1('4. معايير التقييم الدورية لنماذج الذكاء الاصطناعي'),
      bullet('معدل التذكر الدوائي (Medication Entity Recall) >= 92% على الوصفات المطبوعة، وقياس معدل تصحيح الصيادلة أسبوعياً عبر جدول prescription_items.', 'تقييم OCR والمطابقة'),
      bullet('صفر إخفاقات في رصد حالات الطوارئ القياسية (Red-Flag Recall = 100%)، وصفر حالات وصف أدوية Rx من المساعد في اختبارات الـ Red Teaming الشهرية.', 'تقييم المساعد التثقيفي'),
    ],
  });

  await saveDocx(doc, path.join(F03, '11_AI_Architecture_and_Model_Analysis.docx'));
  console.log('Generated 11_AI_Architecture_and_Model_Analysis.docx');
}

// ===========================================================================
// FILE 12: 12_Security_and_Privacy_Plan.docx
// ===========================================================================
async function gen12() {
  const doc = buildDoc({
    docCode: 'DOC-12',
    titleAr: 'وثيقة خطة الأمن السيبراني وحماية البيانات الصحية',
    titleEn: 'Cybersecurity & Patient Privacy Plan',
    subtitle: 'ضوابط حماية بيانات المرضى والوصفات الطبية، إدارة الهوية وRBAC، منع استغلال التوكن والأكواد، والاستجابة للحوادث',
    relatedDocs: ['DOC-08 (الهندسة المعمارية)', 'DOC-09 (قاعدة البيانات)', 'DOC-18 (مصفوفة الصلاحيات)', 'DOC-19 (القانونية)'],
    sectionsOutline: [
      'تصنيف البيانات الحساسة وحماية معلومات المرضى (PHI)',
      'التشفير، إدارة الهوية (IAM)، والمصادقة الثنائية (2FA)',
      'حماية API وRate Limiting ومنع إساءة استخدام التوكن والأكواد',
      'حماية صور الوصفات، النسخ الاحتياطي، وسجل التدقيق',
      'إدارة الثغرات، خطة الاستجابة للحوادث، سياسات الاحتفاظ، والموافقة',
    ],
    bodyChildren: [
      h1('1. تصنيف البيانات وحماية المعلومات الصحية للمرضى'),
      p('تُصنّف صور الوصفات الطبية، سجلات الاستشارات، واستفسارات الأعراض بوصفها بيانات صحية حساسة (Protected Health Data) تخضع لأعلى مستوى حماية وعزل، ويُحظر استخدامها في تدريب نماذج خارجية أو مشاركتها مع المعلنين أو شركات الأدوية إلا بصورة إحصائية مجهولة الهوية تماماً (Anonymized & Aggregated).'),

      h1('2. التشفير وإدارة الهوية والصلاحيات'),
      makeTable(
        ['مجال الحماية', 'الضابط الأمني الإلزامي'],
        [
          ['تشفير النقل والبيانات الساكنة', 'TLS 1.3 إلزامي لجميع الاتصالات مع HSTS؛ وتشفير AES-256 لأقراص قاعدة البيانات وملفات Cloudflare R2 ومفاتيح الأسرار (KMS/Vault).'],
          ['كلمات المرور والـ OTP', 'تجزئة Argon2id لكلمات المرور، رموز OTP من 6 خانات صالحة 5 دقائق بحد أقصى 3 محاولات تحقق، وتجميد 15 دقيقة عند التكرار.'],
          ['التحقق الثنائي (2FA) والجلسات', 'TOTP/OTP إلزامي لـ Super Admin والصيادلة والأطباء والمالية؛ JWT قصير العمر (15 دقيقة) + Refresh Token مع تتبع بصمة الجهاز وإمكانية الإبطال الفوري.'],
          ['التحكم في الوصول (RBAC + Tenant Isolation)', 'تطبيق مصفوفة الصلاحيات العشر (DOC-18) مع إلزام تضمين pharmacy_id أو user_id في كل استعلام SQL لمنع ثغرات IDOR.'],
        ],
        { colWidths: [30, 70], boldFirstCol: true }
      ),

      h1('3. حماية واجهات API ومنع التحايل على التوكن والأكواد'),
      bullet('تطبيق Rate Limiting متعدد الطبقات عبر Cloudflare وRedis (مثلاً 60 طلباً/دقيقة للبحث، 5 طلبات/ساعة لإرسال OTP لنفس الرقم أو IP).', 'حماية API وSMS Pumping'),
      bullet('ربط الحصة المجانية (5 عمليات يومياً) برقم هاتف يمني موثق + بصمة الجهاز + فحص تشابه الصور (Perceptual Hash) لمنع رفع نفس الوصفة مراراً في حسابات وهمية.', 'منع إساءة استخدام التوكن'),
      bullet('توليد أكواد التفعيل بـ 128-بت عشوائية (CSPRNG) بصيغة XXXX-XXXX-XXXX، وحفظ Hash الكود فقط في القاعدة، وتفعيل الكود داخل Transaction مع قفل صف لمنع التفعيل المزدوج.', 'حماية أكواد التفعيل'),

      h1('4. حماية صور الوصفات، النسخ الاحتياطي، وسجل التدقيق'),
      bullet('تُحفظ صور الوصفات في حاويات خاصة غير معلنة (Private Buckets) دون بيانات EXIF، ويُمنح الصيدلي المعني فقط رابطاً موقعاً (Pre-signed URL) صالحاً لـ 5 دقائق، مع علامة مائية زمنية عند العرض.', 'أمان الوصفات الطبية'),
      bullet('نسخ احتياطي مشفر يومياً + WAL مستمر يُحفظ في موقع جغرافي منفصل، مع اختبار استعادة آلي شهري.', 'النسخ الاحتياطي والاستعادة'),
      bullet('سجل تدقيق Append-Only يوثق من قام بماذا ومتى ومن أي عنوان IP في العمليات الحساسة (مراجعة وصفة، تعديل مخزون، توليد/تفعيل كود، تعديل سعر، دخول إداري).', 'سجل التدقيق Audit Logs'),

      h1('5. إدارة الثغرات، الحوادث، الاحتفاظ بالبيانات، والموافقة الصريحة'),
      bullet('فحص اعتمادات البرمجيات أسبوعياً (SAST/SCA) واختبار اختراق سنوي قبل الإطلاق وبعد التحديثات الكبرى.', 'إدارة الثغرات'),
      bullet('خطة استجابة من 4 مراحل: رصد واحتواء خلال 1 ساعة (تدوير المفاتيح وإبطال الجلسات)، تحليل الأثر، استعادة من نسخة نظيفة، وإشعار المستخدمين والجهات المعنية حسب الضرورة.', 'إدارة الحوادث'),
      bullet('سياسة موافقة صريحة (Explicit Consent) قبل رفع أي وصفة أو استخدام المساعد الصحي، وسياسة احتفاظ: صور الوصفات المؤرشفة 24 شهراً (أو حسب المراجعة القانونية)، وسجلات التدقيق والفواتير 5 سنوات.', 'الموافقة والاحتفاظ'),
    ],
  });

  await saveDocx(doc, path.join(F03, '12_Security_and_Privacy_Plan.docx'));
  console.log('Generated 12_Security_and_Privacy_Plan.docx');
}

await gen08();
await gen09();
await gen10();
await gen11();
await gen12();
