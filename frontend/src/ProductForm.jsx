const CATEGORIES = ["cloth", "stationery", "food"];

function ProductForm({ product, onSave, onCancel }) {
  async function handleSubmit(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const saved = await onSave({
      name: form.get("name"),
      price: Number(form.get("price")),
      stock: Number(form.get("stock")),
      category: form.get("category"),
    });
    if (saved && !product) formElement.reset();
  }

  return (
    <form className="product-form" onSubmit={handleSubmit}>
      <label>Product name<input name="name" defaultValue={product?.name || ""} placeholder="Product name" required /></label>
      <label>Price<input name="price" type="number" min="0" step="1" defaultValue={product?.price ?? ""} required /></label>
      <label>Stock<input name="stock" type="number" min="0" step="1" defaultValue={product?.stock ?? ""} required /></label>
      <label>Category<select name="category" defaultValue={product?.category || ""} required>
        <option value="" disabled>Choose a category</option>
        {CATEGORIES.map((category) => <option key={category} value={category}>{category[0].toUpperCase() + category.slice(1)}</option>)}
      </select></label>
      <div className="form-actions">
        <button className="button button-primary" type="submit">{product ? "Save changes" : "Add product"}</button>
        {onCancel && <button className="button button-secondary" type="button" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}

export default ProductForm;
