[🏠 الدليل الرئيسي للمستودع (README)](../README.md) | [📑 الفهرس الشامل](../00_MASTER_DOCUMENT_INDEX.md) | [📄 نسخة PDF](./10_API_Specification.pdf) | [📝 نسخة DOCX](./10_API_Specification.docx)

# وثيقة تصميم واجهات البرمجة (API Specification)
**RESTful API Specification & Contracts**

> المواصفات الكاملة لنقاط النهاية (Endpoints)، التوثيق، التحقق من المدخلات، رموز الأخطاء، وأمثلة JSON

| البيان | التفاصيل |
| --- | --- |
| **رمز الوثيقة** | `DOC-10` |
| **الإصدار والتاريخ** | `v1.0` — 2026-12-07 |
| **النطاق المستهدف** | الجمهورية اليمنية |
| **جهة الإعداد** | الفريق الاستشاري المتكامل (تحليل الأعمال، هندسة الأنظمة، الجدوى، الأمن السيبراني، الأنظمة الصحية) |
| **الوثائق المرتبطة** | [DOC-08 (الهندسة المعمارية)](08_System_Architecture_Document.md) • [DOC-09 (قاعدة البيانات)](09_Database_Design.md) • [DOC-12 (الأمان)](12_Security_and_Privacy_Plan.md) |

## هيكل المحاور الرئيسية

1. معايير التصميم الموحدة لواجهات RESTful API وإدارة الأخطاء
2. تدفقات التسلسل الأساسية (Sequence Diagrams للوصفة، الشراء، والاشتراك)
3. دليل نقاط النهاية الكامل (Endpoints Matrix)
4. نماذج حزم JSON التفصيلية للعمليات الحرجة

---

## 1. المعايير العامة لواجهات API

- **البروتوكول والترميز:** جميع الواجهات تعمل عبر HTTPS TLS 1.3 تحت البادئة /api/v1 بصيغة JSON UTF-8 ودعم ترويسة Accept-Language: ar|en.
- **منع التكرار (Idempotency):** تُستخدم ترويسة Idempotency-Key (UUID) إلزامياً في عمليات مسح الوصفة، إنشاء الطلبات، الدفع، وتفعيل الأكواد لمنع التكرار عند تقطع شبكة الهاتف في اليمن.
- **معيار الأخطاء:** تعتمد الردود الخاطئة هيكلاً موحداً: { "error": { "code": "RX_VERIFICATION_REQUIRED", "message_ar": "...", "details": [] } }.

## 2. مخططات التسلسل الرئيسية (Sequence Diagrams)

![شكل (10-1): مخطط تسلسل قراءة الوصفة الطبية وبوابة الاعتماد الصيدلاني](../07_Diagrams/09_Sequence_Prescription_Reading.png)

*شكل (10-1): مخطط تسلسل قراءة الوصفة الطبية وبوابة الاعتماد الصيدلاني* — [SVG](../07_Diagrams/09_Sequence_Prescription_Reading.svg) | [Mermaid (.mmd)](../07_Diagrams/09_Sequence_Prescription_Reading.mmd)

<details>
<summary>عرض كود المخطط المصدري (Mermaid)</summary>

```mermaid
sequenceDiagram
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
```

</details>

![شكل (10-2): مخطط تسلسل إتمام الطلب والتحقق من قيود الصرف والتوصيل](../07_Diagrams/10_Sequence_Order_Checkout.png)

*شكل (10-2): مخطط تسلسل إتمام الطلب والتحقق من قيود الصرف والتوصيل* — [SVG](../07_Diagrams/10_Sequence_Order_Checkout.svg) | [Mermaid (.mmd)](../07_Diagrams/10_Sequence_Order_Checkout.mmd)

<details>
<summary>عرض كود المخطط المصدري (Mermaid)</summary>

```mermaid
sequenceDiagram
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
```

</details>

