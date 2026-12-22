import type { Metadata } from "next";
import Livre from "@/components/oeil/Livre";

export const metadata: Metadata = {
  title: "PACTUM · L'œil volé",
  description: "Un livre dont tu es le héros.",
};

export default function Page() {
  return <Livre />;
}
