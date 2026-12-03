import Image from 'next/image';
import Link from 'next/link';
export default function Brand({ href = '/login' }: {
    href?: string | null;
}) {
    const logo = <Image src="/assets/hrlogo-1.png" alt="Nepal HR Solution Pvt. Ltd., Kathmandu, Nepal" width={900} height={900} priority sizes="(max-width: 760px) 120px, 200px"/>;
    if (href === null)
        return <div className="brand brand-logo">{logo}</div>;
    return <Link href={href} className="brand brand-logo" aria-label="HR Nepal home"><Image src="/assets/hrlogo-1.png" alt="Nepal HR Solution Pvt. Ltd., Kathmandu, Nepal" width={900} height={900} priority sizes="(max-width: 760px) 120px, 200px"/></Link>;
}