![شكل (10-3): مخطط تسلسل توليد وتفعيل أكواد الاشتراك بالقفل الذري](../07_Diagrams/11_Sequence_Subscription_Activation.png)

*شكل (10-3): مخطط تسلسل توليد وتفعيل أكواد الاشتراك بالقفل الذري* — [SVG](../07_Diagrams/11_Sequence_Subscription_Activation.svg) | [Mermaid (.mmd)](../07_Diagrams/11_Sequence_Subscription_Activation.mmd)

<details>
<summary>عرض كود المخطط المصدري (Mermaid)</summary>

```mermaid
sequenceDiagram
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
```

</details>

## 3. جدول مواصفات واجهات API الرئيسية

| Method | Endpoint | الغرض | المصادقة | المدخلات | الاستجابة | أكواد الخطأ والتحقق |
| --- | --- | --- | --- | --- | --- | --- |
| POST | /api/v1/auth/otp/request | طلب رمز OTP للتسجيل أو الاستعادة | Public + Rate Limit (3/hr) | phone, purpose (REGISTER\|LOGIN\|RESET) | 200: {request_id, expires_in: 300} | 429 Too Many Requests / 400 Invalid Yemen Phone |
| POST | /api/v1/auth/otp/verify | التحقق من OTP وإصدار رموز الجلسة | Public | phone, otp_code, device_fingerprint | 200: {access_token, refresh_token, user} | 401 Invalid/Expired OTP / 423 Account Locked |
| GET | /api/v1/drugs/search | البحث الذكي عن الأدوية (عربي/إنجليزي/باركود) | Bearer JWT (أو Guest محدود) | q, barcode, form, strength, category_id, page | 200: {items: [{id, trade_name, active_ingredient, match_score}], total} | 400 Query Too Short (<2 chars) |
| GET | /api/v1/drugs/{drug_id} | عرض الملف الدوائي التفصيلي والبدائل | Bearer JWT | path: drug_id | 200: {profile, monograph_19_fields, same_ingredient_alternatives} | 404 Drug Not Found / Not Published |
| POST | /api/v1/prescriptions/scan | رفع صورة وصفة لمعالجتها بـ OCR وحجز توكن | Bearer JWT + Idempotency-Key | multipart/form-data: image, pharmacy_id? | 202: {prescription_id, status: "PROCESSING", token_used: 1} | 402 Daily Quota Exceeded (5/day) / 415 Bad Image |
| GET | /api/v1/prescriptions/{id} | جلب نتائج القراءة الأولية ونسب الثقة ومواقع المخزون | Bearer JWT (Owner/Pharmacist) | path: id | 200: {status, items: [{raw, drug_id, confidence, ambiguous, bin_slot}]} | 403 Forbidden / 404 Not Found |
| PATCH | /api/v1/prescriptions/{id}/verify | مراجعة وتصحيح واعتماد الوصفة من الصيدلي | Bearer JWT (Role: Pharmacist + 2FA) | items: [{item_id, approved_drug_id, dosage, note}], decision | 200: {status: "PHARMACIST_VERIFIED", verified_at} | 403 Not Licensed Pharmacist / 409 Already Processed |
| POST | /api/v1/pharmacies/{id}/shelf-map/nodes | إنشاء/تحديث الواجهات والرفوف والأدراج 2D | Bearer JWT (Owner/Pharmacist) | zones[], racks[], levels[], bins[] with (x,y,w,h) | 201: {created_slots_count, map_version} | 409 Duplicate Slot Code / 422 Non-empty Bin Delete |
| PATCH | /api/v1/pharmacies/{id}/inventory/move | نقل دواء من رف/درج إلى آخر أو تحديث الرصيد | Bearer JWT (Pharmacy Staff) | inventory_item_id, target_bin_id, delta_qty, batch | 200: {new_slot_code, qty_on_hand, version_no} | 409 Negative Stock / Version Mismatch |
| POST | /api/v1/offline/sync | مزامنة عمليات Outbox وسحب التحديثات التفاضلية | Bearer JWT (Pharmacy Staff) | last_sync_at, outbox_events: [{uuid, type, payload}] | 200: {applied[], conflicts[], server_deltas[]} | 422 Restricted Offline Op Rejected |
| POST | /api/v1/orders | إنشاء طلب شراء مع التحقق من قيود Rx/OTC | Bearer JWT (Customer) | pharmacy_id, items[], prescription_id?, address, payment_method | 201: {order_id, total, payment_url?, status} | 422 Rx Drug Requires Verified Prescription / 409 Out of Stock |
| PATCH | /api/v1/orders/{id}/status | تحديث حالة الطلب (تجهيز، استلام مندوب، تسليم، إرجاع) | Bearer JWT (Pharmacist/Courier) | next_status, proof_code? | 200: {order_id, status, updated_at} | 400 Invalid State Transition |
| POST | /api/v1/subscriptions/activate-code | تفعيل اشتراك بواسطة كود تفعيل مسبق الدفع | Bearer JWT | activation_code | 200: {subscription_id, plan, ends_at, daily_tokens} | 404 Invalid Code / 409 Already Redeemed |
| POST | /api/v1/ai-assistant/sessions/{id}/messages | إرسال أعراض للمساعد التثقيفي الآمن | Bearer JWT + Token Quota | message_text, context_answers[] | 200: {reply, red_flag_triggered, suggested_specialty, disclaimer} | 402 Quota Exhausted |
| POST | /api/v1/telehealth/appointments | حجز موعد استشارة طبية (مفعل بعد قرار 71/2025) | Bearer JWT (Feature Flag Enabled) | doctor_id, slot_at, chief_complaint | 201: {appointment_id, payment_required} | 503 Service Disabled Pending Regulatory License |
| POST | /api/v1/admin/import/drugs | استيراد دفعة أدوية من Excel/CSV لقائمة المراجعة | Bearer JWT (Admin/Reviewer + 2FA) | multipart: file.csv/xlsx, source_name | 202: {import_job_id, rows_queued} | 400 Schema Validation Error |

