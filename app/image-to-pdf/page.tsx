import ImageLanding, { imageMeta } from "@/components/ImageLanding";

export const metadata = imageMeta("image-to-pdf");
export default function Page() { return <ImageLanding page="image-to-pdf" />; }
