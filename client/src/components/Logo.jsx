// Logo BioMarket complet (emblème feuille, nom et slogan), affiché en entier sur une pastille blanche.
export default function Logo({ height = 46 }) {
  return (
    <span className="logo-badge">
      <img src="/logo.svg" alt="BioMarket" height={height} style={{ height, width: 'auto' }} />
    </span>
  );
}
