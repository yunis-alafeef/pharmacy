import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'SMART_PHARMACY_PROJECT_DOCUMENTATION';
const DIAG_DIR = path.join(ROOT, '07_Diagrams');

const DIAGRAMS = [
  { id: '01', base: '01_System_Context_Diagram', titleAr: 'مخطط سياق النظام العام', titleEn: 'System Context Diagram', ref: '[DOC-04](../02_Requirements_Analysis/04_Software_Requirements_Specification.md)' },
  { id: '02', base: '02_System_Architecture_Diagram', titleAr: 'مخطط الهندسة المعمارية المقترحة (Hybrid)', titleEn: 'System Architecture Diagram', ref: '[DOC-08](../03_Design_and_Technical_Architecture/08_System_Architecture_Document.md)' },
  { id: '03', base: '03_Use_Case_Diagram', titleAr: 'مخطط حالات الاستخدام للأدوار الرئيسية', titleEn: 'Use Case Diagram', ref: '[DOC-06](../02_Requirements_Analysis/06_Use_Cases_and_User_Stories.md)' },
  { id: '04', base: '04_DFD_Level_0', titleAr: 'مخطط تدفق البيانات — المستوى صفر', titleEn: 'Data Flow Diagram (DFD Level 0)', ref: '[DOC-04](../02_Requirements_Analysis/04_Software_Requirements_Specification.md)' },
  { id: '05', base: '05_DFD_Level_1', titleAr: 'مخطط تدفق البيانات — المستوى الأول', titleEn: 'Data Flow Diagram (DFD Level 1)', ref: '[DOC-04](../02_Requirements_Analysis/04_Software_Requirements_Specification.md)' },
  { id: '06', base: '06_Entity_Relationship_Diagram', titleAr: 'مخطط علاقات الكيانات لقاعدة البيانات (ERD)', titleEn: 'Entity Relationship Diagram', ref: '[DOC-09](../03_Design_and_Technical_Architecture/09_Database_Design.md)' },
  { id: '07', base: '07_Deployment_Diagram', titleAr: 'مخطط النشر السحابي والبنية التحتية', titleEn: 'Deployment Diagram', ref: '[DOC-08](../03_Design_and_Technical_Architecture/08_System_Architecture_Document.md)' },
  { id: '08', base: '08_Component_Diagram', titleAr: 'مخطط المكونات البرمجية وبوابات التحقق', titleEn: 'Component Diagram', ref: '[DOC-08](../03_Design_and_Technical_Architecture/08_System_Architecture_Document.md)' },
  { id: '09', base: '09_Sequence_Prescription_Reading', titleAr: 'تسلسل قراءة الوصفة الطبية وبوابة الصيدلي', titleEn: 'Sequence: Prescription Reading & Verification', ref: '[DOC-10](../03_Design_and_Technical_Architecture/10_API_Specification.md)' },
  { id: '10', base: '10_Sequence_Order_Checkout', titleAr: 'تسلسل إتمام الطلب وفحص قيود الصرف', titleEn: 'Sequence: Order Checkout & Rx Check', ref: '[DOC-10](../03_Design_and_Technical_Architecture/10_API_Specification.md)' },
  { id: '11', base: '11_Sequence_Subscription_Activation', titleAr: 'تسلسل توليد وتفعيل أكواد الاشتراك', titleEn: 'Sequence: Subscription Code Activation', ref: '[DOC-10](../03_Design_and_Technical_Architecture/10_API_Specification.md)' },
  { id: '12', base: '12_Activity_Pharmacy_Management', titleAr: 'مخطط نشاط إدارة الصيدلية والرفوف والطلبات', titleEn: 'Activity: Pharmacy & Inventory Management', ref: '[DOC-05](../02_Requirements_Analysis/05_Business_Requirements_Document.md)' },
  { id: '13', base: '13_Offline_Synchronization_Flow', titleAr: 'تدفق العمل دون إنترنت وخوارزمية المزامنة', titleEn: 'Offline Synchronization & Conflict Flow', ref: '[DOC-08](../03_Design_and_Technical_Architecture/08_System_Architecture_Document.md)' },
  { id: '14', base: '14_AI_Prescription_Processing_Flow', titleAr: 'خط أنابيب معالجة الوصفة بالذكاء الاصطناعي', titleEn: 'AI Prescription Processing Pipeline', ref: '[DOC-11](../03_Design_and_Technical_Architecture/11_AI_Architecture_and_Model_Analysis.md)' },
  { id: '15', base: '15_Pharmacy_Shelf_Mapping_Diagram', titleAr: 'النموذج الهرمي والمكاني لفهرسة الرفوف 2D', titleEn: '2D Hierarchical Pharmacy Shelf Mapping', ref: '[DOC-08](../03_Design_and_Technical_Architecture/08_System_Architecture_Document.md)' },
];

