export function external(url) {
  try {
    return ["https:", "http:"].includes(new URL(url).protocol)
      ? url
      : undefined;
  } catch {
    return undefined;
  }
}
