export type CapacitySize = "Small" | "Medium" | "Large"

/** Small up to 50 people, Medium 51–150, Large 151 or more. */
export function capacitySize(capacity: number): CapacitySize {
  return capacity <= 50 ? "Small" : capacity <= 150 ? "Medium" : "Large"
}

/** "Large, about 250 people" */
export const describeCapacity = (capacity: number) => `${capacitySize(capacity)}, about ${capacity} people`
