// Semua tiket satu pesanan: satu lembar per orang, atau satu lembar untuk sekamar hotel.
import type { Plan, PlanItem } from "@buywaee/contracts";
import { TicketCard } from "@/components/trip/ticket-card";
import { ticketHolders } from "@/lib/ticket-holders";
import { cn } from "@/lib/utils";

interface ItemTicketsProps {
  item: PlanItem;
  passengers: Plan["passengers"];
  className?: string;
}

export function ItemTickets({ item, passengers, className }: ItemTicketsProps) {
  const tickets = ticketHolders(item.type, passengers);
  return (
    <ul className={cn("grid gap-4", className)}>
      {tickets.map((holders, index) => (
        <li key={index} className="break-inside-avoid">
          <TicketCard
            item={item}
            holders={holders}
            position={tickets.length > 1 ? `${index + 1} dari ${tickets.length}` : undefined}
          />
        </li>
      ))}
    </ul>
  );
}
