import VaultSlideshow from "./VaultSlideshow";

const edits = [
  { name: "Precision Timepieces", category: "Horology & Calibers", description: "Automatic movements, sapphire crystals & chronographs.", src: "/pictures/Jewelries/Watches/nikola-gladovic-IdbFOMaGZAU-unsplash.webp", alt: "Steel wristwatch on dark timber", position: "50% 68%" },
  { name: "Architectural Bags", category: "Haute Leathercraft", description: "Full-grain calfskin, structured silhouettes & weekender carry.", src: "/pictures/Bags/pexels-media-4830930.webp", alt: "Structured purple handbag surrounded by flowers", position: "50% 58%" },
  { name: "Signet & Band Rings", category: "Precious Metals", description: "Hand-cast sterling, sovereign crests & sculpted gold.", src: "/pictures/Jewelries/pexels-media-5737277.webp", alt: "Stacked gold bands in warm light", position: "50% 50%" },
  { name: "Nappa Leather Gloves", category: "Sartorial Leather", description: "Hand-stitched seams, cashmere lining & bespoke driving cuts.", src: "/pictures/Assesories/Gloves/bec5be3f-dea9-49b8-8454-ad7ca62433b1.webp", alt: "Gloves from the Vantage Persona accessories edit", position: "50% 50%" },
  { name: "Bracelets & Chains", category: "Fine Jewelry", description: "Cuban links, textured silver & minimalist chokers.", src: "/pictures/Jewelries/pexels-media-7541806.webp", alt: "Jewelry from the bracelets and chains edit", position: "50% 50%" },
  { name: "Headwear & Sculpted Eyewear", category: "Bespoke Optics & Crowns", description: "Hand-finished acetate, UV lenses & structured brimwear.", src: "/pictures/Assesories/Headwear&Eyewear/hameen-reynolds-uRjR7_nI50A-unsplash.webp", alt: "Eyewear from the Vantage Persona accessories edit", position: "50% 50%" },
];

export default function AccessoriesSection() {
  return (
    <VaultSlideshow
      id="section-3"
      endId="vault-end"
      title="The Curated Vault"
      kicker="Vault & Ornamentation"
      intro="An ensemble is conceived in fabric, but immortalized in detail."
      editorialLabel="The accessory edit"
      edits={edits}
      collection={{ href: "/lookbook/timepieces", label: "Explore timepieces" }}
    />
  );
}
