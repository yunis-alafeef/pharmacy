import { FileDown, FileSpreadsheet, FileText, FolderArchive, Layers, ShieldCheck } from 'lucide-react';

interface DeliverableItem {
  code: string;
  title: string;
  desc: string;
  files: { label: string; href: string }[];
}

const KEY_DELIVERABLES: DeliverableItem[] = [
  {
    code: 'GITHUB',
    title: 'دليل المستودع وفهرس المخططات لـ GitHub (README.md)',
    desc: 'ملف README الرئيسي للمستودع + معرض المخططات الـ 15 بصيغة Mermaid وPNG جاهزة للرفع مباشرة على GitHub.',
    files: [
      { label: 'README.md', href: '/SMART_PHARMACY_PROJECT_DOCUMENTATION/README.md' },
      { label: 'Diagrams README.md', href: '/SMART_PHARMACY_PROJECT_DOCUMENTATION/07_Diagrams/README.md' },
    ],
  },
  {
    code: 'DOC-00',
    title: 'الفهرس الرئيسي الشامل للوثائق (Master Index)',
    desc: 'دليل الربط والإصدارات والحالة لجميع وثائق ومخططات الحزمة.',
    files: [
      { label: 'MD', href: '/SMART_PHARMACY_PROJECT_DOCUMENTATION/00_MASTER_DOCUMENT_INDEX.md' },
      { label: 'DOCX', href: '/SMART_PHARMACY_PROJECT_DOCUMENTATION/00_MASTER_DOCUMENT_INDEX.docx' },
      { label: 'PDF', href: '/SMART_PHARMACY_PROJECT_DOCUMENTATION/00_MASTER_DOCUMENT_INDEX.pdf' },
    ],
  },
  {
    code: 'DOC-01',
    title: 'دراسة الجدوى الشاملة (Comprehensive Feasibility Study)',
    desc: '25 محوراً متكاملاً + الدراسة المالية التفصيلية (تكلفة التطوير متروكة فارغة للتفاوض).',
    files: [
      { label: 'MD', href: '/SMART_PHARMACY_PROJECT_DOCUMENTATION/01_Project_and_Feasibility_Study/01_Comprehensive_Feasibility_Study.md' },
      { label: 'DOCX', href: '/SMART_PHARMACY_PROJECT_DOCUMENTATION/01_Project_and_Feasibility_Study/01_Comprehensive_Feasibility_Study.docx' },
      { label: 'PDF', href: '/SMART_PHARMACY_PROJECT_DOCUMENTATION/01_Project_and_Feasibility_Study/01_Comprehensive_Feasibility_Study.pdf' },
    ],
  },
  {
    code: 'DOC-20',
    title: 'النموذج المالي والميزانية التفاعلية (15 ورقة Excel)',
    desc: 'معادلات حية، تسعير USD مع معادل عدن وصنعاء، Break-even، ROI، السيناريوهات، والحساسية.',
    files: [
      { label: 'MD', href: '/SMART_PHARMACY_PROJECT_DOCUMENTATION/06_Financial_Model/20_Financial_Model_and_Operating_Costs.md' },
      { label: 'XLSX', href: '/SMART_PHARMACY_PROJECT_DOCUMENTATION/06_Financial_Model/20_Financial_Model_and_Operating_Costs.xlsx' },
      { label: 'PDF', href: '/SMART_PHARMACY_PROJECT_DOCUMENTATION/06_Financial_Model/20_Financial_Model_and_Operating_Costs.pdf' },
    ],
  },
  {
    code: 'DOC-21',
    title: 'الملخص التنفيذي للمستثمر (Executive Summary)',
    desc: 'عرض تنفيذي مختصر للفرصة الاستثمارية والمؤشرات المالية والنطاق المرحلي.',
    files: [
      { label: 'MD', href: '/SMART_PHARMACY_PROJECT_DOCUMENTATION/08_Executive_and_Decision_Deliverables/21_Executive_Summary.md' },
      { label: 'PDF', href: '/SMART_PHARMACY_PROJECT_DOCUMENTATION/08_Executive_and_Decision_Deliverables/21_Executive_Summary.pdf' },
      { label: 'DOCX', href: '/SMART_PHARMACY_PROJECT_DOCUMENTATION/08_Executive_and_Decision_Deliverables/21_Executive_Summary.docx' },
    ],
  },
  {
    code: 'DOC-22',
    title: 'التوصية النهائية بشأن تنفيذ المشروع',
    desc: 'التقييم المستقل وشروط القبول الخمسة وسقف الاسترشاد للتفاوض على التطوير.',
    files: [
      { label: 'MD', href: '/SMART_PHARMACY_PROJECT_DOCUMENTATION/08_Executive_and_Decision_Deliverables/22_Final_Project_Recommendation.md' },
      { label: 'PDF', href: '/SMART_PHARMACY_PROJECT_DOCUMENTATION/08_Executive_and_Decision_Deliverables/22_Final_Project_Recommendation.pdf' },
      { label: 'DOCX', href: '/SMART_PHARMACY_PROJECT_DOCUMENTATION/08_Executive_and_Decision_Deliverables/22_Final_Project_Recommendation.docx' },
    ],
  },
  {
    code: 'DOC-23',
    title: 'تحديد نطاق الإصدار الأول (MVP Scope & Roadmap)',
    desc: 'الفصل الدقيق بين ميزات الإطلاق الأول والميزات المؤجلة أو المستبعدة.',
    files: [
      { label: 'MD', href: '/SMART_PHARMACY_PROJECT_DOCUMENTATION/08_Executive_and_Decision_Deliverables/23_MVP_Scope_and_Roadmap.md' },
      { label: 'PDF', href: '/SMART_PHARMACY_PROJECT_DOCUMENTATION/08_Executive_and_Decision_Deliverables/23_MVP_Scope_and_Roadmap.pdf' },
      { label: 'DOCX', href: '/SMART_PHARMACY_PROJECT_DOCUMENTATION/08_Executive_and_Decision_Deliverables/23_MVP_Scope_and_Roadmap.docx' },
    ],
  },
  {
    code: 'DOC-24',
    title: 'قرارات ما قبل التعاقد وسجل الافتراضات',
    desc: 'القرارات العشرة الحاسمة لصاحب المشروع وسجل الفجوات والأسئلة المفتوحة.',
    files: [
      { label: 'MD', href: '/SMART_PHARMACY_PROJECT_DOCUMENTATION/08_Executive_and_Decision_Deliverables/24_Pre_Contract_Owner_Decisions_and_Assumptions.md' },
      { label: 'PDF', href: '/SMART_PHARMACY_PROJECT_DOCUMENTATION/08_Executive_and_Decision_Deliverables/24_Pre_Contract_Owner_Decisions_and_Assumptions.pdf' },
      { label: 'DOCX', href: '/SMART_PHARMACY_PROJECT_DOCUMENTATION/08_Executive_and_Decision_Deliverables/24_Pre_Contract_Owner_Decisions_and_Assumptions.docx' },
    ],
  },
  {
    code: 'DOC-04',
    title: 'وثيقة مواصفات متطلبات النظام (SRS - IEEE 29148)',
    desc: '36 متطلباً وظيفياً FR-001..036 مصنفة بـ MoSCoW و8 متطلبات غير وظيفية.',
    files: [
      { label: 'MD', href: '/SMART_PHARMACY_PROJECT_DOCUMENTATION/02_Requirements_Analysis/04_Software_Requirements_Specification.md' },
      { label: 'DOCX', href: '/SMART_PHARMACY_PROJECT_DOCUMENTATION/02_Requirements_Analysis/04_Software_Requirements_Specification.docx' },
      { label: 'PDF', href: '/SMART_PHARMACY_PROJECT_DOCUMENTATION/02_Requirements_Analysis/04_Software_Requirements_Specification.pdf' },
    ],
  },
  {
    code: 'DOC-08 / 09 / 10',
    title: 'الهندسة المعمارية وقاعدة البيانات وواجهات API',
    desc: 'التوصية المعمارية Hybrid، قاموس 26 جدولاً + ERD، وعقود REST API مع JSON.',
    files: [
      { label: 'DOC-08 MD', href: '/SMART_PHARMACY_PROJECT_DOCUMENTATION/03_Design_and_Technical_Architecture/08_System_Architecture_Document.md' },
      { label: 'DOC-09 MD', href: '/SMART_PHARMACY_PROJECT_DOCUMENTATION/03_Design_and_Technical_Architecture/09_Database_Design.md' },
      { label: 'DOC-10 MD', href: '/SMART_PHARMACY_PROJECT_DOCUMENTATION/03_Design_and_Technical_Architecture/10_API_Specification.md' },
      { label: 'DOC-08 PDF', href: '/SMART_PHARMACY_PROJECT_DOCUMENTATION/03_Design_and_Technical_Architecture/08_System_Architecture_Document.pdf' },
    ],
  },
  {
    code: 'DOC-19',
    title: 'الدراسة القانونية والتنظيمية للسوق اليمني',
    desc: 'تحليل 12 مجالاً تنظيمياً وقرار الصحة عن بعد 71/2025 وتراخيص الهيئة العليا للأدوية.',
    files: [
      { label: 'MD', href: '/SMART_PHARMACY_PROJECT_DOCUMENTATION/05_Legal_and_Regulatory/19_Legal_and_Regulatory_Requirements.md' },
      { label: 'DOCX', href: '/SMART_PHARMACY_PROJECT_DOCUMENTATION/05_Legal_and_Regulatory/19_Legal_and_Regulatory_Requirements.docx' },
      { label: 'PDF', href: '/SMART_PHARMACY_PROJECT_DOCUMENTATION/05_Legal_and_Regulatory/19_Legal_and_Regulatory_Requirements.pdf' },
    ],
  },
  {
    code: 'DOC-07 / 14 / 16 / 18',
    title: 'مصفوفات التتبع، الجدول الزمني، المخاطر، والصلاحيات',
    desc: 'ملفات Excel مترابطة بالمعادلات مع نسخ Markdown ومخطط Gantt لـ 36 أسبوعاً ومصفوفة RBAC.',
    files: [
      { label: 'RTM MD', href: '/SMART_PHARMACY_PROJECT_DOCUMENTATION/02_Requirements_Analysis/07_Requirements_Traceability_Matrix.md' },
      { label: 'Timeline MD', href: '/SMART_PHARMACY_PROJECT_DOCUMENTATION/04_Project_Management_and_Execution/14_Project_Timeline.md' },
      { label: 'Risks MD', href: '/SMART_PHARMACY_PROJECT_DOCUMENTATION/04_Project_Management_and_Execution/16_Risk_Register.md' },
      { label: 'RBAC MD', href: '/SMART_PHARMACY_PROJECT_DOCUMENTATION/04_Project_Management_and_Execution/18_Roles_and_Permissions.md' },
      { label: 'RTM XLSX', href: '/SMART_PHARMACY_PROJECT_DOCUMENTATION/02_Requirements_Analysis/07_Requirements_Traceability_Matrix.xlsx' },
    ],
  },
];

