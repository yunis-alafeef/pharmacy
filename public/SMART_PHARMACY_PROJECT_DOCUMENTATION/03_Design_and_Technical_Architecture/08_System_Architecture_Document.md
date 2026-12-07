[🏠 الدليل الرئيسي للمستودع (README)](../README.md) | [📑 الفهرس الشامل](../00_MASTER_DOCUMENT_INDEX.md) | [📄 نسخة PDF](./08_System_Architecture_Document.pdf) | [📝 نسخة DOCX](./08_System_Architecture_Document.docx)

# وثيقة الهندسة المعمارية للنظام
**System Architecture Document (SAD)**

> المقارنة المعمارية المبررة، تصميم الطبقات الـ 12، الفهرسة المكانية 2D، وبروتوكول المزامنة دون إنترنت

| البيان | التفاصيل |
| --- | --- |
| **رمز الوثيقة** | `DOC-08` |
| **الإصدار والتاريخ** | `v1.0` — 2026-12-07 |
| **النطاق المستهدف** | الجمهورية اليمنية |
| **جهة الإعداد** | الفريق الاستشاري المتكامل (تحليل الأعمال، هندسة الأنظمة، الجدوى، الأمن السيبراني، الأنظمة الصحية) |
| **الوثائق المرتبطة** | [DOC-04 (SRS)](../02_Requirements_Analysis/04_Software_Requirements_Specification.md) • [DOC-09 (قاعدة البيانات)](09_Database_Design.md) • [DOC-10 (واجهات API)](10_API_Specification.md) • [DOC-11 (الذكاء الاصطناعي)](11_AI_Architecture_and_Model_Analysis.md) • [DOC-12 (الأمان)](12_Security_and_Privacy_Plan.md) |

## هيكل المحاور الرئيسية

1. المقارنة المعمارية: Modular Monolith مقابل Microservices مقابل Hybrid
2. التوصية المعمارية النهائية والمبررات الهندسية والمالية
3. التصميم التفصيلي للطبقات الـ 12 (Frontend, Backend, DB, AI, Gateway, Auth, Cache, Queue, Storage, Monitoring, Backup, Offline)
4. التصميم التقني لخريطة الصيدلية الداخلية 2D وبروتوكول المزامنة دون إنترنت

---

## 1. المقارنة المعمارية لاختيار النمط الأنسب

تتعمد كثير من المشاريع الناشئة اعتماد Microservices دون مبرر تشغيلي، مما يضاعف كلفة البنية السحابية وفريق DevOps ويعقّد المعاملات الذرية (مثل خصم المخزون والتوكن). يقارن الجدول الآتي بين الخيارات الثلاثة لمشروع الصيدلية الذكية:

| معيار التقييم | Modular Monolith (المترابط المعياري) | Microservices (الخدمات المصغرة) | Hybrid (نواة معيارية + خدمة AI معزولة) |
| --- | --- | --- | --- |
| تكلفة الاستضافة الشهرية | منخفضة ($96–$160/شهر) | مرتفعة ($350–$800+/شهر) | مثالية ومضبوطة ($150–$220/شهر) |
| سلامة المعاملات الذرية (ACID) | عالية جداً (Transaction واحد في PostgreSQL) | معقدة (تتطلب Saga / 2PC) | عالية للنواة الأساسية (الطلبات، المخزون، التوكن) |
| تعقيد التطوير والـ DevOps | بسيط ومناسب لفريق 3–6 مطورين | مرتفع جداً (Service Mesh, Tracing) | متوازن وقابل للصيانة السريعة |
| عزل أحمال الذكاء الاصطناعي والـ OCR | يؤثر على خيوط الخادم الرئيسي إن لم يُفصل | معزول بالكامل | معزول بالكامل عبر Redis Queue + AI Worker |
| قابلية التوسع المستقبلي | ممتازة عند الحاجة عبر استخراج وحدات محددة | عالية من اليوم الأول دون حاجة فعلية مبكرة | تجمع بساطة Monolith مع مرونة توسيع AI وTelehealth |

