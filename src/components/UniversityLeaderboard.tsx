import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

interface UniversityStat {
  university: string
  total_users: number
  active_users: number
  ranking: number
}

export default function UniversityLeaderboard() {
  const [stats, setStats] = useState<UniversityStat[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadLeaderboard()
    const interval = setInterval(loadLeaderboard, 60000)
    return () => clearInterval(interval)
  }, [])

  const loadLeaderboard = async () => {
    const { data } = await supabase
      .from('university_stats')
      .select('*')
      .order('ranking', { ascending: true })
      .limit(10)

    setStats(data || [])
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="animate-pulse">
        {[1, 2, 3, 4, 5].map(i => (
          <div key={i} className="h-16 bg-gray-100 rounded-lg mb-2"></div>
        ))}
      </div>
    )
  }

  if (stats.length === 0) {
    return (
      <div className="text-center p-8 bg-gray-50 rounded-xl">
        <p className="text-gray-500">لا توجد بيانات بعد</p>
      </div>
    )
  }

  const medals = ['🥇', '🥈', '🥉']

  return (
    <div className="bg-white rounded-xl border-2 border-gray-200 overflow-hidden">
      <div className="bg-gradient-to-r from-teal-700 to-emerald-600 p-6 text-white">
        <h2 className="text-2xl font-bold mb-2">🏆 ترتيب الجامعات</h2>
        <p className="text-teal-100">أي جامعة عندها أكثر طلبة على FAHM؟</p>
      </div>

      <div className="divide-y divide-gray-200">
        {stats.map((stat) => (
          <div
            key={stat.university}
            className={`p-4 hover:bg-gray-50 transition-colors ${
              stat.ranking <= 3 ? 'bg-amber-50' : ''
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 flex-1">
                <div className="text-3xl font-bold text-gray-400 w-12 text-center">
                  {stat.ranking <= 3 ? medals[stat.ranking - 1] : `#${stat.ranking}`}
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900 text-lg">{stat.university}</h3>
                  <div className="flex items-center gap-4 mt-1">
                    <span className="text-sm text-gray-600">
                      {stat.total_users} طالب
                    </span>
                    <span className="text-sm text-emerald-600">
                      {stat.active_users} نشط
                    </span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="w-24 bg-gray-200 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-teal-600 to-emerald-500 h-full rounded-full transition-all"
                    style={{
                      width: `${Math.min((stat.total_users / stats[0].total_users) * 100, 100)}%`
                    }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="p-6 bg-gray-50 border-t border-gray-200">
        <p className="text-center text-sm text-gray-600">
          جامعتك مش في الترتيب؟
          <span className="text-teal-700 font-semibold"> ادعي صحابك وخليها تطلع! 🚀</span>
        </p>
      </div>
    </div>
  )
}
