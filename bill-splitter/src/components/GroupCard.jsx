import React from "react";
import { useNavigate } from "react-router-dom";
import { db } from "../firebase";
import { doc, deleteDoc } from "firebase/firestore";
import "./GroupCard.css";

function GroupCard({ group, onDelete }) {
  const navigate = useNavigate();

  const openGroup = () => {
    navigate(`/group/${group.id}`); 
  };

  const handleDelete = async (e) => {
    e.stopPropagation(); 
    if (!window.confirm("Are you sure you want to delete this group?")) return;
    if (onDelete) {
      onDelete(group.id); 
    } else {
      await deleteDoc(doc(db, "groups", group.id));
    }
  };

  return (
    <div className="group-card" onClick={openGroup}>
      <h3>{group.name}</h3>
      <p>Members: {group.members.join(", ")}</p>
      <button className="btn-danger delete-btn" onClick={handleDelete}>
        Delete
      </button>
    </div>
  );
}

export default GroupCard;
