export default function Logo({ height = 40 }) {
  return (
    <span className="logo-badge">
      <img src="/emblem.png" alt="" height={height} style={{ height, width: 'auto' }} />
      <span className="wordmark" style={{ fontSize: height * 0.52 }}><b>Bio</b><i>Market</i></span>
    </span>
  );
}