const DELIVERABLES = [
  ['DOC-00', 'الفهرس الرئيسي الشامل لوثائق المشروع', './00_MASTER_DOCUMENT_INDEX.md', './00_MASTER_DOCUMENT_INDEX.docx', './00_MASTER_DOCUMENT_INDEX.pdf'],
  ['DOC-01', 'دراسة الجدوى الشاملة (25 محوراً + الدراسة المالية)', './01_Project_and_Feasibility_Study/01_Comprehensive_Feasibility_Study.md', './01_Project_and_Feasibility_Study/01_Comprehensive_Feasibility_Study.docx', './01_Project_and_Feasibility_Study/01_Comprehensive_Feasibility_Study.pdf'],
  ['DOC-02', 'نموذج العمل التجاري (Business Model Canvas)', './01_Project_and_Feasibility_Study/02_Business_Model_Canvas.md', './01_Project_and_Feasibility_Study/02_Business_Model_Canvas.docx', './01_Project_and_Feasibility_Study/02_Business_Model_Canvas.pdf'],
  ['DOC-03', 'تحليل السوق اليمني والمنافسين', './01_Project_and_Feasibility_Study/03_Market_and_Competitor_Analysis.md', './01_Project_and_Feasibility_Study/03_Market_and_Competitor_Analysis.docx', './01_Project_and_Feasibility_Study/03_Market_and_Competitor_Analysis.pdf'],
  ['DOC-04', 'مواصفات متطلبات النظام (SRS — IEEE 29148)', './02_Requirements_Analysis/04_Software_Requirements_Specification.md', './02_Requirements_Analysis/04_Software_Requirements_Specification.docx', './02_Requirements_Analysis/04_Software_Requirements_Specification.pdf'],
  ['DOC-05', 'وثيقة متطلبات الأعمال (BRD)', './02_Requirements_Analysis/05_Business_Requirements_Document.md', './02_Requirements_Analysis/05_Business_Requirements_Document.docx', './02_Requirements_Analysis/05_Business_Requirements_Document.pdf'],
  ['DOC-06', 'حالات الاستخدام وقصص المستخدمين', './02_Requirements_Analysis/06_Use_Cases_and_User_Stories.md', './02_Requirements_Analysis/06_Use_Cases_and_User_Stories.docx', './02_Requirements_Analysis/06_Use_Cases_and_User_Stories.pdf'],
  ['DOC-07', 'مصفوفة تتبع المتطلبات (RTM)', './02_Requirements_Analysis/07_Requirements_Traceability_Matrix.md', './02_Requirements_Analysis/07_Requirements_Traceability_Matrix.xlsx', './02_Requirements_Analysis/07_Requirements_Traceability_Matrix.pdf'],
  ['DOC-08', 'وثيقة الهندسة المعمارية للنظام (SAD)', './03_Design_and_Technical_Architecture/08_System_Architecture_Document.md', './03_Design_and_Technical_Architecture/08_System_Architecture_Document.docx', './03_Design_and_Technical_Architecture/08_System_Architecture_Document.pdf'],
  ['DOC-09', 'تصميم قاعدة البيانات (26+ جدولاً + ERD)', './03_Design_and_Technical_Architecture/09_Database_Design.md', './03_Design_and_Technical_Architecture/09_Database_Design.docx', './03_Design_and_Technical_Architecture/09_Database_Design.pdf'],
  ['DOC-10', 'مواصفات واجهات البرمجة (REST API & JSON)', './03_Design_and_Technical_Architecture/10_API_Specification.md', './03_Design_and_Technical_Architecture/10_API_Specification.docx', './03_Design_and_Technical_Architecture/10_API_Specification.pdf'],
  ['DOC-11', 'معمارية الذكاء الاصطناعي وتحليل النماذج', './03_Design_and_Technical_Architecture/11_AI_Architecture_and_Model_Analysis.md', './03_Design_and_Technical_Architecture/11_AI_Architecture_and_Model_Analysis.docx', './03_Design_and_Technical_Architecture/11_AI_Architecture_and_Model_Analysis.pdf'],
  ['DOC-12', 'خطة الأمن السيبراني وحماية البيانات الصحية', './03_Design_and_Technical_Architecture/12_Security_and_Privacy_Plan.md', './03_Design_and_Technical_Architecture/12_Security_and_Privacy_Plan.docx', './03_Design_and_Technical_Architecture/12_Security_and_Privacy_Plan.pdf'],
  ['DOC-13', 'خطة تنفيذ المشروع المرحلية (Phases 0–7)', './04_Project_Management_and_Execution/13_Project_Implementation_Plan.md', './04_Project_Management_and_Execution/13_Project_Implementation_Plan.docx', './04_Project_Management_and_Execution/13_Project_Implementation_Plan.pdf'],
  ['DOC-14', 'الجدول الزمني ومخطط جانت (36 أسبوعاً نسبياً)', './04_Project_Management_and_Execution/14_Project_Timeline.md', './04_Project_Management_and_Execution/14_Project_Timeline.xlsx', './04_Project_Management_and_Execution/14_Project_Timeline.pdf'],
  ['DOC-15', 'خطة الاختبار وضمان الجودة (QA)', './04_Project_Management_and_Execution/15_Testing_and_QA_Plan.md', './04_Project_Management_and_Execution/15_Testing_and_QA_Plan.docx', './04_Project_Management_and_Execution/15_Testing_and_QA_Plan.pdf'],
  ['DOC-16', 'سجل المخاطر الشامل (Risk Register)', './04_Project_Management_and_Execution/16_Risk_Register.md', './04_Project_Management_and_Execution/16_Risk_Register.xlsx', './04_Project_Management_and_Execution/16_Risk_Register.pdf'],
  ['DOC-17', 'خطة التشغيل والصيانة واتفاقيات SLA', './04_Project_Management_and_Execution/17_Operations_and_Maintenance_Plan.md', './04_Project_Management_and_Execution/17_Operations_and_Maintenance_Plan.docx', './04_Project_Management_and_Execution/17_Operations_and_Maintenance_Plan.pdf'],
  ['DOC-18', 'مصفوفة الأدوار والصلاحيات (RBAC)', './04_Project_Management_and_Execution/18_Roles_and_Permissions.md', './04_Project_Management_and_Execution/18_Roles_and_Permissions.xlsx', './04_Project_Management_and_Execution/18_Roles_and_Permissions.pdf'],
  ['DOC-19', 'الدراسة القانونية والتنظيمية للسوق اليمني', './05_Legal_and_Regulatory/19_Legal_and_Regulatory_Requirements.md', './05_Legal_and_Regulatory/19_Legal_and_Regulatory_Requirements.docx', './05_Legal_and_Regulatory/19_Legal_and_Regulatory_Requirements.pdf'],
  ['DOC-20', 'النموذج المالي والتشغيلي (15 ورقة عمل)', './06_Financial_Model/20_Financial_Model_and_Operating_Costs.md', './06_Financial_Model/20_Financial_Model_and_Operating_Costs.xlsx', './06_Financial_Model/20_Financial_Model_and_Operating_Costs.pdf'],
  ['DIAG-01..15', 'معرض المخططات الهندسية والتدفقية (15 مخططاً)', './07_Diagrams/README.md', './07_Diagrams/01_System_Context_Diagram.svg', './07_Diagrams/01_System_Context_Diagram.png'],
  ['DOC-21', 'الملخص التنفيذي للمستثمر', './08_Executive_and_Decision_Deliverables/21_Executive_Summary.md', './08_Executive_and_Decision_Deliverables/21_Executive_Summary.docx', './08_Executive_and_Decision_Deliverables/21_Executive_Summary.pdf'],
  ['DOC-22', 'التوصية النهائية بشأن تنفيذ المشروع', './08_Executive_and_Decision_Deliverables/22_Final_Project_Recommendation.md', './08_Executive_and_Decision_Deliverables/22_Final_Project_Recommendation.docx', './08_Executive_and_Decision_Deliverables/22_Final_Project_Recommendation.pdf'],
  ['DOC-23', 'نطاق الإصدار الأول (MVP) وخارطة الطريق', './08_Executive_and_Decision_Deliverables/23_MVP_Scope_and_Roadmap.md', './08_Executive_and_Decision_Deliverables/23_MVP_Scope_and_Roadmap.docx', './08_Executive_and_Decision_Deliverables/23_MVP_Scope_and_Roadmap.pdf'],
  ['DOC-24', 'قرارات ما قبل التعاقد وسجل الافتراضات', './08_Executive_and_Decision_Deliverables/24_Pre_Contract_Owner_Decisions_and_Assumptions.md', './08_Executive_and_Decision_Deliverables/24_Pre_Contract_Owner_Decisions_and_Assumptions.docx', './08_Executive_and_Decision_Deliverables/24_Pre_Contract_Owner_Decisions_and_Assumptions.pdf'],
];

