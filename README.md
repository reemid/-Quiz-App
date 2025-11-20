# تطبيق الاختبارات التفاعلي

تطبيق ويب لإنشاء وحل الاختبارات مع دعم مشاركة الاختبارات عبر كود فريد (مثل Kahoot).

## المميزات

### الأساسيات

- أسئلة عشوائية من Open Trivia DB مع فئات متعددة
- عداد زمني لكل سؤال (60 ثانية)
- عرض النتائج مع إحصائيات مفصلة
- أنيميشن 3D سلس
- Dark Mode مع انتقالات سلسة
- نظام اللغات (عربي/إنجليزي) مع دعم RTL/LTR

### الميزات المتقدمة

- إنشاء اختبارات مخصصة مع مشاركة عبر كود فريد (6 أرقام)
- حفظ البيانات في LocalStorage
- Glassmorphism Effects على جميع البطاقات
- Confetti عند النجاح (90%+)
- Sound Effects للتفاعلات
- Haptic Feedback على الموبايل
- Keyboard Navigation (أسهم، Enter)
- نظام النقاط مع إحصائيات
- 5 ثيمات قابلة للاختيار
- مشاركة النتائج على وسائل التواصل
- وضع المراجعة لعرض جميع الإجابات

### نظام Kahoot

- إنشاء اختبارات مخصصة
- مشاركة الاختبارات عبر كود فريد (6 أرقام)
- انضمام للاختبارات عبر الكود
- عرض النتائج في الوقت الفعلي للمعلم
- حفظ النتائج في Firebase

## التقنيات المستخدمة

- **React 19** - مكتبة UI
- **TypeScript** - للأنواع الآمنة
- **Vite** - أداة بناء سريعة
- **Tailwind CSS** - تصميم سريع
- **Framer Motion** - أنيميشن متقدم
- **Zustand** - إدارة الحالة
- **React Router** - التنقل بين الصفحات
- **Firebase Realtime Database** - قاعدة البيانات
- **i18next** - نظام اللغات

## التثبيت والتشغيل

### المتطلبات

- Node.js 18+
- npm أو yarn

### خطوات التثبيت

```bash
# استنساخ المشروع
git clone https://github.com/yourusername/quiz-app.git
cd quiz-app

# تثبيت الحزم
npm install

# تشغيل المشروع
npm run dev

# بناء للإنتاج
npm run build
```

## النشر

### GitHub

1. أنشئ مستودع جديد على GitHub
2. ارفع الكود:

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/yourusername/quiz-app.git
git push -u origin main
```

### Netlify

1. سجل دخول إلى [Netlify](https://www.netlify.com/)
2. اضغط "Add new site" → "Import an existing project"
3. اختر مستودع GitHub الخاص بك
4. إعدادات البناء:
   - Build command: `npm run build`
   - Publish directory: `dist`
5. اضغط "Deploy site"

**النتيجة:** رابط مثل `https://your-app.netlify.app`

### إعداد Firebase

1. افتح [Firebase Console](https://console.firebase.google.com)
2. اذهب إلى Realtime Database → Rules
3. عدّل Rules لتسمح بالقراءة والكتابة:

```json
{
  "rules": {
    "quizzes": {
      ".read": true,
      ".write": true
    },
    "codes": {
      ".read": true,
      ".write": true
    },
    "results": {
      ".read": true,
      ".write": true
    }
  }
}
```

## البنية

```
src/
├── components/          # المكونات القابلة لإعادة الاستخدام
│   ├── 3D/             # مكونات 3D
│   ├── Home/           # مكونات الصفحة الرئيسية
│   ├── Quiz/           # مكونات الاختبار
│   ├── Results/        # مكونات النتائج
│   ├── Settings/       # إعدادات
│   └── Themes/         # الثيمات
├── pages/              # الصفحات الرئيسية
├── hooks/              # Custom Hooks
├── services/           # خدمات API و Firebase
├── store/              # Zustand Store
├── types/              # TypeScript Types
├── utils/              # دوال مساعدة
└── i18n/               # ملفات الترجمة
```

## كيفية الاستخدام

### للمعلم

1. أنشئ اختبار مخصص من صفحة "إنشاء اختبار"
2. احصل على كود فريد (6 أرقام)
3. شارك الكود أو رابط الانضمام مع الطلاب
4. شاهد النتائج في الوقت الفعلي من صفحة "اختباراتي"

### للطالب

1. ادخل الكود في صفحة "انضم للاختبار"
2. أدخل اسمك
3. ابدأ حل الاختبار
4. شاهد النتيجة في النهاية

## الميزات البصرية

- 3D Card Tilt: تأثير ثلاثي الأبعاد عند تحريك الماوس
- Particles Background: خلفية جزيئات متحركة
- Glassmorphism: تأثيرات زجاجية شفافة
- Smooth Animations: انتقالات سلسة بين الصفحات
- Gradient Buttons: أزرار بتدرجات ملونة
- Confetti Effects: احتفال عند النجاح

## Responsive Design

التطبيق متجاوب بالكامل ويعمل على:

- Desktop
- Mobile
- Tablet

## الترخيص

MIT License

## المطور

تم تطوير هذا المشروع بواسطة Reem Eid

---

**ملاحظة:** هذا المشروع يستخدم Firebase Realtime Database لحفظ الاختبارات والنتائج. تأكد من إعداد Firebase Rules بشكل صحيح قبل النشر.
