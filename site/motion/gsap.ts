"use client";

import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let registered = false;

export function registerGsap() {
  if (registered || typeof window === "undefined") return;
  gsap.registerPlugin(ScrollTrigger, CustomEase, DrawSVGPlugin, MotionPathPlugin);
  CustomEase.create("aa.enter", "M0,0 C0.16,1 0.3,1 1,1");
  CustomEase.create("aa.exit", "M0,0 C0.7,0 0.84,0 1,1");
  CustomEase.create("aa.move", "M0,0 C0.65,0 0.35,1 1,1");
  registered = true;
}

export { gsap, ScrollTrigger };