// 1. Generate 07_Diagrams/README.md
function buildDiagramsReadme() {
  const lines = [
    '[🏠 الدليل الرئيسي للمستودع (README)](../README.md) | [📑 الفهرس الشامل](../00_MASTER_DOCUMENT_INDEX.md)',
    '',
    '# المخططات الهندسية والتدفقية (15 مخططاً)',
    '**Architecture, Data, Sequence, and Workflow Diagrams**',
    '',
    '> يتوفر كل مخطط بثلاث صيغ قياسية: **Mermaid (`.mmd`)** قابلة للتعديل النصي، **SVG (`.svg`)** متجهية، و**PNG (`.png`)** عالية الدقة جاهزة للعرض الفوري على GitHub.',
    '',
    '## جدول الفهرس السريع للمخططات',
    '',
    '| # | العنوان بالعربية | Title | الوثيقة المرتبطة | الصيغ المتوفرة |',
    '| --- | --- | --- | --- | --- |',
  ];

  for (const d of DIAGRAMS) {
    lines.push(
      `| \`DIAG-${d.id}\` | [${d.titleAr}](#diag-${d.id}-${d.base.toLowerCase()}) | ${d.titleEn} | ${d.ref} | [PNG](./${d.base}.png) • [SVG](./${d.base}.svg) • [MMD](./${d.base}.mmd) |`
    );
  }

  lines.push('', '---');

  for (const d of DIAGRAMS) {
    const mmdPath = path.join(DIAG_DIR, `${d.base}.mmd`);
    const mmdContent = fs.existsSync(mmdPath) ? fs.readFileSync(mmdPath, 'utf8').trim() : '';
    lines.push(
      '',
      `## DIAG-${d.id}: ${d.titleAr}`,
      `**${d.titleEn}** — المرجع: ${d.ref}`,
      '',
      `![${d.titleAr}](./${d.base}.png)`,
      '',
      `التنزيل: [PNG](./${d.base}.png) | [SVG](./${d.base}.svg) | [Mermaid Source (.mmd)](./${d.base}.mmd)`,
      '',
      '<details>',
      `<summary>عرض كود Mermaid المصدري (${d.base}.mmd)</summary>`,
      '',
      '```mermaid',
      mmdContent,
      '```',
      '',
      '</details>',
      '',
      '---'
    );
  }

  fs.writeFileSync(path.join(DIAG_DIR, 'README.md'), lines.join('\n').trim() + '\n', 'utf8');
  console.log('Generated 07_Diagrams/README.md');
}

