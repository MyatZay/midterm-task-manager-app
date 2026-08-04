import { useMemo, useState } from "react";
import {
  Cable,
  Headphones,
  Laptop,
  Mouse,
  PackageCheck,
  Settings,
  ShoppingCart,
  TabletSmartphone,
} from "lucide-react";
import { products as initialProducts, categories } from "./assets/data";
import "./App.css";

const numberFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function formatMoney(value) {
  return `฿${numberFormatter.format(value)}`;
}

function getDiscountedPrice(product) {
  return product.sellPrice * (1 - product.discount / 100);
}

function CategoryIcon({ category }) {
  const iconProps = { size: 20, strokeWidth: 2, "aria-hidden": true };

  switch (category?.icon) {
    case "mouse":
      return <Mouse {...iconProps} />;
    case "laptop":
      return <Laptop {...iconProps} />;
    case "tablet-smartphone":
      return <TabletSmartphone {...iconProps} />;
    case "headphones":
      return <Headphones {...iconProps} />;
    case "cable":
      return <Cable {...iconProps} />;
    default:
      return <Settings {...iconProps} />;
  }
}

export default function App() {
  const [products, setProducts] = useState(initialProducts);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedProductId, setSelectedProductId] = useState("");
  const [amount, setAmount] = useState("0");
  const [purchaseList, setPurchaseList] = useState([]);
  const [feedback, setFeedback] = useState(null);

  const filteredProducts = useMemo(() => {
    if (selectedCategory === "all") return products;
    return products.filter(
      (product) => product.category === Number(selectedCategory),
    );
  }, [products, selectedCategory]);

  const selectedProduct = products.find(
    (product) => product.id === Number(selectedProductId),
  );

  const grandTotal = purchaseList.reduce(
    (total, item) => total + getDiscountedPrice(item) * item.quantity,
    0,
  );

  const handleCategoryChange = (event) => {
    setSelectedCategory(event.target.value);
    setSelectedProductId("");
    setAmount("0");
    setFeedback(null);
  };

  const handleProductChange = (event) => {
    setSelectedProductId(event.target.value);
    setAmount("0");
    setFeedback(null);
  };

  const handleAmountChange = (event) => {
    setAmount(event.target.value);
    setFeedback(null);
  };

  const handleAddItem = () => {
    const purchaseAmount = Number(amount);

    if (!selectedProduct) {
      setFeedback({ type: "error", message: "Please select a product first." });
      return;
    }

    if (!Number.isInteger(purchaseAmount) || purchaseAmount <= 0) {
      setFeedback({
        type: "error",
        message: "Please enter a positive whole-number amount.",
      });
      return;
    }

    if (purchaseAmount > selectedProduct.inventory) {
      setFeedback({
        type: "error",
        message: `Not enough inventory. Only ${selectedProduct.inventory} remaining.`,
      });
      return;
    }

    setPurchaseList((currentList) => {
      const existingItem = currentList.find(
        (item) => item.id === selectedProduct.id,
      );

      if (existingItem) {
        return currentList.map((item) =>
          item.id === selectedProduct.id
            ? { ...item, quantity: item.quantity + purchaseAmount }
            : item,
        );
      }

      return [...currentList, { ...selectedProduct, quantity: purchaseAmount }];
    });

    setProducts((currentProducts) =>
      currentProducts.map((product) =>
        product.id === selectedProduct.id
          ? { ...product, inventory: product.inventory - purchaseAmount }
          : product,
      ),
    );

    setAmount("0");
    setFeedback({
      type: "success",
      message: `${purchaseAmount} × ${selectedProduct.title} added to the purchase list.`,
    });
  };

  const addButtonDisabled =
    !selectedProductId || amount === "" || Number(amount) <= 0;

  return (
    <main className="app-shell">
      <section className="pos-panel" aria-labelledby="page-title">
        <header className="panel-header">
          <div className="brand-icon" aria-hidden="true">
            <ShoppingCart size={25} />
          </div>
          <div>
            <p className="eyebrow">Point of Sale</p>
            <h1 id="page-title">Purchase Manager</h1>
            <p className="header-copy">
              Select products, review discounts, and build a purchase order.
            </p>
          </div>
        </header>

        <div className="selection-grid">
          <label className="field-group">
            <span>Select Category</span>
            <select value={selectedCategory} onChange={handleCategoryChange}>
              <option value="all">All</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.title}
                </option>
              ))}
            </select>
          </label>

          <label className="field-group field-product">
            <span>Select Product</span>
            <select value={selectedProductId} onChange={handleProductChange}>
              <option value="">Please Select An Item</option>
              {filteredProducts.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.title}
                </option>
              ))}
            </select>
          </label>

          <label className="field-group field-amount">
            <span>Amount</span>
            <input
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              value={amount}
              onChange={handleAmountChange}
              disabled={!selectedProductId}
            />
          </label>

          <button
            className="add-button"
            type="button"
            onClick={handleAddItem}
            disabled={addButtonDisabled}
          >
            Add Item
          </button>
        </div>

        <div className="selection-meta" aria-live="polite">
          {selectedProduct ? (
            <span>
              {selectedProduct.inventory} in stock · {selectedProduct.discount}%
              discount · {formatMoney(getDiscountedPrice(selectedProduct))} each
            </span>
          ) : (
            <span>Choose a product to enable the amount field.</span>
          )}
        </div>

        <div
          className={`feedback ${feedback ? `feedback-${feedback.type}` : ""}`}
          role={feedback?.type === "error" ? "alert" : "status"}
          aria-live="polite"
        >
          {feedback?.message ?? "\u00a0"}
        </div>

        <div className="table-heading">
          <div>
            <p className="eyebrow">Current order</p>
            <h2>Purchase list</h2>
          </div>
          <span className="item-count">
            {purchaseList.reduce((total, item) => total + item.quantity, 0)} items
          </span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">#</th>
                <th scope="col">ID</th>
                <th scope="col">Item</th>
                <th scope="col">Category</th>
                <th scope="col" className="number-cell">Price</th>
                <th scope="col" className="number-cell">Discount</th>
                <th scope="col" className="number-cell">Amount</th>
                <th scope="col" className="number-cell">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {purchaseList.length === 0 ? (
                <tr>
                  <td className="empty-state" colSpan="8">
                    <PackageCheck size={30} aria-hidden="true" />
                    <span>Your purchased products will appear here.</span>
                  </td>
                </tr>
              ) : (
                purchaseList.map((item, index) => {
                  const category = categories.find(
                    (entry) => entry.id === item.category,
                  );
                  const subtotal = getDiscountedPrice(item) * item.quantity;

                  return (
                    <tr key={item.id}>
                      <td>{index + 1}</td>
                      <td>{item.id}</td>
                      <td className="item-title">{item.title}</td>
                      <td>
                        <span className="category-cell">
                          <span className="category-icon">
                            <CategoryIcon category={category} />
                          </span>
                          <span>{category?.title}</span>
                        </span>
                      </td>
                      <td className="number-cell">
                        {formatMoney(item.sellPrice)}
                      </td>
                      <td className="number-cell">{item.discount}%</td>
                      <td className="number-cell">{item.quantity}</td>
                      <td className="number-cell subtotal">
                        {formatMoney(subtotal)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <footer className="total-row">
          <div>
            <span>Grand total</span>
            <small>Discounts included</small>
          </div>
          <strong>{formatMoney(grandTotal)}</strong>
        </footer>
      </section>
    </main>
  );
}
