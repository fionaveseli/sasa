import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface BannerCardProps {
  title: string;
  description: string;
  button: string;
  role: string;
}
const roleGradients: Record<string, string> = {
  student: "linear-gradient(120deg, #200936 0%, #4F1787 60%, #7B3FC4 100%)",
  university_manager: "linear-gradient(120deg, #200936 0%, #3B1A7A 55%, #2F6F8F 100%)",
  admin: "linear-gradient(120deg, #200936 0%, #5A1E73 55%, #A13D7A 100%)",
  default: "linear-gradient(120deg, #200936 0%, #4F1787 60%, #7B3FC4 100%)",
};

export default function BannerCard({
  title,
  description,
  button,
  role,
}: BannerCardProps) {
  const backgroundGradient = roleGradients[role] || roleGradients["default"];

  const finalDescription =
    role === "university_manager"
      ? "It's time to lead your university to victory!"
      : role === "admin"
      ? "Oversee, empower - the game is in your hands."
      : description;

  const bannerImageSrc =
    {
      university_manager: "/banner-image1.png",
      admin: "/banner-image2.png",
      default: "/banner-image.png",
    }[role] || "/banner-image.png";

  return (
    <div
      className="relative isolate overflow-hidden rounded-3xl p-6 sm:p-8"
      style={{ background: backgroundGradient }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 -bottom-28 h-72 w-72 rounded-full bg-lime/20 blur-3xl"
      />
      <div className="relative z-10 flex max-w-md flex-col items-start gap-4 text-white">
        <p className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium uppercase tracking-wide text-lime ring-1 ring-inset ring-white/15">
          {title}
        </p>
        <h2 className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
          {finalDescription}
        </h2>
        <Button asChild variant="accent">
          <Link href="/dashboard/tournaments">
            {button} <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
      <div className="pointer-events-none absolute -right-6 top-1/2 hidden h-64 w-64 -translate-y-1/2 sm:block lg:right-6">
        <Image src={bannerImageSrc} alt="" fill sizes="256px" className="object-contain drop-shadow-2xl" />
      </div>
    </div>
  );
}
