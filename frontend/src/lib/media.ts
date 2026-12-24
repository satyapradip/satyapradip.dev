// Keep the original sharing URL for opening files, including Drive resource keys.
export function drivePreview(value: string, image = false) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.hostname !== "drive.google.com")
      return;
    const id =
      url.pathname.match(/\/file\/d\/([\w-]+)/)?.[1] ??
      url.searchParams.get("id");
    if (!id || !/^[-\w]+$/.test(id)) return;
    const preview = new URL(
      image
        ? "https://drive.google.com/thumbnail"
        : "https://drive.google.com/file/d/" + id + "/preview",
    );
    if (image) {
      preview.searchParams.set("id", id);
      preview.searchParams.set("sz", "w1440");
    }
    const key = url.searchParams.get("resourcekey");
    if (key) preview.searchParams.set("resourcekey", key);
    return preview.href;
  } catch {
    return;
  }
}
export function imageSource(url: string) {
  return drivePreview(url, true) ?? url;
}
export function validLink(value: string) {
  if (
    !value ||
    value === "/resume.pdf" ||
    /^\/(signal|uploads)\/[\w.-]+$/.test(value)
  )
    return true;
  try {
    const u = new URL(value);
    return (
      /^https:\/\//.test(value) &&
      !u.username &&
      !u.password &&
      (u.hostname !== "drive.google.com" || !!drivePreview(value))
    );
  } catch {
    return false;
  }
}
