import Image from "next/image";

import { cn } from "@/lib/utils/cn";

type BrandLogoProps = {
  className?: string;
};

/**
 * The JUMP GRAPHICS mark. Rendered on a light tile so the teal/blue logo keeps
 * its contrast on both the off-white header and the charcoal footer.
 */
export function BrandLogo({ className }: BrandLogoProps) {
  return (
    <Image
      src="/brand/logo.png"
      alt=""
      width={512}
      height={512}
      loading="eager"
      className={cn(
        "h-10 w-10 rounded-lg bg-white object-contain shadow-sm",
        className,
      )}
    />
  );
}
