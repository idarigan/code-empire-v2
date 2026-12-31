/**
 * Code Empire - Root layout
 *
 * Public shell: atmosphere, navbar, page outlet and footer.
 */

import { Outlet } from "react-router-dom";
import {
  AnnouncementBanner,
  NoiseOverlay,
  Particles,
  SocialMedia,
} from "dara-ui";
import { socialLinks } from "@/config/site";
import { announcement } from "@/lib/content";
import { ScrollToTop } from "./ScrollToTop";
import { SiteFooter } from "./SiteFooter";
import { SiteNavbar } from "./SiteNavbar";

export function RootLayout() {
  return (
    <div className="route-container">
      <NoiseOverlay />
      <Particles opacity={0.4} count={300} blur={1} />
      <ScrollToTop />
      {announcement && announcement.expires > Date.now() && (
        <AnnouncementBanner
          id={announcement.id}
          title={announcement.title}
          description={announcement.description}
          badge={announcement.badge}
          image={announcement.image || undefined}
          href={announcement.href}
          actionLabel={announcement.actionLabel}
          welcomeModal={announcement.modal}
        />
      )}
      <SiteNavbar />

      <main className="relative z-10 flex-1">
        <Outlet />
      </main>

      <div className="relative z-10 mt-auto">
        <SiteFooter />
      </div>

      <SocialMedia links={socialLinks} position="left" size="md" />
    </div>
  );
}
