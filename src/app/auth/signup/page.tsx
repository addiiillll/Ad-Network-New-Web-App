"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { signIn } from "next-auth/react"
import Link from "next/link"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Loader2, Users, Megaphone, ArrowLeft, Eye, EyeOff } from "lucide-react"
import { toast } from "sonner"
import { UserRole } from "@prisma/client"
import { LocationPermission } from "@/components/LocationPermission"

export default function SignUpPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "" as UserRole | "",
  })
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match")
      setIsLoading(false)
      return
    }

    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters long")
      setIsLoading(false)
      return
    }

    if (!formData.role) {
      setError("Please select your role")
      setIsLoading(false)
      return
    }

    try {
      console.log('Registration data:', {
        name: formData.name,
        email: formData.email,
        role: formData.role,
        latitude: location?.latitude,
        longitude: location?.longitude,
      })
      
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: formData.role,
          latitude: location?.latitude,
          longitude: location?.longitude,
        }),
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.message || "Registration failed")

      const signInResult = await signIn("credentials", {
        email: formData.email,
        password: formData.password,
        redirect: false,
      })

      if (signInResult?.error) {
        toast.error("Registration successful but sign in failed. Please sign in manually.")
        router.push("/auth/signin")
        return
      }

      toast.success("Account created successfully!")
      
      if (formData.role === "PUBLISHER") {
        router.push("/onboarding/publisher")
      } else if (formData.role === "ADVERTISER") {
        router.push("/onboarding/advertiser")
      } else {
        router.push("/dashboard")
      }
    } catch (error: any) {
      setError(error.message || "An error occurred. Please try again.")
      toast.error(error.message || "Registration failed")
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-background">
      <div className="relative z-10 container mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Main Content */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="text-center lg:text-left max-w-5xl mx-auto lg:mx-0"
          >
            <h1 className="text-4xl sm:text-5xl lg:text-5xl font-light tracking-tight leading-tight text-foreground mb-8">
              Join our <span className="text-balance">advertising network.</span>
            </h1>
            
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto lg:mx-0 mb-12 leading-relaxed">
              Create your account and start connecting with publishers or advertisers today.
            </p>

            <motion.form
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
              onSubmit={handleSubmit}
              className="max-w-md mx-auto lg:mx-0 space-y-6"
            >
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <LocationPermission
              onLocationCaptured={(lat, lng) => setLocation({ latitude: lat, longitude: lng })}
              showSkipOption={true}
            />

            <div className="space-y-4">
              <div>
                <Label htmlFor="name" className="text-base font-medium text-foreground mb-2 block">
                  Full Name
                </Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  required
                  disabled={isLoading}
                  className="py-4 text-lg"
                />
              </div>

              <div>
                <Label htmlFor="email" className="text-base font-medium text-foreground mb-2 block">
                  Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  required
                  disabled={isLoading}
                  className="py-4 text-lg"
                />
              </div>

              <div>
                <Label htmlFor="password" className="text-base font-medium text-foreground mb-2 block">
                  Password
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a password (min 8 characters)"
                    value={formData.password}
                    onChange={(e) => handleInputChange("password", e.target.value)}
                    required
                    disabled={isLoading}
                    className="py-4 text-lg pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <div>
                <Label htmlFor="confirmPassword" className="text-base font-medium text-foreground mb-2 block">
                  Confirm Password
                </Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    value={formData.confirmPassword}
                    onChange={(e) => handleInputChange("confirmPassword", e.target.value)}
                    required
                    disabled={isLoading}
                    className="py-4 text-lg pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <div>
                <Label className="text-base font-medium text-foreground mb-4 block">
                  I want to join as a:
                </Label>
                <RadioGroup
                  value={formData.role}
                  onValueChange={(value) => handleInputChange("role", value)}
                  className="grid grid-cols-2 gap-4"
                >
                  <div className="flex items-center space-x-2 border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                    <RadioGroupItem value="PUBLISHER" id="publisher" />
                    <Label htmlFor="publisher" className="flex items-center cursor-pointer">
                      <Users className="w-4 h-4 mr-2" />
                      Publisher
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                    <RadioGroupItem value="ADVERTISER" id="advertiser" />
                    <Label htmlFor="advertiser" className="flex items-center cursor-pointer">
                      <Megaphone className="w-4 h-4 mr-2" />
                      Advertiser
                    </Label>
                  </div>
                </RadioGroup>
              </div>
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              size="lg"
              className="w-full px-8 py-4 text-lg font-medium mt-8"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Creating Account...
                </>
              ) : (
                "Create Account"
              )}
            </Button>

            <p className="text-center lg:text-left text-muted-foreground mt-6">
              Already have an account?{" "}
              <Link href="/auth/signin" className="text-foreground hover:underline font-medium">
                Sign in here
              </Link>
            </p>
          </motion.form>
        </motion.div>

        {/* Image Aside - Desktop Only */}
        <motion.aside
          initial={{ opacity: 0, x: 150 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.6, ease: "easeOut" }}
          className="hidden lg:flex justify-center items-center"
        >
          <div className="w-full max-w-md aspect-square bg-muted/20 rounded-lg flex items-center justify-center shadow-lg overflow-hidden">
            {/* Image placeholder - 400x400px */}
            <div className="text-center p-8">
              <div className="text-2xl font-light text-foreground mb-4">Sign Up Visual</div>
              <div className="text-muted-foreground">Join our network</div>
              {/* Replace with: <img src="/signup.gif" alt="Sign Up" className="w-full h-full object-cover rounded-lg" /> */}
              {/* Dimensions: 400x400px */}
            </div>
          </div>
        </motion.aside>
      </div>
    </div>
    </section>
  )
}