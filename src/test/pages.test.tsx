import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "@/App";
import { projectsData } from "@/data/projects";

const open = (path: string) => {
  window.history.pushState({}, "", path);
  render(<App />);
};

beforeEach(() => {
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
  globalThis.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} };
});

describe("pages", () => {
  it("lists every project on the home page and has no dead links", () => {
    open("/");
    for (const p of projectsData) expect(screen.getAllByText(p.title).length).toBeGreaterThan(0);
    for (const a of document.querySelectorAll("a")) expect(a.getAttribute("href")).toMatch(/^(\/|#|https:\/\/|mailto:)/);
  });

  it.each(projectsData.filter((p) => p.content).map((p) => [p.slug, p.title]))("opens /projects/%s", async (slug, title) => {
    open(`/projects/${slug}`);
    expect(await screen.findByRole("heading", { level: 1, name: title })).toBeInTheDocument();
  });

  it("says so when a waypoint can't be reached safely", async () => {
    open("/projects/crater-rover");
    fireEvent.click(await screen.findByRole("button", { name: "Waypoint 8" }));
    expect(screen.getByText(/No safe way to the crossed stop/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Waypoint 8, no safe route" })).toHaveAttribute("aria-pressed", "true");
  });

  it("explains unknown projects", async () => {
    open("/projects/nope");
    expect(await screen.findByText("This project doesn't exist")).toBeInTheDocument();
  });
});
