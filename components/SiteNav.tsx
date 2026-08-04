import Link from 'next/link';
export function SiteNav(){return <nav className="nav" aria-label="Main navigation"><Link className="brand" href="/"><b>a</b>ttune</Link><div className="navlinks"><Link href="/login">Sign in</Link><Link className="button secondary" href="/login">Start privately</Link></div></nav>}
