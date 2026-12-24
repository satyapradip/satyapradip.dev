// The verified production alias is also the address printed on the résumé.
export const siteUrl = "https://satyapradip-dev.vercel.app";
export function pageMeta(title: string, path: string, description?: string) {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: title + " | Satyapradip Das",
      url: siteUrl + path,
      description,
      images: ["/signal/satyapradip.jpeg"],
    },
  };
}
