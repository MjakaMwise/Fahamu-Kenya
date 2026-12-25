import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ReadingLayout from "@/components/ReadingLayout";

it("returns to the search box that was cleared", () => {
  const onSearchChange = vi.fn();
  render(
    <MemoryRouter>
      <ReadingLayout
        title="A long text"
        searchPlaceholder="Search…"
        searchQuery="recall"
        onSearchChange={onSearchChange}
        searchSummary={null}
        navigationLabel="Contents"
        navigation={null}
        navigationOpen
        onNavigationOpenChange={() => {}}
        intro={null}
      >
        The text
      </ReadingLayout>
    </MemoryRouter>,
  );
  // In the header, above the text and in both copies of the navigation
  const boxes = screen.getAllByLabelText("Search…");
  expect(boxes).toHaveLength(4);
  for (const box of boxes) {
    fireEvent.click(within(box.parentElement).getByRole("button", { name: "Clear the search" }));
    expect(box).toHaveFocus();
    expect(onSearchChange).toHaveBeenLastCalledWith("");
  }
});
