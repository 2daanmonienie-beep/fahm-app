import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuthStore } from '../store/authStore'

interface ShareButtonProps {
  type: 'whatsapp' | 'facebook' | 'twitter' | 'copy'
  referralCode: string
}

function ShareButton({ type, referralCode }: ShareButtonProps) {
  const shareUrl = `${window.location.origin}?ref=${referralCode}`

  const messages = {
    whatsapp: `🚀 خويا شفت هاذ التطبيقة؟ FAHM AI خلاتني نفهم محاضراتي بالدارجة في 5 دقايق!\n\nجربها: ${shareUrl}`,
    facebook: `Finally understanding lectures in Darija! FAHM AI is a game changer for Algerian students 🎓`,
    twitter: `Just discovered FAHM AI - it explains lectures in Darija! Perfect for Algerian students 🇩🇿\n\n${shareUrl}`
  }

  const handleShare = async () => {
    await (supabase as any)
      .from('viral_shares')
      .insert({
        share_type: type,
        share_url: shareUrl
      })

    if (type === 'whatsapp') {
      const encodedMessage = encodeURIComponent(messages.whatsapp)
      window.open(`https://wa.me/?text=${encodedMessage}`, '_blank')
    } else if (type === 'facebook') {
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(messages.facebook)}`, '_blank')
    } else if (type === 'twitter') {
      window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(messages.twitter)}`, '_blank')
    } else if (type === 'copy') {
      await navigator.clipboard.writeText(shareUrl)
      alert('تم نسخ الرابط!')
    }
  }

  const icons = {
    whatsapp: '💬',
    facebook: '👥',
    twitter: '🐦',
    copy: '📋'
  }

  const labels = {
    whatsapp: 'WhatsApp',
    facebook: 'Facebook',
    twitter: 'Twitter',
    copy: 'نسخ الرابط'
  }

  return (
    <button
      onClick={handleShare}
      className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-gray-200 rounded-lg hover:border-teal-600 hover:bg-teal-50 transition-all"
    >
      <span className="text-2xl">{icons[type]}</span>
      <span className="font-semibold text-gray-700">{labels[type]}</span>
    </button>
  )
}

export default function ReferralShare() {
  const { user } = useAuthStore()
  const [referralCode, setReferralCode] = useState<string>('')
  const [referralCount, setReferralCount] = useState(0)
  const [rewards, setRewards] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      loadReferralData()
    }
  }, [user])

  const loadReferralData = async () => {
    setLoading(true)

    const { data: profile } = await (supabase as any)
      .from('user_profiles')
      .select('referral_code')
      .eq('user_id', user?.id as string)
      .single()

    if (profile) {
      setReferralCode((profile as any).referral_code)
    }

    const { count } = await (supabase as any)
      .from('user_referrals')
      .select('*', { count: 'exact' })
      .eq('referrer_id', user?.id as string)
      .eq('status', 'completed')

    setReferralCount(count || 0)

    const { data: userRewards } = await (supabase as any)
      .from('referral_rewards')
      .select('*')
      .eq('user_id', user?.id as string)
      .eq('redeemed', false)

    setRewards(userRewards || [])
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="animate-pulse bg-gray-100 rounded-xl p-6">
        <div className="h-6 bg-gray-200 rounded w-1/2 mb-4"></div>
        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
      </div>
    )
  }

  const shareUrl = `${window.location.origin}?ref=${referralCode}`
  const totalRewards = rewards.reduce((sum, r) => sum + (r.quantity || 0), 0)

  return (
    <div className="bg-gradient-to-br from-teal-50 to-emerald-50 rounded-xl p-6 border-2 border-teal-200">
      <div className="flex items-center gap-3 mb-4">
        <span className="text-4xl">🎁</span>
        <div>
          <h3 className="text-2xl font-bold text-gray-900">ادعي صحابك ونجح معاهم</h3>
          <p className="text-gray-600">كل صاحب يسجل = +2 محاضرات مجانية للكل</p>
        </div>
      </div>

      <div className="bg-white rounded-lg p-4 mb-6 border border-gray-200">
        <p className="text-sm text-gray-600 mb-2">كودك الخاص:</p>
        <div className="flex items-center gap-2">
          <code className="flex-1 px-4 py-3 bg-gray-50 rounded-lg font-mono text-lg font-bold text-teal-700 border border-gray-200">
            {referralCode}
          </code>
          <button
            onClick={() => {
              navigator.clipboard.writeText(shareUrl)
              alert('تم نسخ الرابط!')
            }}
            className="px-4 py-3 bg-teal-700 text-white rounded-lg hover:bg-teal-800 transition-colors font-semibold"
          >
            نسخ
          </button>
        </div>
      </div>

      <div className="mb-6">
        <p className="text-sm font-semibold text-gray-700 mb-3">شارك عبر:</p>
        <div className="grid grid-cols-2 gap-3">
          <ShareButton type="whatsapp" referralCode={referralCode} />
          <ShareButton type="facebook" referralCode={referralCode} />
          <ShareButton type="twitter" referralCode={referralCode} />
          <ShareButton type="copy" referralCode={referralCode} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-lg p-4 text-center border border-gray-200">
          <div className="text-3xl font-bold text-teal-700">{referralCount}</div>
          <p className="text-sm text-gray-600">صحاب دعيتهم</p>
        </div>
        <div className="bg-white rounded-lg p-4 text-center border border-gray-200">
          <div className="text-3xl font-bold text-emerald-600">{totalRewards}</div>
          <p className="text-sm text-gray-600">محاضرات مجانية</p>
        </div>
      </div>

      {referralCount === 0 && (
        <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <p className="text-sm text-amber-800 text-center">
            <strong>نصيحة:</strong> ابعث الرابط لـ 3 صحاب في WhatsApp دلوقتي وانتما تستفادوا!
          </p>
        </div>
      )}
    </div>
  )
}
