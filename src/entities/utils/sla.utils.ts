import { Ticket } from "@/src/entities/models/ticket";
import { SLAStatus } from "@/src/entities/enums";

export function calculateSLAStatus(ticket: Ticket): SLAStatus {
  const now = Date.now();
  if (!ticket.slaExpiry || ticket.slaExpiry.getTime() > now) {
    return SLAStatus.Normal;
  }

  const timeToExpiry = ticket.slaExpiry.getTime() - now;
  const hoursToExpiry = timeToExpiry / (1000 * 60 * 60);

  if (timeToExpiry <= 0) {
    return SLAStatus.Breach;
  }

  if (hoursToExpiry <= 2) {
    return SLAStatus.Warning;
  }

  return SLAStatus.Normal;
}
