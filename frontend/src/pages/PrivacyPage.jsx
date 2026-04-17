import { Link } from 'react-router-dom'
import { MapPin } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'

export default function PrivacyPage() {
  const { theme } = useTheme()

  const bg      = theme === 'light' ? '#f5f2ea' : '#1a2b1c'
  const cardBg  = theme === 'light' ? '#faf8f3' : '#1e2d20'
  const border  = theme === 'light' ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.07)'
  const text    = theme === 'light' ? '#1a1a1a' : '#e8e4d9'
  const muted   = theme === 'light' ? '#555' : '#9aab9c'
  const accent  = '#4a9c5d'

  return (
    <div style={{ background: bg, minHeight: '100vh', color: text }}>
      {/* Nav */}
      <header style={{ borderBottom: `1px solid ${border}`, background: cardBg }} className="sticky top-0 z-50 py-4 px-6">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 no-underline">
            <MapPin size={22} style={{ color: '#e63946' }} />
            <span className="font-bold text-xl" style={{ color: text }}>TackBoard</span>
          </Link>
          <Link to="/" className="text-sm hover:underline" style={{ color: accent }}>← Back to home</Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-14">
        <h1 className="text-4xl font-bold mb-2" style={{ color: text }}>Privacy Policy</h1>
        <p className="text-sm mb-10" style={{ color: muted }}>Last updated: April 12, 2026</p>

        <div className="space-y-10 text-base leading-relaxed" style={{ color: muted }}>

          <section>
            <h2 className="text-xl font-semibold mb-3" style={{ color: text }}>1. Who We Are</h2>
            <p>TackBoard ("we", "our", "us") operates the TackBoard platform at tackboard.app. We are the data controller for information collected through the Service. Contact: <a href="mailto:hello@tackboard.app" style={{ color: accent }}>hello@tackboard.app</a>.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3" style={{ color: text }}>2. Information We Collect</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong style={{ color: text }}>Account data:</strong> name, email address, and password hash when you register.</li>
              <li><strong style={{ color: text }}>Resume & career data:</strong> CV text, job descriptions, and cover letters you upload or create.</li>
              <li><strong style={{ color: text }}>Usage data:</strong> pages visited, features used, credit consumption, and timestamps.</li>
              <li><strong style={{ color: text }}>Payment data:</strong> Stripe handles all payment processing. We only store your subscription status and credit balance — never your full card number.</li>
              <li><strong style={{ color: text }}>LinkedIn import data:</strong> if you use our LinkedIn import feature, we process only the profile data you explicitly authorise.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3" style={{ color: text }}>3. How We Use Your Information</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>To provide and improve the Service (resume optimisation, job matching, cover letter generation).</li>
              <li>To process payments and manage your subscription.</li>
              <li>To send transactional emails (account verification, purchase receipts, important notices).</li>
              <li>To analyse aggregate usage patterns and improve our AI models — we do not use your personal data to train third-party AI models without your explicit consent.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3" style={{ color: text }}>4. Third-Party Services</h2>
            <p className="mb-3">We use the following third parties to operate the Service:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong style={{ color: text }}>Anthropic (Claude API)</strong> — AI generation. Your content is sent to Anthropic's API under their data processing terms. Anthropic does not use API inputs to train their models by default.</li>
              <li><strong style={{ color: text }}>Stripe</strong> — Payment processing.</li>
              <li><strong style={{ color: text }}>Supabase</strong> — Authentication and database hosting.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3" style={{ color: text }}>5. Data Retention</h2>
            <p>We retain your account and career data for as long as your account is active. You can delete your account at any time from the Profile page, which will permanently remove your personal data within 30 days, except where retention is required by law (e.g. payment records for tax purposes, retained for 7 years).</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3" style={{ color: text }}>6. Your Rights</h2>
            <p className="mb-2">Depending on your jurisdiction, you may have the right to:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Access the personal data we hold about you.</li>
              <li>Correct inaccurate data.</li>
              <li>Request deletion of your data ("right to be forgotten").</li>
              <li>Object to or restrict certain processing.</li>
              <li>Data portability — export your data in a machine-readable format.</li>
            </ul>
            <p className="mt-3">To exercise any of these rights, email us at <a href="mailto:hello@tackboard.app" style={{ color: accent }}>hello@tackboard.app</a>. We will respond within 30 days.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3" style={{ color: text }}>7. Cookies</h2>
            <p>We use strictly necessary cookies for authentication sessions. We do not use tracking or advertising cookies. No third-party analytics cookies are set without your consent.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3" style={{ color: text }}>8. Security</h2>
            <p>We use industry-standard measures including HTTPS encryption, hashed passwords, and access controls to protect your data. No transmission over the internet is 100% secure, and we cannot guarantee absolute security.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3" style={{ color: text }}>9. Children's Privacy</h2>
            <p>The Service is not directed to children under 16. We do not knowingly collect personal data from anyone under 16. If we become aware of such collection, we will delete it promptly.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3" style={{ color: text }}>10. Changes to This Policy</h2>
            <p>We may update this Privacy Policy periodically. We will notify you by email for material changes. Continued use of the Service after changes constitutes acceptance.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3" style={{ color: text }}>11. Contact</h2>
            <p>For privacy questions or to exercise your rights: <a href="mailto:hello@tackboard.app" style={{ color: accent }}>hello@tackboard.app</a>.</p>
          </section>

        </div>
      </main>

      <footer style={{ borderTop: `1px solid ${border}`, background: cardBg }} className="py-8 px-6">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm" style={{ color: muted }}>
          <span>© {new Date().getFullYear()} TackBoard</span>
          <div className="flex gap-6">
            <Link to="/terms" style={{ color: accent }} className="hover:underline">Terms of Service</Link>
            <Link to="/privacy" style={{ color: accent }} className="hover:underline">Privacy Policy</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
