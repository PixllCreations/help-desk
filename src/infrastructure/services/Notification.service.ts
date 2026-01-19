import { injectable } from "tsyringe";

@injectable()
export class NotificationService {
  async sendNotification(userId: string, message: string): Promise<void> {
    // TODO: Implement actual notification logic
    console.log(`Sending notification to user ${userId}: ${message}`);
  }

  async sendBulkNotification(userIds: string[], message: string): Promise<void> {
    // TODO: Implement bulk notification logic
    console.log(`Sending bulk notification to users ${userIds.join(", ")}: ${message}`);
  }
}
