export default function Fog({ progress }) {
  const near = progress < 0.2 ? 2 : 8
  const far = progress < 0.2 ? 18 : 35
  return <fog attach="fog" args={['#0a0a12', near, far]} />
}
