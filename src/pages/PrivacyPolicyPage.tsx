import LegalPageShell from '@/components/LegalPageShell';

export default function PrivacyPolicyPage() {
  return (
    <LegalPageShell
      title="Privacy Policy"
      lastUpdated="December 13, 2026"
      otherLink={{ to: '/terms-of-service', label: 'Terms of Service' }}
    >
      <section className="space-y-2">
        <h2 className="text-base font-bold text-[var(--sd-ink)]">1. Overview</h2>
        <p>
          <strong>Social Deck</strong> (operated by <strong>Time To Future Pvt. Ltd.</strong>) is a
          social media publishing, scheduling, and analytics workspace. This Privacy Policy explains
          what data we collect, how we use it when you connect third-party social accounts, and how
          you can manage or delete your information.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-bold text-[var(--sd-ink)]">2. Information We Collect</h2>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Account information:</strong> Name, email address, and authentication metadata
            needed to create and secure your Social Deck account.
          </li>
          <li>
            <strong>Connected channel metadata &amp; tokens:</strong> Channel, Page, or profile
            identifiers, display names, usernames, and OAuth access/refresh tokens for platforms you
            explicitly choose to link (YouTube, Google Business Profile, Facebook Pages, Instagram,
            LinkedIn, and Community).
          </li>
          <li>
            <strong>Content you create or schedule:</strong> Post titles, descriptions, captions,
            tags, AI briefings, images, and videos you upload or schedule through the dashboard or
            your channel API keys.
          </li>
          <li>
            <strong>AI provider keys (optional):</strong> API keys you enter for OpenAI, Gemini, or
            Claude, stored encrypted at rest and used solely to fulfill your generation requests.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-bold text-[var(--sd-ink)]">
          3. Google &amp; YouTube API Services Data Usage
        </h2>
        <p>
          When you connect a YouTube channel or Google Business Profile via Google OAuth, Social
          Deck requests only the permissions required for the features you enable:
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>YouTube (`youtube.readonly`, `youtube.upload`):</strong> Used to identify your
            connected YouTube channel(s), upload videos and Shorts you explicitly trigger or schedule,
            and display video performance statistics (views, likes, and comments) in your Analytics
            tab.
          </li>
          <li>
            <strong>Google Business Profile (`business.manage`):</strong> Used to list your
            business locations, sync customer reviews, and post review replies you authorize.
          </li>
        </ul>
        <p>
          Social Deck&apos;s use and transfer to any other app of information received from Google
          APIs adheres to the{' '}
          <a
            href="https://developers.google.com/terms/api-services-user-data-policy"
            target="_blank"
            rel="noreferrer"
            className="text-purple-600 hover:underline"
          >
            Google API Services User Data Policy
          </a>
          , including the Limited Use requirements. We do not sell Google user data, use it for
          advertising, or share it with third parties except as needed to execute your requested
          publishing actions.
        </p>
        <p>
          You can also review the{' '}
          <a
            href="https://policies.google.com/privacy"
            target="_blank"
            rel="noreferrer"
            className="text-purple-600 hover:underline"
          >
            Google Privacy Policy
          </a>{' '}
          and revoke Social Deck&apos;s access to your Google data at any time from your{' '}
          <a
            href="https://myaccount.google.com/permissions"
            target="_blank"
            rel="noreferrer"
            className="text-purple-600 hover:underline"
          >
            Google Account Security Settings
          </a>
          .
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-bold text-[var(--sd-ink)]">
          4. Security, Storage &amp; API Keys
        </h2>
        <p>
          OAuth access tokens, refresh tokens, developer keys, and AI provider keys are sealed
          (encrypted) before storage in our database. Per-channel API keys (`sd_yt_...`,
          `sd_fb_...`, `sd_ig_...`, `sd_cm_...`, `sd_li_...`) are stored as one-way cryptographic
          SHA-256 hashes and are strictly scoped to the single channel you created them for.
        </p>
        <p>
          When you upload a video for deferred scheduled publishing, Social Deck temporarily hosts
          the video file until it is published to your destination channel, then removes the
          temporary hosted copy.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-bold text-[var(--sd-ink)]">
          5. Data Retention &amp; Deletion
        </h2>
        <p>
          You may disconnect any linked channel, revoke any channel API key, or delete planned posts
          directly inside Social Deck at any time. Disconnecting a channel immediately stops
          background publishing and external API key access for that channel. To request complete
          account and data deletion, contact{' '}
          <a href="mailto:support@timetofuture.com" className="text-purple-600 hover:underline">
            support@timetofuture.com
          </a>
          .
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-bold text-[var(--sd-ink)]">6. Contact</h2>
        <p>
          Questions regarding this Privacy Policy may be sent to{' '}
          <a href="mailto:support@timetofuture.com" className="text-purple-600 hover:underline">
            support@timetofuture.com
          </a>
          .
        </p>
      </section>
    </LegalPageShell>
  );
}
