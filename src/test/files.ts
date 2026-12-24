import { readFileSync } from "node:fs";
import type { CountyMember, MP, Office, Senator } from "@/hooks/useGovernmentData";

const read = (name: string) => JSON.parse(readFileSync(`public/data/${name}`, "utf8"));

/** A fresh copy of the data file that the screens load */
export const readGovernment = (): { metadata: { as_of: string }; tree: Office } => read("kenya_government_structure.json");

export interface Article {
  number: number;
  title: string;
  clauses: { text: string }[];
  simple_explanation: string;
}
export const readArticles = (): Article[] =>
  read("constitution.json").chapters.flatMap((chapter: { articles: Article[] }) => chapter.articles);

export const allOffices = (office: Office): Office[] => [office, ...office.children.flatMap(allOffices)];

export const byId = (tree: Office): Record<string, Office> =>
  Object.fromEntries(allOffices(tree).map((office) => [office.id, office]));

export function peopleIn(offices: Record<string, Office>) {
  return {
    counties: offices.county_governments.members as CountyMember[],
    senators: offices.senators.members as Senator[],
    mps: offices.mps.members as MP[],
  };
}

/** "Chair: Bishop Dr. David Oginde; Vice Chair: …" → "Oginde" */
export const surname = (holder: string) => holder.split(/[,;]/)[0].trim().split(" ").pop();

export const withCommas = (amount: number) => amount.toLocaleString("en-KE");
