import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { supabase } from "@/lib/supabase";
import {
  successResponse,
  errorResponse,
  handleSupabaseError,
  parseQueryParams,
} from "@/lib/api-helpers";
import {
  reservationCreateSchema,
  type ReservationCreateInput,
  type ReservationStatus,
} from "@/types/api.types";

// GET /api/reservations - Get all reservations
export async function GET(request: NextRequest) {
  try {
    const params = parseQueryParams(request);
    const status = params.get("status");
    const pickupPointId = params.get("pickup_point_id");
    const dropoffPointId = params.get("dropoff_point_id");
    const date = params.get("date"); // Filter by date (YYYY-MM-DD)
    const routeId = params.get("route_id"); // Filter by assigned route ID

    // Join with points to get pickup and dropoff point info
    let query = supabase
      .from("reservations")
      .select(
        `
        *,
        pickup_point:points!reservations_pickup_stop_id_fkey(*),
        dropoff_point:points!reservations_dropoff_stop_id_fkey(*)
      `,
      )
      .order("requested_pickup_time", { ascending: true });

    // Filter by status if provided
    if (status) {
      query = query.eq("status", status as ReservationStatus);
    }

    // Filter by pickup point if provided
    if (pickupPointId) {
      query = query.eq("pickup_stop_id", pickupPointId);
    }

    // Filter by dropoff point if provided
    if (dropoffPointId) {
      query = query.eq("dropoff_stop_id", dropoffPointId);
    }

    // Filter by assigned route if provided
    if (routeId) {
      query = query.eq("assigned_route_id", routeId);
    }

    // Filter by date if provided
    if (date) {
      const startOfDay = `${date}T00:00:00.000Z`;
      const endOfDay = `${date}T23:59:59.999Z`;
      query = query
        .gte("requested_pickup_time", startOfDay)
        .lte("requested_pickup_time", endOfDay);
    }

    const { data, error } = await query;

    if (error) {
      return handleSupabaseError(error);
    }

    return successResponse(data ?? []);
  } catch (error) {
    console.error("Error fetching reservations:", error);
    return errorResponse("Internal server error", 500);
  }
}

// POST /api/reservations - Create a new reservation
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Zod validation
    let validatedData: ReservationCreateInput;
    try {
      validatedData = reservationCreateSchema.parse(body);
    } catch (error) {
      if (error instanceof ZodError) {
        // Return detailed Zod validation errors
        return NextResponse.json(
          {
            success: false,
            error: "入力値が不正です",
            details: error.issues.map((err) => ({
              field: err.path.join(".") || "unknown",
              message: err.message,
            })),
          },
          { status: 400 },
        );
      }
      throw error;
    }

    // Business logic validation: Check stop existence and order
    if (!validatedData.pickup_stop_id) {
      return NextResponse.json(
        {
          success: false,
          error: "乗車地の停留所が指定されていません",
          details: [
            {
              field: "pickup_stop_id",
              message: "乗車地の停留所が指定されていません",
            },
          ],
        },
        { status: 400 },
      );
    }

    if (!validatedData.dropoff_stop_id) {
      return NextResponse.json(
        {
          success: false,
          error: "降車地の停留所が指定されていません",
          details: [
            {
              field: "dropoff_stop_id",
              message: "降車地の停留所が指定されていません",
            },
          ],
        },
        { status: 400 },
      );
    }

    const { data: pickupStop, error: pickupError } = await supabase
      .from("points")
      .select("id")
      .eq("id", validatedData.pickup_stop_id)
      .single();

    const { data: dropoffStop, error: dropoffError } = await supabase
      .from("points")
      .select("id")
      .eq("id", validatedData.dropoff_stop_id)
      .single();

    if (pickupError || !pickupStop) {
      return NextResponse.json(
        {
          success: false,
          error: "乗車地の停留所が見つかりません",
          details: [
            {
              field: "pickup_stop_id",
              message: "乗車地の停留所が見つかりません",
            },
          ],
        },
        { status: 400 },
      );
    }

    if (dropoffError || !dropoffStop) {
      return NextResponse.json(
        {
          success: false,
          error: "降車地の停留所が見つかりません",
          details: [
            {
              field: "dropoff_stop_id",
              message: "降車地の停留所が見つかりません",
            },
          ],
        },
        { status: 400 },
      );
    }

    // Insert into database
    const insertData = {
      ...validatedData,
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from("reservations")
      .insert(insertData)
      .select(
        `
        *,
        pickup_point:points!reservations_pickup_stop_id_fkey(*),
        dropoff_point:points!reservations_dropoff_stop_id_fkey(*)
      `,
      )
      .single();

    if (error) {
      return handleSupabaseError(error);
    }

    return successResponse(data, "予約が正常に作成されました", 201);
  } catch (error) {
    console.error("Error creating reservation:", error);
    return errorResponse("予約の送信に失敗しました", 500);
  }
}
