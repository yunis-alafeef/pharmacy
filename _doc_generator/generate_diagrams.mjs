import path from 'node:path';
import { renderMermaidDiagram } from './lib/diagram_renderer.mjs';

const OUT_DIR = path.resolve('SMART_PHARMACY_PROJECT_DOCUMENTATION/07_Diagrams');

export const DIAGRAMS = {
  '01_System_Context_Diagram': `flowchart TB
    P["المريض / العميل<br/>Patient / Customer"]
    PH["الصيدلي / مالك الصيدلية<br/>Pharmacist & Owner"]
    DR["الطبيب المرخّص<br/>Licensed Physician"]
    DA["مندوب التوصيل<br/>Delivery Agent"]
    AD["الإدارة العليا والمراجعون<br/>Super Admin & Data Reviewers"]

    SP[["منصة الصيدلية الذكية<br/>Smart Pharmacy Platform<br/>(Core System)"]]

    OCR["خدمات OCR والذكاء الاصطناعي<br/>Google Vision / Gemini API"]
    DRUGDB["قواعد البيانات الدوائية<br/>openFDA / RxNorm / DailyMed / الهيئة"]
    PAY["بوابات الدفع والمحافظ اليمنية<br/>MFloos / Jawali / Floosak / COD"]
    SMS["بوابة الرسائل والإشعارات<br/>SMS OTP & Push Gateway"]
    MAPS["خدمات الخرائط والموقع<br/>Maps & Geocoding API"]
    SUPP["الموردون وشركات الأدوية<br/>API / Excel / CSV Import"]

    P <-->|"البحث، الوصفات، الطلبات، التثقيف الصحي"| SP
    PH <-->|"مراجعة الوصفات، المخزون، الخريطة الداخلية"| SP
    DR <-->|"الاستشارات الطبية عن بُعد (بترخيص)"| SP
    DA <-->|"تتبع واستلام وتسليم الطلبات"| SP
    AD <-->|"الحوكمة، التدقيق، الاشتراكات، المراجعة"| SP

    SP <-->|"استخراج النصوص والفرز التثقيفي"| OCR
    SP <-->|"مزامنة المراجع والتداخلات"| DRUGDB
    SP <-->|"معالجة المدفوعات والتحقق"| PAY
    SP -->|"رموز التحقق والتنبيهات"| SMS
    SP <-->|"تحديد الصيدليات وحساب التوصيل"| MAPS
    SUPP -->|"قوائم الأصناف والأسعار"| SP
`,

  '02_System_Architecture_Diagram': `flowchart TB
    subgraph Clients["طبقة العملاء | Client Layer"]
      MOB["تطبيق الهاتف (Flutter / React Native)<br/>+ SQLite Offline Cache"]
      WEB["بوابة الويب للصيدليات والإدارة والأطباء<br/>(React / TypeScript SPA)"]
    end

    subgraph Edge["طبقة البوابة والحماية | API Gateway & Edge"]
      GW["API Gateway / Reverse Proxy (Nginx / Kong)<br/>TLS 1.3 + Rate Limiting + WAF + JWT Verify"]
    end

    subgraph Core["النواة المعيارية المترابطة | Modular Monolith Backend"]
      M_AUTH["وحدة الهوية والصلاحيات<br/>Auth, OTP & RBAC"]
      M_CAT["وحدة الدواء والتصنيف والبحث<br/>Drug Catalog & Search"]
      M_PHARM["وحدة الصيدلية والفهرسة المكانية<br/>Pharmacy, Inventory & Shelf Map"]
      M_ORD["وحدة الطلبات والتوصيل<br/>Orders, Cart & Delivery"]
      M_SUB["وحدة الاشتراكات والتوكن<br/>Subscriptions, Codes & Quota"]
      M_TELE["وحدة الاستشارات الطبية<br/>Telehealth (Phase 3 / Licensed)"]
      M_SYNC["وحدة المزامنة دون إنترنت<br/>Offline Sync & Conflict Resolver"]
    end

    subgraph AI_Svc["خدمات الذكاء الاصطناعي المعزولة | Isolated AI Worker Service"]
      Q["Message Queue<br/>Redis / RabbitMQ"]
      AI_OCR["معالج الوصفات والـ OCR<br/>Preprocess + OCR + Fuzzy Drug Match"]
      AI_DOC["المساعد التثقيفي والفرز الأولي<br/>Guardrailed Health Assistant"]
    end

    subgraph Data["طبقة البيانات والتخزين | Data & Storage"]
      PG[("PostgreSQL + pg_trgm / pgvector<br/>البيانات العلائقية والبحث الدوائي")]
      RED[("Redis Cache<br/>الجلسات وحدود الاستخدام")]
      OBJ[("S3 / Cloudflare R2<br/>صور الوصفات والأدوية المشفرة")]
    end

    MOB <-->|"HTTPS / WSS + Offline Outbox"| GW
    WEB <-->|"HTTPS / WSS"| GW
    GW --> Core
    Core <-->|"مهام غير متزامنة"| Q
    Q <--> AI_Svc
    Core <--> PG
    Core <--> RED
    Core <--> OBJ
    AI_Svc <--> OBJ
    AI_Svc --> PG
`,

  '03_Use_Case_Diagram': `flowchart LR
    C(("المريض / العميل"))
    PH(("الصيدلي"))
    PO(("مالك الصيدلية"))
    DR(("الطبيب"))
    DA(("مندوب التوصيل"))
    SA(("مدير النظام<br/>Super Admin"))

    subgraph Platform["حالات الاستخدام الرئيسية — منصة الصيدلية الذكية"]
      UC1(["تسجيل الحساب والتحقق OTP"])
      UC2(["البحث الذكي عن الأدوية والبدائل"])
      UC3(["تصوير ورفع الوصفة الطبية OCR"])
      UC4(["مراجعة واعتماد الوصفة قبل الصرف"])
      UC5(["تحديد موقع الدواء بالخريطة الداخلية"])
      UC6(["إدارة المخزون والرفوف والأدراج"])
      UC7(["إتمام طلب الشراء والدفع والتوصيل"])
      UC8(["تفعيل كود الاشتراك وإدارة التوكن"])
      UC9(["استخدام المساعد التثقيفي الآمن"])
      UC10(["حجز وإجراء استشارة طبية عن بعد"])
      UC11(["استلام وتوصيل الطلبات"])
      UC12(["اعتماد الصيدليات ومراجعة البيانات والأكواد"])
    end

    C --- UC1
    C --- UC2
    C --- UC3
    C --- UC7
    C --- UC8
    C --- UC9
    C --- UC10

    PH --- UC3
    PH --- UC4
    PH --- UC5
    PH --- UC6
    PH --- UC7

    PO --- UC6
    PO --- UC8

    DR --- UC10
    DA --- UC11
    SA --- UC12
    SA --- UC8
`,

  '04_DFD_Level_0': `flowchart LR
    U["المريض / المستخدم"]
    PH["الصيدلي / الصيدلية"]
    DR["الطبيب"]
    SUP["الموردون والمصادر الدوائية"]
    ADM["الإدارة العليا"]

    P0(("0.0<br/>منصة الصيدلية الذكية<br/>Smart Pharmacy System"))

    U -->|"استعلام دواء، صورة وصفة، طلب شراء، أعراض تثقيفية"| P0
    P0 -->|"ملف دوائي، نتائج أولية، حالة الطلب، تنبيهات"| U

    PH -->|"بيانات المخزون، خريطة الرفوف، اعتماد الوصفة"| P0
    P0 -->|"طلبات الصرف، مواقع الأدوية، تقارير المبيعات"| PH

    DR -->|"الردود الطبية، ملخص الاستشارة"| P0
    P0 -->|"طلبات المواعيد، الملفات المرفقة"| DR

    SUP -->|"قوائم الأدوية والأسعار (API/CSV)"| P0
    ADM -->|"قواعد الحوكمة، أكواد التفعيل، اعتماد المحتوى"| P0
    P0 -->|"سجلات التدقيق، تقارير الأداء والمالية"| ADM
`,

  '05_DFD_Level_1': `flowchart TB
    U["المريض"]
    PH["الصيدلي"]
    ADM["مدير النظام"]

    P1(("1.0<br/>إدارة الهوية<br/>والتوكن والاشتراك"))
    P2(("2.0<br/>البحث والملف<br/>الدوائي المرجعي"))
    P3(("3.0<br/>قراءة الوصفة<br/>بالذكاء الاصطناعي"))
    P4(("4.0<br/>المخزون والفهرسة<br/>المكانية للصيدلية"))
    P5(("5.0<br/>المتجر والطلبات<br/>والتوصيل"))
    P6(("6.0<br/>التدقيق والتقارير<br/>والحوكمة"))

    D1[("D1: المستخدمون والاشتراكات")]
    D2[("D2: قاعدة الأدوية المرجعية")]
    D3[("D3: الوصفات والمراجعات")]
    D4[("D4: المخزون ومواقع الرفوف")]
    D5[("D5: الطلبات والمدفوعات")]
    D6[("D6: سجلات التدقيق")]

    U -->|"بيانات التسجيل / كود التفعيل"| P1
    P1 <--> D1
    P1 -->|"حصة التوكن المتاحة"| P3

    U -->|"اسم / باركود / صورة"| P2
    P2 <--> D2
    P2 -->|"معلومات دوائية معتمدة"| U

    U -->|"صورة الوصفة"| P3
    P3 <--> D2
    P3 -->|"مسودة أولية"| D3
    D3 -->|"طلب مراجعة"| PH
    PH -->|"تعديل واعتماد الصيدلي"| D3

    D3 -->|"الأدوية المعتمدة"| P4
    PH -->|"تحديث الرفوف والكميات"| P4
    P4 <--> D4
    P4 -->|"الموقع الدقيق والتوفر"| PH

    U -->|"سلة المشتريات وعنوان التوصيل"| P5
    P5 <--> D4
    P5 <--> D5
    P5 -->|"إشعار تجهيز الطلب"| PH

    P1 --> D6
    P3 --> D6
    P4 --> D6
    P5 --> D6
    D6 --> P6 --> ADM
`,

  '06_Entity_Relationship_Diagram': `erDiagram
    USERS ||--o{ SUBSCRIPTIONS : holds
    USERS ||--o{ TOKEN_TRANSACTIONS : logs
    USERS ||--o{ PRESCRIPTIONS : uploads
    USERS ||--o{ ORDERS : places
    USERS ||--o{ CONSULTATIONS : books
    USERS ||--o{ AUDIT_LOGS : triggers

    SUBSCRIPTION_PLANS ||--o{ SUBSCRIPTIONS : defines
    SUBSCRIPTION_PLANS ||--o{ ACTIVATION_CODES : generates
    USERS ||--o| ACTIVATION_CODES : redeems

    PHARMACIES ||--o{ PHARMACY_ZONES : contains
    PHARMACY_ZONES ||--o{ SHELF_UNITS : contains
    SHELF_UNITS ||--o{ SHELF_LEVELS : has
    SHELF_LEVELS ||--o{ STORAGE_BINS : divides_into
    PHARMACIES ||--o{ INVENTORY_ITEMS : stocks
    DRUGS ||--o{ INVENTORY_ITEMS : stocked_as
    INVENTORY_ITEMS }o--|| STORAGE_BINS : located_at

    MANUFACTURERS ||--o{ DRUGS : produces
    DRUG_CATEGORIES ||--o{ DRUGS : classifies
    ACTIVE_INGREDIENTS ||--o{ DRUG_INGREDIENTS : links
    DRUGS ||--o{ DRUG_INGREDIENTS : contains
    DRUGS ||--o{ DRUG_IMAGES : has

    PRESCRIPTIONS ||--o{ PRESCRIPTION_ITEMS : extracts
    DRUGS ||--o{ PRESCRIPTION_ITEMS : matched_to
    PHARMACIES ||--o{ ORDERS : fulfills
    ORDERS ||--o{ ORDER_ITEMS : includes
    ORDERS ||--o| PAYMENTS : settled_by

    DOCTORS ||--o{ APPOINTMENTS : schedules
    DOCTORS ||--o{ CONSULTATIONS : conducts
    APPOINTMENTS ||--o| CONSULTATIONS : becomes
`,

  '07_Deployment_Diagram': `flowchart TB
    subgraph EdgeNet["شبكة الحافة والحماية | Edge & CDN"]
      CF["Cloudflare DNS / WAF / SSL<br/>DDoS Protection"]
    end

    subgraph AppCluster["عقدة التطبيقات السحابية | Application VPC"]
      LB["Nginx Reverse Proxy & Load Balancer"]
      API1["Core API Instance 1<br/>(Node.js / NestJS)"]
      API2["Core API Instance 2<br/>(Node.js / NestJS)"]
      WRK["AI Worker Nodes<br/>(OCR Pipeline & LLM Orchestrator)"]
    end

    subgraph DataTier["طبقة البيانات والنسخ الاحتياطي | Data & Backup Tier"]
      PG_M[("PostgreSQL Primary<br/>(Encrypted Volume)")]
      PG_R[("PostgreSQL Read Replica")]
      REDIS[("Redis Cluster<br/>(Queue & Rate Limits)")]
      R2[("Cloudflare R2 / S3<br/>(Encrypted Prescriptions)")]
      BKP[("Automated Offsite Backups<br/>Daily + WAL PITR")]
    end

    subgraph Clients["أجهزة المستخدمين | Client Devices"]
      M_APP["Mobile App (Android / iOS)<br/>Local SQLite + Encrypted Token"]
      P_WEB["Pharmacy & Admin Web Portal"]
    end

    M_APP --> CF
    P_WEB --> CF
    CF --> LB
    LB --> API1
    LB --> API2
    API1 <--> REDIS
    API2 <--> REDIS
    REDIS <--> WRK
    API1 --> PG_M
    API2 --> PG_M
    PG_M --> PG_R
    API1 --> R2
    WRK --> R2
    PG_M --> BKP
`,

  '08_Component_Diagram': `flowchart TB
    subgraph API_Layer["طبقة الواجهات | REST & WebSocket Controllers"]
      C1["Auth & OTP Controller"]
      C2["Drug Search & Profile Controller"]
      C3["Prescription AI Controller"]
      C4["Pharmacy & Shelf Map Controller"]
      C5["E-Commerce & Delivery Controller"]
      C6["Subscription & Token Controller"]
      C7["Telehealth & AI Assistant Controller"]
    end

    subgraph Domain_Layer["طبقة منطق الأعمال | Domain Services & Guards"]
      S1["RBAC & Device Session Guard"]
      S2["Token Quota & Anti-Abuse Engine"]
      S3["Prescription Verification Gate<br/>(يمنع الصرف دون مراجعة الصيدلي)"]
      S4["Drug Fuzzy & Synonym Matcher"]
      S5["2D Shelf Coordinate Locator"]
      S6["Offline Conflict Resolution Engine"]
      S7["Medical Safety & Red-Flag Filter"]
    end

    subgraph Infra_Layer["طبقة البنية التحتية | Adapters"]
      I1["PostgreSQL Repository (Prisma/Drizzle)"]
      I2["Vision OCR / Gemini Adapter"]
      I3["Yemeni Wallet & Payment Adapter"]
      I4["SMS OTP & FCM Push Adapter"]
      I5["Encrypted Object Storage Adapter"]
    end

    API_Layer --> Domain_Layer
    Domain_Layer --> Infra_Layer
`,

  '09_Sequence_Prescription_Reading': `sequenceDiagram
    autonumber
    actor U as المريض / المستخدم
    participant App as تطبيق الهاتف
    participant API as خادم المنصة (Core API)
    participant Q as صف التوكن والمهام (Redis)
    participant AI as محرك OCR والذكاء الاصطناعي
    actor PH as الصيدلي المراجع

    U->>App: التقاط أو رفع صورة الوصفة الطبية
    App->>API: POST /prescriptions/scan (صورة + Idempotency Key)
    API->>Q: التحقق من الرصيد اليومي (5 مجانية) أو الاشتراك
    alt الرصيد غير كافٍ
      API-->>App: 402 Payment Required (تجاوز الحد اليومي)
    else الرصيد متاح
      API->>Q: حجز 1 توكن مبدئياً + إرسال مهمة OCR
      API-->>App: 202 Accepted (prescription_id, status=PROCESSING)
      Q->>AI: معالجة الصورة (تحسين + OCR + مطابقة قاعدة الأدوية)
      AI-->>API: نتائج أولية + نسب الثقة + كلمات غير مؤكدة
      API->>API: حفظ كمسودة DRAFT_UNVERIFIED (يمنع الصرف الآلي)
      API-->>App: إشعار بالنتائج الأولية غير المؤكدة + تنبيه طبي
      U->>API: إرسال الوصفة للصيدلية المختارة للمراجعة
      API->>PH: تنبيه بوجود وصفة جديدة بانتظار الاعتماد
      PH->>API: مراجعة الصورة، تصحيح الأسماء/الجرعات، فحص التوفر والموقع
      PH->>API: اعتماد الوصفة (status=PHARMACIST_VERIFIED)
      API-->>App: عرض الوصفة المعتمدة + التكلفة + خيارات الشراء
    end
`,

  '10_Sequence_Order_Checkout': `sequenceDiagram
    autonumber
    actor U as المريض
    participant API as خادم الطلبات
    participant INV as محرك المخزون الصيدلاني
    participant PAY as بوابة الدفع / المحفظة
    actor PH as الصيدلي
    actor DA as مندوب التوصيل

    U->>API: إضافة أصناف للسلة وتحديد العنوان والصيدلية
    API->>INV: التحقق من توفر الأصناف + فحص قيود الوصفة (Rx vs OTC)
    alt صنف يتطلب وصفة دون وصفة معتمدة
      API-->>U: رفض الإتمام + طلب إرفاق وصفة ومراجعة الصيدلي
    else الأصناف مجازة ومتوفرة
      API->>INV: حجز الكمية مؤقتاً (Reservation TTL 15m)
      API-->>U: ملخص السلة + رسوم التوصيل + خيارات الدفع
      U->>API: تأكيد الطلب (الدفع الإلكتروني أو عند الاستلام COD)
      opt دفع إلكتروني عبر محفظة
        API->>PAY: طلب خصم / تفويض الدفع
        PAY-->>API: تأكيد العملية (Transaction Ref)
      end
      API->>PH: إشعار بطلب جديد + قائمة مواقع الرفوف للتجهيز
      PH->>API: تأكيد التجهيز (status=READY_FOR_PICKUP)
      API->>DA: إسناد مهمة التوصيل وتزويد المسار
      DA->>API: تحديث الحالة إلى تم التسليم (DELIVERED)
      API->>INV: خصم نهائي من المخزون وإصدار الفاتورة
      API-->>U: إشعار بإتمام التسليم وتقييم الخدمة
    end
`,

  '11_Sequence_Subscription_Activation': `sequenceDiagram
    autonumber
    actor SA as الإدارة (Super Admin)
    actor U as المستخدم / الصيدلية
    participant API as خادم الاشتراكات
    participant DB as قاعدة البيانات
    participant AUD as سجل التدقيق (Audit Log)

    SA->>API: إنشاء دفعة أكواد تفعيل (الباقة، المدة، العدد)
    API->>API: توليد أكواد عشوائية مشفرة (CSPRNG + Hash)
    API->>DB: حفظ الأكواد بحالة UNUSED
    API-->>SA: تصدير قائمة الأكواد الآمنة

    U->>API: إدخال كود التفعيل (POST /subscriptions/activate)
    API->>DB: بدء معاملة ذرية (Atomic Transaction + Row Lock)
    API->>DB: التحقق من صلاحية الكود وعدم استخدامه أو انتهائه
    alt الكود غير صالح أو مستخدم مسبقاً
      API->>AUD: تسجيل محاولة تفعيل فاشلة (Rate Limit Check)
      API-->>U: 400 / 409 كود غير صالح أو مستخدم
    else الكود سليم
      API->>DB: تحديث الكود إلى REDEEMED وربطه بـ user_id
      API->>DB: تفعيل الاشتراك وتحديث حصة التوكن والصلاحيات
      API->>AUD: توثيق عملية التفعيل كاملة
      API-->>U: 200 OK تم تفعيل الباقة بنجاح
    end
`,

  '12_Activity_Pharmacy_Management': `flowchart TD
    Start(["دخول الصيدلي / مالك الصيدلية"]) --> Auth{"تحقق الصلاحية<br/>RBAC & 2FA"}
    Auth -->|مرفوض| EndFail(["رفض الدخول وتسجيل الحدث"])
    Auth -->|مقبول| Dash["لوحة إدارة الصيدلية"]

    Dash --> Action{"اختيار العملية"}
    Action -->|"إدارة الخريطة والرفوف"| MapFlow["إنشاء/تعديل الواجهات والرفوف والأدراج"]
    MapFlow --> AssignSlot["ربط الدواء بكود الموقع الدقيق<br/>(مثال: Z1-R03-L2-B04)"]
    AssignSlot --> SaveDB[("حفظ وتحديث الفهرس المكاني")]

    Action -->|"تحديث المخزون"| InvFlow["إدخال كميات جديدة / نقل دواء / جرد"]
    InvFlow --> BatchCheck{"فحص تاريخ الصلاحية<br/>والباركود"}
    BatchCheck -->|منتهي أو تالف| Quarantine["عزل الصنف ومنع البيع"]
    BatchCheck -->|صالح| SaveDB

    Action -->|"مراجعة الوصفات الواردة"| RxFlow["فتح صورة الوصفة والنتائج الأولية"]
    RxFlow --> Verify{"مطابقة الجرعة والمخزون"}
    Verify -->|توضيح مطلوب| ContactU["التواصل مع المريض / الطبيب"]
    Verify -->|مؤكد| ApproveRx["اعتماد الوصفة وإظهار موقع الرف"]
    ApproveRx --> PrepareOrder["تجهيز الطلب للتسليم أو التوصيل"]
    PrepareOrder --> EndOK(["إنهاء وتحديث سجل العمليات"])
`,

  '13_Offline_Synchronization_Flow': `flowchart TB
    Dev["تطبيق الهاتف (Offline-First Module)"]
    LocalDB[("SQLite / Encrypted Local DB<br/>بيانات الأدوية + خريطة الصيدلية + Outbox Queue")]

    Dev --> NetCheck{"هل الاتصال بالإنترنت متاح؟"}
    NetCheck -->|"لا (Offline Mode)"| LocalOps["تنفيذ البحث الدوائي المحلي<br/>وعرض مواقع الرفوف المخزنة"]
    LocalOps --> WriteOp{"هل توجد عملية تعديل؟<br/>(جرد / نقل رف / طلب مسودة)"}
    WriteOp -->|"نعم"| QueueOut["حفظ العملية في Outbox<br/>مع UUID + Timestamp + DeviceVersion"]
    QueueOut --> RuleLimit["منع العمليات الحساسة دون اتصال:<br/>(تفعيل كود اشتراك، خصم توكن مدفوع، صرف وصفة مقيدة)"]
    WriteOp -->|"لا"| LocalDB

    NetCheck -->|"نعم (Online Sync)"| SyncUp["إرسال طابور Outbox بالترتيب<br/>مع Idempotency-Key"]
    SyncUp --> ServerCheck{"خادم المزامنة — كشف التعارض<br/>Conflict Detection"}
    ServerCheck -->|"لا يوجد تعارض"| Apply["تطبيق التغيير على الخادم<br/>وتأكيد الحفظ"]
    ServerCheck -->|"تعارض في المخزون أو التوكن"| Policy["تطبيق سياسة الفصل:<br/>1. المخزون والطلبات: الخادم مرجع نهائي (Server-Wins)<br/>2. نقل الرفوف: آخر تعديل موثق مع إشعار الصيدلي"]
    Policy --> Notify["إرسال إشعار تعارض للمراجعة إن لزم"]
    Apply --> DeltaPull["سحب التحديثات التفاضلية (Delta Sync)<br/>لأدوية الصيدلية والكتالوج"]
    DeltaPull --> LocalDB
`,

  '14_AI_Prescription_Processing_Flow': `flowchart TD
    In(["استلام صورة الوصفة الطبية"]) --> ImgPrep["معالجة أولية للصورة<br/>تصحيح الإمالة، التباين، التمويه الاختياري للبيانات الشخصية"]
    ImgPrep --> OCR["طبقة استخراج النصوص<br/>Cloud Vision OCR / Multimodal Vision"]
    OCR --> Parse["استخلاص الكيانات الطبية (NER)<br/>الاسم الدوائي، التركيز، الشكل، الجرعة، التكرار، المدة"]
    Parse --> Match["مطابقة قاعدة البيانات الدوائية<br/>Fuzzy Matching + RxNorm + المرادفات التجارية"]
    Match --> Conf{"فحص درجة الثقة<br/>Confidence Threshold"}

    Conf -->|"ثقة عالية >= 0.85"| HighTag["وسم الصنف: مرشح قوي<br/>(يبقى غير مؤكد حتى المراجعة)"]
    Conf -->|"ثقة متوسطة 0.60 - 0.84"| MedTag["وسم الصنف: يحتاج تحققاً<br/>+ عرض أقرب 3 بدائل محتملة"]
    Conf -->|"ثقة منخفضة < 0.60 أو خط يد غير مقروء"| LowTag["تمييز الكلمة باللون التحذيري<br/>إخفاء أي جرعة تخمينية وطلب مراجعة بشرية"]

    HighTag --> InvMatch["مطابقة مخزون الصيدلية وتحديد موقع الرف"]
    MedTag --> InvMatch
    LowTag --> InvMatch

    InvMatch --> Gate{"بوابة الأمان الدوائي<br/>Safety & Pharmacist Gate"}
    Gate -->|"عرض للمريض"| PatientView["عرض مبدئي للتحقق فقط<br/>(تنبيه: لا يُعتد به كوصفة معتمدة)"]
    Gate -->|"إرسال للصيدلي"| PharmVerify["مراجعة الصيدلي، تعديل الجرعات، تأكيد الدواء"]
    PharmVerify --> Approved(["وصفة مراجعة ومعتمدة للصرف"])
`,

  '15_Pharmacy_Shelf_Mapping_Diagram': `flowchart TB
    PH["الصيدلية (Pharmacy Branch)<br/>مثال: صيدلية الشفاء — فرع صنعاء"]

    PH --> Z1["الواجهة / القسم (Zone)<br/>Z1: الأدوية المزمنة والباطنية"]
    PH --> Z2["الواجهة / القسم (Zone)<br/>Z2: المضادات الحيوية والالتهابات"]
    PH --> Z3["الواجهة / القسم (Zone)<br/>Z3: سلسلة التبريد والثلاجة (2-8°C)"]

    Z1 --> R1["وحدة الرفوف (Rack / Cabinet)<br/>R01: خزانة الضغط والسكري"]
    Z1 --> R2["وحدة الرفوف (Rack / Cabinet)<br/>R02: خزانة الجهاز الهضمي"]

    R1 --> L1["مستوى الرف (Shelf Level)<br/>L1: الرف العلوي"]
    R1 --> L2["مستوى الرف (Shelf Level)<br/>L2: الرف الأوسط (مستوى النظر)"]

    L2 --> B1["الدرج / الخانة (Bin / Drawer)<br/>B01: خانة 1 (إحداثيات 2D: X=120, Y=240)"]
    L2 --> B2["الدرج / الخانة (Bin / Drawer)<br/>B02: خانة 2 (إحداثيات 2D: X=180, Y=240)"]

    B1 --> Code["كود الموقع الفريد (Slot Code)<br/>PH01-Z1-R01-L2-B01<br/>مربوط بالدواء: Metformin 500mg + الرصيد: 42 علبة"]
`
};

for (const [name, code] of Object.entries(DIAGRAMS)) {
  const res = renderMermaidDiagram(name, code, OUT_DIR);
  console.log(`Rendered ${name}: ${res.width}x${res.height}`);
}
