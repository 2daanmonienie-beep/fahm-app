export default function LandingPagePro() {
  return (
    <div className="relative bg-[#020617] text-white min-h-screen overflow-x-hidden">

      {/* Background subtle radial light */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(59,130,246,0.08),transparent_60%)] pointer-events-none" />

      {/* NAVBAR */}
      <nav className="relative z-10 flex justify-between items-center px-8 py-6 max-w-7xl mx-auto">
        <div className="text-xl font-semibold tracking-tight">
          FAHM<span className="text-blue-500">.</span>
        </div>

        <div className="hidden md:flex gap-10 text-sm text-gray-400">
          <a href="#problem" className="hover:text-white transition">Problème</a>
          <a href="#solution" className="hover:text-white transition">Solution</a>
          <a href="#how" className="hover:text-white transition">Fonctionnement</a>
        </div>

        <button className="bg-white text-black px-5 py-2 rounded-lg text-sm font-medium hover:opacity-90 transition">
          Accéder à l’application
        </button>
      </nav>

      {/* HERO */}
      <section className="relative z-10 text-center px-6 py-32 max-w-4xl mx-auto">
        <p className="text-sm text-gray-500 mb-6 tracking-wide uppercase">
          Infrastructure IA éducative
        </p>

        <h1 className="text-5xl md:text-6xl font-extrabold leading-tight tracking-tight mb-8">
          Supprimez la barrière linguistique universitaire.
        </h1>

        <p className="text-lg md:text-xl text-gray-400 leading-relaxed mb-12">
          FAHM analyse vos PDF universitaires en français ou en anglais
          et les transforme en explications claires en darija algérienne,
          arabe, français ou anglais.
        </p>

        <div className="flex justify-center gap-4">
          <button className="bg-blue-600 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-blue-500 transition">
            Importer mon cours
          </button>

          <button className="border border-gray-700 px-8 py-4 rounded-xl text-lg text-gray-300 hover:border-gray-500 transition">
            Voir la démonstration
          </button>
        </div>
      </section>

      {/* PROBLÈME */}
      <section id="problem" className="relative z-10 py-28 px-6 border-t border-gray-800">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-8 tracking-tight">
            Le vrai obstacle académique.
          </h2>

          <p className="text-gray-400 text-lg leading-relaxed">
            De nombreux étudiants algériens suivent des cours universitaires
            en français ou en anglais sans maîtriser parfaitement ces langues.
            La difficulté n’est pas le niveau, mais la compréhension.
          </p>
        </div>
      </section>

      {/* SOLUTION */}
      <section id="solution" className="relative z-10 py-28 px-6">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-16 items-center">

          <div>
            <h2 className="text-4xl font-bold mb-8 tracking-tight">
              Une IA qui comprend votre document.
            </h2>

            <p className="text-gray-400 text-lg leading-relaxed">
              FAHM se base exclusivement sur votre PDF importé.
              Il comprend le contenu académique et vous l’explique
              dans la langue de votre choix avec précision.
            </p>
          </div>

          <div className="bg-[#0f172a] p-10 rounded-2xl border border-gray-800 backdrop-blur-sm">
            <ul className="space-y-5 text-gray-300">
              <li>Analyse complète du PDF</li>
              <li>Explication en darija algérienne</li>
              <li>Disponible en arabe, français et anglais</li>
              <li>Réponses basées uniquement sur votre document</li>
            </ul>
          </div>

        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="relative z-10 py-28 px-6 border-t border-gray-800">
        <div className="max-w-6xl mx-auto text-center">

          <h2 className="text-4xl font-bold mb-16 tracking-tight">
            Comment ça fonctionne.
          </h2>

          <div className="grid md:grid-cols-3 gap-12 text-left">
            <div>
              <h3 className="text-xl font-semibold mb-4">1. Importez</h3>
              <p className="text-gray-400">
                Téléchargez votre PDF universitaire.
              </p>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-4">2. Analyse IA</h3>
              <p className="text-gray-400">
                FAHM comprend le contenu académique en profondeur.
              </p>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-4">3. Comprenez</h3>
              <p className="text-gray-400">
                Recevez des explications claires dans votre langue.
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative z-10 py-32 px-6 text-center border-t border-gray-800">
        <h2 className="text-4xl font-bold mb-8 tracking-tight">
          Étudiez sans limite linguistique.
        </h2>

        <button className="bg-white text-black px-10 py-5 rounded-xl text-lg font-semibold hover:opacity-90 transition">
          Commencer maintenant
        </button>
      </section>

      {/* FOOTER */}
      <footer className="relative z-10 py-10 text-center text-gray-500 text-sm border-t border-gray-800">
        © 2026 FAHM AI — Tous droits réservés.
      </footer>

    </div>
  )
}