// 2. Generate Root README.md
function buildRootReadme() {
  const ctxMmdPath = path.join(DIAG_DIR, '01_System_Context_Diagram.mmd');
  const ctxMmd = fs.existsSync(ctxMmdPath) ? fs.readFileSync(ctxMmdPath, 'utf8').trim() : '';

  const rowsMd = DELIVERABLES.map(([code, title, mdPath, srcPath, pdfPath]) => {
    const srcExt = path.extname(srcPath).replace('.', '').toUpperCase();
    if (code === 'DIAG-01..15') {
      return `| \`${code}\` | ${title} | [معرض المخططات (README.md)](${mdPath}) | [SVG](./07_Diagrams/) • [MMD](./07_Diagrams/) |`;
    }
    return `| \`${code}\` | ${title} | [قراءة Markdown](${mdPath}) | [${srcExt}](${srcPath}) • [PDF](${pdfPath}) |`;
  });

  const content = `# الصيدلية الذكية | Smart Pharmacy Platform

**حزمة التوثيق الاستشاري والهندسي والمالي والتنظيمي المتكاملة — السوق اليمني**

![Status](https://img.shields.io/badge/Status-Documentation%20Complete%20(v1.0)-0F6B52)
![Target Market](https://img.shields.io/badge/Target%20Market-Yemen-2BA89C)
![Formats](https://img.shields.io/badge/Formats-MD%20%7C%20DOCX%20%7C%20XLSX%20%7C%20PDF%20%7C%20Mermaid-094736)

> **نحو رعاية دوائية دقيقة، آمنة، ومتصلة:** منصة رقمية متعددة الأطراف (Healthtech & Pharma-SaaS) تربط المرضى، الصيدليات الأهلية، الصيادلة، الموردين، والأطباء المرخصين عبر محرك بحث دوائي موثق، خريطة فهرسة مكانية ثنائية الأبعاد لرفوف الصيدلية (2D Shelf Mapping) مع وضع العمل دون إنترنت (Offline Mode)، وقارئ وصفات ذكي يخضع بالكامل لمراجعة الصيدلي.

---

> [!IMPORTANT]
> **مبادئ الحوكمة والنطاق المعتمدة في هذا المستودع:**
> - **تكلفة التطوير البرمجي:** متروكة فارغة عمداً (\`[تُحدد لاحقاً بواسطة الجهة المنفذة]\`) في دراسة الجدوى والنموذج المالي \`DOC-20\` لتقييم عروض الشركات بشفافية؛ وتُحدث المعادلات تلقائياً فور إدخال العرض المعتمد في ورقة \`Development Cost\`.
> - **السلامة الدوائية الصارمة:** قراءة الوصفات بالـ OCR تظل مسودة أولية (\`DRAFT_UNVERIFIED\`) ويُحظر أي صرف أو إتمام طلب للأدوية الوصفية إلا بعد اعتماد الصيدلي المرخص (\`PHARMACIST_VERIFIED\`).
> - **الامتثال التنظيمي في اليمن:** تأجيل الاستشارات الطبية عن بُعد (Telehealth) وتحليل الصور الجلدية إلى ما بعد استيفاء التراخيص بموجب القرار الوزاري رقم 71 لسنة 2025.

---

## ملخص المؤشرات الرئيسية (من النموذج المالي DOC-20)

| المؤشر / العنصر | القيمة المعتمدة (السيناريو الأساسي) | الملاحظات والتوثيق |
| --- | --- | --- |
| **النمط المعماري الموصى به** | \`Hybrid Modular Monolith + Isolated AI Worker\` | توازن التكلفة (~150$/شهر استضافة س1) وسلامة المعاملات ACID |
| **تكاليف التأسيس غير البرمجية (CAPEX Excl. Dev)** | **$19,800.00** | التراخيص، الاستشارات القانونية، الأجهزة، قواعد البيانات، الإطلاق |
| **تكلفة التطوير البرمجي** | \`[تُحدد لاحقاً بواسطة الجهة المنفذة]\` | الخلية \`C4\` في ورقة \`Development Cost\` مفتوحة للتسعير |
| **إيرادات السنة 1 / السنة 2 / السنة 3** | **$65,112.50** / **$150,883.45** / **$218,781.00** | 8 مصادر إيراد (B2B صيدليات، اشتراكات، عمولات متجر، توصيل...) |
| **صافي التشغيل EBITDA (السنة 1 / 2 / 3)** | **-$19,245.27** / **+$43,019.36** / **+$82,938.50** | إجمالي تراكمي لـ 3 سنوات **+$106,712.59** (قبل التأسيس والتطوير) |
| **نقطة التعادل الشهرية (Break-Even)** | **$9,656.07 / شهر** | تغطية التكاليف الثابتة ($3,661/شهر) والمتغيرة |
| **اقتصاديات الوحدة** | ARPU **$2.64** • CAC **$1.76** • LTV **$49.58** | نسبة LTV/CAC التقديرية \`28.2x\` (حصة مجانية مضبوطة بـ 5/يوم) |
| **سعر الصرف المرجعي في النموذج (ديسمبر 2026)** | عدن: **1,565 YER/USD** • صنعاء: **530 YER/USD** | التسعير المرجعي بالدولار مع معادلين محليين للتحوط |

---

## هيكل المستودع (Repository Structure)

\`\`\`text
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
\`\`\`

---

## فهرس الوثائق والمخرجات الكامل (قراءة مباشرة على GitHub)

| الرمز | الوثيقة / المخرج | نسخة Markdown (للقراءة المباشرة) | الملفات القابلة للتحرير والطباعة |
| --- | --- | --- | --- |
${rowsMd.join('\n')}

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

\`\`\`mermaid
${ctxMmd}
\`\`\`

</details>
`;

  fs.writeFileSync(path.join(ROOT, 'README.md'), content, 'utf8');
  console.log('Generated README.md');
}

buildDiagramsReadme();
buildRootReadme();
