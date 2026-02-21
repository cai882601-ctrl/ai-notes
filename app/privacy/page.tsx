export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto py-16 px-4">
      <h1 className="text-3xl font-bold mb-2">Privacy Policy</h1>
      <p className="text-sm text-muted-foreground mb-8">Last updated: February 2026</p>

      <div className="space-y-8 text-sm leading-relaxed text-foreground/80">
        <section>
          <h2 className="text-lg font-semibold text-foreground mb-3">1. Information We Collect</h2>
          <p>
            We collect information you provide when creating an account, including your name,
            email address, and profile information from third-party authentication providers
            (Google, GitHub). We also collect the content you create within the application.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-3">2. How We Use Information</h2>
          <p>
            Your information is used to provide and improve the AI Notes service, including
            authenticating your identity, storing your notes, and delivering AI-powered features.
            We do not sell your personal information to third parties.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-3">3. Data Storage</h2>
          <p>
            Your data is stored securely using industry-standard encryption and security practices.
            We use Supabase as our backend infrastructure provider. Your notes and personal data
            are stored in secure, encrypted databases.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-3">4. Third-Party Services</h2>
          <p>
            AI Notes integrates with third-party services for authentication (Google, GitHub)
            and infrastructure (Supabase). These services have their own privacy policies that
            govern how they handle your data.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-3">5. Cookies and Tracking</h2>
          <p>
            We use essential cookies to maintain your session and authentication state. We do
            not use third-party tracking cookies or advertising trackers.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-3">6. Your Rights</h2>
          <p>
            You have the right to access, correct, or delete your personal data at any time.
            You can export your notes or delete your account through the application settings.
            Upon account deletion, your data will be permanently removed from our systems.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-3">7. Data Retention</h2>
          <p>
            We retain your data for as long as your account is active. If you delete your account,
            we will remove your personal data within 30 days, except where retention is required
            by law.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-3">8. Contact</h2>
          <p>
            If you have questions about this Privacy Policy or how we handle your data, please
            contact us through the application or at our support channels.
          </p>
        </section>
      </div>
    </div>
  )
}
