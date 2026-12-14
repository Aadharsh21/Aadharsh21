"use client";

import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

let registered = false;

export function registerGsap() {
  if (registered || typeof window === "undefined") return;
  gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, useGSAP);
  CustomEase.create("aa21.enter", "M0,0 C0.16,1 0.3,1 1,1");
  CustomEase.create("aa21.exit", "M0,0 C0.7,0 0.84,0 1,1");
  CustomEase.create("aa21.move", "M0,0 C0.65,0 0.35,1 1,1");
  registered = true;
}

export { gsap, ScrollTrigger, SplitText, useGSAP };
