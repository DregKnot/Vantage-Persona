import type { Metadata } from "next";
import VaultSlideshow from "@/components/home/VaultSlideshow";

export const metadata: Metadata = {
  title: "Timepieces | Vantage Persona Lookbook",
  description: "Five wristwatch studies from the Vantage Persona Curated Vault.",
};

const directory = "/pictures/Jewelries/Watches/";
const watches = [
  { file: "nikola-gladovic-IdbFOMaGZAU-unsplash.webp", name: "On Dark Timber", alt: "Steel wristwatch on dark timber", position: "50% 68%" },
  { file: "pexels-media-9267840.webp", name: "A Collector’s Trio", alt: "Three metal wristwatches arranged next to a deep red jacket", position: "50% 50%" },
  { file: "puru-raj-B6z8FAfi7zY-unsplash.webp", name: "Black on Black", alt: "A silver bracelet watch with a black dial on softly folded black fabric", position: "50% 50%" },
  { file: "jonathan-simcoe-G3J5_Q-pIbY-unsplash.webp", name: "Midnight Textile", alt: "A black-dial watch with a dark strap lying on textured navy cloth", position: "50% 50%" },
  { file: "yash-parashar-LWPPpkn6NEQ-unsplash.webp", name: "Study 05", alt: "Fifth wristwatch study from the Curated Vault", position: "50% 50%" },
].map(({ file, ...watch }) => ({
  ...watch,
  src: directory + file,
  category: "Precision Timepieces",
  description: "Open the full photo to see the finer details.",
}));

export default function TimepiecesPage() {
  return (
    <main>
      <VaultSlideshow
        id="timepieces"
        endId="timepieces-end"
        title="Timepieces"
        kicker="Lookbook / The Curated Vault"
        intro="Five studies in the details that make a watch feel like yours."
        editorialLabel="The timepiece edit"
        edits={watches}
        inspect
        back={{ href: "/lookbook", label: "All Lookbook collections" }}
      />
    </main>
  );
}
