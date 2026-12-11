import { CalendarPlus, Layers3, Ticket, Users } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { api } from "../services/api";
import type { EventItem } from "../types";

interface Stats {
  totalEvents: number;
  totalBookings: number;
  availableSeats: number;
  cancelledBookings: number;
}

const emptyForm = {
  eventCode: "",
  name: "",
  description: "",
  venue: "",
  category: "",
  eventDate: "",
  ticketPrice: 25,
  totalSeats: 100,
};

export function AdminPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    const [statsResponse, eventsResponse] = await Promise.all([
      api.get("/admin/stats"),
      api.get("/events", { params: { limit: 100 } }),
    ]);
    setStats(statsResponse.data);
    setEvents(eventsResponse.data.items || eventsResponse.data);
  };

  useEffect(() => { void load().catch(() => setError("Could not load dashboard data")); }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      const payload = { ...form, eventDate: new Date(form.eventDate).toISOString() };
      if (editingId) await api.put(`/events/${editingId}`, payload);
      else await api.post("/events", payload);
      setMessage(editingId ? "Event updated." : "Event created.");
      setEditingId(null);
      setForm(emptyForm);
      await load();
    } catch (e: unknown) {
      setError((e as { response?: { data?: { error?: { message?: string } } } }).response?.data?.error?.message || "Operation failed");
    }
  };

  const edit = (event: EventItem) => {
    setEditingId(event.id);
    setForm({
      eventCode: event.eventCode,
      name: event.name,
      description: event.description,
      venue: event.venue,
      category: event.category,
      eventDate: new Date(event.eventDate).toISOString().slice(0, 16),
      ticketPrice: Number(event.ticketPrice),
      totalSeats: event.totalSeats,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const remove = async (event: EventItem) => {
    if (!window.confirm(`Delete ${event.name}?`)) return;
    try {
      await api.delete(`/events/${event.id}`);
      setMessage("Event deleted.");
      await load();
    } catch (e: unknown) {
      setError((e as { response?: { data?: { error?: { message?: string } } } }).response?.data?.error?.message || "Delete failed");
    }
  };

  const addSeats = async (event: EventItem) => {
    const seats = window.prompt("How many seats should be added?", "50");
    if (!seats) return;
    try {
      await api.post(`/events/${event.id}/add-seats`, { seats: Number(seats) });
      setMessage("Seats added.");
      await load();
    } catch (e: unknown) {
      setError((e as { response?: { data?: { error?: { message?: string } } } }).response?.data?.error?.message || "Could not add seats");
    }
  };

  const cards = [
    { label: "Events", value: stats?.totalEvents, icon: <CalendarPlus /> },
    { label: "Bookings", value: stats?.totalBookings, icon: <Ticket /> },
    { label: "Available seats", value: stats?.availableSeats, icon: <Users /> },
    { label: "Cancelled", value: stats?.cancelledBookings, icon: <Layers3 /> },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-black">Admin dashboard</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="text-violet-600">{card.icon}</div>
            <p className="mt-3 text-3xl font-black">{card.value ?? "-"}</p>
            <p className="mt-1 text-sm font-bold text-slate-500">{card.label}</p>
          </div>
        ))}
      </div>
      {message && <p className="mt-6 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-emerald-700">{message}</p>}
      {error && <p className="mt-6 rounded-lg border border-red-200 bg-red-50 p-3 text-red-700">{error}</p>}

      <div className="mt-8 grid gap-8 lg:grid-cols-[380px_1fr]">
        <form onSubmit={submit} className="h-fit rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-xl font-black">{editingId ? "Update event" : "Create event"}</h2>
          <div className="mt-5 space-y-3">
            {(["eventCode","name","description","venue","category"] as const).map((field) => (
              <label key={field} className="block text-sm font-bold text-slate-700">
                {field === "eventCode" ? "Event code" : field[0].toUpperCase() + field.slice(1)}
                {field === "description" ? (
                  <textarea value={form[field]} onChange={(e) => setForm({ ...form, [field]: e.target.value })} className="field mt-1 min-h-24" />
                ) : (
                  <input value={form[field]} onChange={(e) => setForm({ ...form, [field]: e.target.value })} className="field mt-1" />
                )}
              </label>
            ))}
            <label className="block text-sm font-bold text-slate-700">Event date
              <input type="datetime-local" value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} className="field mt-1" />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-sm font-bold text-slate-700">Price
                <input type="number" min="0" step="0.01" value={form.ticketPrice} onChange={(e) => setForm({ ...form, ticketPrice: Number(e.target.value) })} className="field mt-1" />
              </label>
              <label className="text-sm font-bold text-slate-700">Total seats
                <input type="number" min="1" step="1" value={form.totalSeats} onChange={(e) => setForm({ ...form, totalSeats: Number(e.target.value) })} className="field mt-1" />
              </label>
            </div>
          </div>
          <button className="mt-5 w-full rounded-lg bg-violet-600 py-3 font-bold text-white hover:bg-violet-700">{editingId ? "Save changes" : "Create event"}</button>
          {editingId && <button type="button" onClick={() => { setEditingId(null); setForm(emptyForm); }} className="mt-2 w-full rounded-lg border border-slate-200 py-2 text-sm font-bold">Cancel editing</button>}
        </form>

        <section>
          <h2 className="text-xl font-black">Events</h2>
          <div className="mt-4 space-y-3">
            {events.map((event) => (
              <article key={event.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-black">{event.name}</p>
                    <p className="mt-1 text-sm text-slate-500">{event.eventCode} · {event.availableSeats}/{event.totalSeats} seats</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => edit(event)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-bold">Edit</button>
                    <button onClick={() => addSeats(event)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-bold">Add seats</button>
                    <button onClick={() => remove(event)} className="rounded-lg border border-red-200 px-3 py-2 text-sm font-bold text-red-600">Delete</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