> [!TIP]
> **التوصية المعمارية النهائية: Hybrid Modular Monolith + Isolated AI Worker**
>
> يُوصى باعتماد نمط Hybrid: بناء نواة المنصة الخلفية كـ Modular Monolith منظم في وحدات معزولة برمجياً (Domain Modules: Auth, Catalog, Pharmacy/Shelf, Orders, Subscriptions/Tokens, OfflineSync, Telehealth) ضمن مستودع وخدمة نشر واحدة مترابطة عبر قاعدة بيانات PostgreSQL مع فواصل منطقية صارمة، مع عزل محرك OCR والذكاء الاصطناعي في خدمة Worker مستقلة تتواصل عبر Redis Message Queue.
> المبررات: (1) تضمن المعاملات الذرية ACID لحجز المخزون وتفعيل أكواد الاشتراك وخصم التوكن دون مشاكل التوزيع، (2) تخفض فاتورة الخوادم في السنة الأولى إلى ~150$ شهرياً، (3) تمنع تعطل واجهات التطبيق أثناء معالجة صور الوصفات الثقيلة، و(4) تتيح استخراج وحدة المتجر أو الاستشارات إلى خدمة مستقلة مستقبلاً إذا تجاوزت المنصة 500 صيدلية.

![شكل (8-1): المخطط العام للهندسة المعمارية المقترحة (Hybrid Modular Monolith)](../07_Diagrams/02_System_Architecture_Diagram.png)

*شكل (8-1): المخطط العام للهندسة المعمارية المقترحة (Hybrid Modular Monolith)* — [SVG](../07_Diagrams/02_System_Architecture_Diagram.svg) | [Mermaid (.mmd)](../07_Diagrams/02_System_Architecture_Diagram.mmd)

<details>
<summary>عرض كود المخطط المصدري (Mermaid)</summary>

```mermaid
flowchart TB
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
```

</details>

## 2. التصميم التفصيلي للطبقات الـ 12 للنظام

| المكون المعماري | التقنية المقترحة | الدور الهندسي والمبررات |
| --- | --- | --- |
| 1. Frontend Architecture | Mobile: Flutter أو React Native (مع SQLite) \| Web: React + TypeScript + Tailwind | تطبيق موحد لنظامي Android/iOS بحزمة خفيفة لواقع الشبكة اليمنية، وبوابة ويب سريعة للصيدلي والإدارة. |
| 2. Backend Architecture | Node.js (NestJS / TypeScript) — Modular Monolith | تنظيم صارم بوحدات DI، التحقق بالـ Zod/DTO، وتوافق لغوي مع فريق الويب. |
| 3. Database Architecture | PostgreSQL 16 (Primary + Read Replica) + pg_trgm + pgvector | دعم ACID، البحث التقريبي العربي/الإنجليزي بـ Trigram، والبحث الدلالي مستقبلاً بـ pgvector. |
| 4. AI Services Architecture | Python FastAPI Worker أو Node AI Orchestrator معزول | تنفيذ Preprocessing للصور، استدعاء Vision OCR، NER، وحماية Guardrails للمساعد الصحي. |
| 5. API Gateway | Cloudflare WAF + Nginx Reverse Proxy | توجيه الطلبات، إنهاء TLS 1.3، تقييد المعدل Rate Limiting، وحماية DDoS. |
| 6. Authentication | JWT قصير العمر (15 د) + Refresh Token مجمّع + OTP + TOTP 2FA | أمان عالٍ مع قدرة الإبطال الفوري للجلسات والأجهزة المشبوهة. |
| 7. Caching | Redis 7 Cluster | تخزين جلسات OTP، عدادات التوكن الذرية (Lua/INCR)، ونتائج البحث الدوائي الأكثر تكراراً. |
| 8. Message Queue | BullMQ / Redis Streams (أو RabbitMQ عند التوسع) | طابور مهام OCR، إرسال الإشعارات، ومعالجة ملفات استيراد الموردين غير المتزامنة. |
| 9. File Storage | Cloudflare R2 (متوافق S3 بدون رسوم Egress) | حفظ صور الوصفات والأدوية المشفرة بـ $0.015/GB مع Signed URLs قصيرة العمر (5 دقائق). |
| 10. Monitoring | Prometheus + Grafana + Sentry + Structured JSON Logs | رصد زمن الاستجابة، أخطاء التطبيق، ومراقبة استهلاك AI والتوكن لحظياً. |
| 11. Backup & DR | pg_basebackup + WAL Archiving يومي لـ R2 في منطقة منفصلة | ضمان RPO <= 1 ساعة وRTO <= 4 ساعات مع اختبار استعادة شهري. |
| 12. Offline Synchronization | SQLite + FTS5 + Outbox Table + Delta Sync Endpoints | عمل كامل للبحث والخريطة الداخلية دون شبكة ومزامنة آمنة عند عودة الاتصال. |

![شكل (8-2): مخطط النشر السحابي والبنية التحتية (Deployment Diagram)](../07_Diagrams/07_Deployment_Diagram.png)

