export type Pin = [number, number];

export function pinUrl([lat, lng]: Pin) {
  return "https://www.google.com/maps/search/?api=1&query=" + lat.toFixed(6) + "," + lng.toFixed(6);
}

export function readPin(link?: string): Pin | undefined {
  if (!link || !URL.canParse(link)) return;
  const url = new URL(link);
  if (url.origin !== "https://maps.google.com" &&
      !(["https://www.google.com", "https://google.com"].includes(url.origin) && /^\/maps(?:\/|$)/.test(url.pathname))) return;
  // The @ pair describes the camera. The selected Google Maps place uses !3d and !4d.
  const place = url.pathname.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)(?:!|\/|$)/);
  const value = place ? place[1] + "," + place[2] :
    url.searchParams.get("query") ?? url.searchParams.get("q") ?? url.searchParams.get("destination");
  if (!value || !/^-?\d+(?:\.\d+)?,\s*-?\d+(?:\.\d+)?$/.test(value)) return;
  const [lat, lng] = value.split(",").map(Number);
  if (Math.abs(lat) <= 85.051128 && Math.abs(lng) <= 180) return [lat, lng];
}

export function venueEmbed(destination: string, locale: "km" | "en") {
  const params = new URLSearchParams({ q: destination, hl: locale, output: "embed" });
  return "https://www.google.com/maps?" + params;
}

export function directionsUrl(destination: string, link?: string) {
  const pin = readPin(link);
  if (!pin && link) return link;
  return "https://www.google.com/maps/dir/?api=1&destination=" +
    encodeURIComponent(pin ? pin.join(",") : destination);
}
