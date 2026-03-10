import { z } from "zod";

// Phone number validation for Japanese phone numbers
// Supports both formats:
// - 090-0000-0000 (with hyphens)
// - 09012345678 (without hyphens)
const PHONE_REGEX = /^(0\d{1,4}-?\d{1,4}-?\d{4}|0\d{9,11})$/;

export const reservationCreateSchema = z
  .object({
    passenger_name: z
      .string()
      .trim()
      .min(1, "お名前を入力してください")
      .max(100, "お名前は100文字以内です"),
    passenger_phone: z
      .string()
      .trim()
      .min(10, "電話番号は10文字以上です")
      .max(13, "電話番号は13文字以内です")
      .regex(
        PHONE_REGEX,
        "有効な電話番号を入力してください（例：090-0000-0000）",
      ),
    passenger_count: z
      .number()
      .int("乗車人数は整数である必要があります")
      .min(1, "乗車人数は1名以上です")
      .max(20, "乗車人数は20名以下です"),
    pickup_stop_id: z.number().int().positive("乗車地を選択してください"),
    dropoff_stop_id: z.number().int().positive("降車地を選択してください"),
    requested_pickup_time: z.string().datetime("有効な日時を選択してください"),
    assigned_route_id: z.number().int().positive().nullable().optional(),
    notes: z.string().max(500, "備考は500文字以内です").nullable().optional(),
    status: z.enum(["pending", "confirmed", "cancelled"]).default("pending"),
  })
  .strict() // Disallow additional fields
  .superRefine((data, ctx) => {
    // Validate that pickup and dropoff stops are different
    if (data.pickup_stop_id === data.dropoff_stop_id) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["dropoff_stop_id"],
        message: "乗車地と降車地は異なる地点を選択してください",
      });
    }

    // Validate that requested pickup time is at least 30 minutes in the future
    const requestedTime = new Date(data.requested_pickup_time);
    const now = new Date();
    const thirtyMinutesFromNow = new Date(now.getTime() + 30 * 60000);
    if (requestedTime < thirtyMinutesFromNow) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["requested_pickup_time"],
        message: "希望乗車時刻は30分以上先の時間を選択してください",
      });
    }
  });

// Type inference from schema
export type ReservationCreateInput = z.infer<typeof reservationCreateSchema>;

// Business logic validation interface
// Stop order and existence checks are performed against database query results
export interface StopInfo {
  id: number;
  order: number;
}

// Validates business logic rules that cannot be checked by schema alone
// (e.g., stop order, existence of stops in the route)
export const validateReservationLogic = (
  pickupStop: StopInfo | null,
  dropoffStop: StopInfo | null,
): string | null => {
  if (!pickupStop) {
    return "乗車地の停留所が見つかりません";
  }

  if (!dropoffStop) {
    return "降車地の停留所が見つかりません";
  }

  if (pickupStop.order >= dropoffStop.order) {
    return "降車地は乗車地より後の停留所を選択してください";
  }

  return null;
};
