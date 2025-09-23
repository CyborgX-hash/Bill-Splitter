import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { db } from "../firebase";
import { doc, onSnapshot, updateDoc, arrayUnion, arrayRemove } from "firebase/firestore";
import ExpenseForm from "../components/ExpenseForm";
import "./GroupPage.css";

function GroupPage() {
  const { id } = useParams();
  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [settlements, setSettlements] = useState([]);

  const [singlePayer, setSinglePayer] = useState("");
  const [singleReceiver, setSingleReceiver] = useState("");
  const [singleAmount, setSingleAmount] = useState("");

  useEffect(() => {
    const docRef = doc(db, "groups", id);
    const unsub = onSnapshot(docRef, (snapshot) => {
      const data = snapshot.data();
      setGroup(data);
      setLoading(false);

      if (data && data.members && data.members.length > 0) {
        setSinglePayer(data.members[0]);
        setSingleReceiver(data.members[0]);
      }
    });

    return () => unsub();
  }, [id]);

  useEffect(() => {
    if (!group) return;

    const bal = {};
    group.members.forEach((m) => (bal[m] = 0));

    (group.expenses || []).forEach((exp) => {
      const splitAmount = Number(exp.amount) / exp.split.length;
      exp.split.forEach((member) => {
        if (member === exp.payer) bal[member] += Number(exp.amount) - splitAmount;
        else bal[member] -= splitAmount;
      });
    });

    const pos = [];
    const neg = [];
    Object.entries(bal).forEach(([member, amount]) => {
      if (amount > 0) pos.push({ member, amount });
      else if (amount < 0) neg.push({ member, amount: -amount });
    });

    const newSettlements = [];
    let i = 0,
      j = 0;
    while (i < pos.length && j < neg.length) {
      const payAmount = Math.min(pos[i].amount, neg[j].amount);
      newSettlements.push({
        from: neg[j].member,
        to: pos[i].member,
        amount: payAmount,
      });

      pos[i].amount -= payAmount;
      neg[j].amount -= payAmount;

      if (pos[i].amount === 0) i++;
      if (neg[j].amount === 0) j++;
    }

    setSettlements(newSettlements);
  }, [group]);

  const handleDeleteExpense = async (expense) => {
    if (!window.confirm("Are you sure you want to delete this expense?")) return;
    const ref = doc(db, "groups", id);
    await updateDoc(ref, {
      expenses: arrayRemove(expense),
    });
  };

  const handleSingleExpenseSubmit = async (e) => {
    e.preventDefault();
    if (!singlePayer || !singleReceiver || !singleAmount) return alert("Fill all fields");

    const singleExp = {
      title: `Extra for ${singleReceiver}`,
      amount: Number(singleAmount),
      payer: singlePayer,
      split: [singleReceiver],
    };

    const ref = doc(db, "groups", id);
    try {
      await updateDoc(ref, { expenses: arrayUnion(singleExp) });
      setSingleAmount("");
    } catch (err) {
      console.error("Failed to add single expense:", err);
      alert("Failed to add expense. Try again.");
    }
  };

  if (loading) return <p className="loading">Loading group...</p>;
  if (!group) return <p className="muted">Group not found!</p>;

  return (
    <div className="group-page">
      <h2>{group.name}</h2>

      <div className="group-content">
        <div className="expenses-section">
          <h3>Expenses</h3>
          {group.expenses && group.expenses.length > 0 ? (
            <ul className="expenses-list">
              {group.expenses.map((e, i) => (
                <li key={i} className="expense-item">
                  <div>
                    <strong>{e.title}</strong> - ₹{e.amount} paid by {e.payer} split among{" "}
                    {e.split.join(", ")}
                  </div>
                  <button className="btn-danger" onClick={() => handleDeleteExpense(e)}>
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">No expenses yet. Add one below!</p>
          )}
        </div>

        <div className="balances-section">
          <h3>Balances</h3>
          {Object.entries(
            group.members.reduce((acc, m) => {
              acc[m] = 0;
              return acc;
            }, {})
          ).map(([member]) => (
            <p key={member}>
              {member}:{" "}
              <strong>
                ₹
                {group.expenses
                  ?.reduce((total, exp) => {
                    if (exp.split.includes(member)) {
                      const splitAmt = Number(exp.amount) / exp.split.length;
                      return total + (exp.payer === member ? Number(exp.amount) - splitAmt : -splitAmt);
                    }
                    return total;
                  }, 0)
                  .toFixed(2)}
              </strong>
            </p>
          ))}
        </div>

        <div className="settlements-section">
          <h3>Settlements</h3>
          {settlements.length > 0 ? (
            <ul>
              {settlements.map((s, i) => (
                <li key={i}>
                  {s.from} pays ₹{s.amount.toFixed(2)} to {s.to}
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">No settlements yet.</p>
          )}
        </div>

        <div className="single-expense-section">
          <h3>Single Member Expense</h3>
          <form onSubmit={handleSingleExpenseSubmit} className="single-expense-form">
            <label>
              Paid By:
              <select value={singlePayer} onChange={(e) => setSinglePayer(e.target.value)}>
                {group.members.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </label>

            <label>
              For:
              <select value={singleReceiver} onChange={(e) => setSingleReceiver(e.target.value)}>
                {group.members.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </label>

            <input
              type="number"
              placeholder="Amount"
              value={singleAmount}
              onChange={(e) => setSingleAmount(e.target.value)}
              required
            />

            <button className="btn">Add Expense</button>
          </form>
        </div>
      </div>

      <ExpenseForm groupId={id} members={group.members || []} />
    </div>
  );
}

export default GroupPage;
