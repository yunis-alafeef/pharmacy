# الصيدلية الذكية | Smart Pharmacy Platform

**حزمة التوثيق الاستشاري والهندسي والمالي والتنظيمي المتكاملة — السوق اليمني**

![Status](https://img.shields.io/badge/Status-Documentation%20Complete%20(v1.0)-0F6B52)
![Target Market](https://img.shields.io/badge/Target%20Market-Yemen-2BA89C)
![Formats](https://img.shields.io/badge/Formats-MD%20%7C%20DOCX%20%7C%20XLSX%20%7C%20PDF%20%7C%20Mermaid-094736)

> **نحو رعاية دوائية دقيقة، آمنة، ومتصلة:** منصة رقمية متعددة الأطراف (Healthtech & Pharma-SaaS) تربط المرضى، الصيدليات الأهلية، الصيادلة، الموردين، والأطباء المرخصين عبر محرك بحث دوائي موثق، خريطة فهرسة مكانية ثنائية الأبعاد لرفوف الصيدلية (2D Shelf Mapping) مع وضع العمل دون إنترنت (Offline Mode)، وقارئ وصفات ذكي يخضع بالكامل لمراجعة الصيدلي.

---

> [!IMPORTANT]
> **مبادئ الحوكمة والنطاق المعتمدة في هذا المستودع:**
> - **تكلفة التطوير البرمجي:** متروكة فارغة عمداً (`[تُحدد لاحقاً بواسطة الجهة المنفذة]`) في دراسة الجدوى والنموذج المالي `DOC-20` لتقييم عروض الشركات بشفافية؛ وتُحدث المعادلات تلقائياً فور إدخال العرض المعتمد في ورقة `Development Cost`.
> - **السلامة الدوائية الصارمة:** قراءة الوصفات بالـ OCR تظل مسودة أولية (`DRAFT_UNVERIFIED`) ويُحظر أي صرف أو إتمام طلب للأدوية الوصفية إلا بعد اعتماد الصيدلي المرخص (`PHARMACIST_VERIFIED`).
> - **الامتثال التنظيمي في اليمن:** تأجيل الاستشارات الطبية عن بُعد (Telehealth) وتحليل الصور الجلدية إلى ما بعد استيفاء التراخيص بموجب القرار الوزاري رقم 71 لسنة 2025.

---

## ملخص المؤشرات الرئيسية (من النموذج المالي DOC-20)

| المؤشر / العنصر | القيمة المعتمدة (السيناريو الأساسي) | الملاحظات والتوثيق |
| --- | --- | --- |
| **النمط المعماري الموصى به** | `Hybrid Modular Monolith + Isolated AI Worker` | توازن التكلفة (~150$/شهر استضافة س1) وسلامة المعاملات ACID |
| **تكاليف التأسيس غير البرمجية (CAPEX Excl. Dev)** | **$19,800.00** | التراخيص، الاستشارات القانونية، الأجهزة، قواعد البيانات، الإطلاق |
| **تكلفة التطوير البرمجي** | `[تُحدد لاحقاً بواسطة الجهة المنفذة]` | الخلية `C4` في ورقة `Development Cost` مفتوحة للتسعير |
| **إيرادات السنة 1 / السنة 2 / السنة 3** | **$65,112.50** / **$150,883.45** / **$218,781.00** | 8 مصادر إيراد (B2B صيدليات، اشتراكات، عمولات متجر، توصيل...) |
| **صافي التشغيل EBITDA (السنة 1 / 2 / 3)** | **-$19,245.27** / **+$43,019.36** / **+$82,938.50** | إجمالي تراكمي لـ 3 سنوات **+$106,712.59** (قبل التأسيس والتطوير) |
| **نقطة التعادل الشهرية (Break-Even)** | **$9,656.07 / شهر** | تغطية التكاليف الثابتة ($3,661/شهر) والمتغيرة |
| **اقتصاديات الوحدة** | ARPU **$2.64** • CAC **$1.76** • LTV **$49.58** | نسبة LTV/CAC التقديرية `28.2x` (حصة مجانية مضبوطة بـ 5/يوم) |
| **سعر الصرف المرجعي في النموذج (ديسمبر 2026)** | عدن: **1,565 YER/USD** • صنعاء: **530 YER/USD** | التسعير المرجعي بالدولار مع معادلين محليين للتحوط |

---

## هيكل المستودع (Repository Structure)

```text
SMART_PHARMACY_PROJECT_DOCUMENTATION/
├── README.md                                  # الدليل الرئيسي للمستودع (هذا الملف)
├── 00_MASTER_DOCUMENT_INDEX.md/.docx/.pdf     # الفهرس الشامل وبطاقة ضبط الوثائق
├── 01_Project_and_Feasibility_Study/          # دراسة الجدوى (25 محوراً)، BMC، تحليل السوق والمنافسين
├── 02_Requirements_Analysis/                  # SRS (IEEE 29148)، BRD، حالات الاستخدام، مصفوفة التتبع RTM
├── 03_Design_and_Technical_Architecture/      # العمارة، قاعدة البيانات (26+ جدولاً)، API، AI، الأمان
├── 04_Project_Management_and_Execution/       # خطة التنفيذ، الجدول الزمني 36 أسبوعاً، QA، المخاطر، RBAC
├── 05_Legal_and_Regulatory/                   # الدراسة القانونية والتنظيمية للسوق اليمني
├── 06_Financial_Model/                        # النموذج المالي التفاعلي (15 ورقة عمل Excel + نسخة MD/PDF)
├── 07_Diagrams/                               # 15 مخططاً هندسياً بصيغ (.mmd + .svg + .png) + README.md
└── 08_Executive_and_Decision_Deliverables/    # الملخص التنفيذي، التوصية النهائية، نطاق MVP، قرارات التعاقد
```

---

## فهرس الوثائق والمخرجات الكامل (قراءة مباشرة على GitHub)

| الرمز | الوثيقة / المخرج | نسخة Markdown (للقراءة المباشرة) | الملفات القابلة للتحرير والطباعة |
| --- | --- | --- | --- |
| `DOC-00` | الفهرس الرئيسي الشامل لوثائق المشروع | [قراءة Markdown](./00_MASTER_DOCUMENT_INDEX.md) | [DOCX](./00_MASTER_DOCUMENT_INDEX.docx) • [PDF](./00_MASTER_DOCUMENT_INDEX.pdf) |
| `DOC-01` | دراسة الجدوى الشاملة (25 محوراً + الدراسة المالية) | [قراءة Markdown](./01_Project_and_Feasibility_Study/01_Comprehensive_Feasibility_Study.md) | [DOCX](./01_Project_and_Feasibility_Study/01_Comprehensive_Feasibility_Study.docx) • [PDF](./01_Project_and_Feasibility_Study/01_Comprehensive_Feasibility_Study.pdf) |
| `DOC-02` | نموذج العمل التجاري (Business Model Canvas) | [قراءة Markdown](./01_Project_and_Feasibility_Study/02_Business_Model_Canvas.md) | [DOCX](./01_Project_and_Feasibility_Study/02_Business_Model_Canvas.docx) • [PDF](./01_Project_and_Feasibility_Study/02_Business_Model_Canvas.pdf) |
| `DOC-03` | تحليل السوق اليمني والمنافسين | [قراءة Markdown](./01_Project_and_Feasibility_Study/03_Market_and_Competitor_Analysis.md) | [DOCX](./01_Project_and_Feasibility_Study/03_Market_and_Competitor_Analysis.docx) • [PDF](./01_Project_and_Feasibility_Study/03_Market_and_Competitor_Analysis.pdf) |
| `DOC-04` | مواصفات متطلبات النظام (SRS — IEEE 29148) | [قراءة Markdown](./02_Requirements_Analysis/04_Software_Requirements_Specification.md) | [DOCX](./02_Requirements_Analysis/04_Software_Requirements_Specification.docx) • [PDF](./02_Requirements_Analysis/04_Software_Requirements_Specification.pdf) |
| `DOC-05` | وثيقة متطلبات الأعمال (BRD) | [قراءة Markdown](./02_Requirements_Analysis/05_Business_Requirements_Document.md) | [DOCX](./02_Requirements_Analysis/05_Business_Requirements_Document.docx) • [PDF](./02_Requirements_Analysis/05_Business_Requirements_Document.pdf) |
| `DOC-06` | حالات الاستخدام وقصص المستخدمين | [قراءة Markdown](./02_Requirements_Analysis/06_Use_Cases_and_User_Stories.md) | [DOCX](./02_Requirements_Analysis/06_Use_Cases_and_User_Stories.docx) • [PDF](./02_Requirements_Analysis/06_Use_Cases_and_User_Stories.pdf) |
| `DOC-07` | مصفوفة تتبع المتطلبات (RTM) | [قراءة Markdown](./02_Requirements_Analysis/07_Requirements_Traceability_Matrix.md) | [XLSX](./02_Requirements_Analysis/07_Requirements_Traceability_Matrix.xlsx) • [PDF](./02_Requirements_Analysis/07_Requirements_Traceability_Matrix.pdf) |
| `DOC-08` | وثيقة الهندسة المعمارية للنظام (SAD) | [قراءة Markdown](./03_Design_and_Technical_Architecture/08_System_Architecture_Document.md) | [DOCX](./03_Design_and_Technical_Architecture/08_System_Architecture_Document.docx) • [PDF](./03_Design_and_Technical_Architecture/08_System_Architecture_Document.pdf) |
| `DOC-09` | تصميم قاعدة البيانات (26+ جدولاً + ERD) | [قراءة Markdown](./03_Design_and_Technical_Architecture/09_Database_Design.md) | [DOCX](./03_Design_and_Technical_Architecture/09_Database_Design.docx) • [PDF](./03_Design_and_Technical_Architecture/09_Database_Design.pdf) |
| `DOC-10` | مواصفات واجهات البرمجة (REST API & JSON) | [قراءة Markdown](./03_Design_and_Technical_Architecture/10_API_Specification.md) | [DOCX](./03_Design_and_Technical_Architecture/10_API_Specification.docx) • [PDF](./03_Design_and_Technical_Architecture/10_API_Specification.pdf) |
| `DOC-11` | معمارية الذكاء الاصطناعي وتحليل النماذج | [قراءة Markdown](./03_Design_and_Technical_Architecture/11_AI_Architecture_and_Model_Analysis.md) | [DOCX](./03_Design_and_Technical_Architecture/11_AI_Architecture_and_Model_Analysis.docx) • [PDF](./03_Design_and_Technical_Architecture/11_AI_Architecture_and_Model_Analysis.pdf) |
| `DOC-12` | خطة الأمن السيبراني وحماية البيانات الصحية | [قراءة Markdown](./03_Design_and_Technical_Architecture/12_Security_and_Privacy_Plan.md) | [DOCX](./03_Design_and_Technical_Architecture/12_Security_and_Privacy_Plan.docx) • [PDF](./03_Design_and_Technical_Architecture/12_Security_and_Privacy_Plan.pdf) |
| `DOC-13` | خطة تنفيذ المشروع المرحلية (Phases 0–7) | [قراءة Markdown](./04_Project_Management_and_Execution/13_Project_Implementation_Plan.md) | [DOCX](./04_Project_Management_and_Execution/13_Project_Implementation_Plan.docx) • [PDF](./04_Project_Management_and_Execution/13_Project_Implementation_Plan.pdf) |
| `DOC-14` | الجدول الزمني ومخطط جانت (36 أسبوعاً نسبياً) | [قراءة Markdown](./04_Project_Management_and_Execution/14_Project_Timeline.md) | [XLSX](./04_Project_Management_and_Execution/14_Project_Timeline.xlsx) • [PDF](./04_Project_Management_and_Execution/14_Project_Timeline.pdf) |
| `DOC-15` | خطة الاختبار وضمان الجودة (QA) | [قراءة Markdown](./04_Project_Management_and_Execution/15_Testing_and_QA_Plan.md) | [DOCX](./04_Project_Management_and_Execution/15_Testing_and_QA_Plan.docx) • [PDF](./04_Project_Management_and_Execution/15_Testing_and_QA_Plan.pdf) |
| `DOC-16` | سجل المخاطر الشامل (Risk Register) | [قراءة Markdown](./04_Project_Management_and_Execution/16_Risk_Register.md) | [XLSX](./04_Project_Management_and_Execution/16_Risk_Register.xlsx) • [PDF](./04_Project_Management_and_Execution/16_Risk_Register.pdf) |
| `DOC-17` | خطة التشغيل والصيانة واتفاقيات SLA | [قراءة Markdown](./04_Project_Management_and_Execution/17_Operations_and_Maintenance_Plan.md) | [DOCX](./04_Project_Management_and_Execution/17_Operations_and_Maintenance_Plan.docx) • [PDF](./04_Project_Management_and_Execution/17_Operations_and_Maintenance_Plan.pdf) |
| `DOC-18` | مصفوفة الأدوار والصلاحيات (RBAC) | [قراءة Markdown](./04_Project_Management_and_Execution/18_Roles_and_Permissions.md) | [XLSX](./04_Project_Management_and_Execution/18_Roles_and_Permissions.xlsx) • [PDF](./04_Project_Management_and_Execution/18_Roles_and_Permissions.pdf) |
| `DOC-19` | الدراسة القانونية والتنظيمية للسوق اليمني | [قراءة Markdown](./05_Legal_and_Regulatory/19_Legal_and_Regulatory_Requirements.md) | [DOCX](./05_Legal_and_Regulatory/19_Legal_and_Regulatory_Requirements.docx) • [PDF](./05_Legal_and_Regulatory/19_Legal_and_Regulatory_Requirements.pdf) |
| `DOC-20` | النموذج المالي والتشغيلي (15 ورقة عمل) | [قراءة Markdown](./06_Financial_Model/20_Financial_Model_and_Operating_Costs.md) | [XLSX](./06_Financial_Model/20_Financial_Model_and_Operating_Costs.xlsx) • [PDF](./06_Financial_Model/20_Financial_Model_and_Operating_Costs.pdf) |
| `DIAG-01..15` | معرض المخططات الهندسية والتدفقية (15 مخططاً) | [معرض المخططات (README.md)](./07_Diagrams/README.md) | [SVG](./07_Diagrams/) • [MMD](./07_Diagrams/) |
| `DOC-21` | الملخص التنفيذي للمستثمر | [قراءة Markdown](./08_Executive_and_Decision_Deliverables/21_Executive_Summary.md) | [DOCX](./08_Executive_and_Decision_Deliverables/21_Executive_Summary.docx) • [PDF](./08_Executive_and_Decision_Deliverables/21_Executive_Summary.pdf) |
| `DOC-22` | التوصية النهائية بشأن تنفيذ المشروع | [قراءة Markdown](./08_Executive_and_Decision_Deliverables/22_Final_Project_Recommendation.md) | [DOCX](./08_Executive_and_Decision_Deliverables/22_Final_Project_Recommendation.docx) • [PDF](./08_Executive_and_Decision_Deliverables/22_Final_Project_Recommendation.pdf) |
| `DOC-23` | نطاق الإصدار الأول (MVP) وخارطة الطريق | [قراءة Markdown](./08_Executive_and_Decision_Deliverables/23_MVP_Scope_and_Roadmap.md) | [DOCX](./08_Executive_and_Decision_Deliverables/23_MVP_Scope_and_Roadmap.docx) • [PDF](./08_Executive_and_Decision_Deliverables/23_MVP_Scope_and_Roadmap.pdf) |
| `DOC-24` | قرارات ما قبل التعاقد وسجل الافتراضات | [قراءة Markdown](./08_Executive_and_Decision_Deliverables/24_Pre_Contract_Owner_Decisions_and_Assumptions.md) | [DOCX](./08_Executive_and_Decision_Deliverables/24_Pre_Contract_Owner_Decisions_and_Assumptions.docx) • [PDF](./08_Executive_and_Decision_Deliverables/24_Pre_Contract_Owner_Decisions_and_Assumptions.pdf) |

---

## مسار القراءة الموصى به حسب الدور

1. **صاحب المشروع والمستثمر:** ابدأ بـ [DOC-21 الملخص التنفيذي](./08_Executive_and_Decision_Deliverables/21_Executive_Summary.md) ← [DOC-22 التوصية النهائية](./08_Executive_and_Decision_Deliverables/22_Final_Project_Recommendation.md) ← [DOC-24 قرارات ما قبل التعاقد](./08_Executive_and_Decision_Deliverables/24_Pre_Contract_Owner_Decisions_and_Assumptions.md) ← [DOC-20 النموذج المالي](./06_Financial_Model/20_Financial_Model_and_Operating_Costs.md).
2. **الشركات المنفذة ومناقصات البرمجة (RFP):** راجع [DOC-23 نطاق MVP](./08_Executive_and_Decision_Deliverables/23_MVP_Scope_and_Roadmap.md) ← [DOC-04 متطلبات النظام SRS](./02_Requirements_Analysis/04_Software_Requirements_Specification.md) ← [DOC-08 المعمارية](./03_Design_and_Technical_Architecture/08_System_Architecture_Document.md) ← [DOC-09 قاعدة البيانات](./03_Design_and_Technical_Architecture/09_Database_Design.md) ← [DOC-10 واجهات API](./03_Design_and_Technical_Architecture/10_API_Specification.md).
3. **الفريق القانوني والرقابي:** راجع [DOC-19 الدراسة القانونية والتنظيمية](./05_Legal_and_Regulatory/19_Legal_and_Regulatory_Requirements.md) ← [DOC-12 الأمن والخصوصية](./03_Design_and_Technical_Architecture/12_Security_and_Privacy_Plan.md).

---

## نظرة بصرية سريعة: سياق النظام العام (System Context)

![مخطط سياق النظام العام](./07_Diagrams/01_System_Context_Diagram.png)

<details>
<summary>عرض كود Mermaid التفاعلي (01_System_Context_Diagram.mmd)</summary>

```mermaid
flowchart TB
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
```

</details>
