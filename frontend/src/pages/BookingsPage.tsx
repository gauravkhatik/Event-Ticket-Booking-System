import { CalendarDays, MapPin, Ticket } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../services/api";
import type { Booking } from "../types";

export function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/bookings/me");
      setBookings(data);
    } catch {
      setError("Could not load your bookings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const cancel = async (booking: Booking) => {
    if (!window.confirm("Cancel this booking and restore the tickets?")) return;
    try {
      await api.post(`/bookings/${booking.id}/cancel`);
      await load();
    } catch (e: unknown) {
      setError((e as { response?: { data?: { error?: { message?: string } } } }).response?.data?.error?.message || "Cancellation failed");
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-black">My bookings</h1>
      {loading && <p className="mt-8 text-slate-500">Loading bookings...</p>}
      {error && <p className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">{error}</p>}
      {!loading && bookings.length === 0 && <p className="mt-8 rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">You have no bookings yet.</p>}
      <div className="mt-6 space-y-4">
        {bookings.map((booking) => {
          const date = new Date(booking.event.eventDate);
          const cancelled = booking.status === "CANCELLED";
          const eligible = !cancelled && date > new Date();
          return (
            <article key={booking.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-black">{booking.event.name}</h2>
                    <span className={`rounded-full px-2 py-1 text-xs font-bold ${cancelled ? "bg-slate-100 text-slate-600" : "bg-emerald-100 text-emerald-700"}`}>{booking.status}</span>
                  </div>
                  <p className="mt-3 flex items-center gap-2 text-sm text-slate-600"><CalendarDays size={15} />{date.toLocaleString()}</p>
                  <p className="mt-2 flex items-center gap-2 text-sm text-slate-600"><MapPin size={15} />{booking.event.venue}</p>
                </div>
                <div className="sm:text-right">
                  <p className="flex items-center gap-2 font-black sm:justify-end"><Ticket size={17} />{booking.tickets} ticket(s)</p>
                  <p className="mt-1 text-slate-600">${Number(booking.totalPrice).toFixed(2)} total</p>
                  {eligible && <button onClick={() => cancel(booking)} className="mt-3 rounded-lg border border-red-200 px-3 py-2 text-sm font-bold text-red-600 hover:bg-red-50">Cancel booking</button>}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
