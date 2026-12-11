import { CalendarDays, MapPin, Minus, Plus, Ticket, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import type { EventItem } from "../types";

export function EventDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState<EventItem | null>(null);
  const [tickets, setTickets] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    api.get(`/events/${id}`)
      .then(({ data }) => setEvent(data))
      .catch(() => setError("Event not found"))
      .finally(() => setLoading(false));
  }, [id]);

  const book = async () => {
    if (!user) return navigate("/login");
    if (!window.confirm(`Confirm booking ${tickets} ticket(s)?`)) return;
    setError("");
    setSuccess("");
    try {
      await api.post(`/events/${id}/book`, { tickets });
      setSuccess("Your tickets are booked!");
      const { data } = await api.get(`/events/${id}`);
      setEvent(data);
    } catch (e: unknown) {
      setError((e as { response?: { data?: { error?: { message?: string } } } }).response?.data?.error?.message || "Booking failed");
    }
  };

  if (loading) return <p className="p-10 text-center text-slate-500">Loading event...</p>;
  if (!event) return <p className="p-10 text-center text-red-600">{error}</p>;
  const date = new Date(event.eventDate);
  const price = Number(event.ticketPrice);
  const maxTickets = Math.max(1, Math.min(10, event.availableSeats));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="overflow-hidden rounded-3xl bg-slate-950 text-white">
        <div className="bg-gradient-to-br from-violet-600 via-indigo-800 to-slate-950 px-6 py-16 sm:px-12">
          <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-wider">{event.category}</span>
          <h1 className="mt-5 max-w-3xl text-4xl font-black sm:text-6xl">{event.name}</h1>
        </div>
      </div>
      <div className="grid gap-8 py-8 lg:grid-cols-[1fr_340px]">
        <section>
          <h2 className="text-2xl font-black">About this event</h2>
          <p className="mt-4 leading-7 text-slate-600">{event.description}</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Info icon={<CalendarDays />} label="Date" value={date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })} />
            <Info icon={<MapPin />} label="Venue" value={event.venue} />
            <Info icon={<Users />} label="Availability" value={`${event.availableSeats} seats`} />
          </div>
        </section>
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-lg">
          <p className="text-sm font-bold text-slate-500">Ticket price</p>
          <p className="mt-1 text-3xl font-black">${price.toFixed(2)}</p>
          {success && <p className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">{success}</p>}
          {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p>}
          <div className="mt-5 flex items-center justify-between rounded-xl border border-slate-200 p-2">
            <button aria-label="Decrease tickets" onClick={() => setTickets((value) => Math.max(1, value - 1))} className="grid h-10 w-10 place-items-center rounded-lg hover:bg-slate-100"><Minus size={18} /></button>
            <span className="font-black">{tickets}</span>
            <button aria-label="Increase tickets" onClick={() => setTickets((value) => Math.min(maxTickets, value + 1))} className="grid h-10 w-10 place-items-center rounded-lg hover:bg-slate-100"><Plus size={18} /></button>
          </div>
          <button onClick={book} disabled={event.availableSeats < 1} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-3 font-bold text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50">
            <Ticket size={18} /> Book now
          </button>
        </aside>
      </div>
    </div>
  );
}

function Info({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="text-violet-600">{icon}</div>
      <p className="mt-3 text-xs font-bold uppercase text-slate-400">{label}</p>
      <p className="mt-1 font-bold text-slate-800">{value}</p>
    </div>
  );
}
