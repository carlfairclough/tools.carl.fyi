import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLinkIcon, GitHubIcon } from "../../link-icons";
import { PackageWorkbench } from "../../page";
import { packages } from "../../package-data";
import { siteOrigin, socialImage } from "../../site-metadata";
import { PackageInstallChip } from "../../tools/shared";

type PackagePageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export function generateStaticParams() {
  return packages.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PackagePageProps): Promise<Metadata> {
  const { slug } = await params;
  const item = packages.find((entry) => entry.slug === slug);
  if (!item) return {};
  const title = `${item.name} — tools.carl.fyi`;
  return {
    title,
    description: item.description,
    openGraph: {
      title,
      description: item.description,
      url: `${siteOrigin}/packages/${item.slug}`,
      siteName: "tools.carl.fyi",
      type: "website",
      locale: "en_GB",
      images: [socialImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: item.description,
      images: [socialImage],
    },
  };
}

export default async function PackagePage({ params, searchParams }: PackagePageProps) {
  const { slug } = await params;
  const query = await searchParams;
  const item = packages.find((entry) => entry.slug === slug);
  if (!item) notFound();
  const initialParams = Object.fromEntries(
    Object.entries(query).flatMap(([name, value]) => (typeof value === "string" ? [[name, value]] : [])),
  );
  return (
    <main>
      <header className="site-header">
        <Link className="wordmark" href="/">
          tools.carl.fyi
        </Link>
        <nav aria-label="Primary navigation">
          <Link href="/#packages">Packages</Link>
          <a className="external-nav-link" href="https://github.com/carlfairclough/tools.carl.fyi">
            <GitHubIcon className="nav-link-icon" />
            GitHub
          </a>
          <a className="external-nav-link" href="https://carl.fyi">
            carl.fyi
            <ExternalLinkIcon className="nav-link-icon" />
          </a>
        </nav>
      </header>
      <article className="package-page">
        <div className="package-heading">
          <Link href="/#packages">← Packages</Link>
          <div>
            <h1>{item.name}</h1>
            <p>{item.description}</p>
            <PackageInstallChip packageName={item.packageName} />
          </div>
        </div>
        <PackageWorkbench packageName={item.packageName} initialParams={initialParams} />
      </article>
      <footer>
        <span>tools.carl.fyi</span>
        <span>Code for the fiddly bits.</span>
        <span>2026</span>
      </footer>
    </main>
  );
}
