interface BackHomeLinkProps {
  label?: string
  onClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void
}

export default function BackHomeLink({ label = 'Back to AtellixUI', onClick }: BackHomeLinkProps) {
  return (
    <a className="page-back-link" href="/" onClick={onClick}>
      ← {label}
    </a>
  )
}
