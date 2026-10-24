# Privacy Policy - Image Saver

Last Updated: October 24, 2026


### 0. Rule 0: Disclaimer on Modified Builds, External Packages & Unofficial Forks:

- **Original Source Integrity:** This privacy policy, safety guarantees, and security features apply strictly and exclusively to the official, unmodified extension binaries and source code distributed directly through this official repository ([hamzabellouch/image-saver-ex](https://github.com/hamzabellouch/image-saver-ex)) and its verified official releases.
- **Zero Liability for Modified / External Builds:** We (the publisher and maintainer) assume **no responsibility or liability whatsoever** for any modified extensions, third-party forks, repackaged `.crx` / `.xpi` / `.zip` archives, unofficial distribution channels, or altered projects not originating directly from this official repository. Any installation or use of modified, tampered, or third-party builds is entirely at your own risk, and the publisher assumes no responsibility for any consequences, damages, security compromises, or data breaches that may occur.


### 1. Executive Summary & Overview:

Image Saver is a lightweight browser extension designed to save and convert web images into multiple formats (PNG, JPG, WebP, PDF, BMP, TIFF, ICO, GIF, TGA, QOI, PPM, or the original file) directly from the browser's right-click context menu.

#### Core Privacy Commitment:
Image Saver operates **100% locally on your device**. We do **not** collect, store, transmit, share, or sell any personal data, images, browsing history, device identifiers, or URLs to external servers, analytics providers, or third parties.


### 2. Information Processed On-Device:

To deliver its core image saving and conversion functionality, Image Saver processes operations **strictly locally within your browser**:

- **Local Image Rasterization & Encoding:** Converts image bitmaps into desired formats locally using HTML5 `OffscreenCanvas` and pure JavaScript binary encoders.
- **Zero Cloud Processing:** Images are converted and packaged directly in browser memory and saved to your computer via the native browser downloads system.
- **In-Page Script Fallback:** When images cannot be directly fetched due to CORS or protected `blob:`/`data:` URLs, the extension uses `chrome.scripting.executeScript` strictly to read the image data within the active tab and return it to the local service worker.
- **No Browsing Tracking:** The extension never monitors, records, or analyzes which websites you visit or which images you view.
- **No Persistent Storage:** No image history, URLs, or personal data are stored in extension storage (`chrome.storage` / `localStorage`).


### 3. Permissions Used & Their Purposes:

Image Saver adheres to the principle of least privilege and utilizes only the minimal permissions required:

**A. Context Menus (`contextMenus`)**
- **Purpose:** Adds the "Image Saver" entry and format options to the right-click menu when clicking on images.

**B. Downloads (`downloads`)**
- **Purpose:** Saves the converted or extracted image files directly to your default download folder.

**C. Active Tab & Scripting (`activeTab`, `scripting`)**
- **Purpose:** Provides a fallback to fetch image blobs directly from within the webpage execution context when direct cross-origin fetching is restricted.

**D. Host Permissions (`<all_urls>`)**
- **Purpose:** Allows the right-click image menu and saving functionality to work seamlessly across any web page you browse.

**E. Browser Specific Settings (Firefox Gecko ID: `image-saver@tkno`)**
- **Purpose:** Required by Mozilla Firefox for extension identification and Manifest V3 compatibility (Firefox 128+).


### 4. Safety & Content Handling Policy:

Image Saver complies strictly with browser security policies:

- **Strict Local Isolation:** The extension executes exclusively within the local browser runtime. No remote scripts (`eval`, external CDN scripts) are ever loaded or executed.
- **Zero Data Exfiltration:** The extension has no external API endpoints and initiates zero external network requests to third-party servers.
- **Non-Destructive Execution:** The extension does not alter page layout, inject permanent modifications into websites, or access form inputs or passwords.


### 5. Data Sharing, Analytics & Advertising:

- **No Data Sharing:** Zero user data, images, or webpage information leaves your browser.
- **No Third-Party Analytics / Telemetry:** Image Saver contains no tracking SDKs, Google Analytics, telemetry beacons, or external reporting tools.
- **No Advertisements:** Image Saver does not inject, display, or monetize advertisements of any kind.


### 6. Data Retention & Lifecycle:

- **Zero Data Retention:** Because Image Saver does not collect, record, or store any personal data or images, there is no user data retained on any server or local storage.
- **Immediate In-Memory Cleanup:** Image conversion buffers and canvas bitmaps are released from RAM as soon as the download is handed to the browser.
- **Complete Removal:** Uninstalling or disabling Image Saver immediately removes all extension files and ceases all script execution.


### 7. Managing Permissions & User Rights:

You maintain full control over Image Saver. You may disable or remove the extension at any time via your browser settings:

- **Chromium Browsers (Chrome, Edge, Brave, Opera, Vivaldi):** Navigate to `chrome://extensions/` (or `edge://extensions/`), locate **Image Saver**, and toggle it off or click **Remove**.
- **Mozilla Firefox:** Navigate to `about:addons` > **Extensions**, locate **Image Saver**, and choose **Disable** or **Remove**.


### 8. Contact & Support:

If you have any questions, suggestions, or concerns regarding this Privacy Policy or the security of Image Saver, please contact:  
**Email:** hamzabellouchcontact@gmail.com  
**GitHub:** [https://github.com/hamzabellouch/image-saver-ex](https://github.com/hamzabellouch/image-saver-ex)


-------------------------------------------



# سياسة الخصوصية - Image Saver

آخر تحديث: ٢٤ أكتوبر ٢٠٢٦


### ٠. القاعدة رقم ٠: إخلاء المسؤولية عن الإضافات المعدلة والحزم الخارجية والمشاريع المشتقة:

* **سلامة المصدر الأصلي:** تنطبق سياسة الخصوصية، وضمانات الأمان، والميزات المذكورة في هذه الوثيقة حصرياً وصراحةً على الإصدارات الرسمية غير المعدلة من الإضافة والشفرة المصدرية المنشورة مباشرة عبر هذا المستودع الأصلي المعتمد ([hamzabellouch/image-saver-ex](https://github.com/hamzabellouch/image-saver-ex)) وصفحة إصداراته الرسمية فقط.
* **عدم تحمل المسؤولية عن النسخ المعدلة أو الخارجية:** نحن (الناشر والمطور) **لا نتحمل أي مسؤولية قانونية أو أمنية أو تقنية** عن تثبيت أو استخدام أي إضافات معدلة، أو حزم خارجية (`.crx` / `.xpi` / `.zip`)، أو نسخ مُعاد تجميعها، أو مشاريع مشتقة ومعدلة لا تنتمي لهذا المستودع الأصلي. كل ما ينتج عن استخدام أو تثبيت نسخ خارجية أو معدلة (من فقدان بيانات، أو ثغرات أمنية، أو برمجيات خبيثة، أو أي أضرار ناجمة) يقع بالكامل على عاتق المستخدم وحده دون أدنى مسؤولية على الناشر.


### ١. الملخص التنفيذي والنظرة العامة:

إضافة Image Saver هي إضافة متصفح خفيفة وسريعة، صُممت لمساعدة المستخدمين على حفظ وتحويل الصور من أي موقع ويب إلى صيغ متعددة (PNG, JPG, WebP, PDF, BMP, TIFF, ICO, GIF, TGA, QOI, PPM أو الملف الأصلي) مباشرة من خلال قائمة النقر بزر الفأرة الأيمن (Context Menu).

#### الالتزام الأساسي بالخصوصية:
تعمل إضافة Image Saver **بنسبة ١٠٠٪ محلياً داخل متصفحك**. نحن **لا نجمع**، ولا نخزن، ولا ننقل، ولا نشارك، ولا نبيع أي بيانات شخصية، أو صور، أو سجل التصفح، أو معرفات الأجهزة، أو عناوين المواقع (URLs) إلى أي خوادم تحليلات خارجية أو أطراف ثالثة.


### ٢. المعلومات والعمليات التي تتم معالجتها محلياً:

لأداء وظيفتها الأساسية المتمثلة في حفظ وتحويل الصور، تقوم إضافة Image Saver بالعمليات التالية **محلياً وحصرياً داخل متصفحك**:

* **معالجة وتحويل الصور محلياً:** يتم تحويل وتصدير الصور بالاعتماد على واجهات المتصفح المدمجة (`OffscreenCanvas`) ومحولات بايت مستقلة مكتوبة بلغة JavaScript بالكامل.
* **انعدام المعالجة السحابية:** تتم جميع التحويلات بالكامل داخل الذاكرة العشوائية لمتصفحك، وتُحفظ الملفات مباشرة إلى مجلد التنزيلات بجهازك.
* **سكربت استخراج الصور البديل:** عند تعذر جلب الصور مباشرة بسبب قيود CORS أو الروابط المحمية (`blob:`/`data:`)، تستخدم الإضافة `chrome.scripting.executeScript` فقط لقراءة بيانات الصورة محلياً من التبويب النشط وتمريرها لمسؤول التنزيل المحلي.
* **عدم تتبع نشاط التصفح:** الإضافة لا ترصد ولا تسجل المواقع التي تزورها أو الصور التي تعرضها.
* **عدم وجود تخزين دائم:** لا تحتفظ الإضافة بأي سجلات أو صور أو بيانات في الذاكرة الدائمة للمتصفح (`chrome.storage` أو `localStorage`).


### ٣. الأذونات المستخدمة وأغراضها:

تلتزم Image Saver بمبدأ الحد الأدنى من الصلاحيات ولا تطلب إلا الأذونات الضرورية لعملها:

**أ. قوائم السياق (`contextMenus`)**
* **الغرض:** إضافة خيار "Image Saver" والصيغ الفرعية إلى قائمة الزر الأيمن عند النقر على الصور.

**ب. التنزيلات (`downloads`)**
* **الغرض:** تنزيل وحفظ الصور المحولة أو المستخرجة مباشرة في مجلد التنزيلات بجهازك.

**ج. التبويب النشط والسكربتات (`activeTab` و `scripting`)**
* **الغرض:** توفير آلية بديلة لاستخراج بيانات الصور من داخل صفحة الويب في حال منع المتصفح الوصول المباشر إليها.

**د. أذونات النطاقات (`<all_urls>`)**
* **الغرض:** إتاحة قائمة حفظ الصور عبر كافة صفحات الويب دون قيود.

**هـ. إعدادات فايرفوكس الخاصة (Gecko ID: `image-saver@tkno`)**
* **الغرض:** مطلوب من قبل متصفح Mozilla Firefox لتعريف الإضافة وضمان توافقيتها مع مواصفات Manifest V3 (إصدار 128 فما فوق).


### ٤. سياسة الأمان والتعامل مع المحتوى:

تلتزم إضافة Image Saver بالمعايير الصارمة لأمان المتصفحات:

* **العزل المحلي التام:** تعمل الإضافة حصرياً داخل بيئة المتصفح المحلية. لا يتم تنزيل أو تنفيذ أي سكربتات أو أكواد برمجية خارجية (`eval` أو روابط CDN خارجية).
* **انعدام تسريب البيانات:** لا تحتوي الإضافة على أي خوادم أو دوال اتصال خارجية، ولا تقوم بأي طلبات HTTP/HTTPS لخوادم طرف ثالث.
* **تأثير آمن وغير مدمر:** تقتصر وظيفة الإضافة على استخراج وحفظ الصور فقط، ولا تعدل بنية المواقع أو تؤثر على النماذج وكلمات المرور.


### ٥. مشاركة البيانات والتحليلات والإعلانات:

* **عدم مشاركة البيانات:** لا تغادر أي صور أو بيانات شخصية أو معلومات خاصة بالتصفح جهازك.
* **عدم وجود تحليلات أو تتبع من جهات خارجية:** لا تحتوي إضافة Image Saver على أي مكتبات تتبع، أو Google Analytics، أو خدمات Telemetry، أو أدوات تقارير خارجية.
* **خالية تماماً من الإعلانات:** لا تعرض الإضافة أو تحقن أو تروّج لأي نوع من الإعلانات التجارية أو السلوكية.


### ٦. الاحتفاظ بالبيانات ودورة حياتها:

* **عدم الاحتفاظ بالبيانات:** نظراً لأن إضافة Image Saver لا تجمع ولا تسجل أي بيانات شخصية أو صور، فإنه لا توجد أي بيانات للمستخدم يتم الاحتفاظ بها على أي خوادم أو مساحات تخزين محلية.
* **مسح فوري من الذاكرة:** يتم إفراغ بيانات الصور المحولة من الذاكرة المؤقتة (RAM) فور اكتمال عملية التنزيل إلى جهازك.
* **الحذف الكامل:** يؤدي تعطيل أو إلغاء تثبيت إضافة Image Saver إلى إزالة كافة ملفات الإضافة وتوقف جميع وظائفها فوراً وبشكل دائم.


### ٧. إدارة الأذونات وحقوق المستخدم:

تحتفظ بالتحكم الكامل في إضافة Image Saver، ويمكنك تعطيلها أو إزالتها في أي وقت من خلال إعدادات المتصفح:

* **متصفحات كروميوم (Chrome، Edge، Brave، Opera، Vivaldi):** توجه إلى `chrome://extensions/` (أو `edge://extensions/`)، ثم ابحث عن **Image Saver** وقم بإيقاف تفعيلها أو الضغط على **إزالة (Remove)**.
* **متصفح موزيلا فايرفوكس (Firefox):** توجه إلى `about:addons` ثم قسم **الملحقات (Extensions)**، وابحث عن **Image Saver** واختر **تعطيل (Disable)** أو **إزالة (Remove)**.


### ٨. التواصل والدعم:

إذا كانت لديك أي أسئلة أو استفسارات أو ملاحظات بخصوص سياسة الخصوصية هذه أو أمان إضافة Image Saver، يُرجى التواصل معنا عبر:  
**البريد الإلكتروني:** hamzabellouchcontact@gmail.com  
**مستودع GitHub:** [https://github.com/hamzabellouch/image-saver-ex](https://github.com/hamzabellouch/image-saver-ex)