## 4. أمثلة JSON مرجعية للعمليات الحرجة

### 4.1 استجابة قراءة الوصفة الأولية (GET /api/v1/prescriptions/{id})

```json
{
  "prescription_id": "0193a2b4-7c11-7000-8000-000000000101",
  "status": "DRAFT_UNVERIFIED",
  "can_dispense": false,
  "safety_notice_ar": "نتيجة قراءة آلية أولية غير مؤكدة — يجب مراجعة الصيدلي قبل أي صرف.",
  "items": [
    {
      "item_id": "itm_01",
      "ocr_raw_text": "Augmentin 1g tab #14",
      "confidence": 0.91,
      "is_ambiguous": false,
      "matched_drug": { "id": "drg_502", "trade_name": "Augmentin 1g", "rx_class": "RX" },
      "dosage_extracted": { "dose": "1 tablet", "frequency": "Every 12 hours", "duration_days": 7 },
      "pharmacy_stock": { "available": true, "qty": 18, "slot_code": "PH01-Z2-R01-L2-B03" }
    },
    {
      "item_id": "itm_02",
      "ocr_raw_text": "Az??ol 500",
      "confidence": 0.44,
      "is_ambiguous": true,
      "candidates": ["Azithromycin 500mg", "Albendazole 400mg"],
      "dosage_extracted": null
    }
  ]
}
```

### 4.2 رفض الطلب المخالف لقيود الأدوية الوصفية (HTTP 422)

```json
{
  "error": {
    "code": "RX_VERIFICATION_REQUIRED",
    "message_ar": "الصنف (Amoxicillin 500mg) يتطلب وصفة طبية معتمدة من الصيدلي قبل إتمام الطلب.",
    "blocked_drug_ids": ["drg_108"]
  }
}
```
