import { and, eq, asc } from "drizzle-orm";
import { db } from "../db/index.js";
import { products, users } from "../models/schema.js";
import { ApiError } from "../utils/api-error.js";
import { ApiResponse } from "../utils/api-response.js";

export const addProduct = async (req, res) => {
  const { name, price, stock, category } = req.body;
  const { id: sellerId } = req.user;

  const [newProduct] = await db.insert(products)
    .values({
      sellerId,
      name,
      price,
      stock,
      category,
    })
    .returning();

  return res.status(201).json(new ApiResponse(201, newProduct, "Product created successfully"));
};

export const getProducts = async (req, res) => {
  
  const rows = await db.select({
    id: products.id,
    category: products.category,
    sellerId: products.sellerId,
    sellerName: users.name,
    name: products.name,
    price: products.price,
    stock: products.stock,
    active: products.active,
    createdAt: products.createdAt,
    updatedAt: products.updatedAt,
  }).from(products)
    .innerJoin(users, eq(products.sellerId, users.id))
    .where(eq(products.active, true))
    .orderBy(asc(products.id));
  return res.status(200).json(new ApiResponse(200, rows, "Products fetched successfully"));
};

export const getProductById = async (req, res) => {

  const { id } = req.params;
  
  const [product] = await db.select({
    id: products.id,
    category: products.category,
    sellerId: products.sellerId,
    sellerName: users.name,
    name: products.name,
    price: products.price,
    stock: products.stock,
    active: products.active,
    createdAt: products.createdAt,
    updatedAt: products.updatedAt,
  }).from(products)
    .innerJoin(users, eq(products.sellerId, users.id))
    .where(and(eq(products.id, id), eq(products.active, true))).limit(1);
  if (!product) throw new ApiError(404, "Product not found");
  return res.status(200).json(new ApiResponse(200, product, "Product fetched successfully"));
};

export const updateProduct = async (req, res) => {
  const { id } = req.params;
  const { name, price, stock, category } = req.body;

  const [existingProduct] = await db.select()
    .from(products)
    .where(and(eq(products.id, id), eq(products.active, true)))
    .limit(1);

  if (!existingProduct) throw new ApiError(404, "Product not found");
  if (existingProduct.sellerId !== req.user.id) {
    throw new ApiError(403, "You can only update your own products");
  }
  if (name === undefined && price === undefined && stock === undefined && category === undefined) {
    throw new ApiError(400, "Provide at least one field to update");
  }

  const [updatedProduct] = await db.update(products)
    .set({
      name: name ?? existingProduct.name,
      price: price ?? existingProduct.price,
      stock: stock ?? existingProduct.stock,
      category: category ?? existingProduct.category,
      updatedAt: new Date(),
    })
    .where(eq(products.id, id))
    .returning();

  return res.status(200).json(new ApiResponse(200, updatedProduct, "Product updated successfully"));
};

export const deleteProduct = async (req, res) => {
  const { id } = req.params;

  const [existingProduct] = await db.select({
    sellerId: products.sellerId,
    active: products.active,
  })
    .from(products)
    .where(eq(products.id, id))
    .limit(1);
    
  if (!existingProduct) throw new ApiError(404, "Product not found");
  if (existingProduct.sellerId !== req.user.id) {
    throw new ApiError(403, "You can only delete your own products");
  }

  const [deletedProduct] = await db.update(products)
    .set({ active: false, updatedAt: new Date() })
    .where(eq(products.id, id))
    .returning({ id: products.id, active: products.active });
  return res.status(200).json(new ApiResponse(200, deletedProduct, "Product deactivated successfully"));
};
