import { data, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";

function Dokonbir() {
  /* ===================== STATE ===================== */
  const [items, setItems] = useState([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [qty, setQty] = useState("");
  const [customer, setCustomer] = useState("");
  const [products, setProducts] = useState([]);
  const [isonend, setonEnd] = useState(false);
  const [printerData, setPrinterData] = useState(null);

  const [product, setProduct] = useState({
    name: "",
    category: "",
    price: "",
    unit: "",
    description: "",
  });

  // 🔹 Input error state
  const [nameError, setNameError] = useState(false);
  const [priceError, setPriceError] = useState(false);
  const [qtyError, setQtyError] = useState(false);

  /* ===================== GET PRODUCTS ===================== */
  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/api/products/")
      .then((res) => {
        setProducts(res.data.results);
        console.log("GET products", res.data.results);
      })
      .catch((err) => console.log("Xato:", err));
  }, []);

  /* ===================== LOAD CART FROM localStorage ===================== */
  useEffect(() => {
    const savedItems = JSON.parse(localStorage.getItem("cart")) || [];
    setItems(savedItems);
  }, []);

  /* ===================== ADD ITEM TO CART ===================== */
  const addItem = () => {
    // Error holatlarni reset qilamiz
    setNameError(false);
    setPriceError(false);
    setQtyError(false);

    let hasError = false;
    if (!name) {
      setNameError(true);
      hasError = true;
    }
    if (!price) {
      setPriceError(true);
      hasError = true;
    }
    if (!qty) {
      setQtyError(true);
      hasError = true;
    }

    if (hasError) return;

    const selectedProduct = products.find((p) => p.id === Number(name));
    if (!selectedProduct) {
      console.error("Product topilmadi! ID:", name);
      return;
    }

    const newItem = {
      product: selectedProduct.id,
      product_name: selectedProduct.name,
      price: Number(price),
      quantity: Number(qty),
    };

    setItems((prev) => {
      const updated = [...prev, newItem];
      localStorage.setItem("cart", JSON.stringify(updated));
      return updated;
    });

    setName("");
    setPrice("");
    setQty(0);
  };

  async function printReceipt(Pdata) {
    console.log("Chek chiqarilmoqda...");
    // const LocalPrinter = (() => {
    const PRINT_URL = "http://127.0.0.1:5000/print";
    let isPrinting = false;
    console.log(isPrinting);

    if (isPrinting) {
      console.warn("⛔️ Print jarayoni ketmoqda, qayta bosilmadi");
      return { success: false, message: "Printing in progress" };
    }
    // console.log("printerDataJson - ", printerDataJson);
    isPrinting = true;
    console.log("Pdata - ", Pdata);
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);

      const response = await fetch(PRINT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // body: JSON.stringify(printerData),
        body: JSON.stringify(Pdata),
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (!response.ok) {
        throw new Error("Printer service javob bermadi");
      }

      const result = await response.json();

      if (result.status !== "success") {
        throw new Error(result.message || "Print error");
      }

      console.log("✅ Chek muvaffaqiyatli chiqarildi");
      return { success: true };
    } catch (err) {
      console.error("❌ Print xatosi:", err.message);
      alert(
        "Printer bilan bog‘lanib bo‘lmadi.\n" +
          "Iltimos printer yoqilganini tekshiring."
      );
      return { success: false, message: err.message };
    } finally {
      isPrinting = false;
    }
  }

  /* ===================== FINISH SALE ===================== */
  const finishSale = async () => {
    if (items.length === 0) {
      return;
    }

    try {
      const printerDataObj = {
        customerNumber: customer || "",
        date: new Date().toISOString(),
        lines: items.map((item, i) => ({
          no: i + 1,
          product: item.product,
          product_name: item.product_name,
          price: Number(item.price),
          quantity: Number(item.quantity),
          total: Number(item.price) * Number(item.quantity),
        })),
      };

      printerDataObj.grandTotal = printerDataObj.lines.reduce(
        (sum, l) => sum + l.total,
        0
      );

      const isPrint = window.confirm(
        "🧾 Chek chiqarilsinmi?\n\nSavdoni yakunlab chek chop etilsinmi?"
      );

      if (isPrint) {
        printReceipt(printerDataObj);
        setPrinterData(printerDataObj);
      }
      printerDataObj.grandTotal = printerDataObj.lines.reduce(
        (sum, l) => sum + l.total,
        0
      );

      // const printerDataJson = JSON.stringify(printerDataObj);
      setPrinterData(printerDataObj);
      // console.log("printerData - ", printerDataJson);

      for (const item of items) {
        await axios.post("http://127.0.0.1:8000/api/sales/", {
          product: item.product,
          price: item.price,
          quantity: item.quantity,
          customer: customer || "",
        });
      }
    } catch (err) {}
    localStorage.clear();
    setItems([]);
    setCustomer("");

    //     const isCheck = window.confirm(
    //       "🧾 Chek chiqarilsinmi?\n\nSavdoni yakunlab chek chop etilsinmi?"
    //     );

    //     if (isCheck) {
    //       printReceipt(printerData);

    // //   return {
    // //     printReceipt
    // //   };
    // // })();
    // // LocalPrinter();
    // localStorage.clear();
    // setItems([]);
    // setCustomer("");
    //     } else {
    //       console.log("Savdo bekor qilindi ❌");
    //     }
  };
  /* ===================== F2 BUTTON ===================== */
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "F2") {
        e.preventDefault();
        finishSale();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [items, customer]);

  /* ===================== NEW PRODUCT ===================== */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setProduct({ ...product, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!product.name || !product.price || !product.unit) {
      alert("Majburiy maydonlarni to‘ldiring!");
      return;
    }

    try {
      const res = await axios.post(
        "http://127.0.0.1:8000/api/products/",
        product
      );
      alert("Mahsulot saqlandi ✅");
      setProduct({
        name: "",
        category: "",
        price: "",
        unit: "",
        description: "",
      });

      const productsRes = await axios.get(
        "http://127.0.0.1:8000/api/products/"
      );
      setProducts(productsRes.data.results);
    } catch (err) {
      console.error(err);
      alert("Xatolik: " + err.message);
    }
  };

  const total = items.reduce(
    (sum, i) => sum + Number(i.price) * Number(i.quantity),
    0
  );
