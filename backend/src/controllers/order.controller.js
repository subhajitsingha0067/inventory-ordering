import { eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { orderItems, orders, products } from "../models/schema.js";
import { ApiError } from "../utils/api-error.js";
import { ApiResponse } from "../utils/api-response.js";

export const createOrder = async (req, res) => {
  const { productId, quantity } = req.body;
  const { id: userId } = req.user;

  const order = await db.transaction(async (tx) => {

    const [product] = await tx.select()
      .from(products)
      .where(eq(products.id, productId))
      .for("update")
      .limit(1);

    if (!product) throw new ApiError(404, "Product not found");
    if (!product.active) throw new ApiError(400, "This product is no longer available");
    if (product.stock < quantity) throw new ApiError(400, `Not enough stock for ${product.name}`);

    const unitPrice = product.price;
    const total = unitPrice * quantity;

    const [newOrder] = await tx.insert(orders)
      .values({ userId, total })
      .returning();

    const [item] = await tx.insert(orderItems)
      .values({
        orderId: newOrder.id,
        productId,
        quantity,
        unitPrice,
      })
      .returning();

    await tx.update(products)
      .set({ stock: product.stock - quantity, updatedAt: new Date() })
      .where(eq(products.id, productId));

    return { ...newOrder, item };  
    //
  // {
  // "id": 101,
  // "userId": 5,
  // "total": 2000,
  // "items": [
  //   {
  //     "productId": 10,                 newOrder is the first ,item is the further objectation
  //     "quantity": 2
  //   },
  //   {
  //     "productId": 20,
  //     "quantity": 1
  //   }
  // ]
//}
  
 
  });
 
  return res.status(201).json(new ApiResponse(201, order, "Order created successfully"));
};

export const getOrderById = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  const [order] = await db.select()
    .from(orders)
    .where(eq(orders.id, id))
    .limit(1);

  if (!order) throw new ApiError(404, "Order not found");
  if (order.userId !== userId) throw new ApiError(403, "You cannot view this order");

  const [item] = await db.select({
    id: orderItems.id,
    productId: orderItems.productId,
    productName: products.name,
    quantity: orderItems.quantity,
    unitPrice: orderItems.unitPrice,
  })
    .from(orderItems)
    .innerJoin(products, eq(orderItems.productId, products.id))
    .where(eq(orderItems.orderId, order.id))
    .limit(1);

  return res.status(200).json(new ApiResponse(200, { ...order, item }, "Order fetched successfully"));
};




export const getOrders = async (req, res) => {
  const { id: userId } = req.user;

  const userOrders = await db.select()
    .from(orders)
    .where(eq(orders.userId, userId));

  return res.status(200).json(
    new ApiResponse(200, userOrders, "Orders fetched successfully")
  );
};