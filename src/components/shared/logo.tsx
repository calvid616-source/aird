import Image from "next/image";
import logoImg from "@/assets/images/logo-img.png";

interface LogoProps {
  className?: string;
  width?: number;
  height?: number;
}

export function Logo({ className, width = 55, height = 55 }: LogoProps) {
  return (
    <div className={`flex items-center p-2 gap-2.5 ${className ?? ""}`}>
      <Image
        src={logoImg}
        alt="QuestOrbit logo"
        width={width}
        height={height}
        className="object-contain"
        priority
      />
      <span className="font-heading text-xl font-bold tracking-tight text-foreground">
        Quest<span className="text-primary">Orbit</span>
      </span>
    </div>
  );
}
