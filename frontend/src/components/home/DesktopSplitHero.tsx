import Image from "next/image";
import styles from "./DesktopSplitHero.module.css";

const heroCopy = (
  <>
    <span className={styles.wordmark}>Style Beyond<br />Appearance</span>
    <span className={styles.description}>Personal styling and photography, shaped around you.</span>
  </>
);

export default function DesktopSplitHero() {
  return (
    <section className={styles.hero} aria-labelledby="split-hero-title" data-vp-split-hero>
      <div className={styles.light} aria-hidden="true" />
      <div className={styles.art} aria-hidden="true" />
      <div className={`${styles.lightSweep} ${styles.leftSweep}`} aria-hidden="true" />
      <div className={`${styles.lightSweep} ${styles.rightSweep}`} aria-hidden="true" />
      <Image
        className={styles.monogram}
        src="/Vantage-Persona-Brand-Kit/Vantage-Persona-Monogram-Transparent.svg"
        width={560}
        height={570}
        alt=""
        unoptimized
      />
      <div className={styles.sr}>
        <h1 id="split-hero-title">Style Beyond Appearance</h1>
        <p>Personal styling and photography, shaped around you.</p>
      </div>
      <div className={`${styles.copy} ${styles.leftCopy}`} aria-hidden="true">{heroCopy}</div>
      <div className={`${styles.copy} ${styles.rightCopy}`} aria-hidden="true">{heroCopy}</div>
      <a className={styles.cta} href="#services-intro">Explore styling</a>
    </section>
  );
}
