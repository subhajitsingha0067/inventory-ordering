import {
  pgTable,
  pgEnum,
  uuid,
  varchar,
  integer,
  boolean,
  timestamp,
  check,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { productCategories } from "./categories.js";


export const categoryEnum = pgEnum("product_category", productCategories);

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 100 }).notNull(),
  email: varchar("email", { length: 255 }).unique().notNull(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const products = pgTable("products", {
  id: uuid("id").primaryKey().defaultRandom(),
  sellerId: uuid("seller_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  category: categoryEnum("category").notNull(),
  name: varchar("name", { length: 150 }).notNull(),
  price: integer("price").notNull(),
  stock: integer("stock").notNull().default(0),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => [
  check("products_price_check", sql`${table.price} >= 0`),  //condition for price and stock above 0 when adding product otherwise it will show error
  check("products_stock_check", sql`${table.stock} >= 0`),
]);

export const orders = pgTable("orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "restrict" }).notNull(),
  total: integer("total").notNull(),
  status: varchar("status", { length: 30 }).notNull().default("created"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => [
  check("orders_total_check", sql`${table.total} >= 0`),
]);

export const orderItems = pgTable("order_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  productId: uuid("product_id").references(() => products.id, { onDelete: "restrict" }).notNull(),
  quantity: integer("quantity").notNull(),
  unitPrice: integer("unit_price").notNull(),
}, (table) => [
  check("order_items_quantity_check", sql`${table.quantity} > 0`),
  check("order_items_unit_price_check", sql`${table.unitPrice} >= 0`),
]);
