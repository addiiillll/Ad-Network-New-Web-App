"use client"
import { Hero } from "@/components/home/hero"
import { AboutUs } from "@/components/home/about-us"
import { HowItWorks } from "@/components/home/how-it-works"
import { WhatWeDeliver } from "@/components/home/what-we-deliver"
import { GetEarlyAccess } from "@/components/home/get-early-access"
import React from "react"

export default function Home() {
  return (
    <>
      <Hero />
      <AboutUs />
      <HowItWorks />
      <WhatWeDeliver />
      <GetEarlyAccess />
    </>
  )
}
