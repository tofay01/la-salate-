import React from 'react';
import { Info, Keyboard, Smartphone, Tv } from 'lucide-react';
import { MosqueBrandEmblem } from './IslamicArtwork';

export const AboutView: React.FC = () => {
  return (
    <div className="w-full max-w-5xl mx-auto space-y-5">
      <div className="rounded-3xl border border-[#D4AF37]/30 bg-[#072720]/85 backdrop-blur-md p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 border-b border-[#D4AF37]/15 pb-5">
          <MosqueBrandEmblem className="w-14 h-14 shrink-0" />
          <div>
            <h2 className="text-2xl font-bold text-[#F8E4A0]">تطبيق مواقيت الصلاة — شاشة توقف إسلامية</h2>
            <p className="text-sm text-[#B7C9C3] mt-1">
              تصميم إسلامي هادئ يجمع بين دقة الحسابات الفلكية والعمل المتواصل على هواتف Android وشاشات Android TV
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-[#D4AF37]/25 bg-[#051E19]/75 p-5 space-y-2">
            <div className="flex items-center gap-2 text-[#F3D478] font-bold">
              <Tv className="w-5 h-5" />
              <span>دعم Android TV وريموت التحكم</span>
            </div>
            <p className="text-xs sm:text-sm text-[#B7C9C3] leading-relaxed">
              تخطيط أفقي مخصص لدقة 1080p و 4K مع تنقل كامل عبر أسهم الريموت (D-Pad) وإطار تركيز ذهبي واضح، بالإضافة إلى حماية شاشات OLED.
            </p>
          </div>

          <div className="rounded-2xl border border-[#D4AF37]/25 bg-[#051E19]/75 p-5 space-y-2">
            <div className="flex items-center gap-2 text-[#F3D478] font-bold">
              <Smartphone className="w-5 h-5" />
              <span>هواتف Android والعمل المحلي</span>
            </div>
            <p className="text-xs sm:text-sm text-[#B7C9C3] leading-relaxed">
              تصميم عمودي متجاوب ببطاقات كبيرة سهلة اللمس مع تحديد الموقع عبر GPS وبوصلة القبلة وإمكانية تثبيت التطبيق على الشاشة الرئيسية.
            </p>
          </div>

          <div className="rounded-2xl border border-[#D4AF37]/25 bg-[#051E19]/75 p-5 space-y-2">
            <div className="flex items-center gap-2 text-[#F3D478] font-bold">
              <Info className="w-5 h-5" />
              <span>خصوصية ملفات الأذان</span>
            </div>
            <p className="text-xs sm:text-sm text-[#B7C9C3] leading-relaxed">
              يتم حفظ ملفات الأذان المضافة من جهازك داخل قاعدة بيانات المتصفح المحلية (IndexedDB) ولا يتم رفعها إلى أي خادم خارجي.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-[#D4AF37]/20 bg-[#051E19]/70 p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#F8E4A0]">
            <Keyboard className="w-4 h-4 text-[#D4AF37]" />
            <span>دليل أزرار الريموت ولوحة المفاتيح</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs sm:text-sm text-[#B7C9C3]">
            <div>
              <span className="font-bold text-[#F3D478]">الأسهم (↑ ↓ ← →):</span> التنقل بين البطاقات والقوائم
            </div>
            <div>
              <span className="font-bold text-[#F3D478]">موافق / Enter:</span> فتح التبويب أو تفعيل العنصر
            </div>
            <div>
              <span className="font-bold text-[#F3D478]">رجوع / Esc:</span> إغلاق النوافذ أو العودة للرئيسية
            </div>
            <div>
              <span className="font-bold text-[#F3D478]">الشاشة الكاملة:</span> تشغيل وضع شاشة التوقف بدون حواف
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