const [editingIndex, setEditingIndex] = useState(null);
const [editName, setEditName] = useState("");
const [editPrice, setEditPrice] = useState("");
const [editQty, setEditQty] = useState("");
const [editProductId, setEditProductId] = useState(null); // dropdown uchun
// 2️⃣ Funksiyalar
const startEdit = (index) => {
  setEditingIndex(index);
  const item = items[index];
  const product = products.find(p => p.name === item.product_name);
  setEditProductId(product ? product.id : null); // id dropdown uchun
  setEditName(item.product_name);
  setEditPrice(item.price);
  setEditQty(item.quantity);
};

const saveEdit = (index) => {
  if (!editName || editPrice <= 0 || editQty <= 0) {
    alert("Iltimos, to‘g‘ri ma’lumot kiriting!");
    return;
  }

  const newItems = [...items];
  newItems[index] = {
    ...newItems[index],
    product_name: editName,
    price: Number(editPrice),
    quantity: Number(editQty),
  };
  setItems(newItems);
  localStorage.setItem("cart", JSON.stringify(newItems));
  setEditingIndex(null);
};

const deleteItem = (index) => {
  const confirmDelete = window.confirm("malumot ochvotyuuuuuuuuuuuuu");
  if (!confirmDelete) return; // agar foydalanuvchi Yo'q desa, hech narsa qilinmaydi

  const newItems = items.filter((_, i) => i !== index);
  setItems(newItems);
  localStorage.setItem("cart", JSON.stringify(newItems));
};

  return (
    <div>
      <div className="dokonbir">
        <div className="container-fluid mt-3">
          <div className="row gy-2">
            {/* MAHSULOT KIRITISH */}
            <div className="col-md-5">
              <div className="card p-3">
                <h5>MAHSULOT KIRITISH</h5>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    addItem();
                  }}
                >
                  <div className="d-flex gap-3 align-items-center">
                    <select className=" form-select  mb-3" name="" id="">
                      <option value="">Kategorya</option>
                      <option value="">a</option>
                      <option value="">b</option>
                      <option value="">c</option>
                    </select>
                    <select
                      className={`form-select mb-3 ${
                        nameError ? "is-invalid" : ""
                      }`}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    >
                      <option value="">Mahsulot nomi</option>
                      {products.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                    <p
                      style={{ cursor: "pointer" }}
                      onClick={() => setonEnd(!isonend)}
                    >
                      ➕
                    </p>
                  </div>

                  <input className={`form-control mb-2 ${ priceError ? "is-invalid" : "" }`}
                    placeholder="Narx"
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                  />

                  <input
                    className={`form-control mb-3 ${
                      qtyError ? "is-invalid" : ""
                    }`}
                    placeholder="Soni"
                    type="number"
                    value={qty}
                    onChange={(e) => setQty(e.target.value)}
                  />
                  <button className="btn btn-success w-100">+ Qo‘shish</button>
                </form>
              </div>
            </div>
            <div className="col-md-7">
              <div className="card p-3">
               <div className=" d-flex justify-content-between">
                 <h5>SAVAT</h5>
               </div>
                <table className="table table-sm  mt-3">
                  <thead>
                    <tr>
                      <th>Mahsulot</th>
                      <th>Narx</th>
                      <th>Soni</th>
                      <th>Jami</th>
                    </tr>
                  </thead>
                  <tbody>
  {items.map((i, idx) => (
    <tr key={idx}>
      {editingIndex === idx ? (
        <>
          {/* Mahsulot nomi dropdown */}
          <td>
  <select
    className="form-select"
    value={editProductId || ""}
    onChange={(e) => {
      const selectedId = Number(e.target.value);
      const selectedProduct = products.find(p => p.id === selectedId);
      if (selectedProduct) {
        setEditProductId(selectedProduct.id);
        setEditName(selectedProduct.name);
      }
    }}
  >
    <option value="">Mahsulot tanlang</option>
    {products.map((p) => (
      <option key={p.id} value={p.id}>
        {p.name}
      </option>
    ))}
  </select>
</td>

          {/* Narx input */}
          <td>
            <input
              type="number"
              value={editPrice}
              onChange={(e) => setEditPrice(e.target.value)}
              className="form-control" style={{ width: "100px" }}
            />
          </td>

          {/* Soni input */}
          <td>
            <input
              type="number"
              value={editQty}
              onChange={(e) => setEditQty(e.target.value)}
              className="form-control" style={{ width: "100px" }}
            />
          </td>

          {/* Jami */}
          <td>{(editPrice * editQty).toLocaleString()}</td>

          {/* Save */}
          <td>
            <button className="btn btn-success btn-sm" onClick={() => saveEdit(idx)}>
              Save
            </button>
          </td>
        </>
      ) : (
        <>
          {/* Original qatorlaringiz */}
          <td>{i.product_name}</td>
          <td>{i.price ? Number(i.price).toLocaleString() : 0}</td>
          <td>{i.quantity}</td>
          <td>{(i.price * i.quantity).toLocaleString()}</td>

          <td>
            <button className="btn btn-warning btn-sm me-1" onClick={() => startEdit(idx)}>
            ✏️
            </button>
            <button className="btn btn-danger btn-sm" onClick={() => deleteItem(idx)}>
              🗑️
            </button>
          </td>
        </>
      )}
    </tr>
  ))}
</tbody>
                </table>
                <h5>JAMI: {total.toLocaleString()} so‘m</h5>
                <input
                  className="form-control my-3"
                  placeholder="Mijoz ismi (ixtiyoriy)"
                  value={customer}
                  onChange={(e) => setCustomer(e.target.value)}
                />

                <button className="btn btn-primary w-100" onClick={finishSale}>
                  SAVDONI YAKUNLASH (F2)
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* YANGI MAHSULOT MODAL */}
      {isonend && (
        <div className="dokonikki overlay">
          <div className="container">
            <div className="row justify-content-center">
              <div className="col-xl-5 modal-box shadow-sm position-relative">
                <button
                  type="button"
                  className="btn-close position-absolute top-0 end-0 m-3"
                  aria-label="Close"
                  onClick={() => setonEnd(false)}
                ></button>
                <div className="card-header fw-bold">
                  ➕ Yangi mahsulot qo‘shish
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();

                    if (!product.name || !product.price || !product.unit) {
                      Swal.fire({
                        toast: true,
                        position: "top",
                        icon: "warning",
                        title: "Maʼlumotlarni kiriting",
                        showConfirmButton: false,
                        timer: 3000,
                        timerProgressBar: true,
                        width: "400px",
                        customClass: {
                          popup: "my-toast",
                        },
                      });
                      return;
                    }

                    try {
                      const res = await axios.post(
                        "http://127.0.0.1:8000/api/products/",
                        product
                      );
                      Swal.fire({
                        icon: "success",
                        title: "Mahsulot saqlandi",
                        showConfirmButton: false,
                        timer: 1500,
                      });
                      setProduct({
                        name: "",
                        category: "",
                        price: "",
                        unit: "",
                        description: "",
                      });

                      const productsRes = await axios.get(
                        "http://127.0.0.1:8000/api/products/"
                      );
                      setProducts(productsRes.data.results);

                      setonEnd(false);
                    } catch (err) {
                      console.error(
                        "Xato POST:",
                        err.response?.data || err.message
                      );
                      Swal.fire({
                        toast: true,
                        position: "top",
                        icon: "error",
                        title: "Xatolik: " + err.message,
                        showConfirmButton: false,
                        timer: 3000,
                        timerProgressBar: true,
                        width: "400px",
                        customClass: {
                          popup: "my-toast", // CSS class
                        },
                      });
                    }
                  }}
                  className="card-body"
                >
                  <div className="mb-3">
                    <label className="form-label">Mahsulot nomi</label>
                    <input
                      type="text"
                      className="form-control"
                      name="name"
                      placeholder="Kok temir 12mm"
                      value={product.name}
                      onChange={(e) =>
                      setProduct({ ...product, name: e.target.value })
                      }
                    />
                  </div>
                  <div className="mb-3">
                    <label htmlFor="">Kategorya</label>
                    <select className="form-select" name="" id="">
                      <option value="">1</option>
                      <option value="">2</option>
                      <option value="">3</option>
                      <option value="">4</option>
                    </select>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Sotuv narxi</label>
                    <div className="input-group">
                      <input
                        type="number"
                        className="form-control"
                        name="price"
                        placeholder="25000"
                        value={product.price}
                        onChange={(e) =>
                          setProduct({ ...product, price: e.target.value })
                        }
                      />
                      <span className="input-group-text">so‘m</span>
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">O‘lchov birligi</label>
                    <select
                      className="form-select"
                      name="unit"
                      value={product.unit}
                      onChange={(e) =>
                        setProduct({ ...product, unit: e.target.value })
                      }
                    >
                      <option value="">Tanlang</option>
                      <option value="dona">dona</option>
                      <option value="kg">kg</option>
                      <option value="metr">metr</option>
                    </select>
                  </div>

                  <div className="mb-4">
                    <label className="form-label">Izoh (ixtiyoriy)</label>
                    <textarea
                      className="form-control"
                      rows="3"
                      name="description"
                      value={product.description}
                      onChange={(e) =>
                        setProduct({ ...product, description: e.target.value })
                      }
                    />
                  </div>

                  <div className="d-flex justify-content-end gap-2">
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() =>
                        setProduct({
                          name: "",
                          category: "",
                          price: "",
                          unit: "",
                          description: "",
                        })
                      }
                    >
                      Bekor qilish
                    </button>

                    <button type="submit" className="btn btn-primary">
                      Saqlash
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dokonbir;
