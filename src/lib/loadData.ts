/**
 * Loads a file from public/data. "no-cache" makes the browser ask the server each time whether its
 * copy is still the latest one. Without it a returning reader could get the new pages with the old data
 */
export async function loadData<T>(file: string): Promise<T> {
  const response = await fetch(`/data/${file}`, { cache: "no-cache" });
  if (!response.ok) throw new Error(`${file} did not load: ${response.status}`);
  return response.json();
}
