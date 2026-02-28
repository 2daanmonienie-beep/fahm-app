import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

interface AnalyticsData {
  totalUsers: number
  activeUsers: number
  totalReferrals: number
  kFactor: number
  topAmbassadors: Array<{
    university: string
    total_referrals: number
  }>
  weeklyGrowth: Array<{
    week: string
    signups: number
  }>
}

export default function GrowthAnalytics() {
  const [data, setData] = useState<AnalyticsData>({
    totalUsers: 0,
    activeUsers: 0,
    totalReferrals: 0,
    kFactor: 0,
    topAmbassadors: [],
    weeklyGrowth: []
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadAnalytics()
    const interval = setInterval(loadAnalytics, 300000)
    return () => clearInterval(interval)
  }, [])

  const loadAnalytics = async () => {
    const [
      { count: totalUsers },
      { count: activeUsers },
      { count: totalReferrals },
      { data: ambassadors },
      { data: growth }
    ] = await Promise.all([
      supabase.from('user_profiles').select('*', { count: 'exact', head: true }),
      supabase.from('user_profiles').select('*', { count: 'exact', head: true }).gte('last_login', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()),
      supabase.from('user_referrals').select('*', { count: 'exact', head: true }).eq('status', 'completed'),
      supabase.from('ambassadors').select('university, total_referrals').order('total_referrals', { ascending: false }).limit(5),
      supabase.rpc('get_weekly_growth')
    ])

    const kFactor = totalUsers && totalUsers > 0 ? (totalReferrals || 0) / totalUsers : 0

    setData({
      totalUsers: totalUsers || 0,
      activeUsers: activeUsers || 0,
      totalReferrals: totalReferrals || 0,
      kFactor: Number(kFactor.toFixed(2)),
      topAmbassadors: ambassadors || [],
      weeklyGrowth: growth || []
    })

    setLoading(false)
  }

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-32 bg-gray-100 rounded-xl"></div>
        <div className="h-64 bg-gray-100 rounded-xl"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white shadow-lg">
          <div className="text-sm opacity-90 mb-1">إجمالي المستخدمين</div>
          <div className="text-4xl font-bold">{data.totalUsers.toLocaleString()}</div>
        </div>

        <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl p-6 text-white shadow-lg">
          <div className="text-sm opacity-90 mb-1">مستخدمين نشطين</div>
          <div className="text-4xl font-bold">{data.activeUsers.toLocaleString()}</div>
          <div className="text-sm opacity-75 mt-1">
            {data.totalUsers > 0 ? Math.round((data.activeUsers / data.totalUsers) * 100) : 0}% من الإجمالي
          </div>
        </div>

        <div className="bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl p-6 text-white shadow-lg">
          <div className="text-sm opacity-90 mb-1">إجمالي الإحالات</div>
          <div className="text-4xl font-bold">{data.totalReferrals.toLocaleString()}</div>
        </div>

        <div className="bg-gradient-to-br from-teal-500 to-teal-600 rounded-xl p-6 text-white shadow-lg">
          <div className="text-sm opacity-90 mb-1">معامل النمو (K-Factor)</div>
          <div className="text-4xl font-bold">{data.kFactor}</div>
          <div className="text-sm opacity-75 mt-1">
            {data.kFactor >= 1 ? '🚀 نمو فيروسي!' : '📈 يحتاج تحسين'}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border-2 border-gray-200 p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">🏆 أفضل السفراء</h3>
        <div className="space-y-3">
          {data.topAmbassadors.length > 0 ? (
            data.topAmbassadors.map((ambassador, idx) => (
              <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="text-2xl font-bold text-gray-400">#{idx + 1}</div>
                  <div>
                    <div className="font-semibold text-gray-900">{ambassador.university}</div>
                  </div>
                </div>
                <div className="text-2xl font-bold text-teal-700">{ambassador.total_referrals}</div>
              </div>
            ))
          ) : (
            <p className="text-center text-gray-500 py-8">لا توجد بيانات بعد</p>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl border-2 border-gray-200 p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">📊 النمو الأسبوعي</h3>
        {data.weeklyGrowth.length > 0 ? (
          <div className="space-y-2">
            {data.weeklyGrowth.map((week, idx) => (
              <div key={idx} className="flex items-center gap-4">
                <div className="text-sm text-gray-600 w-32">{week.week}</div>
                <div className="flex-1 bg-gray-200 rounded-full h-8 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-teal-600 to-emerald-500 h-full flex items-center justify-center text-white text-sm font-bold rounded-full"
                    style={{
                      width: `${Math.min((week.signups / Math.max(...data.weeklyGrowth.map(w => w.signups))) * 100, 100)}%`
                    }}
                  >
                    {week.signups}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500 py-8">لا توجد بيانات بعد</p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4">
          <div className="text-3xl mb-2">🎯</div>
          <div className="font-bold text-gray-900">الهدف: 10,000 مستخدم</div>
          <div className="text-sm text-gray-600 mt-1">
            التقدم: {data.totalUsers > 0 ? Math.round((data.totalUsers / 10000) * 100) : 0}%
          </div>
          <div className="mt-2 bg-gray-200 rounded-full h-2 overflow-hidden">
            <div
              className="bg-blue-600 h-full rounded-full"
              style={{ width: `${Math.min((data.totalUsers / 10000) * 100, 100)}%` }}
            ></div>
          </div>
        </div>

        <div className="bg-emerald-50 border-2 border-emerald-200 rounded-xl p-4">
          <div className="text-3xl mb-2">📈</div>
          <div className="font-bold text-gray-900">معدل التفعيل</div>
          <div className="text-2xl font-bold text-emerald-600 mt-1">
            {data.totalUsers > 0 ? Math.round((data.activeUsers / data.totalUsers) * 100) : 0}%
          </div>
          <div className="text-sm text-gray-600">الهدف: 35%</div>
        </div>

        <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-4">
          <div className="text-3xl mb-2">🔥</div>
          <div className="font-bold text-gray-900">حالة النمو</div>
          <div className="text-lg font-bold text-amber-600 mt-1">
            {data.kFactor >= 1.2 ? '🚀 انفجار فيروسي' :
             data.kFactor >= 0.8 ? '📈 نمو قوي' :
             data.kFactor >= 0.3 ? '⚡ نمو جيد' : '🌱 بداية'}
          </div>
        </div>
      </div>
    </div>
  )
}
