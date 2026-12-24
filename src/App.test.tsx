import { render, screen } from "@testing-library/react";
import App from "@/App";
import { serveDataFiles } from "@/test/dataFiles";

vi.mock("@/components/LoadingScreen", () => ({ default: () => null }));

describe("App", () => {
  it("shows a message instead of a blank page when the data does not fit the program", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("fetch", async (url: string) => {
      const file = await (await serveDataFiles(url)).text();
      return new Response(file.replace('"id": "governors"', '"id": "somebody_else"'));
    });
    render(<App />);
    expect(await screen.findByRole("alert")).toHaveTextContent("This page could not be shown.");
    expect(screen.getByRole("button", { name: "load it again" })).toBeInTheDocument();
  });
});
