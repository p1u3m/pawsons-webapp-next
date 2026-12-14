import { redirect } from "next/navigation";

/** The list now lives on the map; old links and shares land there. */
export default function Page() {
  redirect("/map");
}
