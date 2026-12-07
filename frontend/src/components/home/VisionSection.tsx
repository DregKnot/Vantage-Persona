import Image from "next/image";
import Link from "next/link";
import styles from "./VisionSection.module.css";
import AtelierExperience from "./AtelierExperience";

const boutique = "/pictures/clothing_section/botique/";
const rowSizes = "(max-width: 700px) 92vw, (max-width: 1696px) 51vw, 860px";
const tileSizes = "(max-width: 700px) 45vw, (max-width: 1696px) 32vw, 540px";

const storefronts = [
  { file: "pexels-ar-kay-768552413-38980067.webp", alt: "Hermès shopfront with amber-lit windows.", slot: styles.tall },
  { file: "pexels-thekameragrapher-16735522.webp", alt: "Gucci storefront framed by green latticework.", slot: styles.upperMiddle },
  { file: "pexels-quang-vuong-724225078-26288915.webp", alt: "Zara storefront on a street corner.", slot: styles.lowerMiddle },
  { file: "pexels-willianjusten-15641859.webp", alt: "Louis Vuitton display window at night.", slot: styles.upperRight },
  { file: "pexels-willianjusten-15925268.webp", alt: "A pedestrian passes a Chanel storefront at dusk.", slot: styles.lowerRight },
];

function EditorialPhoto({ src, alt, sizes = rowSizes, className = "", quality }: {
  src: string;
  alt: string;
  sizes?: string;
  className?: string;
  quality?: 75 | 85;
}) {
  return (
    <figure className={`${styles.photo} ${className}`}>
      <Image src={src} alt={alt} fill sizes={sizes} quality={quality} loading="lazy" />
    </figure>
  );
}

export default function VisionSection() {
  return (
    <section className="section-4" id="vision" aria-labelledby="vision-heading">
      <div className="section-4-inner">
        <header className="section-4-header">
          <div className="section-4-badge-row">
            <span className="section-4-pill">VP / ATELIER MANIFESTO</span>
            <span className="section-4-year">EST. 2024 • PARIS &amp; MILAN SOURCING</span>
          </div>

          <h2 id="vision-heading" className="section-4-main-title">
            WE DO NOT MERELY DRESS THE BODY.
            <span className="section-4-title-accent">
              WE ENGINEER SOVEREIGN PRESENCE &amp; PROCURE SARTORIAL EXCELLENCE.
            </span>
          </h2>

          <p className="section-4-lead-manifesto">
            Founded in <strong>2024</strong>, Vantage Persona operates as an elite sartorial laboratory and private luxury procurement house. We bridge the gap between architectural bespoke tailoring and turnkey acquisitions from the world’s most prestigious Maisons.
          </p>
        </header>

        <section className={styles.atelierArchitecture} aria-labelledby="atelier-architecture">
          <div className={styles.copy}>
            <span className={styles.number} aria-hidden="true">01</span>
            <h3 id="atelier-architecture">Sartorial Architecture</h3>
            <p>Our approach starts with proportion, posture and how you want to be seen. Each fitting gives the silhouette its shape.</p>
          </div>
          <AtelierExperience />
        </section>

        <section aria-labelledby="atelier-sourcing">
          <div className={`${styles.row} ${styles.imageRight}`}>
            <div className={styles.copy}>
              <span className={styles.number} aria-hidden="true">02</span>
              <h3 id="atelier-sourcing">Turnkey Maison Sourcing</h3>
              <p>From finding the pieces to arranging the fitting, we bring the complete look together.</p>
            </div>
            <EditorialPhoto
              src={`${boutique}pexels-793260840-35188183.webp`}
              alt="Tiffany & Co. and Louis Vuitton storefronts on a city street."
            />
          </div>
          <div className={styles.storefronts}>
            <h4 className={styles.galleryLabel}>Boutique Storefronts</h4>
            <div className={styles.masonry}>
              {storefronts.map(({ file, alt, slot }) => (
                <EditorialPhoto key={file} src={`${boutique}${file}`} alt={alt} sizes={tileSizes} className={slot} />
              ))}
            </div>
          </div>
        </section>

        <section className={`${styles.row} ${styles.imageLeft}`} aria-labelledby="atelier-arrival">
          <div className={styles.copy}>
            <span className={styles.number} aria-hidden="true">03</span>
            <h3 id="atelier-arrival">Ceremonial &amp; Arrival Direction</h3>
            <p>From the first fitting to the moment you arrive, the look is planned around the occasion.</p>
          </div>
          <EditorialPhoto
            src="/pictures/atelier/ceremonial-arrival-editorial.webp"
            alt="In black tie and a champagne evening gown, two guests leave a black saloon as photographers capture their arrival."
            quality={85}
            className={styles.arrivalPhoto}
          />
        </section>

        <div className="vision-action-row">
          <Link href="#contact" className="vision-primary-btn">
            <span>COMMISSION AN ATELIER CONSULTATION</span>
            <span className="btn-arrow" aria-hidden="true">→</span>
          </Link>
          <Link href="#clothing-section" className="vision-secondary-btn">
            <span>EXPLORE SOURCING ARCHIVE</span>
          </Link>
        </div>

        <div className="section-4-stats-bar">
          <div className="stat-card">
            <span className="stat-number">2024</span>
            <span className="stat-label">YEAR FOUNDED</span>
            <span className="stat-desc">Bespoke Atelier Established</span>
          </div>

          <div className="stat-card">
            <span className="stat-number">100%</span>
            <span className="stat-label">MAISON PROVENANCE</span>
            <span className="stat-desc">Authenticated Paris &amp; Milan Sourcing</span>
          </div>

          <div className="stat-card">
            <span className="stat-number">TURNKEY</span>
            <span className="stat-label">ACQUIRE THE FIT</span>
            <span className="stat-desc">Complete Ensembles at a Single Price</span>
          </div>

          <div className="stat-card">
            <span className="stat-number">01-OF-01</span>
            <span className="stat-label">SOVEREIGN SILHOUETTE</span>
            <span className="stat-desc">Tailored to Anatomical Presence</span>
          </div>
        </div>
      </div>
    </section>
  );
}
