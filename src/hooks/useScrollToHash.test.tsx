import { act, fireEvent, render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { useScrollToHash } from "@/hooks/useScrollToHash";

const Page = ({ ready = true }) => {
  useScrollToHash(ready);
  return (
    ready && (
      <article id="article-43">
        <details>The clauses</details>
      </article>
    )
  );
};

const open = (hash: string, ready = true) =>
  render(<Page ready={ready} />, {
    wrapper: ({ children }) => <MemoryRouter initialEntries={[`/constitution${hash}`]}>{children}</MemoryRouter>,
  });

describe("useScrollToHash", () => {
  const toTarget = vi.fn();
  const toTop = vi.fn();
  let fontsArrive: () => void;

  beforeEach(() => {
    vi.clearAllMocks();
    Element.prototype.scrollIntoView = toTarget;
    window.scrollTo = toTop;
    const ready = new Promise<void>((resolve) => (fontsArrive = resolve));
    Object.defineProperty(document, "fonts", { configurable: true, value: { ready } });
  });

  it("goes to the place in the address and unfolds it, once the content is there", () => {
    const { rerender, container } = open("#article-43", false);
    expect(toTarget).not.toHaveBeenCalled();
    rerender(<Page />);
    expect(toTarget.mock.contexts).toEqual([document.getElementById("article-43")]);
    expect(container.querySelector("details").open).toBe(true);
  });

  it("starts at the top without a place in the address", () => {
    open("");
    expect(toTarget).not.toHaveBeenCalled();
    expect(toTop).toHaveBeenCalledWith({ top: 0, behavior: "instant" });
  });

  it("goes there again when the fonts arrive, because they change the height of the text", async () => {
    open("#article-43");
    await act(async () => fontsArrive());
    expect(toTarget).toHaveBeenCalledTimes(2);
  });

  it("leaves a reader who has moved on", async () => {
    open("#article-43");
    fireEvent.wheel(window);
    await act(async () => fontsArrive());
    expect(toTarget).toHaveBeenCalledTimes(1);
  });
});
