import React, { useState } from "react";
import { db } from "../firebase";
import { doc, updateDoc, arrayUnion } from "firebase/firestore";
import "./ExpenseForm.css";

function ExpenseForm({ groupId, members }) {
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [payer, setPayer] = useState(members[0] || "");
  const [split, setSplit] = useState([...members]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !amount) return alert("Please fill title and amount");

    const expense = { title, amount: Number(amount), payer, split };
    const groupRef = doc(db, "groups", groupId);

    try {
      await updateDoc(groupRef, {
        expenses: arrayUnion(expense),
      });
      setTitle("");
      setAmount("");
      setPayer(members[0]);
      setSplit([...members]);
    } catch (err) {
      console.error("Failed to add expense:", err);
      alert("Failed to add expense. Try again.");
    }
  };

  const handleSplitChange = (member) => {
    if (split.includes(member)) {
      setSplit(split.filter((m) => m !== member));
    } else {
      setSplit([...split, member]);
    }
  };

  return (
    <div className="expense-form-card">
      <h3>Add Expense</h3>
      <form onSubmit={handleSubmit} className="expense-form">
        <input
          type="text"
          placeholder="Expense Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <input
          type="number"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />

        <label>
          Payer:
          <select value={payer} onChange={(e) => setPayer(e.target.value)}>
            {members.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>

        <div className="split-section">
          Split Among:
          {members.map((m) => (
            <label key={m} className="split-member">
              <input
                type="checkbox"
                checked={split.includes(m)}
                onChange={() => handleSplitChange(m)}
              />
              {m}
            </label>
          ))}
        </div>

        <button className="btn">Add Expense</button>
      </form>
    </div>
  );
}

export default ExpenseForm;
