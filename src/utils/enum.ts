export enum UserVerification {
  User_Verified = "user_verified",
  Admin_Verified = "admin_verified",
  NotVerified = "not_verified",
}

export enum OrderStatus {
  Pending = "pending",
  Confirmed = "confirmed",
  Processing = "processing",
  OutOfDeliver = "out_of_deliver",
  Delivered = "delivered",
  Returned = "returned",
  Failed = "failed",
  Canceled = "canceled",
}


export enum DeliverStatus {
  Pendding = "pendding",
  Deliver = "deliver",
}

export enum PaymentStatus {
  NotPaid = "not_paid",
  paid = "paid",
  Failed = "failed",
}

export enum PAYMENT_STATUS {
  pendding = "not_paid",
  paid = "paid",
  failed = "failed"
}

export enum Product_type {
  Diamond = "diamond",
  Jewelry = "jewelry",
  LooseDiamond = "loose_diamond"
}

export enum UserListType {
  Approved = "approved",
  Pending = "pending",
}

export enum UserType {
  Admin = "admin",
  Customer = "customer_user",
}