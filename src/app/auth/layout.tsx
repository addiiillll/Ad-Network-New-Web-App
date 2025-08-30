import { StarsBackground } from "@/components/ui/stars"

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <StarsBackground 
      className="min-h-screen w-full"
      starColor="#6366f1"
      speed={60}
    >
      {children}
    </StarsBackground>
  )
}