import { loadData } from "@/lib/loadData";

describe("loadData", () => {
  it("asks the server for the latest file instead of trusting the browser's copy", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response('{ "as_of": "today" }')));
    expect(await loadData("some.json")).toEqual({ as_of: "today" });
    expect(fetch).toHaveBeenCalledWith("/data/some.json", { cache: "no-cache" });
  });

  it("fails when the server does not have the file", async () => {
    vi.stubGlobal("fetch", async () => new Response("", { status: 404 }));
    await expect(loadData("some.json")).rejects.toThrow("some.json did not load: 404");
  });
});
