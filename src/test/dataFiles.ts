import { readFileSync } from "node:fs";
import type { ConstitutionData } from "@/lib/constitution";
import { readGovernment } from "@/lib/government";

const readDataFile = (name: string) => readFileSync(`public/data/${name}`, "utf8");

/** The government data as the app sees it. Every call returns a copy of its own */
export const governmentData = () => readGovernment(JSON.parse(readDataFile("kenya_government_structure.json")));

export const constitutionData = (): ConstitutionData => JSON.parse(readDataFile("constitution.json"));

/** Stands in for the web server: answers a request for /data/… with the file itself */
export const serveDataFiles = async (url: string) => new Response(readDataFile(url.replace("/data/", "")));
