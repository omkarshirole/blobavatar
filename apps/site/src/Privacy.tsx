/**
 * `/privacy` — what this site stores, which is very little and not nothing.
 *
 * Written from the code rather than from a template: every claim below is one
 * a reader could check against `src/wall/local.ts` and `mount.tsx`. That is the only
 * kind of privacy page worth publishing for a project whose source is public —
 * a boilerplate one would be checkable too, and wrong.
 *
 * The date is stated rather than generated. A build-stamped "last updated"
 * changes on every deploy and so tells a reader nothing about whether the
 * policy changed, which is the only question the line exists to answer.
 */
import { Prose, Section, P, Inline, A } from "./components/Prose";
import { ISSUES } from "../origin";

const UPDATED = "25 December 2026";

export function Privacy() {
  return (
    <Prose
      title="Privacy"
      lede="blobavatar has no accounts, no sign-in and no profiles. Nothing you type here leaves your browser, and this page says what your browser keeps."
    >
      <Section id="site" title="Reading the site">
        <P>
          The landing page, this page, the documentation and the editor are
          static files served by GitHub Pages. They set no cookies, load
          no third-party scripts, and send nothing anywhere. The editor runs
          entirely in your browser: the blobavatar you tune and the code it
          produces never leave the page.
        </P>
        <P>
          There are no analytics. As the host, GitHub processes the ordinary
          details of a request — IP address, user agent, the URL asked for — to
          serve it and to protect against abuse, under its own privacy statement.
        </P>
      </Section>

      <Section id="endpoint" title="The avatar endpoint">
        <P>
          This site does not host one. If you run your own,{" "}
          <Inline>/avatar/&lt;name&gt;</Inline> is a pure function of its URL.
          It stores nothing, keeps no log of its own, and reads no cookie —
          rendering is arithmetic over the name, and the response is the whole
          of what happens.
        </P>
        <P>
          Worth knowing anyway: the name is <em>in the URL</em>, so it appears
          wherever URLs appear — the caching layers between you and here, your
          own server logs, the referrer of a page that embeds it. If the value
          that identifies a person is sensitive, an email address most of all,
          hash it before putting it in the path. A digest is a perfectly good
          seed, gets that person the same stable blobavatar every time, and is not
          their address.
        </P>
      </Section>

      <Section id="wall" title="The wall">
        <P>
          What you leave on the wall is kept in your browser's{" "}
          <Inline>localStorage</Inline>: the name you typed, the expression you
          chose, the cell and the time. It is not sent anywhere, nobody else can
          see it, and there is no cookie. Clearing this site's data in your
          browser removes it.
        </P>
      </Section>

      <Section id="elsewhere" title="Links away from here">
        <P>
          Pages here link to GitHub and other sites. Those are other companies' sites
          with their own privacy policies, and following a link hands them the
          request the way any link does.
        </P>
      </Section>

      <Section id="changes" title="Changes and contact">
        <P>
          This page describes the site as it is deployed today, {UPDATED}. The
          code behind every claim on it is public, so the fastest way to check
          one is to read it. Questions go to the{" "}
          <A href="/contact">contact page</A>, or straight to an{" "}
          <A href={ISSUES}>issue</A>.
        </P>
      </Section>
    </Prose>
  );
}
