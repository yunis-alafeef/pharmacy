[🏠 الدليل الرئيسي للمستودع (README)](../README.md) | [📑 الفهرس الشامل](../00_MASTER_DOCUMENT_INDEX.md) | [📄 نسخة PDF](./09_Database_Design.pdf) | [📝 نسخة DOCX](./09_Database_Design.docx)

# وثيقة تصميم قاعدة البيانات (Database Design)
**Relational Database Schema & ERD Specification**

> تصميم قاعدة البيانات العلائقية الكاملة في PostgreSQL لـ 26+ جدولاً مع المفاتيح والفهارس وقواعد السلامة ومخطط ERD

| البيان | التفاصيل |
| --- | --- |
| **رمز الوثيقة** | `DOC-09` |
| **الإصدار والتاريخ** | `v1.0` — 2026-12-07 |
| **النطاق المستهدف** | الجمهورية اليمنية |
| **جهة الإعداد** | الفريق الاستشاري المتكامل (تحليل الأعمال، هندسة الأنظمة، الجدوى، الأمن السيبراني، الأنظمة الصحية) |
| **الوثائق المرتبطة** | [DOC-08 (الهندسة المعمارية)](08_System_Architecture_Document.md) • [DOC-10 (واجهات API)](10_API_Specification.md) • [DOC-12 (الأمان)](12_Security_and_Privacy_Plan.md) |

## هيكل المحاور الرئيسية

1. مخطط العلاقات الكيانية الكامل (ERD)
2. استراتيجية التصميم، الفهرسة العربية، وسلامة البيانات
3. قاموس الجداول والأعمدة والقيود والفهارس (26+ جدولاً)

---

## 1. مخطط العلاقات الكيانية (Entity Relationship Diagram)

![شكل (9-1): مخطط علاقات الكيانات الشامل (ERD) لمنصة الصيدلية الذكية](../07_Diagrams/06_Entity_Relationship_Diagram.png)

*شكل (9-1): مخطط علاقات الكيانات الشامل (ERD) لمنصة الصيدلية الذكية* — [SVG](../07_Diagrams/06_Entity_Relationship_Diagram.svg) | [Mermaid (.mmd)](../07_Diagrams/06_Entity_Relationship_Diagram.mmd)

<details>
<summary>عرض كود المخطط المصدري (Mermaid)</summary>

```mermaid
erDiagram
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
```

</details>

## 2. مبادئ التصميم وسلامة البيانات (Data Integrity Rules)

- **المفاتيح الأساسية:** اعتماد UUID v7 للمفاتيح الأساسية لتسهيل العمل دون إنترنت وتجنب تضارب المعرفات عند المزامنة.
- **سلامة المخزون:** تقييد الأرصدة بقيود SQL الصارمة (qty_on_hand >= 0 و qty_reserved <= qty_on_hand) مع قفل متفائل (version_no) أو تشاؤمي (FOR UPDATE) عند تأكيد الطلب.
- **سلامة الوصفات:** حفظ القراءة الآلية في prescription_items منفصلة عن تصحيح الصيدلي (pharmacist_corrected_drug_id) لضمان المساءلة السريرية وتدريب تقييم الدقة لاحقاً.
- **الاستبقاء والتدقيق:** منع حذف السجلات الطبية والمالية (Soft Delete عبر deleted_at) وجعل جدول audit_logs للإضافة فقط (Append-Only).

## 3. قاموس الجداول والأعمدة والقيود والفهارس

