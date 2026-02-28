import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuthStore } from '../store/authStore'

interface OnboardingFlowProps {
  onComplete: () => void
}

export default function OnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const { user } = useAuthStore()
  const [step, setStep] = useState(1)
  const [university, setUniversity] = useState('')
  const [faculty, setFaculty] = useState('')
  const [customUniversity, setCustomUniversity] = useState('')

  const algerianUniversities = [
    'جامعة الجزائر 1 (Université d\'Alger 1)',
    'جامعة هواري بومدين للعلوم والتكنولوجيا (USTHB)',
    'جامعة قسنطينة 1 (Université Constantine 1)',
    'جامعة وهران 1 (Université d\'Oran 1)',
    'جامعة سطيف 1 (Université Sétif 1)',
    'المدرسة الوطنية العليا للإعلام الآلي (ESI)',
    'المدرسة الوطنية المتعددة التقنيات (École Polytechnique)',
    'جامعة تيزي وزو (Université Tizi Ouzou)',
    'جامعة بجاية (Université Béjaïa)',
    'جامعة باتنة 1 (Université Batna 1)',
    'جامعة بسكرة (Université Biskra)',
    'جامعة تلمسان (Université Tlemcen)',
    'أخرى'
  ]

  const faculties = [
    'العلوم',
    'الطب',
    'الهندسة',
    'الحقوق',
    'الاقتصاد',
    'الآداب واللغات',
    'العلوم الإنسانية',
    'التكنولوجيا',
    'العلوم الإسلامية',
    'أخرى'
  ]

  const handleComplete = async () => {
    const finalUniversity = university === 'أخرى' ? customUniversity : university

    await (supabase as any)
      .from('user_profiles')
      .update({
        university: finalUniversity,
        faculty: faculty
      })
      .eq('user_id', user?.id as string)

    const urlParams = new URLSearchParams(window.location.search)
    const referralCode = urlParams.get('ref')

    if (referralCode && user) {
      const { data: referrerProfile } = await (supabase as any)
        .from('user_profiles')
        .select('user_id')
        .eq('referral_code', referralCode)
        .single()

      if (referrerProfile && (referrerProfile as any).user_id !== user.id) {
        await (supabase as any)
          .from('user_referrals')
          .insert({
            referrer_id: (referrerProfile as any).user_id,
            referee_id: user.id,
            referral_code: referralCode
          })
      }
    }

    onComplete()
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden">
        <div className="bg-gradient-to-r from-teal-700 to-emerald-600 p-6 text-white">
          <h2 className="text-3xl font-bold mb-2">مرحبا بيك في FAHM! 🎉</h2>
          <p className="text-teal-100">خطوة واحدة بس وتبدا النجاح</p>
        </div>

        <div className="p-8">
          <div className="flex items-center justify-center gap-2 mb-8">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${step >= 1 ? 'bg-teal-700 text-white' : 'bg-gray-200 text-gray-400'}`}>
              1
            </div>
            <div className={`h-1 w-16 ${step >= 2 ? 'bg-teal-700' : 'bg-gray-200'}`}></div>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${step >= 2 ? 'bg-teal-700 text-white' : 'bg-gray-200 text-gray-400'}`}>
              2
            </div>
            <div className={`h-1 w-16 ${step >= 3 ? 'bg-teal-700' : 'bg-gray-200'}`}></div>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${step >= 3 ? 'bg-teal-700 text-white' : 'bg-gray-200 text-gray-400'}`}>
              3
            </div>
          </div>

          {step === 1 && (
            <div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4 text-center">من وين راك تقرا؟</h3>
              <p className="text-gray-600 mb-6 text-center">باش نعرفوك على طلبة من جامعتك</p>
              <select
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                className="w-full p-4 border-2 border-gray-300 rounded-lg text-lg focus:border-teal-600 focus:outline-none mb-4"
              >
                <option value="">اختار جامعتك...</option>
                {algerianUniversities.map(uni => (
                  <option key={uni} value={uni}>{uni}</option>
                ))}
              </select>
              {university === 'أخرى' && (
                <input
                  type="text"
                  placeholder="اكتب اسم جامعتك"
                  value={customUniversity}
                  onChange={(e) => setCustomUniversity(e.target.value)}
                  className="w-full p-4 border-2 border-gray-300 rounded-lg text-lg focus:border-teal-600 focus:outline-none mb-4"
                />
              )}
              <button
                onClick={() => setStep(2)}
                disabled={!university || (university === 'أخرى' && !customUniversity)}
                className="w-full py-4 bg-teal-700 text-white text-lg font-bold rounded-lg hover:bg-teal-800 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                التالي
              </button>
            </div>
          )}

          {step === 2 && (
            <div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4 text-center">وش تخصصك؟</h3>
              <p className="text-gray-600 mb-6 text-center">باش نعطيكم محتوى مخصص</p>
              <div className="grid grid-cols-2 gap-3 mb-6">
                {faculties.map(fac => (
                  <button
                    key={fac}
                    onClick={() => setFaculty(fac)}
                    className={`p-4 rounded-lg border-2 font-semibold transition-all ${
                      faculty === fac
                        ? 'border-teal-600 bg-teal-50 text-teal-700'
                        : 'border-gray-200 hover:border-teal-300'
                    }`}
                  >
                    {fac}
                  </button>
                ))}
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setStep(1)}
                  className="flex-1 py-4 bg-gray-200 text-gray-700 text-lg font-bold rounded-lg hover:bg-gray-300 transition-colors"
                >
                  رجوع
                </button>
                <button
                  onClick={() => setStep(3)}
                  disabled={!faculty}
                  className="flex-1 py-4 bg-teal-700 text-white text-lg font-bold rounded-lg hover:bg-teal-800 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  التالي
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="text-center">
              <div className="text-6xl mb-4">🚀</div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">استعد للنجاح!</h3>
              <p className="text-gray-600 mb-6">دلوقتي ارفع أول محاضرة وشوف السحر</p>
              <div className="bg-gradient-to-br from-teal-50 to-emerald-50 rounded-xl p-6 mb-6 border-2 border-teal-200">
                <p className="text-lg font-semibold text-gray-900 mb-3">🎁 هدية الترحيب:</p>
                <ul className="text-right space-y-2 text-gray-700">
                  <li>✓ 3 محاضرات مجانية كل شهر</li>
                  <li>✓ 50 سؤال لكل محاضرة</li>
                  <li>✓ شرح بالدارجة والفصحى</li>
                </ul>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setStep(2)}
                  className="flex-1 py-4 bg-gray-200 text-gray-700 text-lg font-bold rounded-lg hover:bg-gray-300 transition-colors"
                >
                  رجوع
                </button>
                <button
                  onClick={handleComplete}
                  className="flex-1 py-4 bg-gradient-to-r from-teal-700 to-emerald-600 text-white text-lg font-bold rounded-lg hover:from-teal-800 hover:to-emerald-700 transition-all shadow-lg"
                >
                  ابدأ النجاح 🎉
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
