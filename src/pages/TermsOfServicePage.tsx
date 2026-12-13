import LegalPageShell from '@/components/LegalPageShell';

export default function TermsOfServicePage() {
  return (
    <LegalPageShell
      title="Terms of Service"
      lastUpdated="December 13, 2026"
      otherLink={{ to: '/privacy-policy', label: 'Privacy Policy' }}
    >
      <section className="space-y-2">
        <h2 className="text-base font-bold text-[var(--sd-ink)]">1. Acceptance of Terms</h2>
        <p>
          By accessing or using <strong>Social Deck</strong> (operated by{' '}
          <strong>Time To Future Pvt. Ltd.</strong>), you agree to be bound by these Terms of
          Service. If you are using Social Deck on behalf of an organization, you represent that
          you have authority to bind that organization to these terms.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-bold text-[var(--sd-ink)]">
          2. Third-Party Platforms &amp; YouTube Terms of Service
        </h2>
        <p>
          Social Deck integrates with third-party platforms including YouTube, Google Business
          Profile, Facebook, Instagram, LinkedIn, and Time To Future Community. Your use of those
          integrations is also governed by each platform&apos;s respective terms and policies:
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            By connecting a YouTube channel or publishing to YouTube via Social Deck, you agree to be
            bound by the{' '}
            <a
              href="https://www.youtube.com/t/terms"
              target="_blank"
              rel="noreferrer"
              className="text-purple-600 hover:underline"
            >
              YouTube Terms of Service
            </a>{' '}
            and{' '}
            <a
              href="https://policies.google.com/privacy"
              target="_blank"
              rel="noreferrer"
              className="text-purple-600 hover:underline"
            >
              Google Privacy Policy
            </a>
            .
          </li>
          <li>
            You are solely responsible for complying with all community guidelines, copyright
            policies, API usage rules, and daily upload quotas enforced by YouTube, Meta, LinkedIn,
            and Google.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-bold text-[var(--sd-ink)]">
          3. Accounts, Credentials &amp; API Keys
        </h2>
        <p>
          You are responsible for safeguarding your Social Deck login credentials, AI provider keys,
          and per-channel API keys. Any actions performed through your account or a valid channel
          API key you created are your responsibility. Revoke compromised keys immediately from the
          channel&apos;s <strong>API Keys</strong> tab.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-bold text-[var(--sd-ink)]">
          4. User Content &amp; Automated Publishing
        </h2>
        <p>
          You retain all ownership rights to the videos, images, captions, and posts you create or
          schedule in Social Deck. You represent that you own or hold all necessary licenses and
          permissions for any media or text published through Social Deck, including automated
          schedules (Auto Run, Video Series, and scheduled posts) and AI-assisted drafts.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-bold text-[var(--sd-ink)]">
          5. Service Availability &amp; Quotas
        </h2>
        <p>
          Social Deck depends on external third-party APIs whose availability, rate limits, review
          requirements, and visibility rules (such as YouTube upload quotas or privacy restrictions)
          may change at any time. We do not guarantee uninterrupted delivery when a third-party
          platform rejects, throttles, or modifies an upload or post.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-bold text-[var(--sd-ink)]">6. Termination</h2>
        <p>
          You may stop using Social Deck and disconnect your channels at any time. We reserve the
          right to suspend or terminate accounts that abuse platform APIs, violate third-party terms,
          or engage in unauthorized automated activity.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-bold text-[var(--sd-ink)]">7. Limitation of Liability</h2>
        <p>
          Social Deck is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo; without
          warranties of any kind. To the maximum extent permitted by law, Time To Future Pvt. Ltd.
          shall not be liable for any indirect, incidental, consequential, or platform-related
          damages arising from your use of the service.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-bold text-[var(--sd-ink)]">8. Contact</h2>
        <p>
          For questions about these Terms of Service, email{' '}
          <a href="mailto:support@timetofuture.com" className="text-purple-600 hover:underline">
            support@timetofuture.com
          </a>
          .
        </p>
      </section>
    </LegalPageShell>
  );
}
