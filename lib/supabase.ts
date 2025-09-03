import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Missing Supabase configuration. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY")
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// أنواع البيانات
export interface Order {
  id: number
  customer_name: string
  customer_phone: string
  customer_address: string
  customer_notes?: string
  status: "جديد" | "قيد التجهيز" | "تم التوصيل" | "ملغي"
  product_name: string
  product_price: number
  created_at: string
  updated_at: string
}

// دوال مساعدة لإدارة الطلبات
export const orderService = {
  // إنشاء طلب جديد
  async createOrder(orderData: Omit<Order, "id" | "created_at" | "updated_at" | "product_name" | "product_price">) {
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(orderData),
    })
    if (!res.ok) throw new Error("Failed to create order")
    return (await res.json()) as Order
  },

  // جلب جميع الطلبات
  async getAllOrders() {
    const res = await fetch("/api/orders", { cache: "no-store" })
    if (!res.ok) throw new Error("Failed to load orders")
    return (await res.json()) as Order[]
  },

  // تحديث حالة الطلب
  async updateOrderStatus(orderId: number, status: Order["status"]) {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    })
    if (!res.ok) throw new Error("Failed to update order status")
    return (await res.json()) as Order
  },

  // حذف طلب
  async deleteOrder(orderId: number) {
    const res = await fetch(`/api/orders/${orderId}`, { method: "DELETE" })
    if (!res.ok) throw new Error("Failed to delete order")
  },
}
