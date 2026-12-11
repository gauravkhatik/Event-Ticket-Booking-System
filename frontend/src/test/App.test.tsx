import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { EventsPage } from "../pages/EventsPage";
import { LoginPage } from "../pages/AuthPages";

const getMock = vi.fn();
const loginMock = vi.fn();

vi.mock("../services/api", () => ({
  api: {
    get: (...args: unknown[]) => getMock(...args),
    post: vi.fn(),
  },
}));

vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({ login: loginMock, register: vi.fn(), logout: vi.fn(), user: null }),
}));

describe("event discovery", () => {
  beforeEach(() => {
    getMock.mockReset();
  });

  it("renders upcoming events from the API", async () => {
    getMock.mockResolvedValue({
      data: {
        items: [{
          id: "event-1",
          eventCode: "EVT-1",
          name: "Frontend Conference",
          description: "A frontend engineering conference.",
          venue: "Tech Hall",
          category: "Conference",
          eventDate: "2027-01-15T18:00:00.000Z",
          ticketPrice: "35",
          totalSeats: 100,
          availableSeats: 75,
        }],
      },
    });

    render(<MemoryRouter><EventsPage /></MemoryRouter>);
    expect(await screen.findByText("Frontend Conference")).toBeInTheDocument();
    expect(screen.getByText("Tech Hall")).toBeInTheDocument();
  });

  it("submits search by updating the search term", async () => {
    getMock.mockResolvedValue({ data: { items: [] } });
    render(<MemoryRouter><EventsPage /></MemoryRouter>);

    const search = await screen.findByLabelText("Search events");
    fireEvent.change(search, { target: { value: "music" } });
    await waitFor(() => {
      expect(getMock).toHaveBeenCalledWith(
        "/events/search",
        expect.objectContaining({ params: expect.objectContaining({ name: "music" }) }),
      );
    });
  });
});

describe("login flow", () => {
  it("shows validation when fields are empty", async () => {
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByText("Enter a valid email")).toBeInTheDocument();
  });
});
