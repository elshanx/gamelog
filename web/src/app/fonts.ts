import { Anybody, Onest } from "next/font/google";

const anybody = Anybody({ subsets: ["latin", "latin-ext"], axes: ["wdth"], variable: "--font-anybody" });
const onest = Onest({ subsets: ["latin", "latin-ext"], variable: "--font-onest" });

export const fontVariables = `${anybody.variable} ${onest.variable}`;
