// Tiket satu pesanan dalam dialog, dibuka dari urutan perjalanan.
"use client";

import type { Plan, PlanItem } from "@buywaee/contracts";
import { ItemTickets } from "@/components/trip/item-tickets";
import { Modal } from "@/components/ui/modal";

interface TicketPassModalProps {
  plan: Plan;
  item: PlanItem | null; // null berarti tertutup
  onClose: () => void;
}

export function TicketPassModal({ plan, item, onClose }: TicketPassModalProps) {
  return (
    <Modal open={item !== null} onClose={onClose} title="Tiket" className="sm:max-w-lg">
      {item ? <ItemTickets item={item} passengers={plan.passengers} /> : null}
    </Modal>
  );
}