*شكل (8-2): مخطط النشر السحابي والبنية التحتية (Deployment Diagram)* — [SVG](../07_Diagrams/07_Deployment_Diagram.svg) | [Mermaid (.mmd)](../07_Diagrams/07_Deployment_Diagram.mmd)

<details>
<summary>عرض كود المخطط المصدري (Mermaid)</summary>

```mermaid
flowchart TB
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
```

</details>

![شكل (8-3): مخطط المكونات البرمجية وبوابات الأمان والتحقق (Component Diagram)](../07_Diagrams/08_Component_Diagram.png)

*شكل (8-3): مخطط المكونات البرمجية وبوابات الأمان والتحقق (Component Diagram)* — [SVG](../07_Diagrams/08_Component_Diagram.svg) | [Mermaid (.mmd)](../07_Diagrams/08_Component_Diagram.mmd)

<details>
<summary>عرض كود المخطط المصدري (Mermaid)</summary>

```mermaid
flowchart TB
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
```

</details>

## 3. التصميم الهندسي لفهرسة الصيدلية الداخلية (2D Spatial Shelf Mapping)

لتحقيق التوازن بين السهولة التشغيلية للصيدلي والدقة البصرية، يُوصى بتمثيل الصيدلية بنموذج هجين يجمع بين الهرمية الهيكلية الخماسية ومخطط إحداثيات ثنائي الأبعاد (2D Floor Canvas) بدلاً من النمذجة ثلاثية الأبعاد 3D المكلفة وغير العملية على الهواتف المتوسطة:

- **المستوى 1 — الواجهة/القسم:** كل صيدلية تحتوي على واجهات/أقسام (Zones: Z1, Z2...) تمثل بإحداثيات (x, y, width, height, rotation) على لوحة 2D قياسية (مثلاً 1000×800 وحدة).
- **المستوى 2 — وحدة الرفوف:** داخل كل واجهة تُعرّف وحدات الرفوف/الخزائن (Racks: R01, R02...) مع موقعها النسبي داخل القسم.
- **المستوى 3 — مستوى الرف:** كل وحدة رفوف تضم مستويات رأسية (Shelf Levels: L1 أعلى إلى L5 أسفل).
- **المستوى 4 — الدرج/الخانة:** كل مستوى ينقسم إلى خانات أو أدراج (Storage Bins: B01, B02...) ولكل خانة رمز فريد: PH01-Z1-R01-L2-B01.
- **تجربة الاستخدام:** عند البحث عن دواء أو فتح وصفة، تُسلّط الخريطة الضوء (Highlight) على الخزانة في مسقط 2D وتعرض شريط المستوى والدرج باللون التركوازي المضيء مع الرصيد وتاريخ الصلاحية الأقرب انتهاءً (FEFO).

![شكل (8-4): النموذج الهرمي والمكاني لفهرسة الصيدلية والرفوف 2D](../07_Diagrams/15_Pharmacy_Shelf_Mapping_Diagram.png)

*شكل (8-4): النموذج الهرمي والمكاني لفهرسة الصيدلية والرفوف 2D* — [SVG](../07_Diagrams/15_Pharmacy_Shelf_Mapping_Diagram.svg) | [Mermaid (.mmd)](../07_Diagrams/15_Pharmacy_Shelf_Mapping_Diagram.mmd)

<details>
<summary>عرض كود المخطط المصدري (Mermaid)</summary>

```mermaid
flowchart TB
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
```

</details>

## 4. استراتيجية العمل دون إنترنت وحل تعارض المزامنة (Offline Sync)

يعتمد تطبيق الصيدلية قاعدة SQLite محلية مشفرة (SQLCipher) مع جدول Outbox يسجل الحركات المسموحة محلياً فقط. القاعدة الهندسية الصارمة: يُسمح بالبحث وقراءة الخريطة وتسجيل حركات نقل الرفوف والجرد المبدئي دون إنترنت، بينما تُحجب العمليات التنافسية الحرجة (تفعيل كود اشتراك، خصم توكن مدفوع، صرف وصفة Rx) حتى يتوفر اتصال بالخادم.

![شكل (8-5): تدفق العمل دون إنترنت وخوارزمية حل تعارض المزامنة](../07_Diagrams/13_Offline_Synchronization_Flow.png)

*شكل (8-5): تدفق العمل دون إنترنت وخوارزمية حل تعارض المزامنة* — [SVG](../07_Diagrams/13_Offline_Synchronization_Flow.svg) | [Mermaid (.mmd)](../07_Diagrams/13_Offline_Synchronization_Flow.mmd)

<details>
<summary>عرض كود المخطط المصدري (Mermaid)</summary>

```mermaid
flowchart TB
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
```

</details>