export default function App() {
  return (
    <div dir="rtl" className="min-h-screen bg-[#F8FAFC] text-[#1F2937] font-sans">
      <header className="bg-[#0F6B52] text-white border-b-4 border-[#2BA89C]">
        <div className="max-w-5xl mx-auto px-6 py-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <p className="text-xs uppercase tracking-wider text-[#E6F6F2] font-semibold mb-2">
              حزمة التوثيق الاستشاري والهندسي المتكاملة (جاهزة لـ GitHub)
            </p>
            <h1 className="text-2xl md:text-3xl font-bold">
              الصيدلية الذكية | Smart Pharmacy
            </h1>
            <p className="text-sm text-[#E6F6F2] mt-2">
              122 ملفاً احترافياً جاهزاً للعرض على GitHub والتحرير والطباعة (Markdown .md · DOCX · XLSX · PDF · SVG · PNG · Mermaid)
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
            <a
              href="/SMART_PHARMACY_GITHUB_MARKDOWN.zip"
              download="SMART_PHARMACY_GITHUB_MARKDOWN.zip"
              className="inline-flex items-center justify-center gap-2 bg-[#E6F6F2] text-[#094736] hover:bg-white font-bold px-4 py-3 rounded-lg shadow-sm transition-colors text-sm"
            >
              <FolderArchive className="w-4 h-4 text-[#0F6B52]" />
              <span>حزمة GitHub (MD + مخططات)</span>
            </a>
            <a
              href="/SMART_PHARMACY_PROJECT_DOCUMENTATION.zip"
              download="SMART_PHARMACY_PROJECT_DOCUMENTATION.zip"
              className="inline-flex items-center justify-center gap-2 bg-white text-[#094736] hover:bg-[#E6F6F2] font-bold px-4 py-3 rounded-lg shadow-sm transition-colors text-sm"
            >
              <FolderArchive className="w-4 h-4 text-[#0F6B52]" />
              <span>الحزمة الكاملة (ZIP)</span>
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-8">
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white border border-gray-200 rounded-lg p-4 flex items-start gap-3">
            <FileText className="w-5 h-5 text-[#0F6B52] mt-0.5 shrink-0" />
            <div>
              <h2 className="font-bold text-sm text-[#094736]">27 ملف Markdown (.md) لـ GitHub</h2>
              <p className="text-xs text-gray-600 mt-1">تشمل README.md ومعرض المخططات وجميع الوثائق الـ 20 ومصنفات Excel الـ 5 بروابط نسبية.</p>
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4 flex items-start gap-3">
            <FileSpreadsheet className="w-5 h-5 text-[#0F6B52] mt-0.5 shrink-0" />
            <div>
              <h2 className="font-bold text-sm text-[#094736]">20 DOCX + 5 XLSX + 25 PDF</h2>
              <p className="text-xs text-gray-600 mt-1">النسخ المكتبية القابلة للتحرير والمعادلات الحية والملفات النهائية للطباعة والتعاقد.</p>
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4 flex items-start gap-3">
            <Layers className="w-5 h-5 text-[#0F6B52] mt-0.5 shrink-0" />
            <div>
              <h2 className="font-bold text-sm text-[#094736]">15 مخططاً هندسياً (45 ملفاً)</h2>
              <p className="text-xs text-gray-600 mt-1">متوفرة بصيغ Mermaid الأصلية (.mmd) وSVG وPNG عالية الدقة ومدمجة في ملفات MD.</p>
            </div>
          </div>
        </section>

        <section className="bg-[#E6F6F2] border border-[#2BA89C]/40 rounded-lg p-4 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#0F6B52] mt-0.5 shrink-0" />
          <p className="text-sm text-[#094736]">
            تم إعداد هذه البوابة لتسليم وتنزيل الوثائق فقط التزاماً بتوجيه عدم برمجة التطبيق أو إنشاء واجهات تجريبية قبل اعتماد التحليل والتعاقد. خانة تكلفة التطوير في النموذج المالي ودراسة الجدوى متروكة فارغة تماماً لتعبئتها لاحقاً.
          </p>
        </section>

        <section className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
            <h2 className="font-bold text-base text-[#094736]">روابط التنزيل المباشرة لأهم الوثائق</h2>
            <span className="text-xs text-gray-500">الإصدار 1.0 — 2026-12-07</span>
          </div>
          <div className="divide-y divide-gray-100">
            {KEY_DELIVERABLES.map((item) => (
              <div key={item.code} className="p-4 md:px-5 flex flex-col md:flex-row md:items-center md:justify-between gap-3 hover:bg-[#F4FAF8] transition-colors">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold bg-[#E6F6F2] text-[#0F6B52] px-2 py-0.5 rounded">
                      {item.code}
                    </span>
                    <h3 className="font-bold text-sm text-[#1F2937]">{item.title}</h3>
                  </div>
                  <p className="text-xs text-gray-600 mt-1">{item.desc}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {item.files.map((f) => (
                    <a
                      key={f.href}
                      href={f.href}
                      download
                      className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded border border-[#0F6B52]/30 text-[#0F6B52] bg-white hover:bg-[#0F6B52] hover:text-white transition-colors"
                    >
                      <FileDown className="w-3.5 h-3.5" />
                      <span>{f.label}</span>
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
