import { Metadata } from "next";
import { tabTitles } from "@/constants/tabs";

export const metadata: Metadata = {
  title: tabTitles["/home"],
};

export default function Page() {
  return null;
}
