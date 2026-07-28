import Image from "next/image";
import logo from "@/public/logo.png";

export function Logo() {
  return (
    <div className="flex items-center gap-3">
      <Image src={logo} alt="CGI" className="h-6 w-auto" priority />
      <div className="h-5 w-px bg-ink/20" />
      <div className="flex items-baseline gap-1">
        <span className="text-lg font-semibold tracking-tight">inkling</span>
        <span className="h-1.5 w-1.5 rounded-full bg-red" aria-hidden />
      </div>
    </div>
  );
}
