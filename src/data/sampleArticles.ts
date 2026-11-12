export interface SampleArticle {
  id: string;
  title: string;
  tagline: string;
  sourceName: string;
  readingTime: string;
  url: string;
  rawHtml: string;
}

export const SAMPLE_ARTICLES: SampleArticle[] = [
  {
    id: 'sample-deep-work',
    title: 'The Quiet Craftsman: Why Slow Thinking Builds Enduring Systems',
    tagline: 'On cognitive patience, tactile architecture, and avoiding digital fatigue in software craftsmanship.',
    sourceName: 'Archival Quarterly',
    readingTime: '5 min read',
    url: 'https://archival.systems/essays/the-quiet-craftsman',
    rawHtml: `
      <!DOCTYPE html>
      <html>
      <head>
        <title>The Quiet Craftsman: Why Slow Thinking Builds Enduring Systems</title>
        <meta name="author" content="Julian Vance">
        <meta property="article:published_time" content="2026-03-14T09:00:00Z">
        <meta property="og:site_name" content="Archival Quarterly">
        <meta property="og:image" content="https://images.unsplash.com/photo-1516962215378-7fa2e137ae93?w=1200&auto=format&fit=crop&q=80">
      </head>
      <body>
        <!-- Annoying simulated cookie banner -->
        <div id="cookie-banner" class="cookie-banner">We use tracking cookies. <button>Accept</button></div>
        <!-- Annoying simulated ad banner -->
        <div class="ad-banner ad-container advertisement"><p>SPONSORED: Buy fast AI servers today!</p></div>
        
        <header>
          <div class="social-share-fixed">Share: Twitter Facebook</div>
        </header>

        <article>
          <h1>The Quiet Craftsman: Why Slow Thinking Builds Enduring Systems</h1>
          <p class="byline">By Julian Vance · Published March 14, 2026</p>
          
          <p>Modern computing is gripped by a curious pathology: the belief that velocity and craftsmanship are interchangeable. Every framework promises zero-to-production in milliseconds; every metric rewards immediate throughput over systemic longevity. Yet when we examine the software artifacts that outlive their contemporaries, a strikingly different pattern emerges.</p>
          
          <h2>The Cadence of Deliberation</h2>
          <p>In classical woodworking, the master carpenter does not rush to the lathe. Hours are spent examining the wood grain, understanding the humidity of the shop, and predicting how the timber will breathe across decades of seasonal contraction. Deliberate friction is not a bottleneck; it is the primary filter against catastrophic structural failure.</p>
          
          <blockquote>"To build something that lasts fifty years, one must be willing to spend fifty minutes considering the placement of a single mortise." — Master Woodwright E. Chen</blockquote>

          <p>In software, our lumber is abstraction. When we layer dependencies without contemplation, we are not accelerating creation; we are merely mortgaging our cognitive surplus to future maintenance debt.</p>

          <h2>The Paradox of Accelerated Feedback</h2>
          <p>Instantaneous hot-reloading and continuous deployment loops have provided remarkable leverage, but they have also encouraged trial-and-error architecture. When a developer can compile in 200 milliseconds, the temptation to let the compiler do the thinking becomes irresistible.</p>

          <pre><code class="language-typescript">
// The difference between syntactic convenience and semantic clarity
interface DurableSystem {
  readonly invariants: Set&lt;Principle&gt;;
  evaluate(state: Context): Promise&lt;Resilience&gt;;
}
          </code></pre>

          <h2>Cultivating the Digital Sanctuary</h2>
          <p>True velocity is not typing speed; it is the absence of rework. By intentionally cultivating periods of disconnected reflection—reading longform papers, stepping away from the keyboard, and sketching data flows on tactile paper—we insulate our minds from the relentless tide of ephemeral trends.</p>

          <p>The quiet craftsman does not despise modern tools; rather, they wield them with austere selectivity. They strip away the notifications, the animated banners, and the clamor of the feed, leaving only the pure resonance between human thought and digital medium.</p>
        </article>

        <!-- Annoying simulated paywall overlay -->
        <div class="paywall-overlay"><p>Subscribe for $9/mo to continue reading</p></div>
        <div class="taboola-ad-slot">Sponsored Links from Around the Web</div>
      </body>
      </html>
    `,
  },
  {
    id: 'sample-attention',
    title: 'Attention Restoration Theory: How Natural Geometry Calms the Mind',
    tagline: 'Neuroscientific perspectives on involuntary fascination and cognitive recovery from screen fatigue.',
    sourceName: 'Neuroscience Review',
    readingTime: '6 min read',
    url: 'https://neuroreview.org/papers/attention-restoration-geometry',
    rawHtml: `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Attention Restoration Theory: How Natural Geometry Calms the Mind</title>
        <meta name="author" content="Dr. Elena Rostova & Dr. K. Nakamura">
        <meta property="article:published_time" content="2026-05-22T14:30:00Z">
        <meta property="og:site_name" content="Neuroscience Review">
        <meta property="og:image" content="https://images.unsplash.com/photo-1448375240586-882707db888b?w=1200&auto=format&fit=crop&q=80">
      </head>
      <body>
        <div id="CybotCookiebotDialog">Cookie policy</div>
        <div class="sticky-banner">Sign up for our medical journal updates!</div>

        <article>
          <h1>Attention Restoration Theory: How Natural Geometry Calms the Mind</h1>
          <p class="byline">By Dr. Elena Rostova and Dr. K. Nakamura · May 22, 2026</p>

          <p>Directed attention is an exhaustible neurological resource. Every notification dismissed, every paywall negotiated, and every flash of high-contrast advertising forces the prefrontal cortex to recruit inhibitory mechanisms to maintain focal continuity. Over hours of continuous screen exposure, this mechanism degrades into what cognitive scientists classify as Directed Attention Fatigue (DAF).</p>

          <h2>Hard vs. Soft Fascination</h2>
          <p>In 1989, Rachel and Stephen Kaplan formulated Attention Restoration Theory (ART), identifying two distinct attentional modalities:</p>

          <ul>
            <li><strong>Hard Fascination:</strong> Visual stimuli that forcibly commandeer cognitive bandwidth (e.g., algorithmic video feeds, neon billboards, urgent push alerts). These demand zero voluntary effort to track, yet leave the executive network depleted.</li>
            <li><strong>Soft Fascination:</strong> Organic, self-similar natural movements (such as dappled sunlight filtering through beech leaves or ocean waves crashing on shale) that gently engage attention without monopolizing processing queues.</li>
          </ul>

          <h2>The Structural Geometry of Restoration</h2>
          <p>Recent fMRI studies indicate that exposure to fractal patterns exhibiting statistical self-similarity (D = 1.3 to 1.5) triggers an instantaneous shift toward alpha-wave synchronization—the signature frequency of relaxed wakefulness.</p>

          <table>
            <thead>
              <tr>
                <th>Stimulus Type</th>
                <th>Alpha Power Change</th>
                <th>Prefrontal Cortisol Index</th>
                <th>Subjective Clarity</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Cluttered Ad-Dense Webpage</td>
                <td>-18.4%</td>
                <td>+32.1%</td>
                <td>Low (Fatigued)</td>
              </tr>
              <tr>
                <td>Stripped Clean Reader Mode</td>
                <td>+12.6%</td>
                <td>-14.8%</td>
                <td>Elevated</td>
              </tr>
              <tr>
                <td>Natural Arboreal Canopy</td>
                <td>+27.3%</td>
                <td>-29.4%</td>
                <td>Optimal</td>
              </tr>
            </tbody>
          </table>

          <h2>Designing for Low-Friction Cognition</h2>
          <p>When software interfaces eliminate non-essential chrome, blinking promotional elements, and disruptive modal gates, they approximate the sensory peace of an open field. The user is restored to sovereign agency: their gaze moves where their curiosity leads, unimpeded by engineered cognitive traps.</p>
        </article>

        <div class="piano-modal modal-backdrop">Unlock the complete journal</div>
      </body>
      </html>
    `,
  },
  {
    id: 'sample-decoupled-web',
    title: 'The Decoupled Web: On Resilient Documents and the Right to Read',
    tagline: 'Why human-readable hypertext remains the most revolutionary distribution medium ever invented.',
    sourceName: 'Open Web Consortium',
    readingTime: '4 min read',
    url: 'https://openweb.press/articles/the-decoupled-web',
    rawHtml: `
      <!DOCTYPE html>
      <html>
      <head>
        <title>The Decoupled Web: On Resilient Documents and the Right to Read</title>
        <meta name="author" content="Marcus Sterling">
        <meta property="article:published_time" content="2026-08-01T11:15:00Z">
        <meta property="og:site_name" content="Open Web Press">
      </head>
      <body>
        <div class="adunit sponsored-post">Check out crypto trading software</div>

        <article>
          <h1>The Decoupled Web: On Resilient Documents and the Right to Read</h1>
          <p class="byline">By Marcus Sterling · August 1, 2026</p>

          <p>The original miracle of the World Wide Web was not streaming multimedia or real-time distributed state machines. It was something far simpler and vastly more profound: the separation of human thought from proprietary distribution silos.</p>

          <p>An article published as clean semantic HTML is an immortal document. It does not require a specific operating system, a dedicated application store, or an active subscription account to be understood. It can be rendered on a monochrome Braille terminal, translated into speech by an accessibility synthesizer, or saved into plain text for a scholar fifty years in the future.</p>

          <h2>The Tragedy of the Overweight Page</h2>
          <p>Today, the median article on a major news publication transfers over 12 megabytes of payload to display 800 words of text. What accounts for the remaining 11.95 megabytes? Seven analytics trackers, five ad bidders, three video players pre-buffering silent auto-playing reels, and a battery of JavaScript polyfills designed to fingerprint your browser canvas.</p>

          <blockquote>"When you click on a modern article link, you are no longer requesting a text document. You are executing an untrusted 100-node distributed computing cluster on your battery."</blockquote>

          <h2>Reader Modes as Digital Liberation</h2>
          <p>Reader mode extensions and standalone extractors like Hexaro Reader represent the web's immune system. By severing the textual core from the parasitic commercial scaffolding, we return the reading experience to its rightful owners: the author and the reader.</p>

          <p>Clean typography, legible line heights, and portable Markdown exports are not merely aesthetic indulgences. They are acts of digital preservation. When we read distraction-free, we reclaim our time, our autonomy, and the open web itself.</p>
        </article>
      </body>
      </html>
    `,
  },
];
