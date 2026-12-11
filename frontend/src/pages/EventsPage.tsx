import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { EventCard } from "../components/EventCard";
import { api } from "../services/api";
import type { EventItem } from "../types";

export function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const response = search || category
          ? await api.get("/events/search", { params: { name: search || undefined, category: category || undefined } })
          : await api.get("/events", { params: { limit: 12 } });
        setEvents(response.data.items || response.data);
      } catch {
        setError("Could not load events. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    const timeout = window.setTimeout(load, 250);
    return () => window.clearTimeout(timeout);
  }, [search, category]);

  const categories = ["Music", "Conference", "Sports", "Arts"];
  return (
    <>
      <section className="bg-slate-950 px-4 py-16 text-white sm:px-6 sm:py-20">
        <div className="mx-auto max-w-7xl">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.3em] text-violet-300">Live experiences</p>
          <h1 className="max-w-3xl text-4xl font-black tracking-tight sm:text-6xl">Find your next unforgettable event.</h1>
          <div className="mt-8 flex max-w-2xl items-center rounded-xl bg-white p-2 shadow-2xl">
            <Search className="ml-3 text-slate-400" size={20} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search events, artists, or shows"
              className="min-w-0 flex-1 px-4 py-3 text-slate-950 outline-none"
              aria-label="Search events"
            />
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setCategory("")} className={`rounded-full px-4 py-2 text-sm font-bold ${!category ? "bg-violet-600 text-white" : "border border-slate-200 bg-white"}`}>All</button>
          {categories.map((item) => (
            <button key={item} onClick={() => setCategory(item)} className={`rounded-full px-4 py-2 text-sm font-bold ${category === item ? "bg-violet-600 text-white" : "border border-slate-200 bg-white"}`}>{item}</button>
          ))}
        </div>
        <h2 className="mt-8 text-2xl font-black">Upcoming events</h2>
        {loading && <p className="mt-8 text-slate-500">Loading events...</p>}
        {error && <p className="mt-8 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">{error}</p>}
        {!loading && !error && events.length === 0 && <p className="mt-8 rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">No upcoming events match your search.</p>}
        <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event, index) => <EventCard key={event.id} event={event} index={index} />)}
        </div>
      </section>
    </>
  );
}