| الجدول | الوصف | الأعمدة الرئيسية والمفاتيح (PK / FK) | الفهارس وقواعد السلامة |
| --- | --- | --- | --- |
| 1. users | المستخدمون | id (UUID PK), phone (UNIQUE), password_hash, full_name, role_id (FK), totp_secret_enc, status, created_at | INDEX(phone, role_id) \| قيد فريد لرقم الهاتف لمنع تعدد الحسابات المجانية |
| 2. user_devices | الأجهزة والجلسات | id (UUID PK), user_id (FK), device_hash, refresh_token_hash, last_ip, revoked_at, expires_at | INDEX(user_id, device_hash) \| دعم إبطال الجلسات الفوري |
| 3. pharmacies | الصيدليات | id (UUID PK), owner_id (FK users), name_ar, license_number (UNIQUE), license_doc_url, city, address, lat, lng, approval_status, is_24h | INDEX(city, approval_status) \| Geo Index للبحث عن الأقرب |
| 4. pharmacy_staff | طاقم الصيدلية | id (UUID PK), pharmacy_id (FK), user_id (FK), staff_role, pharmacist_license_no, is_active | UNIQUE(pharmacy_id, user_id) \| ربط كل موظف بصيدلية محددة |
| 5. companies_suppliers | الشركات والموردون | id (UUID PK), name_ar, name_en, type (MANUFACTURER/SUPPLIER), country, api_mode (API/CSV/MANUAL) | INDEX(name_ar, name_en) |
| 6. drug_categories | التصنيفات الدوائية | id (UUID PK), parent_id (FK self), name_ar, name_en, taxonomy_type (THERAPEUTIC/SYSTEM/INDICATION), path | INDEX(parent_id, path) \| تصنيف هرمي متعدد المستويات |
| 7. active_ingredients | المواد الفعالة | id (UUID PK), inn_name_en (UNIQUE), name_ar, atc_code, narrow_therapeutic_index (BOOL) | INDEX(inn_name_en, atc_code) \| تمييز الأدوية الحرجة NTI |
| 8. drugs | الأدوية المرجعية | id (UUID PK), trade_name_ar, trade_name_en, scientific_name, manufacturer_id (FK), supplier_id (FK), category_id (FK), dosage_form, strength, pack_size, barcode (UNIQUE), rx_class (OTC/RX/CONTROLLED), reference_price_usd, storage_conditions, approval_status, verified_by (FK) | GIN INDEX(pg_trgm) على الأسماء العربية والإنجليزية + INDEX(barcode) |
| 9. drug_monographs | الملف الدوائي التفصيلي | drug_id (PK/FK), indications, warnings, contraindications, side_effects, interactions, composition, shelf_life_months, source_name, source_url, reviewed_at, reviewer_id (FK) | فصل النصوص السريرية الثقيلة لتحسين سرعة بحث الجدول الرئيسي |
| 10. drug_ingredients | ربط الأدوية بالمواد | drug_id (FK), ingredient_id (FK), strength_value, strength_unit, PRIMARY KEY(drug_id, ingredient_id) | يمكّن من استعلام المثائل المطابقة للمادة الفعالة فوراً |
| 11. drug_images | صور الأدوية | id (UUID PK), drug_id (FK), image_url, angle (FRONT/BOX/LEAFLET), is_primary | INDEX(drug_id) |
| 12. pharmacy_zones | واجهات وأقسام الصيدلية | id (UUID PK), pharmacy_id (FK), code, name_ar, pos_x, pos_y, width, height, color_hex | UNIQUE(pharmacy_id, code) |
| 13. shelf_units | وحدات الرفوف/الخزائن | id (UUID PK), zone_id (FK), code, name_ar, pos_x, pos_y, width, height, levels_count | UNIQUE(zone_id, code) |
| 14. shelf_levels | مستويات الرفوف | id (UUID PK), shelf_unit_id (FK), level_number, label | UNIQUE(shelf_unit_id, level_number) |
| 15. storage_bins | الأدراج والخانات | id (UUID PK), shelf_level_id (FK), bin_code, full_slot_code (UNIQUE), capacity | INDEX(full_slot_code) \| مثال: PH01-Z1-R02-L3-B04 |
| 16. inventory_items | مخزون الصيدلية والتشغيلات | id (UUID PK), pharmacy_id (FK), drug_id (FK), bin_id (FK storage_bins), batch_number, expiry_date, qty_on_hand, qty_reserved, sell_price_yer, version_no, updated_at | CHECK(qty_on_hand >= 0) \| CHECK(qty_reserved <= qty_on_hand) \| INDEX(pharmacy_id, drug_id, expiry_date) |
| 17. prescriptions | الوصفات الطبية | id (UUID PK), patient_id (FK), pharmacy_id (FK), image_object_key, status (DRAFT_UNVERIFIED/UNDER_REVIEW/PHARMACIST_VERIFIED/REJECTED), ocr_raw_json, reviewed_by (FK), reviewed_at, created_at | INDEX(patient_id, status) \| حظر الصرف دون PHARMACIST_VERIFIED |
| 18. prescription_items | تفاصيل الوصفات | id (UUID PK), prescription_id (FK), extracted_text, matched_drug_id (FK), confidence_score, is_ambiguous (BOOL), dosage_text, frequency_text, duration_days, pharmacist_corrected_drug_id (FK), pharmacist_note | INDEX(prescription_id) \| حفظ القراءة الآلية وتصحيح الصيدلي بشكل مستقل للمساءلة |
| 19. orders | الطلبات الإلكترونية | id (UUID PK), order_number (UNIQUE), customer_id (FK), pharmacy_id (FK), prescription_id (FK nullable), delivery_agent_id (FK), address_json, subtotal, delivery_fee, total_amount, payment_method (WALLET/COD), status, created_at | INDEX(pharmacy_id, status, created_at) |
| 20. order_items | بنود الطلبات | id (UUID PK), order_id (FK), inventory_item_id (FK), drug_id (FK), quantity, unit_price, line_total | INDEX(order_id) \| قيد CHECK(quantity > 0) |
| 21. payments | المدفوعات والتسويات | id (UUID PK), order_id (FK), subscription_id (FK), provider (MFLOOS/JAWALI/FLOOSAK/COD), provider_tx_ref (UNIQUE), amount, currency, status, paid_at | UNIQUE(provider, provider_tx_ref) لمنع تسجيل الدفع مرتين |
| 22. subscription_plans | باقات الاشتراك | id (UUID PK), code (UNIQUE), name_ar, target_role, price_usd, duration_days, daily_token_limit, monthly_token_quota, is_active | أسعار مرنة قابلة للتعديل من Super Admin |
| 23. subscriptions | اشتراكات المستخدمين | id (UUID PK), user_id (FK), plan_id (FK), status (ACTIVE/SUSPENDED/EXPIRED), starts_at, ends_at, auto_renew | INDEX(user_id, status, ends_at) |
| 24. activation_codes | أكواد التفعيل | id (UUID PK), code_hash (UNIQUE), batch_id, plan_id (FK), duration_days, status (UNUSED/REDEEMED/REVOKED), redeemed_by (FK), redeemed_at, expires_at | تخزين Hash للكود + قفل ذري SELECT FOR UPDATE عند التفعيل |
| 25. token_transactions | سجل التوكن والاستهلاك | id (UUID PK), user_id (FK), op_type (OCR_SCAN/AI_HEALTH), source (DAILY_FREE/SUBSCRIPTION), delta, idempotency_key (UNIQUE), created_at | UNIQUE(idempotency_key) لمنع خصم التوكن مرتين عند إعادة الطلب |
| 26. doctors & appointments & consultations & notifications & audit_logs | الأطباء والاستشارات والإشعارات والتدقيق | doctors(license_no, specialty, verified_at), appointments(doctor_id, patient_id, slot_at, status), consultations(appointment_id, notes, rx_attachment_url), notifications(user_id, channel, status), audit_logs(id, actor_id, action, entity, entity_id, old_val, new_val, ip, created_at) | audit_logs بصلاحية INSERT ONLY (منع UPDATE/DELETE على مستوى قاعدة البيانات) |
