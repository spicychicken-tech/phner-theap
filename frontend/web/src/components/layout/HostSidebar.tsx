import Link from "next/link";
import {
  ChevronRight,
  Heart,
  House,
  LockKeyhole,
  Mail,
  ReceiptText,
  Settings,
  Sparkles,
  Users,
} from "lucide-react";
import { localizePath, type Locale } from "@/i18n/config";
import styles from "@/styles/HostSidebar.module.css";
import { Bilingual } from "./Bilingual";

const links = [
  { icon: House, en: "Dashboard", km: "ផ្ទាំងគ្រប់គ្រង", path: "/dashboard" },
  { icon: Mail, en: "My invitations", km: "ធៀបរបស់ខ្ញុំ", path: "/invitations" },
  { icon: Users, en: "Guests", km: "ភ្ញៀវ", path: "/guests" },
  { icon: Heart, en: "Favorites", km: "ចំណូលចិត្ត", path: "/favorites" },
  { icon: ReceiptText, en: "Orders", km: "ការបញ្ជាទិញ", path: "/orders" },
  { icon: Settings, en: "Account", km: "គណនី", path: "/profile" },
];

type SidebarProps = { locale: Locale; pathname: string; name: string };

export function HostSidebar({ locale, pathname, name }: SidebarProps) {
  const soon = locale === "km" ? "មកដល់ឆាប់ៗនេះ" : "Coming soon";
  const km = locale === "km";
  return (
    <aside className={styles.sidebar}>
      <div className={styles.panel}>
        <div className={styles.heading}>
          <Sparkles size={16} aria-hidden />
          <Bilingual en="Your celebrations" km="ពិធីរបស់អ្នក" />
        </div>
        <nav className={styles.navigation} aria-label={km ? "ម៉ឺនុយម្ចាស់កម្មវិធី" : "Host navigation"}>
          {links.map(({ icon: Icon, en, km: khmer, path }) => {
            const content = (
              <>
                <Icon size={19} strokeWidth={1.7} aria-hidden />
                <span className={styles.desktopLabel}>
                  <Bilingual en={en} km={khmer} />
                </span>
                <span className={styles.mobileLabel}>{km ? khmer : en}</span>
              </>
            );
            if (!path)
              return (
                <span key={en} className={styles.item} aria-disabled="true" title={soon}>
                  {content}
                  <LockKeyhole size={13} aria-hidden className={styles.trailing} />
                </span>
              );
            const href = localizePath(locale, path);
            const selected =
              pathname === href ||
              (path === "/invitations" && pathname.startsWith(href + "/")) ||
              (path === "/orders" && pathname.startsWith(localizePath(locale, "/cart/")));
            return (
              <Link
                key={en}
                href={href}
                className={styles.item}
                aria-current={selected ? "location" : undefined}
              >
                {content}
                {selected && <ChevronRight size={16} aria-hidden className={styles.trailing} />}
              </Link>
            );
          })}
        </nav>
        <div className={styles.footer}>
          <div className={styles.profile}>
            <span className={styles.avatar} aria-hidden>
              {Array.from(name.trim())[0]?.toUpperCase()}
            </span>
            <bdi title={name}>{name}</bdi>
          </div>
          <button type="button" disabled title={soon} className={styles.studio}>
            <LockKeyhole size={15} aria-hidden />
            <Bilingual en="Open studio" km="បើកស្ទូឌីយោ" />
          </button>
        </div>
      </div>
    </aside>
  );
}
