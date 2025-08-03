// Basic storage interface for magnetic stripe data
import { randomUUID } from "crypto";

// Simple storage interface for the magnetic stripe application
export interface IStorage {
  // Currently no backend storage needed for this audio generation app
  // All processing happens on the client side
}

export class MemStorage implements IStorage {
  constructor() {
    // Minimal storage implementation
  }
}

export const storage = new MemStorage();
