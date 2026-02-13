import React, { useEffect, useState } from "react";

export default function Dokonuch() {
  const [data, setData] = useState([]);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  // krim chiqmni hsioblashshshshhs
  const income = data.reduce(
    (sum, item) => (item.total_price > 0 ? sum + item.total_price : sum),
    0
  );
  const expense = data.reduce(
    (sum, item) => (item.total_price < 0 ? sum + Math.abs(item.total_price) : sum),
    0
  ); 

  const fetchData = () => {
    let url = "http://127.0.0.1:8000/api/sales/";

    fetch(url)
      .then((res) => res.json())
      .then((json) => setData(json.results))
      .catch((err) => console.error("Xato:", err));
  };

  const start = () => {
    let url = "http://127.0.0.1:8000/api/sales-summary/";
    if (fromDate && toDate) {
      url += `?sana_from=${fromDate}&sana_to=${toDate}`;
    }

    fetch(url)
      .then((res) => res.json())
      .then((json) => setData(json.hisobot))
      .catch((err) => console.error("Xato:", err));
  };

  useEffect(() => {
    fetchData();
  }, []);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = data.slice(indexOfFirstItem, indexOfLastItem);
  return (
    <div className="orqaga-b">
      <div
        style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}
        className="shadow p-3"
      >
        <div className="card-header fw-bold d-flex align-items-center mb-2 gap-2">
          📊 Kirim–Chiqimlar
        </div>

        <div className="row g-2 mb-3">
          <div className="col-12 col-md-4">
            <input
              type="date"
              className="form-control"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") start();
              }}
            />
          </div>
          <div className="col-12 col-md-4">
            <input
              type="date"
              className="form-control"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") start();
              }}
            />
          </div>
          <div className="col-12 col-md-2">
            <button className="btn btn-primary w-100" onClick={start}>
              Ko‘rsat
            </button>
          </div>
        </div>
        <div
          style={{ flex: 1, overflowY: "visible", }}
          className="table-responsive"
        >
          <table className="table table-border  m-0">
            <thead className="table-light sticky-top">
              <tr>
                <th>Sana</th>
                <th>Soat</th>
                <th>Maxsulot</th>
                <th>Soni</th>
                <th>Narxi</th>
                <th>Jami Summa</th>
                <th>Mijoz</th>
              </tr>
            </thead>
            <tbody>
            {currentItems.length > 0 ? (
  currentItems.map((item, i) => (
    <tr key={i}>
      <td>{item.created_at?.split("T")[0]}</td>
      <td>{item.created_at?.split("T")[1]?.split(".")[0]}</td>
      <td>{item.product_name}</td>
      <td>{Math.abs(item.quantity).toLocaleString()}</td>
      {/* <td>{item.price}</td> */}
      <td>{Math.abs(item.price).toLocaleString()}</td>
      <td
        className={
          item.total_price > 0
            ? "text-success fw-bold"
            : "text-danger fw-bold"
        }
      >
        {item.total_price > 0 ? "+" : "-"}
        {Math.abs(item.total_price).toLocaleString()} so‘m
      </td>
      <td>{item.customer ? item.customer : ""}</td>
    </tr>
  ))
) : (
  <tr>
    <td colSpan="7" className="text-center text-muted">
      Bu oraliqda hech qanday ma’lumot yo‘q
    </td>
  </tr>
)}
            </tbody>
          </table>
        </div>
        <div className="d-flex justify-content-center mt-3">
  {Array.from(
    { length: Math.ceil(data.length / itemsPerPage) },
    (_, i) => (
      <button
        key={i}
        className={`btn btn-sm mx-1 ${
          currentPage === i + 1 ? "btn-primary" : "btn-outline-primary"
        }`}
        onClick={() => setCurrentPage(i + 1)}
      >
        {i + 1}
      </button>
    )
  )}
</div>
        {/* Jami kirim va chiqim */}
        <div className="card-body mt-3">
          <div className="fw-bold">JAMI KIRIM: {income.toLocaleString()} so‘m</div>
          <div className="fw-bold">JAMI CHIQIM: {expense.toLocaleString()} so‘m</div>
          <div className="mt-3 d-flex gap-2">
            <button className="btn btn-outline-success">Excel</button>
            <button className="btn btn-outline-danger">PDF</button>
          </div>
        </div>
      </div>
    </div>
  );
}