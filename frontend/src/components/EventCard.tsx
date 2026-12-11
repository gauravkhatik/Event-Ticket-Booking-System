import { CalendarDays, MapPin, Users } from "lucide-react";
import { Link } from "react-router-dom";
import type { EventItem } from "../types";

const gradients = [
  "from-violet-600 to-indigo-950",
  "from-orange-500 to-rose-700",
  "from-cyan-500 to-blue-800",
  "from-emerald-500 to-teal-900",
];

export function EventCard({ event, index = 0 }: { event: EventItem; index?: number }) {
  const date = new Date(event.eventDate);
  const price = Number(event.ticketPrice);
  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
      <div className={`relative h-44 bg-gradient-to-br ${gradients[index % gradients.length]} p-5`}>
        <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white backdrop-blur">
          {event.category}
        </span>
        <div className="absolute bottom-5 left-5 text-white">
          <p className="text-xs font-bold uppercase tracking-widest opacity-75">
            {date.toLocaleDateString(undefined, { month: "short" })}
          </p>
          <p className="text-4xl font-black">{date.getDate()}</p>
        </div>
      </div>
      <div className="p-5">
        <h3 className="line-clamp-1 text-lg font-bold text-slate-950">{event.name}</h3>
        <div className="mt-3 space-y-2 text-sm text-slate-600">
          <p className="flex items-center gap-2"><CalendarDays size={15} />{date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}</p>
          <p className="flex items-center gap-2"><MapPin size={15} />{event.venue}</p>
          <p className="flex items-center gap-2"><Users size={15} />{event.availableSeats} seats available</p>
        </div>
        <div className="mt-5 flex items-center justify-between">
          <p className="text-lg font-black text-slate-950">${price.toFixed(2)}</p>
          <Link to={`/events/${event.id}`} className="rounded-lg bg-slate-950 px-4 py-2 text-sm font-bold text-white hover:bg-violet-700">
            View event
          </Link>
        </div>
      </div>
    </article>
  );
}
